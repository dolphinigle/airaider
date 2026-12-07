// E-0469 Built check (D-1103 point 1199): the board, each poster, each side-quest ticket and one faction poster opened wide, from built-save.ts's save,
// with a DOM check (ribbon name cut? seal or tack over text?). AI off, /ai/ aborted. Copy into v5/ to run: node .x.mjs --save <save.json> --out <dir> --url http://localhost:<port>/
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const SAVE = arg('--save'), OUT = arg('--out', '.'), URL = arg('--url', 'http://localhost:5489/');
mkdirSync(OUT, { recursive: true });
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(SAVE, 'utf8'));
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForTimeout(1500);
for (let k = 0; k < 4 && !(await page.locator('[data-testid="poster"]').count()); k++) { // the week's paper and other overlays come first
  for (const b of ['Begin the week', 'Continue', '← Back']) { const x = page.locator(`button:has-text("${b}")`); if (await x.count()) { await x.first().click().catch(() => {}); break; } }
  await page.waitForTimeout(800);
}
await page.screenshot({ path: join(OUT, 'first.png') });
await page.waitForSelector('[data-testid="poster"]', { timeout: 15000 });
await page.waitForTimeout(1200);
for (let k = 0; k < 8; k++) {
  if (await page.locator('.k-modal-layer button:has-text("Begin")').count()) await page.locator('.k-modal-layer button:has-text("Begin")').first().click({ timeout: 3000 }).catch(() => {});
  else if (await page.locator('.k-modal-layer').count()) await page.keyboard.press('Escape');
  else if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click({ timeout: 3000 }).catch(() => {});
  else if (!(await page.locator('[data-testid="poster"]').count()) && await page.locator('[data-door="board"] button').count()) await page.locator('[data-door="board"] button').first().click({ timeout: 3000 }).catch(() => {});
  else if (await page.locator('[data-testid="poster"]').count()) { await page.waitForTimeout(1500); if (!(await page.locator('.k-modal-layer, [data-testid="paper"]').count())) break; }
  await page.waitForTimeout(900);
}
for (const b of ['Close', 'OK', 'Got it']) { const x = page.locator(`[role="dialog"] button:has-text("${b}")`); if (await x.count()) await x.first().click().catch(() => {}); }
await page.waitForTimeout(600);
console.log('text', (await page.locator('body').innerText()).slice(0, 600).replace(/\s+/g, ' '), 'posters now', await page.locator('[data-testid="poster"]').count());
console.log('dialogs', await page.locator('[role="dialog"]').count());
await page.screenshot({ path: join(OUT, 'board.png') });
const geo = await page.evaluate(() => {
  const r = e => e.getBoundingClientRect(), hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  const out = [];
  for (const card of document.querySelectorAll('[data-testid="poster"], [data-testid="fetch"]')) {
    const name = card.querySelector('[data-testid="faction-name"]'), wax = card.querySelector('.qb-wax'), tack = card.querySelector('.qb-tack');
    const texts = [...card.querySelectorAll('.qb-title, .qb-fac, .qb-where, .fq-who, .fq-left, .fq-tag, .fq-new, .qb-dpill, .qb-flag, [data-testid="faction-name"], .qb-ribbon, .qb-mine, .qb-medal')];
    const over = m => m ? texts.filter(t => hit(r(m), r(t))).map(t => t.className || t.dataset.testid) : [];
    out.push({ kind: card.dataset.testid, fac: name?.textContent ?? '-', cut: name ? name.scrollWidth > name.clientWidth : false, waxOver: over(wax), tackOver: over(tack),
      rib: card.querySelector('.qb-fribbon') ? [r(card.querySelector('.qb-fribbon')).top - r(card).top, r(card.querySelector('.qb-fribbon')).height].map(Math.round) : null, txt: card.querySelector('.qb-title, .fq-head') ? Math.round(r(card.querySelector('.qb-title, .fq-head')).top - r(card).top) : null, waxBox: wax ? [r(wax).top - r(card).top, r(card).right - r(wax).right].map(Math.round) : null, newBox: card.querySelector('.fq-new') && wax ? [r(card.querySelector('.fq-new')).right, r(wax).left].map(Math.round) : null, imgOk: [wax, tack].filter(Boolean).every(i => i.naturalWidth > 0) });
  }
  const st = document.querySelector('.fq-strip'), par = st?.parentElement, hole = document.querySelector('.qb-hole');
  out.push({ strip: st ? [r(st).top, r(st).bottom].map(Math.round) : null, parent: par ? [par.className, r(par).top, r(par).bottom].map(x => typeof x === 'number' ? Math.round(x) : x) : null, hole: hole ? [r(hole).top, r(hole).bottom].map(Math.round) : null, scroll: [document.documentElement.scrollHeight, innerHeight] });
  return out;
});
console.log(JSON.stringify(geo));
const posters = page.locator('[data-testid="poster"]');
const n = await posters.count();
for (let i = 0; i < n; i++) {
  const p = posters.nth(i), fac = await p.locator('[data-testid="faction-name"]').count();
  await p.screenshot({ path: join(OUT, `poster-${i + 1}${fac ? '-faction' : ''}.png`) });
}
const fetch = page.locator('[data-testid="fetch-strip"]').first();
if (await fetch.count()) await fetch.screenshot({ path: join(OUT, 'side-quests.png') }).catch(e => console.log('side shot failed', String(e).slice(0, 100)));
const t = page.locator('[data-testid="fetch"]'), tn = await t.count();
for (let i = 0; i < tn; i++) { const x = t.nth(i), f = await x.locator('[data-testid="faction-band"]').getAttribute('data-faction').catch(() => null); await x.screenshot({ path: join(OUT, `ticket-${i + 1}-${f ?? 'plain'}.png`) }).catch(() => {}); }
console.log('posters', n, 'tickets', tn, 'ribbons', await page.locator('[data-testid="faction-band"]').count());
console.log(await page.locator('[data-testid="faction-band"]').evaluateAll(xs => xs.map(x => x.getAttribute('data-faction') + ':' + x.textContent)).catch(() => ''));
const fp = page.locator('[data-testid="poster"]:has([data-testid="faction-band"])').first();
if (await fp.count()) {
  await fp.click(); await page.waitForTimeout(1500);
  const w = page.locator('.qb-poster.wide').first();
  if (await w.count()) {
    await w.screenshot({ path: join(OUT, 'wide-faction.png') });
    console.log('wide', JSON.stringify(await w.evaluate(card => { const r = e => e.getBoundingClientRect(); const rib = card.querySelector('.qb-fribbon'), wax = card.querySelector('.qb-wax'), t = card.querySelector('.qb-text');
      return { rib: rib && [r(rib).top - r(card).top, r(rib).height, r(rib).width], wax: wax && [r(wax).top - r(card).top, r(card).right - r(wax).right, r(wax).bottom - r(card).top], text: t && [r(t).top - r(card).top, r(t).left - r(card).left, r(t).right - r(card).left], title: card.querySelector('.qb-title') && [r(card.querySelector('.qb-title')).top - r(card).top, r(card.querySelector('.qb-title')).right - r(card).left], cardW: r(card).width }; })));
  }
}
await browser.close();
