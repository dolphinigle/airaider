// Same AI-off / route-blocking header as v5/test/gui/week.mjs; only agent Vite 5199.
import { chromium } from '../../v5/node_modules/playwright/index.mjs';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse().map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser; try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: shell }); }
const raw = new URL('./raw/', import.meta.url); mkdirSync(raw, { recursive: true });
const results = [];
for (const [width, count] of [[1920,3], [1366,3], [390,3], [1366,1]]) {
  const ctx = await browser.newContext({ viewport: { width, height: width === 1366 ? 900 : 1080 } });
  await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
  const state = readFileSync(new URL(`run-${count}.json`, raw), 'utf8');
  await ctx.addInitScript(({ state }) => { localStorage.setItem('airaider.v5.ai', 'off'); localStorage.setItem('airaider.v5.save', state); localStorage.setItem('airaider.v5.prefs', JSON.stringify({ seed:179772, speed:4 })); }, { state });
  const page = await ctx.newPage(), errors=[];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('http://localhost:5199');
  await page.getByRole('button', { name: /^Continue/ }).click();
  const before = page.locator('.qspeech'); await before.waitFor();
  const bounds = await before.evaluate(el => {
    const b=el.getBoundingClientRect(), s=el.closest('.qstage').getBoundingClientRect();
    return { left:b.left, right:b.right, top:b.top, bottom:b.bottom, stage:{left:s.left,right:s.right,top:s.top,bottom:s.bottom}, text:el.textContent, speaker:el.parentElement.querySelector('.aname').textContent };
  });
  await page.screenshot({path:new URL(`before-${width}-${count}.png`,raw).pathname});
  assert.ok(bounds.left >= bounds.stage.left && bounds.right <= bounds.stage.right, JSON.stringify(bounds));
  assert.ok(bounds.top >= bounds.stage.top && bounds.bottom <= bounds.stage.bottom, JSON.stringify(bounds));
  await page.locator('.qspeech', {hasText:'Ouch!'}).waitFor({timeout:30000});
  await page.screenshot({path:new URL(`after-${width}-${count}.png`,raw).pathname});
  const afterFits = await page.locator('.qspeech').evaluate(el => { const b=el.getBoundingClientRect(), a=el.closest('.qstage').getBoundingClientRect(); return b.left>=a.left && b.right<=a.right && b.top>=a.top && b.bottom<=a.bottom; });
  assert.ok(afterFits);
  assert.equal(await page.locator('.banner').isVisible(), false);
  if(count===3) await page.locator('.qspeech', {hasText:"You'll live."}).waitFor({timeout:10000});
  await page.getByRole('button',{name:'See the reward ▸'}).waitFor({timeout:10000});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.deepEqual(errors,[]);
  results.push({width,count,bounds,errors}); await ctx.close();
}
writeFileSync(new URL('gui-checks.json',raw),JSON.stringify(results,null,2));
await browser.close(); console.log(JSON.stringify(results,null,2));
