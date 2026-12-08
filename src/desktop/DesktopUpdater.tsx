import { Button, Group, Stack, Text } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { IconDownload } from '@tabler/icons-react'
import { relaunch } from '@tauri-apps/plugin-process'
import { check, type Update } from '@tauri-apps/plugin-updater'
import { useEffect } from 'react'

/** Prima verificare la câteva secunde după pornire, apoi la fiecare 30 de minute. */
const FIRST_CHECK_MS = 5_000
const CHECK_INTERVAL_MS = 30 * 60_000
const NOTIFICATION_ID = 'sevinde-desktop-update'

/**
 * Actualizare automată în aplicația desktop: verifică `latest.json` din ultimul GitHub Release
 * (vezi plugins.updater în src-tauri/tauri.conf.json), descarcă în fundal versiunea nouă și
 * afișează o notificare „Repornește acum” / „Mai târziu”. „Mai târziu” o reafișează la verificarea
 * următoare, fără să o descarce din nou. Se încarcă doar în build-ul desktop (import dinamic).
 */
export default function DesktopUpdater() {
  useEffect(() => {
    let disposed = false
    let busy = false
    let ready: Update | null = null

    const showReady = (update: Update) => {
      notifications.hide(NOTIFICATION_ID)
      notifications.show({
        id: NOTIFICATION_ID,
        color: 'brand',
        icon: <IconDownload size={18} />,
        autoClose: false,
        withCloseButton: true,
        title: 'Actualizare disponibilă',
        message: (
          <Stack gap="xs" mt={4}>
            <Text size="sm">Versiunea {update.version} a fost descărcată.</Text>
            <Group gap="xs">
              <Button size="xs" onClick={() => void restart(update)}>
                Repornește acum
              </Button>
              <Button size="xs" variant="default" onClick={() => notifications.hide(NOTIFICATION_ID)}>
                Mai târziu
              </Button>
            </Group>
          </Stack>
        ),
      })
    }

    const restart = async (update: Update) => {
      notifications.update({
        id: NOTIFICATION_ID,
        loading: true,
        autoClose: false,
        withCloseButton: false,
        title: 'Se instalează actualizarea…',
        message: `Aplicația repornește cu versiunea ${update.version}.`,
      })
      try {
        await update.install()
        await relaunch()
      } catch (err) {
        console.error('[updater] instalarea a eșuat', err)
        notifications.update({
          id: NOTIFICATION_ID,
          loading: false,
          color: 'red',
          autoClose: false,
          withCloseButton: true,
          title: 'Actualizarea nu a putut fi instalată',
          message: err instanceof Error ? err.message : String(err),
        })
      }
    }

    const run = async () => {
      if (busy || disposed) return
      busy = true
      try {
        const update = await check()
        if (disposed) return
        if (update && update.version !== ready?.version) {
          await update.download()
          if (ready) void ready.close().catch(() => {})
          ready = update
        } else if (update) {
          // Aceeași versiune e deja descărcată: refolosim descărcarea existentă.
          void update.close().catch(() => {})
        }
        if (ready && !disposed) showReady(ready)
      } catch (err) {
        // Fără internet / release incomplet: încercăm din nou la următorul interval.
        console.warn('[updater] verificarea actualizărilor a eșuat', err)
      } finally {
        busy = false
      }
    }

    const first = window.setTimeout(() => void run(), FIRST_CHECK_MS)
    const timer = window.setInterval(() => void run(), CHECK_INTERVAL_MS)
    return () => {
      disposed = true
      window.clearTimeout(first)
      window.clearInterval(timer)
    }
  }, [])

  return null
}
