import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    testTimeout: 15000,
    alias: {
      '@': path.resolve(__dirname, './src'),
      'bun:test': 'vitest',
    },
  },
});
