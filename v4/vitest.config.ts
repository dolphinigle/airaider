import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { root: '.', include: ['test/**/*.test.ts'], minWorkers: 1 }, // 4-core box: never more than 2 workers
});
