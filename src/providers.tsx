import { MantineProvider } from '@mantine/core'
import { DatesProvider } from '@mantine/dates'
import { ModalsProvider } from '@mantine/modals'
import { Notifications } from '@mantine/notifications'
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import 'dayjs/locale/ro'
import { lazy, Suspense, useState, type ReactNode } from 'react'
import { createQueryClient } from './lib/queryClient'
import { AuthProvider } from './auth/AuthProvider'
import { cssVariablesResolver, theme } from './theme'

dayjs.locale('ro')

// Doar în aplicația desktop (Tauri); pe web nu se include în bundle.
const DesktopUpdater = __DESKTOP__ ? lazy(() => import('./desktop/DesktopUpdater')) : null

export function AppProviders({ children, queryClient }: { children: ReactNode; queryClient?: QueryClient }) {
  const [client] = useState(() => queryClient ?? createQueryClient())
  return (
    <QueryClientProvider client={client}>
      <MantineProvider theme={theme} cssVariablesResolver={cssVariablesResolver} defaultColorScheme="light">
        <DatesProvider settings={{ locale: 'ro', firstDayOfWeek: 1 }}>
          <ModalsProvider labels={{ confirm: 'Confirmă', cancel: 'Anulează' }}>
            <Notifications position="top-right" />
            {DesktopUpdater && (
              <Suspense fallback={null}>
                <DesktopUpdater />
              </Suspense>
            )}
            <AuthProvider>{children}</AuthProvider>
          </ModalsProvider>
        </DatesProvider>
      </MantineProvider>
    </QueryClientProvider>
  )
}
