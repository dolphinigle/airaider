// GUI look, the Inventory's minimal text (D-1103 point 994: no rarity words, stars as symbols): loads a save from
// `npx tsx test/gui/inventory-look-save.ts <path>`, checks the tiles carry no rarity word and no "N★" text, opens a raise and an orb, and
// screenshots to --out. The AI is off and /ai/ aborted (Vite forwards /ai/ to the live proxy).
//   AI_PROXY_PORT=1 npx vite --port 5199 --strictPort &   (then)   node test/gui/inventory-look.mjs --save <path> [--out <dir>]
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), OUT = arg('--out', join(ROOT, 'test', 'screens'));
const SAVE = readFileSync(arg('--save'), 'utf8');
mkdirSync(OUT, { recursive: true });
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined }); }
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [], fails = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const check = (ok, what) => { if (!ok) fails.push(what); console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const shot = async name => { const f = join(OUT, `${name}.png`); await page.screenshot({ path: f }); console.log(f); };
const WORDS = /\b(Common|Uncommon|Rare|Epic|Legendary|Mythic)\b|\d½?★/;

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), SAVE);
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForSelector('[data-testid="inventory"]');
const tiles = page.locator('[data-testid="inv-tile"]');
check(await tiles.count() === 9, `nine stacks (${await tiles.count()})`);
const txt = await tiles.allInnerTexts();
check(!txt.some(t => WORDS.test(t)), 'no rarity word and no "N★" text on the tiles');
check(txt.some(t => t.includes('★★★')), 'stars written as symbols');
await shot('inv-01-list');
await tiles.filter({ hasText: 'Raise any skill' }).first().click();
await page.waitForSelector('[data-testid="inv-open"]');
check(!WORDS.test(await page.locator('[data-testid="inv-open"]').innerText()), 'the open stack has no rarity word and no "N★" text');
await shot('inv-02-raise');
await tiles.filter({ hasText: 'Exalt' }).first().click();
await page.waitForSelector('[data-testid="inv-orb-note"]');
await shot('inv-03-orb');
check(!errors.length, `no console errors${errors.length ? `: ${errors.join(' | ')}` : ''}`);
await browser.close();
process.exit(fails.length ? 1 : 0);
