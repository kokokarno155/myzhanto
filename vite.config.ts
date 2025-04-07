import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        client: path.resolve(__dirname, 'index.html'),
        server: path.resolve(__dirname, 'src/server.tsx')
      }
    },
    ssr: true,
  },
  ssr: {
    noExternal: ['react-router-dom']
  },
  server: {
    port: 3000
  }
})