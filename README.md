<div align="center">

<img src="docs/images/logo.png" width="96" height="96" alt="SeVinde">

# SeVinde — panou de administrare

Panoul de administrare al platformei de anunțuri SeVinde: moderare, utilizatori, categorii și statistici — pe web și ca aplicație desktop.

Platforma: **[sevinde.app](https://sevinde.app)**

[![CI](https://github.com/SeVinde/admin/actions/workflows/ci.yml/badge.svg)](https://github.com/SeVinde/admin/actions/workflows/ci.yml)
[![Desktop](https://github.com/SeVinde/admin/actions/workflows/desktop.yml/badge.svg)](https://github.com/SeVinde/admin/actions/workflows/desktop.yml)
[![Licență: AGPL-3.0](https://img.shields.io/badge/licen%C8%9B%C4%83-AGPL--3.0-0B7A55)](LICENSE)
[![Platforme: macOS · Windows · Linux](https://img.shields.io/badge/desktop-macOS%20%C2%B7%20Windows%20%C2%B7%20Linux-0B7A55)](https://github.com/SeVinde/admin/releases/latest)

[Backend](https://github.com/SeVinde/backend) · [Admin](https://github.com/SeVinde/admin) · [Mobile](https://github.com/SeVinde/mobile)

</div>

## Capturi de ecran

<table>
  <tr>
    <td width="50%"><img src="docs/images/dashboard.png" alt="Dashboard cu statistici și graficul de activitate"></td>
    <td width="50%"><img src="docs/images/dashboard-dark.png" alt="Dashboard în modul întunecat"></td>
  </tr>
  <tr>
    <td align="center"><sub>Dashboard: indicatori, activitate pe 90 de zile, top categorii</sub></td>
    <td align="center"><sub>Același dashboard în tema întunecată</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/images/listings.png" alt="Tabelul de anunțuri cu filtre"></td>
    <td width="50%"><img src="docs/images/listing-preview.png" alt="Previzualizarea unui anunț"></td>
  </tr>
  <tr>
    <td align="center"><sub>Anunțuri: filtre, sortare, căutare pe server</sub></td>
    <td align="center"><sub>Previzualizare anunț: moderare și fotografii</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/images/reports.png" alt="Rapoartele utilizatorilor"></td>
    <td width="50%"><img src="docs/images/categories.png" alt="Arborele de categorii"></td>
  </tr>
  <tr>
    <td align="center"><sub>Rapoarte: rezolvă sau respinge</sub></td>
    <td align="center"><sub>Categorii ca arbore: ordine, activare, subcategorii</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/images/login.png" alt="Pagina de autentificare"></td>
    <td width="50%"></td>
  </tr>
  <tr>
    <td align="center"><sub>Autentificare (doar conturi cu rol de administrator)</sub></td>
    <td></td>
  </tr>
</table>

Capturi din panoul web, pe datele demo din seed-ul backend-ului (aplicația desktop afișează aceeași interfață);
pozele anunțurilor din seed sunt imagini-substitut gri.

## Descărcare

Aplicația desktop se construiește automat la fiecare modificare pe `main`. Linkuri directe spre ultima versiune:

| Sistem | Fișier |
|---|---|
| macOS (Apple Silicon, M1–M4) | [SeVinde-Admin-macOS-AppleSilicon.dmg](https://github.com/SeVinde/admin/releases/latest/download/SeVinde-Admin-macOS-AppleSilicon.dmg) |
| macOS (Intel) | [SeVinde-Admin-macOS-Intel.dmg](https://github.com/SeVinde/admin/releases/latest/download/SeVinde-Admin-macOS-Intel.dmg) |
| Windows 10/11 (x64) | [SeVinde-Admin-Windows-x64-setup.exe](https://github.com/SeVinde/admin/releases/latest/download/SeVinde-Admin-Windows-x64-setup.exe) |
| Linux (x86_64) | [SeVinde-Admin-Linux-x86_64.AppImage](https://github.com/SeVinde/admin/releases/latest/download/SeVinde-Admin-Linux-x86_64.AppImage) · [.deb](https://github.com/SeVinde/admin/releases/latest/download/SeVinde-Admin-Linux-amd64.deb) |

Toate fișierele (inclusiv `.msi` și `.rpm`) sunt în [ultimul release](https://github.com/SeVinde/admin/releases/latest).
După instalare, aplicația se actualizează singură (vezi [Auto-update](#auto-update)).

**Prima pornire.** Aplicația nu e semnată cu certificate Apple (Developer ID + notarizare) sau Windows (Authenticode),
deci sistemul avertizează o singură dată:

- **macOS** (Gatekeeper): „SeVinde Admin nu poate fi deschis…” sau „este deteriorat”. Mută aplicația în *Applications*, apoi
  click-dreapta → *Open* → *Open*; pe macOS 15+: *System Settings → Privacy & Security → Open Anyway*. Dacă apare „deteriorat”
  (atributul de carantină al fișierelor descărcate), rulează o dată:
  `xattr -dr com.apple.quarantine "/Applications/SeVinde Admin.app"`.
- **Windows** (SmartScreen): „Windows protected your PC” → *More info* → *Run anyway*.
- **Linux**: `chmod +x SeVinde-Admin-Linux-x86_64.AppImage && ./SeVinde-Admin-Linux-x86_64.AppImage`
  (sau `sudo apt install ./SeVinde-Admin-Linux-amd64.deb`).

Pe web, panoul e servit de backend la `/admin` (de ex. [https://sevinde.krakiun.com/admin/](https://sevinde.krakiun.com/admin/)).

## Funcționalități

- **Dashboard**: utilizatori, anunțuri (active / în așteptare / vândute), conversații, mesaje, oferte, rapoarte deschise,
  tranzacții, vizualizări, recenzii; grafic de activitate pe 7/30/90 de zile; top categorii; ultimele anunțuri și conturi
- **Anunțuri**: filtre (categorie, status, stare, promovat), previzualizare, aprobare / eliminare / promovare,
  încărcare, reordonare și ștergere de fotografii, restaurare după ștergere logică
- **Categorii** ca arbore (subcategorii), **Utilizatori**, **Rapoarte** (rezolvă / respinge), **Conversații** cu mesajele lor,
  **Oferte**, **Pagini** legale / de ajutor editabile în Markdown, plus tabelele de sistem (recenzii, favorite, căutări salvate,
  notificări, tranzacții, tokenuri)
- Manager generic de tabelă construit din schema API-ului: paginare, sortare și căutare pe server, CRUD, ștergere logică sau
  definitivă; starea e în URL (`?q=&status=&page=&view=ID`)
- Căutare globală (⌘K) după ID de anunț, cod `SV-…`, utilizator sau email; temă luminoasă / întunecată
- Sesiune cu refresh automat al tokenului; doar conturile cu `role: "admin"` pot intra
- **Desktop**: aceeași interfață într-o aplicație nativă pentru macOS, Windows și Linux, cu actualizare automată

## Tehnologii

- React 18, TypeScript, Vite, [Mantine 7](https://mantine.dev) (core, dates, charts, notifications, dropzone), TanStack Query, React Router, axios
- Vitest + Testing Library, ESLint
- Desktop: [Tauri v2](https://tauri.app) (Rust) cu pluginurile `http`, `updater`, `process`, `opener`; build și release cu
  [`tauri-apps/tauri-action`](https://github.com/tauri-apps/tauri-action)

## Pornire rapidă

Local, repo-ul se clonează în folderul `admin/` al backend-ului, ca `make dev-admin` și `docker compose` să-l găsească:

```bash
git clone https://github.com/SeVinde/backend.git SeVinde
git clone https://github.com/SeVinde/admin.git SeVinde/admin
```

### Web

```bash
npm install
npm run dev        # http://localhost:5173/admin/ – proxy /api și /uploads → http://localhost:8080
npm run build      # tsc + build în dist/ (servit de backend la /admin când ADMIN_DIR=../admin/dist)
npm run lint       # ESLint (0 avertismente permise)
npm test           # Vitest + Testing Library
```

Ținta proxy-ului din dev se poate schimba: `API_PROXY_TARGET=http://localhost:9000 npm run dev`.

Cont admin demo: `admin@sevinde.ro` / `Admin123!` (creat de seed-ul backend-ului: `make seed` sau `SEED_ON_START=true`).
Conturile fără `role: "admin"` sunt refuzate la login.

### Desktop

Necesită Rust (`rustup`) și [dependențele Tauri](https://tauri.app/start/prerequisites/) (Xcode CLT pe macOS, WebView2 pe Windows,
`libwebkit2gtk-4.1-dev` pe Linux).

```bash
npm run tauri dev                                            # fereastră desktop cu hot reload (Vite pe :1420), API de producție
VITE_API_BASE_URL=http://localhost:8080 npm run tauri dev    # contra API-ului local
npm run tauri build                                          # installere în src-tauri/target/release/bundle/
```

`npm run tauri build` semnează și artefactele de update, deci cere `TAURI_SIGNING_PRIVATE_KEY` și
`TAURI_SIGNING_PRIVATE_KEY_PASSWORD` (vezi [Chei](#chei-de-semnare)); fără ele folosește `npm run tauri build -- --no-bundle`
sau `--config '{"bundle":{"createUpdaterArtifacts":false}}'`.

## Structură

- `src/api/` – `client.ts` (axios, Bearer, refresh automat la 401, mapare erori), `admin.ts` (funcții tipizate pentru rutele admin), `types.ts`
- `src/components/TableManager.tsx` – manager generic de tabelă construit din `GET /admin/schema` (paginare/sortare/căutare server-side, filtre, CRUD, soft/hard delete)
- `src/components/LegalNotice.tsx` – mențiunea „Bazat pe SeVinde” și linkul spre codul sursă (cerute de licență)
- `src/pages/` – Dashboard, Utilizatori, Anunțuri, Categorii (arbore), Rapoarte, Conversații, Oferte, Pagini + pagini generice
- `src/lib/schema.ts` – helpers peste `GET /admin/schema` (sursa unică de adevăr: coloane, tipuri, `label`, `enum`, `min/max`, `relation.display_key`, `write_only`, `soft_delete`, `actions`), plus etichete/culori în română ca fallback de afișare. Nu există schemă locală de rezervă: dacă `/admin/schema` eșuează, tabelele afișează eroarea cu „Reîncearcă”
- `src/desktop/` – cod doar pentru desktop (încărcat dinamic): `DesktopUpdater.tsx` (auto-update), `media.ts` (imagini prin `sevinde-media://`), `AppVersion.tsx`
- `src-tauri/` – aplicația Tauri: `tauri.conf.json`, `src/lib.rs` (plugin HTTP, protocolul media, updater), `build.rs`, `capabilities/`, `icons/` (generate din `app-icon.svg` cu `npx tauri icon`)
- `.github/workflows/` – `ci.yml` (lint, teste, build web), `desktop.yml` (build desktop + release); `.github/scripts/latest-json.mjs`

## Build / Release / Auto-update

### Web și desktop din același cod

- `npm run build` → `dist/` cu base `/admin/`, cereri relative (`/api/v1`) — exact ce folosește imaginea Docker a backend-ului.
- `npm run build:desktop` (`vite build --mode desktop`, apelat de Tauri) → `dist-desktop/` cu base `/` și API cu URL absolut:
  implicit `https://sevinde.krakiun.com`, configurabil la build cu `VITE_API_BASE_URL` (în CI: variabila de repo `VITE_API_BASE_URL`).
  Aceeași valoare e citită și de Rust (`src-tauri/build.rs`).
- Rețeaua nu trece prin webview, ca aplicația să nu depindă de regulile de CORS / „mixed content” ale WKWebView (macOS),
  WebView2 (Windows) și WebKitGTK (Linux) — de exemplu când rulează contra unui API local `http://localhost:8080`,
  încărcat dintr-o pagină `tauri://`. În desktop:
  - cererile API trec prin `@tauri-apps/plugin-http` (reqwest în Rust), cu scope limitat la serverul SeVinde (`src-tauri/src/lib.rs`);
  - imaginile din `/uploads/` se încarcă prin protocolul propriu `sevinde-media://` (proxy în Rust, doar spre `/uploads/` pe același server);
  - linkurile externe se deschid în browserul sistemului (`@tauri-apps/plugin-opener`, doar `https://sevinde.app` și `https://github.com/SeVinde…`).

  Pe web nimic din toate acestea nu ajunge în bundle (`__DESKTOP__` e `false` la build).

### Release

Workflow-ul [`desktop.yml`](.github/workflows/desktop.yml) rulează la fiecare push pe `main` (și manual, *Run workflow*):

1. creează release-ul draft `v0.1.<numărul rulării>`;
2. construiește pe macOS (Apple Silicon și Intel), Windows și Linux cu `tauri-action`, cu versiunea scrisă în `tauri.conf.json`
   înainte de build, și încarcă installerele și artefactele de update semnate (`.sig`);
3. generează `latest.json` din semnături, adaugă copiile cu nume fixe pentru linkurile de [descărcare](#descărcare) și publică
   release-ul (non-draft, non-prerelease, „latest”).

Cât timp nu sunt gata toate platformele, release-ul rămâne draft, deci `releases/latest` nu indică niciodată o versiune incompletă.

### Auto-update

- Aplicația verifică `https://github.com/SeVinde/admin/releases/latest/download/latest.json` la pornire și la fiecare 30 de minute.
- Când există o versiune mai nouă, o descarcă în fundal și afișează notificarea „Versiunea X a fost descărcată” cu
  **Repornește acum** (instalează și repornește) sau **Mai târziu** (reamintește la următoarea verificare).
- Pe Linux, actualizarea automată funcționează pentru `.AppImage` (și pentru `.deb` / `.rpm` când release-ul conține semnăturile lor).

### Chei de semnare

Update-urile sunt verificate cu o semnătură minisign. Cheia publică e în `src-tauri/tauri.conf.json` (`plugins.updater.pubkey`).
Cheia privată și parola ei **nu sunt în repo**: sunt în secretele GitHub `TAURI_SIGNING_PRIVATE_KEY` și
`TAURI_SIGNING_PRIVATE_KEY_PASSWORD`, cu backup local în afara repo-ului (`SeVinde-keys/`, vezi `CITESTE-MA-desktop-updater.txt`).
Dacă cheia se pierde, aplicațiile instalate nu mai pot primi actualizări automate și trebuie reinstalate manual.

## Ecosistem SeVinde

| Repo | Ce conține |
|---|---|
| [SeVinde/backend](https://github.com/SeVinde/backend) | API-ul Go (Gin, GORM, SQLite/PostgreSQL), docker-compose, deploy cu Caddy |
| [SeVinde/admin](https://github.com/SeVinde/admin) | Panoul de administrare (React, TypeScript, Mantine), servit de API la `/admin` și ca aplicație desktop Tauri (acest repo) |
| [SeVinde/mobile](https://github.com/SeVinde/mobile) | Aplicația mobilă Flutter pentru Android și iOS |

## Licență

SeVinde este software liber, publicat sub [GNU Affero General Public License v3.0](LICENSE)
(`AGPL-3.0-only`), cu termeni suplimentari conform secțiunii 7(b) — vezi [NOTICE](NOTICE):

- **Atribuire.** Copiile și versiunile modificate păstrează în codul sursă și în documentație mențiunea
  „Bazat pe SeVinde — [https://sevinde.app](https://sevinde.app)”, inclusiv linkul.
- **Atribuire în interfață.** Orice versiune cu interfață pentru utilizatori (inclusiv folosită de la
  distanță, prin rețea) afișează mențiunea, cu link funcțional, într-un loc ușor accesibil. Aici: subsolul barei
  laterale și pagina de login, pe web și în desktop (`src/components/LegalNotice.tsx`).
- **Cod sursă.** Cine modifică programul și îl oferă utilizatorilor prin rețea le pune la dispoziție
  gratuit codul sursă complet al versiunii modificate, sub aceeași licență (secțiunea 13).

Acesta e doar un rezumat; textul în engleză din [NOTICE](NOTICE) și [LICENSE](LICENSE) prevalează.

**Bazat pe SeVinde — [https://sevinde.app](https://sevinde.app)**
