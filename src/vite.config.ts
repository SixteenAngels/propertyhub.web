import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react({
      // Enable React Fast Refresh
      fastRefresh: true,
      // Include .tsx files
      include: "**/*.{jsx,tsx}",
    }),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/.*\.supabase\.co\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'supabase-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
              },
              cacheKeyWillBeUsed: async ({ request }) => {
                return `${request.url}?${Date.now()}`
              }
            }
          },
          {
            urlPattern: /^https:\/\/maps\.googleapis\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'google-maps-cache',
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 7 // 1 week
              }
            }
          },
          {
            urlPattern: /^https:\/\/api\.paystack\.co\/.*/i,
            handler: 'NetworkOnly',
            options: {
              cacheName: 'paystack-cache'
            }
          }
        ]
      },
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
      manifest: {
        name: 'PropertyHub - Real Estate Marketplace',
        short_name: 'PropertyHub',
        description: 'Modern real estate marketplace for buying, renting, and leasing properties',
        theme_color: '#030213',
        background_color: '#ffffff',
        display: 'standalone',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ],
        shortcuts: [
          {
            name: 'Search Properties',
            short_name: 'Search',
            description: 'Search for properties to rent or buy',
            url: '/?action=search',
            icons: [{ src: '/search-icon.png', sizes: '96x96' }]
          },
          {
            name: 'My Dashboard',
            short_name: 'Dashboard',
            description: 'View your bookings and favorites',
            url: '/?action=dashboard',
            icons: [{ src: '/dashboard-icon.png', sizes: '96x96' }]
          },
          {
            name: 'Chat',
            short_name: 'Chat',
            description: 'Chat with hosts and support',
            url: '/?action=chat',
            icons: [{ src: '/chat-icon.png', sizes: '96x96' }]
          }
        ],
        categories: ['business', 'productivity', 'lifestyle'],
        screenshots: [
          {
            src: '/screenshot-wide.png',
            sizes: '1280x720',
            type: 'image/png',
            form_factor: 'wide',
            label: 'PropertyHub Desktop View'
          },
          {
            src: '/screenshot-narrow.png',
            sizes: '750x1334',
            type: 'image/png',
            form_factor: 'narrow',
            label: 'PropertyHub Mobile View'
          }
        ]
      }
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@/components': path.resolve(__dirname, './components'),
      '@/utils': path.resolve(__dirname, './utils'),
      '@/types': path.resolve(__dirname, './types'),
      '@/hooks': path.resolve(__dirname, './hooks'),
      '@/styles': path.resolve(__dirname, './styles'),
      // Add root-level aliases for better resolution
      'components': path.resolve(__dirname, './components'),
      'utils': path.resolve(__dirname, './utils'),
      'types': path.resolve(__dirname, './types'),
      'hooks': path.resolve(__dirname, './hooks'),
      'styles': path.resolve(__dirname, './styles'),
      'backend': path.resolve(__dirname, './backend'),
    }
  },
  server: {
    port: 5173,
    host: true,
    strictPort: true
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    target: 'esnext',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          supabase: ['@supabase/supabase-js'],
          ui: ['lucide-react', 'motion'],
          charts: ['recharts']
        }
      },
      external: [],
      // Handle dynamic imports properly
      onwarn(warning, warn) {
        // Suppress warnings about dynamic imports
        if (warning.code === 'DYNAMIC_IMPORT') return;
        if (warning.code === 'CIRCULAR_DEPENDENCY') return;
        warn(warning);
      }
    },
    // Improve build performance
    chunkSizeWarningLimit: 1000,
    // Enable minification
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: false, // Keep console logs for debugging
        drop_debugger: true,
      }
    }
  },
  define: {
    global: 'globalThis',
  },
  // Optimize dependencies
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'lucide-react',
      'motion',
    ],
    exclude: [
      // Exclude problematic packages that should be loaded dynamically
      'react-native-biometrics',
      'react-native-keychain',
      'react-native-device-info',
    ]
  },
  // Handle CommonJS modules properly
  ssr: {
    noExternal: [
      // Force these to be bundled for SSR compatibility
      'motion',
      'lucide-react',
    ]
  }
})