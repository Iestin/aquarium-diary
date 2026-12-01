import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Relative asset paths so the build also loads inside the Capacitor WebView.
  base: './',
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    // Gives the tests an in-memory IndexedDB, so the real Dexie database code runs under Node.
    setupFiles: ['fake-indexeddb/auto'],
  },
});
