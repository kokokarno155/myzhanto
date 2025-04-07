import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist/client',
    manifest: true,
    rollupOptions: {
      input: {
        client: path.resolve(__dirname, 'src/client.tsx')
      }
    },
    ssr: 'src/entry-server.tsx'
  },
  ssr: {
    noExternal: ['react-router-dom']
  },
  server: {
    port: 3000
  }
});
