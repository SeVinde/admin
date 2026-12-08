/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Ținta proxy-ului se poate suprascrie: API_PROXY_TARGET=http://localhost:9000 npm run dev
const apiTarget = process.env.API_PROXY_TARGET ?? 'http://localhost:8080'

// Serverul SeVinde folosit implicit de aplicația desktop (Tauri); se schimbă la build cu VITE_API_BASE_URL.
const DEFAULT_DESKTOP_API = 'https://sevinde.krakiun.com'

// Web (implicit): build servit de backend la /admin (ADMIN_DIR); în dev /api → backend :8080.
// Desktop (`--mode desktop`, folosit de Tauri): base „/”, ieșire în dist-desktop/, API cu URL absolut.
export default defineConfig(({ mode }) => {
  const desktop = mode === 'desktop'
  const apiOrigin = desktop ? (process.env.VITE_API_BASE_URL || DEFAULT_DESKTOP_API).replace(/\/+$/, '') : ''
  return {
    base: desktop ? '/' : '/admin/',
    plugins: [react()],
    define: {
      __DESKTOP__: JSON.stringify(desktop),
      __API_ORIGIN__: JSON.stringify(apiOrigin),
    },
    clearScreen: false,
    server: desktop
      ? { port: 1420, strictPort: true }
      : {
          port: 5173,
          proxy: {
            '/api': { target: apiTarget, changeOrigin: true },
            '/uploads': { target: apiTarget, changeOrigin: true },
          },
        },
    build: {
      outDir: desktop ? 'dist-desktop' : 'dist',
      chunkSizeWarningLimit: 900,
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
      css: false,
    },
  }
})
