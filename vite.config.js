import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/claude': {
        target: 'https://api.anthropic.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/claude/, '')
      },
      '/api/google-fit': {
        target: 'https://www.googleapis.com/fitness/v1',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/google-fit/, '')
      },
      '/api/google-roads': {
        target: 'https://roads.googleapis.com/v1',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/google-roads/, '')
      }
    }
  }
})
