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
    // Vite transmet ces adresses à l'API. Le navigateur ne voit qu'une origine (localhost:5173) :
    // pas besoin de cors() comme sur la slide 15, et le cookie de session part tout seul.
    proxy: {
      '/api': 'http://localhost:3333',
      // ws: true transmet aussi l'Upgrade WebSocket (cours, slide 47)
      '/socket.io': { target: 'http://localhost:3333', ws: true },
    },
  },
})
