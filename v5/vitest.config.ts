import { defineConfig } from 'vitest/config';

export default defineConfig({
  // D-1103 point 1423 (the designer: "can you remove playthrough tests", "dont run it every time"): the whole play-through files run only
  // with PLAYTHROUGH=1 (test/play.ts gates the single play-through tests in other files)
  test: { root: '.', include: ['test/**/*.test.ts'], exclude: process.env.PLAYTHROUGH ? ['**/node_modules/**'] : ['**/node_modules/**', 'test/integration.test.ts', 'test/policy-winter.test.ts', 'test/need-goods-notes.test.ts'], minWorkers: 1 }, // 4-core box: the npm script runs one fork (--maxWorkers=1)
});
