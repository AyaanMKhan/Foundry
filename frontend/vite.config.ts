import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Same /api routing as vercel.json when running Vite on its own
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
})
