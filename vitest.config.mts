import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
    // Every test encodes real images with sharp.
    testTimeout: 30_000,
  },
});
