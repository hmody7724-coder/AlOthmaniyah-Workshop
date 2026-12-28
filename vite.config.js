import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    target: ['es2020', 'chrome80'],
    chunkSizeWarningLimit: 1200
  },
  server: {
    host: true,
    port: 5173
  }
});
