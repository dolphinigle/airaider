// E-0214 GUI look: the relic Type pictures in the relic slots (a building's, a merc's room and equipped slots: empty, ghost, locked
// and filled), the forge's Type picks and the Stock relic card. Built from v5/test/gui/forge-save.ts's save (seed 11, the Smithy
// built, building relic slots open, a loose relic of the Work Yard's Type): variant A as it is, variant B with that relic placed in
// the Work Yard and a relic of the first merc's equipped Type on that merc. AI off, the /ai/ routes aborted; the test Vite only:
//   (cd v5 && AI_PROXY_PORT=5198 npx vite --port 5199 --strictPort &)   then   node gui.mjs <forge-save.json>
import { chromium } from '../../v5/node_modules/playwright/index.mjs';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const here = new URL('.', import.meta.url).pathname, OUT = join(here, 'samples');
const base = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const variant = (filled, screen) => {
  const s = structuredClone(base);
  s.screen = screen; s.phase = 'plan';
  if (filled) {
    s.roster.relics.find(r => r.id === 'r900').slot = { kind: 'building', building: 'Work Yard' };
    const m = s.roster.mercs[0];
    s.roster.relics.push({ id: 'r901', name: 'Oiled Brigand Harness', type: m.equipAsk[0], star: 3, level: 6, craftsmanship: 3.5,
      qualities: [{ group: 'Attribute', value: 'STR', star: 3 }], traits: [], slot: { kind: 'equip', unit: m.id }, text: 'Worn smooth.' });
  }
  return JSON.stringify(s);
};
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse().map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser; try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: shell }); }
const errors = [], bad = [];
async function open(save) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
  await ctx.addInitScript(sv => { try { localStorage.setItem('airaider.v5.ai', 'off'); if (!sessionStorage.getItem('e214')) { localStorage.setItem('airaider.v5.save', sv); sessionStorage.setItem('e214', '1'); } } catch { /* */ } }, save);
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e)));
  page.on('response', r => { if (r.url().includes('/img/relics/') && r.status() >= 400) bad.push(r.url()); });
  await page.goto('http://localhost:5199/');
  await page.locator('button:has-text("Continue")').first().click();
  await page.waitForTimeout(900);
  return { page, ctx };
}
const imgs = page => page.evaluate(() => [...document.querySelectorAll('img')].filter(i => i.src.includes('/img/relics/')).map(i => `${i.src.split('/img/relics/')[1]} ${i.complete && i.naturalWidth > 0 ? 'ok' : 'BROKEN'} ${Math.round(i.getBoundingClientRect().width)}px op ${getComputedStyle(i).opacity}`));
const m0 = base.roster.mercs[0].id;
for (const [tag, filled, screen, el] of [
  ['building-empty', false, { name: 'building', id: 'Work Yard', from: 'base' }, '[data-testid="relic-socket"]'],
  ['building-filled', true, { name: 'building', id: 'Work Yard', from: 'base' }, '[data-testid="relic-socket"]'],
  ['building-ghost', false, { name: 'building', id: 'Smithy', from: 'base' }, '[data-testid="relic-socket"]'],
  ['merc-empty', false, { name: 'merc', id: m0, from: 'base' }, '.mc-relics'],
  ['merc-filled', true, { name: 'merc', id: m0, from: 'base' }, '.mc-relics'],
  ['forge', false, { name: 'forge', from: 'base' }, null],
  ['stock', true, { name: 'stock', from: 'base' }, null],
]) {
  const { page, ctx } = await open(variant(filled, screen));
  if (tag === 'forge') { await page.locator('[data-testid="forge-mat"]').first().click(); await page.waitForTimeout(400); }
  if (tag === 'stock') { const t = page.locator('button[role="tab"]:has-text("Relics")'); if (await t.count()) { await t.first().click(); await page.waitForTimeout(300); } }
  await page.screenshot({ path: join(OUT, `gui-${tag}.png`) });
  if (el && await page.locator(el).count()) {
    const box = await page.locator(el).first().boundingBox();
    await page.screenshot({ path: join(OUT, `gui-${tag}-zoom.png`), clip: { x: Math.max(0, box.x - 40), y: Math.max(0, box.y - 30), width: box.width + 80, height: box.height + 60 } });
  }
  console.log(tag, JSON.stringify(await imgs(page)));
  await ctx.close();
}
console.log(JSON.stringify({ errors, bad }));
await browser.close();
