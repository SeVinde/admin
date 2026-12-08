import { convertFileSrc } from '@tauri-apps/api/core'

/** Protocolul înregistrat în src-tauri/src/lib.rs, care servește `/uploads/...` de pe serverul SeVinde. */
const MEDIA_SCHEME = 'sevinde-media'

let mediaBase: string | null = null

/**
 * URL-ul de afișat pentru o imagine de pe server. Pe web rămâne neschimbat.
 * În aplicația desktop, imaginile din `/uploads/` (relative sau de pe serverul SeVinde) trec prin
 * protocolul `sevinde-media://` (descărcate de Rust), independent de regulile de „mixed content” ale webview-ului.
 */
export function mediaSrc(url: string | null | undefined): string | undefined {
  if (!url) return undefined
  if (!__DESKTOP__) return url
  let path: string | null = null
  if (url.startsWith('/uploads/')) path = url
  else if (__API_ORIGIN__ && url.startsWith(`${__API_ORIGIN__}/uploads/`)) path = url.slice(__API_ORIGIN__.length)
  if (!path) return url
  // `sevinde-media://localhost` pe macOS/Linux, `http://sevinde-media.localhost` pe Windows.
  mediaBase ??= convertFileSrc('', MEDIA_SCHEME).replace(/\/+$/, '')
  return mediaBase + path
}
