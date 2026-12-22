import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.jpg'],
      workbox: {
        // Keep precached app shell lightweight for low-data phones; large photos load on demand
        globIgnores: ['**/home-*.jpg', '**/icon-*.jpg', 'icon.jpg'],
      },
      manifest: {
        name: 'Saffron — Every meal has a window',
        short_name: 'Saffron',
        description: 'Surplus food redistribution inside safe Rescue Windows.',
        theme_color: '#d97706',
        background_color: '#0c0a09',
        display: 'standalone',
        start_url: '/home',
        icons: [
          {
            src: '/icon.jpg',
            sizes: '512x512',
            type: 'image/jpeg',
            purpose: 'any',
          },
        ],
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-supabase': ['@supabase/supabase-js'],
          'vendor-leaflet': ['leaflet'],
          'vendor-icons': ['lucide-react'],
        },
      },
    },
  },
});
