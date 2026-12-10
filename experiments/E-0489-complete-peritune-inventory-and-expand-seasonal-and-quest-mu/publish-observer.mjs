// Observe the designer's requested single publish batch in an isolated browser.
import { chromium } from '../../v5/node_modules/playwright/index.mjs';
import { existsSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME });
try {
  const page = await browser.newPage();
  await page.route(u => u.pathname.startsWith('/ai/'), route => route.abort());
  await page.addInitScript(() => localStorage.setItem('airaider.v5.ai', 'off'));
  await page.goto(process.argv[2] ?? 'http://127.0.0.1:5499/', { waitUntil: 'networkidle' });
  let reloads = 0;
  page.on('framenavigated', frame => { if (frame === page.mainFrame()) reloads++; });
  const ready = new URL('./raw/publish-observer-ready', import.meta.url);
  const published = new URL('./raw/published.json', import.meta.url);
  writeFileSync(ready, 'ready\n');
  console.log('Ready to observe the batch.', { reloads });
  const deadline = Date.now() + 120000;
  while (!existsSync(published)) {
    assert(Date.now() < deadline, 'No publish arrived');
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  await page.waitForTimeout(5000);
  await page.waitForLoadState('networkidle');
  // Glob invalidations and the catalog update can settle in different turns.
  // Read a fresh module instance instead of retaining the pre-publish import.
  await page.waitForFunction(async () => {
    const music = await import('/src/web/audio/music.ts?publish_verify=' + Date.now());
    return music.recordings.length === 792;
  }, null, { timeout: 30000, polling: 1000 });
  const recordings = await page.evaluate(async () =>
    (await import('/src/web/audio/music.ts?publish_final=' + Date.now())).recordings.length);
  console.log({ reloads, recordings });
  assert.equal(recordings, 792);
  assert(reloads <= 1, 'More than one full reload during the publish batch');
} finally {
  await browser.close();
}
