import { Anchor, Text, type TextProps } from '@mantine/core'
import type { MouseEvent, ReactNode } from 'react'

/**
 * Mențiunea de atribuire cerută de licență (AGPL-3.0 + termenii suplimentari din NOTICE, secțiunea 7(b)):
 * „Bazat pe SeVinde — https://sevinde.app” trebuie afișată în interfață, cu link funcțional,
 * în orice versiune (modificată sau nu). Nu o elimina.
 */
export const ATTRIBUTION_URL = 'https://sevinde.app'
export const SOURCE_URL = 'https://github.com/SeVinde/admin'

/** Deschide URL-ul în browserul sistemului (în aplicația desktop, nu în webview). */
async function openInBrowser(url: string) {
  const { openUrl } = await import('@tauri-apps/plugin-opener')
  await openUrl(url)
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  const onClick = __DESKTOP__
    ? (e: MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault()
        void openInBrowser(href)
      }
    : undefined
  return (
    <Anchor href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} inherit>
      {children}
    </Anchor>
  )
}

/**
 * „Bazat pe SeVinde · Cod sursă (AGPL-3.0)”, folosit în bara laterală și pe pagina de login.
 * `stacked` pune linkurile pe rânduri separate (bara laterală e îngustă).
 */
export function LegalNotice({ stacked = false, ...props }: TextProps & { stacked?: boolean }) {
  return (
    <Text size="xs" c="dimmed" {...props}>
      <ExternalLink href={ATTRIBUTION_URL}>Bazat pe SeVinde</ExternalLink>
      {stacked ? <br /> : ' · '}
      <ExternalLink href={SOURCE_URL}>Cod sursă (AGPL-3.0)</ExternalLink>
    </Text>
  )
}
