// GUI check (D-1118): the sound set wired in. Every file of E-0405's set loads (200) and decodes in the browser; the player starts on
// the first gesture; a press clicks, the settings drawer opens with a sound and its sliders, a disabled button denies; End week
// sounds; a quest plays its place bed, its weather and its one-shots, and the loops stop when the run is left; no console errors.
//   npx tsx test/gui/quest-player-save.ts <dir> 7 medium; AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port 5197 --strictPort &; node test/gui/sound.mjs --save <dir>/quest-player.json
// The AI stays off (the /ai/ requests are aborted and the AI set off). No screenshots. Exits 1 on a failed check or a console error.
import { chromium } from 'playwright';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', 'http://localhost:5197/'), SAVE = arg('--save', 'quest-player.json');
const E = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'experiments', 'E-0405-sound-set-for-the-quest-presentation-and-the-ui');
const sounds = Object.values(JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'web', 'audio', 'sounds.json'), 'utf8'))), amb = JSON.parse(readFileSync(join(E, 'ambience.json'), 'utf8'));
const files = [...new Set([...sounds.map(s => s.file), ...Object.values(amb.locations).map(l => l.file), ...Object.values(amb.weather).map(w => w.file)])];
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort()); // the AI proxy only
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); localStorage.removeItem('airaider.v5.sound'); } catch { /* */ } });
const page = await ctx.newPage();
const errors = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed++; };
const audio = () => page.evaluate(() => window.__audio.state());
const heardSince = async n => (await audio()).heard.slice(n);
const seen = sel => page.waitForSelector(sel, { timeout: 240000 }).then(() => true, () => false);

await page.goto(URL);
check((await audio()).state === 'none', 'no audio before the first gesture (the autoplay rule)');
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), readFileSync(SAVE, 'utf8'));
await page.reload();
await page.locator('button:has-text("Continue")').first().click();
await page.waitForTimeout(600);
check((await audio()).state === 'running', 'the player runs after the first press');

// every file of the set: fetched (200) and decoded, not cached
const bad = await page.evaluate(async fs => {
  const out = [];
  for (const f of fs) { const r = await window.__audio.probe(f); if (r.status !== 200 || !(r.seconds > 0)) out.push(`${f} ${r.status} ${r.seconds}`); }
  return out;
}, files);
check(bad.length === 0, `all ${files.length} files load and decode${bad.length ? `: ${bad.slice(0, 5).join(', ')}` : ''}`);

const begin = page.locator('.k-modal-layer button:has-text("Begin the week")');
if (await begin.count()) { await begin.first().click(); await page.waitForTimeout(300); }

// the interface
let n = (await audio()).heard.length;
await page.locator('[data-testid="settings-btn"] button').click();
await page.waitForTimeout(300);
let h = await heardSince(n);
check(h.includes('open') && !h.includes('click'), `the settings drawer opens with its sound (heard: ${h.join(' ')})`);
check(await page.locator('[data-testid="settings"] input[type="range"]').count() === 4, 'the drawer has the volume, effects, ambience and music sliders');
n = (await audio()).heard.length;
await page.keyboard.press('Escape');
await page.waitForTimeout(300);
h = await heardSince(n);
check(h.includes('close'), `and closes with one (heard: ${h.join(' ')})`);
// a real mouse press on a disabled button (Chromium sends pointer events to disabled controls, no click)
await page.evaluate(() => { const x = document.createElement('button'); x.textContent = 'Nope'; x.disabled = true; x.id = 'snd-dis'; x.style.cssText = 'position:fixed;left:300px;top:300px;width:100px;height:40px;z-index:99999'; document.body.appendChild(x); });
n = (await audio()).heard.length;
await page.mouse.click(350, 320);
await page.waitForTimeout(250);
h = await heardSince(n);
check(h.includes('deny'), `a press on a disabled button denies (heard: ${h.join(' ')})`);
await page.evaluate(() => document.getElementById('snd-dis')?.remove());
if (await page.locator('[data-testid="paper"]').count()) await page.locator('.shead button:has-text("←")').first().click(); // the week's paper opens first (point 1558)
await page.waitForSelector('[data-testid="squad-send"]');
n = (await audio()).heard.length;
await page.locator('[data-testid="squad-send"]').click();
await page.waitForTimeout(300);
h = await heardSince(n);
check(h.length > 0, `sending the squad sounds (heard: ${h.join(' ')})`);
await page.waitForSelector('[data-testid="hold"]');
await page.locator('button:has-text("End week")').first().click();
n = (await audio()).heard.length;
await page.locator('[data-testid="ew-confirm"]').click();
await page.waitForTimeout(300);
h = await heardSince(n);
check(h.includes('week-end'), `End week sounds (heard: ${h.join(' ')})`);

// the quest
check(await seen('[data-testid="run-stage"]'), 'the quest player opens');
await page.waitForTimeout(6000);
let a = await audio();
const bed = a.loops.find(l => l.name.startsWith('amb:'));
check(!!bed?.playing, `the place bed loops (${bed?.name ?? 'none'})`);
console.log(`loops: ${a.loops.map(l => `${l.name}${l.muffled ? ' (muffled)' : ''}${l.playing ? '' : ' (loading)'}`).join(', ')}`);
const ended = await seen('[data-testid="run-end"]');
check(ended, 'the run ends');
a = await audio();
const shots = a.heard.filter(x => !x.startsWith('loop:'));
const kinds = new Set(shots);
check(shots.some(x => x.startsWith('step-')), 'footsteps sound');
check(shots.some(x => x.startsWith('hit-') || x === 'crit' || x === 'miss'), 'the fights sound');
check(shots.some(x => x === 'pass' || x === 'fail'), 'a check sounds');
console.log(`heard ${shots.length} one-shots of ${kinds.size} kinds: ${[...kinds].join(' ')}`);
if (ended) {
  const runLoops = a.loops.map(l => l.name);
  await page.locator('[data-testid="run-end"] button, button:has-text("See the reward")').first().click();
  await page.waitForTimeout(3000);
  a = await audio();
  const left = a.loops.filter(l => runLoops.includes(l.name)).map(l => l.name);
  check(left.length === 0, `the run's loops stop when it is left (still: ${left.join(', ') || 'none'}; now: ${a.loops.map(l => l.name).join(', ') || 'none'})`);
  check(a.heard.includes('homecoming'), 'the homecoming sounds (present/sound.ts, D-1117)');
}
check(errors.length === 0, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);
await browser.close();
process.exit(failed ? 1 : 0);
