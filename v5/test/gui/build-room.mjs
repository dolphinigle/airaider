// GUI check, D-1103 point 930 (the designer: "it should be built from the build menu not upgrade / researhc menu"): another Dormitory
// room from the build menu. The save from `npx tsx test/gui/build-room-save.ts <dir>`: seed 7's opening with the Library built, the
// ground lot 4,0 and the dug room 1,-1 open. At 1920 x 1080: the build menu's Dormitory (built) offers "Another Dormitory (+4 beds)" at the engine's
// price; a press builds it into the first open slot (4,0, 4 more beds); the Dormitory's own upgrade screen no longer lists a room; in
// Build mode "+ Build here" on 1,-1 puts the next room in that slot. Screenshots for a cheap vision read.
//   AI_PROXY_PORT=3299 npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/build-room.mjs --dir <dir> [--out <dir>] [--url http://localhost:$AIRAIDER_TEST_PORT/]
// The AI stays off (the proxy is blocked). Exits 1 on a console error or a check that failed.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), DIR = arg('--dir', '.'), OUT = arg('--out', join(ROOT, 'test', 'screens'));
mkdirSync(OUT, { recursive: true });
const SAVE = readFileSync(join(DIR, 'build-room.json'), 'utf8');
const browser = await chromium.launch({ executablePath: existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined });
const errors = [], fails = [];
const check = (ok, what) => { if (!ok) { fails.push(what); console.log(`FAIL: ${what}`); } else console.log(`ok: ${what}`); };
let n = 0;
const shot = async (name) => { const f = join(OUT, `build-room-${String(++n).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: f }); console.log(f); return f; };

const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only (not src/ai/)
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
const page = await ctx.newPage();
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
await page.goto(URL);
await page.evaluate(x => { localStorage.setItem('airaider.v5.save', x); localStorage.removeItem('airaider.v5.prefs'); }, SAVE);
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForSelector('[data-testid="paper"], [data-testid="hold"]');
if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click();
await page.waitForSelector('[data-testid="hold"] .hroom');
const begin = page.locator('.k-modal-layer button:has-text("Begin")');
if (await begin.count()) { await begin.first().click(); await page.locator('.k-modal-layer').first().waitFor({ state: 'detached' }); }
await page.waitForTimeout(600);
const save = () => page.evaluate(() => JSON.parse(window.__airaiderSaves.getItem('airaider.v5.save')));

// ------------------------------------------------------------------ the build menu's Dormitory builds another room
let sv = await save();
const beds0 = sv.base.buildings.Dormitory.rooms.length, gold0 = sv.gold;
await page.locator('[data-testid="build-open"]').click();
await page.locator('[data-testid="build"]').waitFor();
await page.locator('[data-testid="built-Dormitory"]').click();
const bar = page.locator('[data-testid="build-picked"]');
const barText = await bar.innerText();
check(/Built/.test(barText) && /Another Dormitory/.test(barText), `the Dormitory's bar: built, with an Another Dormitory button (${barText.replace(/\s+/g, ' ').slice(0, 160)})`);
check(/🪙\s*12\b|\b12\b/.test(barText), 'its price is the designer\'s first, 12 gold');
await shot('menu-dorm');
await bar.locator('button:has-text("Another Dormitory")').first().click();
await page.waitForTimeout(500);
sv = await save();
check(sv.base.buildings.Dormitory.rooms.length === beds0 + 4 && sv.base.hold.slots['4,0'] === 'Dormitory', `another room: 4 more beds in the first open slot 4,0 (${sv.base.buildings.Dormitory.rooms.length} beds, 4,0 = ${sv.base.hold.slots['4,0']})`);
check(gold0 - sv.gold === 12, `it cost 12 gold (${gold0 - sv.gold})`);

// ------------------------------------------------------------------ the upgrade screen no longer lists a room
await page.locator('[data-testid="build-open"]').click();
await page.locator('[data-testid="build"]').waitFor();
await page.locator('[data-testid="built-Dormitory"]').click();
const bar2 = await bar.innerText();
check(/Another Dormitory/.test(bar2) && /🪙\s*50\s+2\.5/.test(bar2), `the next room costs the designer's 50 gold and 2.5 wood (point 937): ${bar2.replace(/\s+/g, ' ').slice(0, 160)}`);
await page.locator('[data-testid="bm-open"]').click();
await page.waitForTimeout(500);
const up = await page.locator('section.screen').first().innerText();
check(/Dormitory/.test(up) && !/Another (room|Dormitory)/i.test(up), `the Dormitory's upgrade screen lists no "Another Dormitory" (its room lines: ${up.split('\n').filter(l => /room/i.test(l)).join(' / ') || 'none'})`);
await shot('upgrades');
await page.locator('.shead button:has-text("←")').first().click().catch(() => {});
await page.waitForSelector('[data-testid="hold"] .hroom');

// ------------------------------------------------------------------ "+ Build here" puts the next room in the slot picked
await page.locator('[data-testid="hold-layer"] button[data-v="build"]').click(); await page.waitForTimeout(500);
await page.locator('[data-empty="1,-1"]').click();
await page.locator('[data-testid="build"]').waitFor();
await page.locator('[data-testid="built-Dormitory"]').click();
await shot('here');
await bar.locator('button:has-text("Another Dormitory")').first().click();
await page.waitForTimeout(600);
sv = await save();
check(sv.base.hold.slots['1,-1'] === 'Dormitory' && sv.base.buildings.Dormitory.rooms.length === beds0 + 8, `the room stands in the chosen slot 1,-1 (${sv.base.hold.slots['1,-1']}, ${sv.base.buildings.Dormitory.rooms.length} beds)`);
await shot('after');

check(!errors.length, `no console errors${errors.length ? `: ${errors.join(' | ')}` : ''}`);
await browser.close();
if (fails.length) { console.log(`${fails.length} failed`); process.exit(1); }
