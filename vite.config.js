import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5000,
    open: true,
    origin: 'http://127.0.0.1:5000',
    proxy: {
      '/resume.pdf': { target: 'http://127.0.0.1:8789', changeOrigin: true },
      '/api': {
        target: 'http://127.0.0.1:8789',
        changeOrigin: true,
        headers: {
          origin: 'http://127.0.0.1:8789',
        },
      },
    },
  },
  preview: {
    host: '0.0.0.0',
    port: 3333,
  },
});