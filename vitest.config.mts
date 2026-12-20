import { fileURLToPath } from 'url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    // Same as `paths` in tsconfig.json: `ferryassets/core` is the source of libs/core inside the repository.
    alias: { 'ferryassets/core': fileURLToPath(new URL('./libs/core/src/index.ts', import.meta.url)) },
  },
  test: {
    include: ['libs/*/src/**/*.test.ts'],
    environment: 'node',
    // Every test encodes real images with sharp.
    testTimeout: 30_000,
  },
});
