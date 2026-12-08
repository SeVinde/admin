// Generează latest.json (manifestul tauri-plugin-updater) din asset-urile release-ului draft:
// pentru fiecare artefact de update există un `<fișier>.sig` (semnătura minisign) încărcat de tauri-action.
// Rulează în workflow-ul Desktop, după build-urile pe toate platformele. Scrie JSON-ul la stdout.
// Env: GH_TOKEN, GH_REPO (owner/repo), RELEASE_ID.

const { GH_TOKEN, GH_REPO, RELEASE_ID } = process.env
if (!GH_TOKEN || !GH_REPO || !RELEASE_ID) throw new Error('Lipsesc GH_TOKEN / GH_REPO / RELEASE_ID')

const api = async (path, accept = 'application/vnd.github+json') => {
  const res = await fetch(`https://api.github.com/repos/${GH_REPO}${path}`, {
    headers: { Authorization: `Bearer ${GH_TOKEN}`, Accept: accept, 'X-GitHub-Api-Version': '2022-11-28' },
  })
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`)
  return accept.includes('json') ? res.json() : res.text()
}

const release = await api(`/releases/${RELEASE_ID}`)
const assets = []
for (let page = 1; ; page++) {
  const batch = await api(`/releases/${RELEASE_ID}/assets?per_page=100&page=${page}`)
  assets.push(...batch)
  if (batch.length < 100) break
}
const version = release.tag_name.replace(/^v/, '')
const byName = new Map(assets.map((a) => [a.name, a]))

// Platformele updater-ului: `{os}-{arch}` (implicit) și `{os}-{arch}-{installer}` (după cum a fost instalat).
function platformsFor(name) {
  if (name.endsWith('.app.tar.gz')) {
    if (/aarch64|arm64/.test(name)) return ['darwin-aarch64', 'darwin-aarch64-app']
    if (/x64|x86_64/.test(name)) return ['darwin-x86_64', 'darwin-x86_64-app']
    if (/universal/.test(name)) return ['darwin-aarch64', 'darwin-x86_64', 'darwin-aarch64-app', 'darwin-x86_64-app']
  }
  if (name.endsWith('.AppImage')) return ['linux-x86_64', 'linux-x86_64-appimage']
  if (name.endsWith('.deb')) return ['linux-x86_64-deb']
  if (name.endsWith('.rpm')) return ['linux-x86_64-rpm']
  if (name.endsWith('-setup.exe')) return ['windows-x86_64', 'windows-x86_64-nsis']
  if (name.endsWith('.msi')) return ['windows-x86_64-msi']
  return []
}

const platforms = {}
for (const sig of assets.filter((a) => a.name.endsWith('.sig'))) {
  const name = sig.name.slice(0, -'.sig'.length)
  if (!byName.has(name)) continue
  const keys = platformsFor(name)
  if (!keys.length) continue
  const signature = (await api(`/releases/assets/${sig.id}`, 'application/octet-stream')).trim()
  const url = `https://github.com/${GH_REPO}/releases/download/${release.tag_name}/${encodeURIComponent(name)}`
  for (const key of keys) platforms[key] = { signature, url }
}

for (const required of ['darwin-aarch64', 'darwin-x86_64', 'linux-x86_64', 'windows-x86_64']) {
  if (!platforms[required]) throw new Error(`latest.json: lipsește platforma ${required}`)
}

const manifest = {
  version,
  notes: `SeVinde Admin ${version}`,
  pub_date: new Date().toISOString(),
  platforms,
}
process.stdout.write(JSON.stringify(manifest, null, 2) + '\n')
