# SeVinde – panou de administrare

[![CI](https://github.com/SeVinde/admin/actions/workflows/ci.yml/badge.svg)](https://github.com/SeVinde/admin/actions/workflows/ci.yml)
[![Desktop](https://github.com/SeVinde/admin/actions/workflows/desktop.yml/badge.svg)](https://github.com/SeVinde/admin/actions/workflows/desktop.yml)

React 18 + TypeScript + Vite + Mantine 7. Vorbește cu API-ul din [SeVinde/backend](https://github.com/SeVinde/backend),
care îl și servește la `/admin` în producție (imaginea Docker a backend-ului construiește acest repo).
Același frontend există și ca **aplicație desktop** (Tauri v2) pentru macOS, Windows și Linux, cu actualizare automată.

Local, repo-ul se clonează în folderul `admin/` al backend-ului, ca `make dev-admin` și `docker compose` să-l găsească:

```bash
git clone https://github.com/SeVinde/backend.git SeVinde
git clone https://github.com/SeVinde/admin.git SeVinde/admin
```

## Comenzi

```bash
npm install
npm run dev        # http://localhost:5173/admin/ – proxy /api și /uploads → http://localhost:8080
npm run build      # tsc + build în dist/ (servit de backend la /admin când ADMIN_DIR=../admin/dist)
npm run lint       # ESLint (0 avertismente permise)
npm test           # Vitest + Testing Library
npm run tauri dev  # aplicația desktop (vezi mai jos)
```

Ținta proxy-ului din dev se poate schimba: `API_PROXY_TARGET=http://localhost:9000 npm run dev`.

## Aplicația desktop (Tauri)

Descărcare: [ultimul release](https://github.com/SeVinde/admin/releases/latest) — `.dmg` pentru macOS (Apple Silicon `aarch64` / Intel `x64`),
`-setup.exe` (sau `.msi`) pentru Windows, `.AppImage` / `.deb` / `.rpm` pentru Linux.

### Prima instalare (aplicația nu e semnată Apple / Microsoft)

Nu avem certificate de semnare Apple (Developer ID + notarizare) sau Windows (Authenticode), deci sistemele avertizează la prima pornire:

- **macOS** (Gatekeeper): „SeVinde Admin nu poate fi deschis…” sau „este deteriorat”. Mută aplicația în *Applications*, apoi
  click-dreapta → *Open* → *Open*; pe macOS 15+: *System Settings → Privacy & Security → Open Anyway*. Dacă apare „deteriorat”
  (atributul de carantină al fișierelor descărcate), rulează o dată: `xattr -dr com.apple.quarantine "/Applications/SeVinde Admin.app"`.
- **Windows** (SmartScreen): „Windows protected your PC” → *More info* → *Run anyway*.
- **Linux**: `chmod +x SeVinde.Admin_*.AppImage && ./SeVinde.Admin_*.AppImage` (sau `sudo apt install ./SeVinde.Admin_*.deb`).

### Cum funcționează

- Același cod React; `npm run build:desktop` (`vite build --mode desktop`) produce `dist-desktop/` cu base `/`, separat de `dist/` (web, base `/admin/`).
- API-ul are URL absolut: implicit `http://162.55.47.131`, configurabil la build cu `VITE_API_BASE_URL=http://server npm run tauri build`
  (în CI: variabila de repo `VITE_API_BASE_URL`). Aceeași valoare e citită și de Rust (`src-tauri/build.rs`).
- Serverul e deocamdată doar HTTP, iar webview-urile (WKWebView pe macOS, WebKitGTK pe Linux) blochează sau „upgradează” conținutul HTTP
  încărcat dintr-o pagină `tauri://` (de ex. imaginile). De aceea, în desktop:
  - cererile API trec prin `@tauri-apps/plugin-http` (reqwest în Rust), cu scope limitat la serverul SeVinde (`src-tauri/src/lib.rs`);
  - imaginile din `/uploads/` se încarcă prin protocolul propriu `sevinde-media://` (proxy în Rust, doar către `/uploads/` pe același server).
  Pe web nimic din toate acestea nu se include în bundle (`__DESKTOP__` e `false` la build).
- Linkurile externe se deschid în browserul sistemului (`@tauri-apps/plugin-opener`, doar `https://sevinde.app` și `https://github.com/SeVinde…`).

### Dezvoltare desktop

Necesită Rust (`rustup`) și [dependențele Tauri](https://tauri.app/start/prerequisites/) (Xcode CLT pe macOS, WebView2 pe Windows, `libwebkit2gtk-4.1-dev` pe Linux).

```bash
npm run tauri dev                                            # fereastră desktop cu hot reload (Vite pe :1420), API de producție
VITE_API_BASE_URL=http://localhost:8080 npm run tauri dev    # contra API-ului local
npm run tauri build                                          # installere locale în src-tauri/target/release/bundle/
```

`npm run tauri build` semnează și artefactele de update, deci cere `TAURI_SIGNING_PRIVATE_KEY` și `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`
(vezi mai jos); fără ele folosește `npm run tauri build -- --no-bundle` sau `--config '{"bundle":{"createUpdaterArtifacts":false}}'`.

### Release și auto-update

- Workflow-ul [`desktop.yml`](.github/workflows/desktop.yml) rulează la fiecare push pe `main` (și manual, *Run workflow*):
  versiunea devine `0.1.<numărul rulării>` (scrisă în `tauri.conf.json` înainte de build), se construiește pe macOS (arm64 + x64),
  Windows și Linux cu `tauri-apps/tauri-action`, iar la final se generează `latest.json` și release-ul `v0.1.N` este publicat
  (non-draft, non-prerelease). Până nu sunt gata toate platformele, release-ul rămâne draft, deci `releases/latest` nu e niciodată incomplet.
- Aplicația verifică `https://github.com/SeVinde/admin/releases/latest/download/latest.json` la pornire și la fiecare 30 de minute.
  Când există o versiune mai nouă o descarcă în fundal și afișează notificarea „Versiunea X a fost descărcată” cu
  **Repornește acum** (instalează și repornește) sau **Mai târziu** (reamintește la următoarea verificare).
- Update-urile sunt verificate cu semnătura minisign: cheia publică e în `src-tauri/tauri.conf.json` (`plugins.updater.pubkey`).
  Cheia privată și parola ei **nu sunt în repo**: sunt în secretele GitHub `TAURI_SIGNING_PRIVATE_KEY` și
  `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`, cu backup local în afara repo-ului (`SeVinde-keys/`, vezi `CITESTE-MA-desktop-updater.txt`).
  Dacă cheia se pierde, aplicațiile instalate nu mai pot primi update-uri automat (trebuie reinstalate manual).
- Pe Linux, auto-update-ul funcționează pentru `.AppImage` (și pentru `.deb`/`.rpm` dacă release-ul conține semnăturile lor).

## Cont admin demo

`admin@sevinde.ro` / `Admin123!` (creat de seed-ul backend: `make seed` sau `SEED_ON_START=true`). Conturile fără `role: "admin"` sunt refuzate la login.

## Structură

- `src/api/` – `client.ts` (axios, Bearer, refresh automat la 401, mapare erori), `admin.ts` (funcții tipizate pentru rutele admin), `types.ts`
- `src/components/TableManager.tsx` – manager generic de tabelă construit din `GET /admin/schema` (paginare/sortare/căutare server-side, filtre, CRUD, soft/hard delete); starea e în URL (`?q=&status=&page=&view=ID`)
- `src/desktop/` – cod doar pentru desktop (încărcat dinamic): `DesktopUpdater.tsx` (auto-update), `media.ts` (imagini prin `sevinde-media://`), `AppVersion.tsx`
- `src-tauri/` – aplicația Tauri: `tauri.conf.json`, `src/lib.rs` (plugin HTTP, protocol media, updater), `capabilities/`, `icons/` (generate din `app-icon.svg` cu `npx tauri icon`)
- `src/pages/` – Dashboard, Utilizatori, Anunțuri, Categorii (arbore), Rapoarte, Conversații, Oferte + pagini generice
- `src/lib/schema.ts` – helpers peste `GET /admin/schema` (sursa unică de adevăr: coloane, tipuri, `label`, `enum`, `min/max`, `relation.display_key`, `write_only`, `soft_delete`, `actions`), plus etichete/culori în română ca fallback de afișare. Nu există schemă locală de rezervă: dacă `/admin/schema` eșuează, tabelele afișează eroarea cu „Reîncearcă”

## Licență

[GNU AGPL-3.0](LICENSE), cu termenii suplimentari din [NOTICE](NOTICE) (secțiunea 7(b)):

- mențiunea de atribuire **„Bazat pe SeVinde — [https://sevinde.app](https://sevinde.app)”** trebuie păstrată în cod și în documentație și
  afișată în interfață, cu link funcțional (aici: subsolul barei laterale și pagina de login, pe web și în desktop —
  `src/components/LegalNotice.tsx`);
- cine rulează o versiune modificată ca serviciu accesibil prin rețea trebuie să le ofere utilizatorilor, gratuit,
  codul sursă complet al versiunii modificate, sub aceeași licență.
