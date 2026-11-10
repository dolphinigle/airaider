// GUI check, the forge and the relic assignment (D-0427, D-0426 item 5): loads a save with the Smithy built, building relic slots
// open, three Materials and a loose relic (made with `npx tsx test/gui/forge-save.ts <path>`); on the Forge screen picks a
// Material, a Type an empty slot takes, a Skill quality and its stars, forges, sees the reveal and places the new relic; then the
// Stock screen places the loose relic, the merc card shows both relic slots, and Unknowns and a phone-width forge are shot.
//   AI_PROXY_PORT=5198 npx vite --port 5199 --strictPort &   (then)   node test/gui/forge.mjs --save <path> [--out <dir>] [--url http://localhost:5199/]
// The AI stays off (the proxy is blocked). Fails (exit 1) on a console error or a step that did not happen.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', 'http://localhost:5199/'), SAVE = arg('--save');
const OUT = arg('--out', join(dirname(fileURLToPath(import.meta.url)), '..', 'screens'));
mkdirSync(OUT, { recursive: true });
const save = readFileSync(SAVE, 'utf8');
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [], fails = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
let n = 0;
const shot = async name => { const f = join(OUT, `f${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f, fullPage: true }); console.log(f); };
const click = sel => page.locator(sel).first().click();
const expectText = async (text, what) => { try { await page.waitForSelector(`text=${text}`, { timeout: 4000 }); } catch { fails.push(`${what}: "${text}" not shown`); } };
const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('airaider.v5.save')));

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), save);
await page.reload();
await click('button:has-text("Continue")');
await page.waitForSelector('.tile');
await shot('base');

// the Smithy card (its cell's ⋯ opens the card; the cell opens the forge) links to the forge
await click('.tile:has-text("Smithy") .bc-menu button');
await page.waitForSelector('[data-testid="building-card"]');
if (!(await page.locator('[data-testid="card-forge"] button').count())) fails.push('the Smithy card has no Forge link');
else {
  await click('[data-testid="card-forge"] button');
  try { await page.waitForSelector('[data-screen="forge"]', { timeout: 4000 }); } catch { fails.push('the Smithy card\'s Forge link did not open the forge'); }
}
while (!(await page.locator('.tile').count())) { await click('.shead button:has-text("←")'); await page.waitForTimeout(150); }

// the forge: pick the first Material, a Type an empty slot takes, a Skill quality and stars, forge
await click('[data-door="forge"]');
await page.waitForSelector('[data-screen="forge"]');
await shot('forge-shelf');
await click('button.matcard');
await expectText('Expected Craftsmanship', 'draft');
const typeWithSlot = await page.$eval('#fty', el => [...el.options].find(o => / empty slot/.test(o.text))?.value ?? null);
if (!typeWithSlot) fails.push('no Type an empty slot takes');
else { await page.selectOption('#fty', typeWithSlot); await page.waitForFunction(t => document.querySelector('#fty')?.value === t, typeWithSlot); }
const lean = await page.$eval('#fsk', el => [...el.options].find(o => /leans/.test(o.text))?.value ?? el.options[1].value);
await page.selectOption('#fsk', lean);
await page.waitForFunction(() => !document.querySelector('select[aria-label="Skill quality stars"]')?.disabled);
const stars = await page.$eval('select[aria-label="Skill quality stars"]', el => el.options.length);
if (stars > 1) await page.selectOption('select[aria-label="Skill quality stars"]', '2');
await shot('forge-draft');
const before = await saved();
await click('button:has-text("Forge it")');
await expectText('Just forged', 'reveal');
const after = await saved();
if (after.roster.relics.length !== before.roster.relics.length + 1) fails.push('forge: no new relic');
if (after.roster.materials.length !== before.roster.materials.length - 1) fails.push('forge: the Material was not used');
const made = after.roster.relics.at(-1);
if (made && made.type !== typeWithSlot) fails.push(`forge: made a ${made.type}, picked ${typeWithSlot}`);
if (made && !made.qualities.some(q => q.group === 'Skill' && q.value === lean)) fails.push(`forge: the named Skill ${lean} is missing`);
await shot('forge-reveal');
const place = page.locator('.fitrow button:has-text("Place here")').first();
if (!(await place.count()) || !(await place.isEnabled())) fails.push('forge: no Place button for the new relic');
else {
  await place.click();
  await page.waitForTimeout(300);
  const placed = (await saved()).roster.relics.find(r => r.id === made.id);
  if (!placed?.slot) fails.push('forge: the new relic was not placed');
  await shot('forge-placed');
}

// Stock: the loose relic opens the Relics tab; place it
await click('.shead button:has-text("←")');
await page.waitForSelector('.tile');
await click('[data-door="stock"]');
try { await page.waitForSelector('[data-testid="relic-card"] [data-testid="relic-where"]', { timeout: 4000 }); } catch { fails.push('stock relics: no placed relic card shown'); }
await shot('stock-relics');
// the loose relic's card: Place here into an empty slot, or Swap one out when the forged relic took the only one
const loose = before.roster.relics.find(r => !r.slot);
const stockPlace = page.locator(`[data-testid="relic-card"]:has-text("${loose.name}") [data-testid="fit-slot"]`).first();
if (!(await stockPlace.count()) || !(await stockPlace.isEnabled())) fails.push('stock: no Place or Swap button for the loose relic');
else {
  await stockPlace.click();
  await page.waitForTimeout(300);
  if (!(await saved()).roster.relics.find(r => r.id === loose.id)?.slot) fails.push(`stock: ${loose.name} was not placed`);
  await shot('stock-placed');
}
await click('button[role="tab"]:has-text("Materials")');
await shot('stock-materials');

// the merc card: both relic slots with their asked Types
await click('.shead button:has-text("←")');
await page.waitForSelector('.tile');
await click('[data-door="roster"]');
await page.locator('[data-testid="roster-card"] .k-pc.press').first().click();
try { await page.waitForSelector('[data-tip^="Equipped relic"]', { timeout: 4000 }); } catch { fails.push('merc card: "Equipped relic" not shown'); } // the socket's tip
if ((await page.locator('[data-testid="relic-socket"]').count()) < 2) fails.push('merc card: the room and equipped relic sockets are not both shown');
await shot('merc-slots');

// Unknowns (the Materials box) and the forge at phone width
await click('.shead button:has-text("←")');
await click('.shead button:has-text("←")').catch(() => {});
await page.waitForSelector('.tile');
await click('[data-door="unknowns"]');
await page.waitForSelector('[data-testid="unknowns"]');
await shot('unknowns');
await click('.shead button:has-text("←")');
await page.waitForSelector('.tile');
await click('[data-door="forge"]');
await page.waitForSelector('[data-screen="forge"]');
await click('button.matcard');
await page.setViewportSize({ width: 390, height: 800 });
await shot('forge-phone');
await browser.close();
if (errors.length) console.log('CONSOLE ERRORS:\n' + errors.join('\n'));
if (fails.length) console.log('FAILED:\n' + fails.join('\n'));
if (errors.length || fails.length) process.exit(1);
console.log('ok: forge, reveal, placement and the screens, no console errors');
