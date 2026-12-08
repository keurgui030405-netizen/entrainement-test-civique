import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  server: {
  allowedHosts: ['instrumentation-among-below-formats.trycloudflare.com'],
  host: true,
},
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'node',
    clearMocks: true,
  },
});
