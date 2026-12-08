import { getVersion } from '@tauri-apps/api/app'
import { useEffect, useState } from 'react'

/** Versiunea aplicației desktop (din tauri.conf.json, setată de CI la fiecare build). */
export default function AppVersion() {
  const [version, setVersion] = useState<string | null>(null)
  useEffect(() => {
    getVersion().then(setVersion, () => setVersion(null))
  }, [])
  return <>{version ? `v${version}` : ''}</>
}
