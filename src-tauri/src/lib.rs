//! SeVinde Admin – învelișul desktop (Tauri v2) al panoului de administrare.
//!
//! Webview-ul rulează de pe o origine proprie (`tauri://localhost`, respectiv `http://tauri.localhost`
//! pe Windows). Ca rețeaua să nu depindă de regulile de CORS / „mixed content” ale fiecărui webview
//! (WKWebView, WebView2, WebKitGTK) — de ex. la dezvoltare contra unui API local `http://localhost:8080`:
//! - cererile API trec prin `tauri-plugin-http` (reqwest), permise doar către serverul SeVinde;
//! - imaginile din `/uploads/` sunt servite prin protocolul propriu `sevinde-media://`, care le
//!   descarcă de pe același server.

use std::sync::OnceLock;

use tauri::http::{header, Response, StatusCode};
use tauri::ipc::CapabilityBuilder;
use tauri::Manager;
use tauri_plugin_http::reqwest;

/// Originea serverului SeVinde (din `VITE_API_BASE_URL` la build, vezi build.rs).
const API_ORIGIN: &str = env!("SEVINDE_API_ORIGIN");

/// Protocolul prin care webview-ul încarcă imaginile de pe server (`/uploads/...`).
const MEDIA_SCHEME: &str = "sevinde-media";

fn http_client() -> &'static reqwest::Client {
    static CLIENT: OnceLock<reqwest::Client> = OnceLock::new();
    CLIENT.get_or_init(|| {
        reqwest::Client::builder()
            .user_agent(concat!("SeVinde-Admin/", env!("CARGO_PKG_VERSION")))
            .timeout(std::time::Duration::from_secs(60))
            .build()
            .expect("client HTTP")
    })
}

fn plain(status: StatusCode, msg: &str) -> Response<Vec<u8>> {
    Response::builder()
        .status(status)
        .header(header::CONTENT_TYPE, "text/plain; charset=utf-8")
        .body(msg.as_bytes().to_vec())
        .unwrap()
}

/// Descarcă `API_ORIGIN + path` (doar sub `/uploads/`) și îl întoarce webview-ului.
async fn fetch_media(path: String) -> Response<Vec<u8>> {
    if !path.starts_with("/uploads/") || path.contains("..") {
        return plain(StatusCode::NOT_FOUND, "not found");
    }
    let res = match http_client().get(format!("{API_ORIGIN}{path}")).send().await {
        Ok(res) => res,
        Err(err) => return plain(StatusCode::BAD_GATEWAY, &err.to_string()),
    };
    let status = res.status().as_u16();
    let content_type = res
        .headers()
        .get(header::CONTENT_TYPE)
        .and_then(|v| v.to_str().ok())
        .unwrap_or("application/octet-stream")
        .to_string();
    match res.bytes().await {
        Ok(bytes) => Response::builder()
            .status(status)
            .header(header::CONTENT_TYPE, content_type)
            .header(header::CACHE_CONTROL, "public, max-age=86400")
            .header(header::ACCESS_CONTROL_ALLOW_ORIGIN, "*")
            .body(bytes.to_vec())
            .unwrap(),
        Err(err) => plain(StatusCode::BAD_GATEWAY, &err.to_string()),
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_opener::init())
        .register_asynchronous_uri_scheme_protocol(MEDIA_SCHEME, |_ctx, request, responder| {
            let path = request.uri().path().to_string();
            tauri::async_runtime::spawn(async move {
                responder.respond(fetch_media(path).await);
            });
        })
        .setup(|app| {
            // Scope-ul pluginului HTTP: doar serverul SeVinde cu care a fost construită aplicația.
            app.add_capability(
                CapabilityBuilder::new("sevinde-api")
                    .window("main")
                    .permission_scoped(
                        "http:default",
                        vec![serde_json::json!({ "url": format!("{API_ORIGIN}/*") })],
                        vec![],
                    ),
            )?;
            #[cfg(desktop)]
            app.handle()
                .plugin(tauri_plugin_updater::Builder::new().build())?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("eroare la pornirea aplicației SeVinde Admin");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn media_refuza_alte_cai_decat_uploads() {
        let res = tauri::async_runtime::block_on(fetch_media("/api/v1/admin/users".into()));
        assert_eq!(res.status(), StatusCode::NOT_FOUND);
        let res = tauri::async_runtime::block_on(fetch_media("/uploads/../api/v1".into()));
        assert_eq!(res.status(), StatusCode::NOT_FOUND);
    }

    /// Necesită rețea: `SEVINDE_MEDIA_TEST_PATH=/uploads/... cargo test -- --ignored`
    #[test]
    #[ignore]
    fn media_descarca_imaginea_de_pe_server() {
        let path = std::env::var("SEVINDE_MEDIA_TEST_PATH").expect("SEVINDE_MEDIA_TEST_PATH");
        let res = tauri::async_runtime::block_on(fetch_media(path));
        assert_eq!(res.status(), StatusCode::OK);
        assert!(res.headers()[header::CONTENT_TYPE].to_str().unwrap().starts_with("image/"));
        assert!(!res.body().is_empty());
    }
}
