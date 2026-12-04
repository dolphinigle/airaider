import { chromium } from '../../v5/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = readdirSync(cache).filter(dir => dir.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(dir => join(cache, dir, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync);
const browser = await chromium.launch({ executablePath: shell });
try {
  const context = await browser.newContext();
  await context.route(url => url.pathname.startsWith('/ai/'), route => route.abort());
  await context.addInitScript(() => localStorage.setItem('airaider.v5.ai', 'off'));
  const page = await context.newPage();
  const origin = process.argv[2] ?? 'http://127.0.0.1:5299';
  await page.goto(new URL('/room-probe.html', origin).href, { waitUntil: 'domcontentloaded', timeout: 60000 });
  const dir = process.argv[3] ?? 'ruins/bandits';
  const slug = process.argv[4] ?? 'rooftop-lookout';
  const state = process.argv[5];
  const result = await page.evaluate(async ({ dir, slug, state }) => {
    const { curioSrc, roomSrc } = await import('/src/web/stage/assets.ts');
    const { loadImage } = await import('/src/web/stage/room.ts');
    const originalUrl = state ? curioSrc({ dir }, slug, state) : roomSrc({ dir }, slug);
    const oldPath = originalUrl.replace(/\.webp$/, '.png');
    const types = [];
    const render = async (path, background) => {
      const response = await fetch(path);
      types.push([path, response.status, response.headers.get('content-type')]);
      const image = await loadImage(path);
      if (!image) throw Error(`Browser could not load ${path}`);
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d');
      if (background) {
        context.fillStyle = background;
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      return { width: canvas.width, height: canvas.height, pixels };
    };
    const legacy = await render(oldPath);
    const modernPath = oldPath.replace(/\.png$/, '.webp');
    const originalPath = oldPath.replace(/\.png$/, '-original.png');
    const modern = await render(modernPath);
    const original = await render(originalPath);
    const diff = (left, right) => {
      let max = 0;
      let alpha = 0;
      let opaque = 0;
      let changed = 0;
      for (let i = 0; i < left.pixels.length; i++) {
        const delta = Math.abs(left.pixels[i] - right.pixels[i]);
        if (delta) changed++;
        max = Math.max(max, delta);
        if (i % 4 === 3) alpha = Math.max(alpha, delta);
        if (left.pixels[i - i % 4 + 3] === 255) opaque = Math.max(opaque, delta);
      }
      if (left.width !== right.width || left.height !== right.height) throw Error('Dimensions changed');
      return { max, alpha, opaque, changed };
    };
    const black = diff(await render(modernPath, '#000000'), await render(originalPath, '#000000'));
    const white = diff(await render(modernPath, '#ffffff'), await render(originalPath, '#ffffff'));
    return { alias: diff(legacy, modern), png: diff(modern, original), black, white, types };
  }, { dir, slug, state });
  console.log(JSON.stringify(result));
  assert.equal(result.alias.max, 0);
  assert.equal(result.png.alpha, 0);
  assert.equal(result.png.opaque, 0);
  assert.ok(result.black.max <= 1 && result.white.max <= 1);
  assert.equal(result.types[1][2], 'image/webp');
} finally {
  await browser.close();
}
