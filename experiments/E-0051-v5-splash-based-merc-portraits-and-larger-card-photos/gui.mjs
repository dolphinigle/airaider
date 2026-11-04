// Offline GUI check. Test server: AI_PROXY_PORT=5198 npx vite --port 5199 --strictPort (from v5/).
// Like v5/test/gui/week.mjs: block model requests and set the saved AI preference to off.
import assert from 'node:assert/strict';
import { chromium } from '../../v5/node_modules/playwright/index.mjs';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raw = fileURLToPath(new URL('./raw/', import.meta.url));
mkdirSync(raw, { recursive: true });
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync);
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: shell }); }
try {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 1000 } });
  await ctx.route(u => u.pathname.startsWith('/ai/'), r => r.request().url().endsWith('/ping')
    ? r.fulfill({ json: { ok: true, providers: { luna: true, sonnet: true, haiku: true, 'codex-luna': true, 'codex-sol': true } } }) : r.abort());
  await ctx.addInitScript(() => localStorage.setItem('airaider.v5.ai', 'off'));
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('http://localhost:5199');
  await page.fill('input.seed', '135496');
  await page.getByRole('button', { name: 'New game', exact: true }).click();
  await page.waitForSelector('.qcard');
  assert.equal(await page.locator('.pick').count(), 3);
  assert.equal(await page.locator('.pick .face.big').first().evaluate(n => n.getBoundingClientRect().width), 88);
  assert.equal(await page.locator('.pick').first().locator('.work-skills .battle-skill').count(), 2);
  assert.equal(await page.locator('.pick .face').first().getAttribute('src'), 'img/units/wolfkin-man/two-handed-face.webp');
  for (const mode of ['codex-luna', 'codex-sol']) assert.equal(await page.locator(`select[aria-label="AI text"] option[value="${mode}"]`).count(), 1);
  const checkColumns = async () => {
    const layout = await page.locator('.work-skills').evaluateAll(nodes => nodes.map(n => ({
      columns: getComputedStyle(n).gridTemplateColumns.split(' ').length,
      overflow: n.scrollWidth > n.clientWidth + 1,
    })));
    assert(layout.every(x => x.columns === 2 && !x.overflow), JSON.stringify(layout));
  };
  await checkColumns();
  await page.locator('.box').filter({ has: page.getByRole('heading', { name: 'Your mercs', exact: true }) }).screenshot({ path: join(raw, 'mercs-desktop.png') });
  await page.setViewportSize({ width: 390, height: 900 });
  await checkColumns();
  await page.locator('.pick').first().screenshot({ path: join(raw, 'merc-mobile.png') });
  await page.locator('.qcard').first().click();
  await page.getByRole('button', { name: 'Fill the squad', exact: true }).click();
  assert.equal(await page.locator('.pick.on').count(), 1);
  await checkColumns();
  assert.equal(errors.length, 0, errors.join('\n'));
  console.log('Desktop/mobile: 88px portraits, battle skills included, two skill columns, no skill overflow, squad fill, no page errors.');
} finally { await browser.close(); }
