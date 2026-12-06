// E-0465 GUI check (D-1103 points 1140, 1141): loads gui-save.ts's game on its week report and checks in code that the thrall's
// comment shows with its face, then opens the thrall's card, reads its Disposition line and changes it with the pencil (Defiant).
//   AI_PROXY_PORT=5197 npx vite --port 5198 --strictPort &   then   node ../<E-0465>/gui.mjs --save /tmp/e0465-save.json (from v5/)
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', 'http://localhost:5198/'), SAVE = arg('--save');
const OUT = join(dirname(fileURLToPath(import.meta.url)), 'raw');
mkdirSync(OUT, { recursive: true });
const save = readFileSync(SAVE, 'utf8'), game = JSON.parse(save), th = game.roster.thralls.at(-1), fails = [], errors = [];
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
await page.goto(URL, { timeout: 120000 });
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), save);
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForSelector('[data-testid="report-say"]', { timeout: 15000 }).catch(() => fails.push('report: no talk'));
await page.waitForTimeout(500);
for (let i = 0; i < 6 && await page.locator('.rwp-layer').count(); i++) { await page.locator('.rwp-backdrop').first().click({ position: { x: 5, y: 5 } }).catch(() => {}); await page.waitForTimeout(400); } // a reward popup over the report
const say = page.locator(`[data-testid="report-say"][data-unit="${th.id}"]`).first();
if (!(await say.count())) fails.push(`report: no comment from the thrall ${th.id}`);
else {
  const text = await say.locator('.wr-sayb p').textContent();
  const want = game.report.bubbles.find(b => b.unit === th.id).line;
  if (text !== want) fails.push(`report: the thrall shows "${text}", not "${want}"`);
  await say.scrollIntoViewIfNeeded();
  await say.screenshot({ path: join(OUT, 'g01-thrall-comment.png') });
  await page.screenshot({ path: join(OUT, 'g02-report.png') });
}
// the thrall's card: its face opens it (an inline comment sits under its own fact: open from the fact's face then)
const face = page.locator(`[data-card="${th.id}"]`).first();
if (await face.count()) await face.click(); else await page.locator(`.wr-fface, .wr-sayface`).filter({ has: page.locator(`[data-unit="${th.id}"]`) }).first().click().catch(() => fails.push('card: no way to open the thrall'));
await page.waitForSelector('[data-testid="merc-disposition"]', { timeout: 8000 }).catch(() => fails.push('card: no Disposition line'));
const line = page.locator('[data-testid="merc-disposition"]').first();
const before = await line.textContent().catch(() => '');
if (!/Disposition: Docile/.test(before ?? '')) fails.push(`card: shows "${before}", not Docile`);
await line.scrollIntoViewIfNeeded().catch(() => {});
await line.screenshot({ path: join(OUT, 'g03-disposition.png') }).catch(() => {});
await page.locator('[data-testid="edit-disposition"] button').first().click();
await page.locator('[data-testid="editing-disposition"] select').selectOption('Defiant');
await page.locator('[data-testid="editing-disposition"] button').first().click();
await page.mouse.move(5, 5); // off the card's tips
await page.waitForTimeout(600);
const after = await page.locator('[data-testid="merc-disposition"]').first().textContent().catch(() => '');
if (!/Disposition: Defiant/.test(after ?? '')) fails.push(`card: after the edit shows "${after}", not Defiant`);
await page.screenshot({ path: join(OUT, 'g04-card-after-edit.png') });
await page.locator('[data-testid="merc-disposition"]').first().screenshot({ path: join(OUT, 'g05-disposition-after.png') }).catch(() => {});
console.log(`before: ${before} | after: ${after}`);
await browser.close();
if (errors.length) console.log('CONSOLE ERRORS:\n' + errors.join('\n'));
if (fails.length) console.log('FAILED:\n' + fails.join('\n'));
if (errors.length || fails.length) process.exit(1);
console.log('ok: the thrall comments in the report; its card shows its Disposition and the pencil changes it');
