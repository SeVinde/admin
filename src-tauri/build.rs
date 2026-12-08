// Serverul SeVinde folosit de aplicație e același ca în frontend (vite.config.ts):
// VITE_API_BASE_URL la build, implicit https://sevinde.krakiun.com. Îl expunem codului Rust ca SEVINDE_API_ORIGIN.
const DEFAULT_API_ORIGIN: &str = "https://sevinde.krakiun.com";

fn main() {
    println!("cargo:rerun-if-env-changed=VITE_API_BASE_URL");
    let origin = std::env::var("VITE_API_BASE_URL")
        .ok()
        .map(|v| v.trim().trim_end_matches('/').to_string())
        .filter(|v| !v.is_empty())
        .unwrap_or_else(|| DEFAULT_API_ORIGIN.to_string());
    println!("cargo:rustc-env=SEVINDE_API_ORIGIN={origin}");
    tauri_build::build()
}
