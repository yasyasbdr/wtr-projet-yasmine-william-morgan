import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      // '@/session' désigne src/session.ts, quel que soit le dossier du fichier qui l'importe
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // Vite transmet ces adresses à l'API
    proxy: {
      '/api': 'http://localhost:3333',
      // ws: true transmet l'Upgrade WebSocket 
      '/socket.io': { target: 'http://localhost:3333', ws: true },
    },
  },
})
