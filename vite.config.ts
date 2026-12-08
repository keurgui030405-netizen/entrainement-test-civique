import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import fs from 'fs'

const certificateKeyPath = path.resolve(__dirname, 'localhost+2-key.pem')
const certificatePath = path.resolve(__dirname, 'localhost+2.pem')
const hasCertificates = fs.existsSync(certificateKeyPath) && fs.existsSync(certificatePath)
const useHttps = process.env.CIVIC_DEV_HTTPS !== 'false' && hasCertificates
const allowTunnelHost = process.env.CIVIC_DEV_TUNNEL === 'true'
const httpsConfig = useHttps
  ? {
      key: fs.readFileSync(certificateKeyPath),
      cert: fs.readFileSync(certificatePath),
    }
  : undefined

function figmaAssetResolver() {
  return {
    name: 'figma-asset-resolver',
    resolveId(id: string) {
      if (id.startsWith('figma:asset/')) {
        const filename = id.replace('figma:asset/', '')
        return path.resolve(__dirname, 'src/assets', filename)
      }
    },
  }
}

export default defineConfig({
  plugins: [
    figmaAssetResolver(),

    react(),

    tailwindcss(),

    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'maskable-icon-512x512.png'],

      devOptions: {
        enabled: true,
        type: 'module',
      },

      manifest: {
        id: '/',
        name: 'Civic Exam Prep',
        short_name: 'Civic Prep',
        description:
          'Application mobile-first pour preparer l examen civique francais avec quiz, progression et acces hors ligne.',
        lang: 'fr',
        dir: 'ltr',
        theme_color: '#0f766e',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '.',
        scope: '.',
        categories: ['education', 'productivity'],

        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: '/maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],

        screenshots: [
          {
            src: '/screenshots/desktop-wide.png',
            sizes: '1280x720',
            type: 'image/png',
            form_factor: 'wide',
            label: 'Tableau de bord desktop de Civic Exam Prep',
          },
          {
            src: '/screenshots/mobile.png',
            sizes: '390x844',
            type: 'image/png',
            label: 'Accueil mobile de Civic Exam Prep',
          },
        ],
      },

      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff,woff2,json,webmanifest}'],
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: false,
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'pages',
              networkTimeoutSeconds: 3,
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 7,
              },
            },
          },
          {
            urlPattern: ({ request }) => ['style', 'script', 'worker'].includes(request.destination),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'static-resources',
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
          {
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'images',
              expiration: {
                maxEntries: 80,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
          {
            urlPattern: ({ request }) => request.destination === 'font',
            handler: 'CacheFirst',
            options: {
              cacheName: 'fonts',
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
            },
          },
        ],
      },
    }),
  ],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

   server: {
    ...(httpsConfig ? { https: httpsConfig } : {}),
    ...(allowTunnelHost ? { allowedHosts: true } : {}),
    host: true,
  },

  preview: {
    host: true,
    ...(httpsConfig ? { https: httpsConfig } : {}),
    ...(allowTunnelHost ? { allowedHosts: true } : {}),
  },

  assetsInclude: ['**/*.svg', '**/*.csv'],
})
