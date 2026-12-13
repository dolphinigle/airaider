// GUI check, the merc card's own-look parts (D-1211, D-1215, D-1216; MercArt.tsx, web/redraw.ts): from a new game saved on a merc's card
// (unit-art-save.ts): edit the name (the head shows it), edit the height (the figure's --k scales by new cm / old cm), press Redraw look and splash against a
// stubbed proxy (the progress line shows its step, then the new splash and its 14 frames wait with Keep new / Keep old; a frame opens
// large beside the current, point 922), press Keep new (the card's splash
// is the new set's, and its look line shows). An existing shared sheet stands in for the redrawn files: nothing is drawn or written.
//   AI_PROXY_PORT=3299 npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/unit-art.mjs [--url http://localhost:$AIRAIDER_TEST_PORT/]
// The proxy is stubbed (/ai/ping, /ai/art/start, /ai/art/job) and every other /ai/ call aborted; the AI mode is off. Exits 1 on a failed
// check or a console error.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'test', 'screens', 'unit-art');
mkdirSync(OUT, { recursive: true });
execFileSync('npx', ['tsx', 'test/gui/unit-art-save.ts', join(OUT, 'unit-art.json')], { cwd: ROOT, stdio: 'pipe' });
const { save, merc } = JSON.parse(readFileSync(join(OUT, 'unit-art.json'), 'utf8'));
const STUB = 'img/units/dragonkin-man/two-handed-graceful', NAME = 'Testa Renamed';
const LOOK = { seed: 1, look: { look: 'a rugged ranger', clothes: 'a moss-green coat', gear: 'a long bow', colours: [{ name: 'moss', hex: '#4a6b3a', source: 1 }, { name: 'rust', hex: '#a0522d', source: 2 }, { name: 'bone', hex: '#e8dcc0', source: 'own' }] }, sources: {}, spec: {} };
const ART = { base: STUB, drawnCm: 190, week: 0, checks: { ok: false, flags: ['walk: touches its left edge'] }, costUsd: 0.06 };

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
const json = body => ({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
let polls = 0;
// Playwright tries the last route added first: the catch-all abort first, then the three stubs
await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
await ctx.route('**/ai/ping', r => r.fulfill(json({ ok: true, art: true })));
await ctx.route('**/ai/art/start', r => r.fulfill(json({ job: 'j1' })));
await ctx.route('**/ai/art/job*', r => r.fulfill(json(polls++ ? { step: 11, of: 11, label: 'Done', done: true, result: { look: LOOK, art: ART } } : { step: 3, of: 11, label: 'Drawing splash and faces', done: false })));
await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); localStorage.setItem('airaider.v5.rosterView', 'cards'); /* point 1490: the Roster's card view */ } catch { /* */ } });
const page = await ctx.newPage();
const errors = [], fails = [];
page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
const click = sel => page.locator(sel).first().click();
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) fails.push(what); };
const k = () => page.locator('.mc-fig .spr').first().evaluate(e => parseFloat(e.style.getPropertyValue('--k')));

await page.goto(URL);
await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), JSON.stringify(save));
await page.reload();
await click('button:has-text("Continue")'); // the week opens on the hold (D-1199): the merc's card through the roster
if (!(await page.locator('[data-testid="hold"]').count())) { await click('button:has-text("← Back")'); await page.waitForSelector('[data-testid="hold"]'); }
await click('[data-door="roster"]'); await page.waitForSelector('[data-testid="roster-cards"]');
await click(`[data-testid="roster-card"]:has-text("${merc.name}") .k-pc.press`); await click('[data-testid="unit-popup"] [data-testid="inspect-open"]');
await page.waitForSelector('.mcard [data-testid="art-panel"]');
check(await page.locator('.mc-who').first().innerText().then(t => t.includes(`${merc.heightCm} cm`) && /Body type: \w+/.test(t)), `the who row shows "${merc.heightCm} cm" and the Body type`);

// the name
await click('[data-testid="edit-name"] button'); await page.locator('[data-testid="editing-name"] input').fill(NAME); await page.keyboard.press('Enter');
await page.waitForSelector(`[data-testid="merc-name"]:has-text("${NAME}")`, { timeout: 5000 }).catch(() => {});
check((await page.locator('[data-testid="merc-name"]').innerText()) === NAME, `the name edit shows "${NAME}" on the card`);

// the height: the figure rescales by new / old at once
const k0 = await k(), want = merc.heightCm === merc.maxCm ? merc.minCm : merc.maxCm; // the far end of the race's range
await click('[data-testid="edit-height"] button'); await page.locator('[data-testid="editing-height"] input').fill(String(want)); await page.keyboard.press('Enter');
await page.waitForFunction(old => parseFloat(document.querySelector('.mc-fig .spr')?.style.getPropertyValue('--k') ?? '0') !== old, k0, { timeout: 5000 }).catch(() => {});
const h1 = Number((await page.locator('.mc-who').first().innerText()).match(/(\d+) cm/)?.[1]), k1 = await k();
check(h1 === want && Math.abs(k1 / k0 - h1 / merc.heightCm) < 1e-6, `the height edit ${merc.heightCm} → ${h1} cm scales the figure ${k0.toFixed(4)} → ${k1.toFixed(4)} (× ${(h1 / merc.heightCm).toFixed(4)})`);

// the two redraw buttons (D-1103 point 915): both on for a merc on the shared art (point 923: poses and sprites on the set's look)
check(await page.locator('[data-testid="redraw-look"]').isEnabled(), 'Redraw look and splash is on (the stubbed ping says art: true)');
check(await page.locator('[data-testid="redraw-sprites"]').isEnabled(), 'Redraw poses and sprites is on for the shared art too (point 923)');
const note = await page.locator('.mc-job .note').first().innerText();
check(note.includes('Look and splash: about 1 minute') && note.includes('Poses and sprites: about 2 minutes'), `the note gives both parts: "${note}"`);
await page.screenshot({ path: join(OUT, 'buttons.png'), fullPage: true });
await click('[data-testid="redraw-look"]');
const prog = await page.waitForSelector('[data-testid="redraw-progress"]:has-text("Step 3 of 11")', { timeout: 5000 }).then(e => e.innerText(), () => '');
check(prog.includes('Step 3 of 11: Drawing splash and faces'), `the progress line reads "${prog.replace(/\s+/g, ' ')}"`);
await page.waitForSelector('[data-testid="art-new"]', { timeout: 8000 }).catch(() => {});
const newSrc = await page.locator('[data-testid="art-new-splash"]').getAttribute('src').catch(() => '');
check(newSrc === `${STUB}-splash.webp`, `the new splash waits beside the old (${newSrc})`);
check(await page.locator('[data-testid="art-new"] button:has-text("Keep new")').isEnabled() && await page.locator('[data-testid="art-new"] button:has-text("Keep old")').isEnabled(), 'Keep new and Keep old are offered');
check(await page.locator('[data-testid="art-checks"]').isVisible(), 'the checks line shows for a flagged set');
check(await page.locator('.mc-fig').count() === 2, 'the new figure stands beside the old');
await page.waitForTimeout(400);
await page.screenshot({ path: join(OUT, 'new-art.png'), fullPage: true });
// point 922: the new sprites under the new splash; a click opens one large, the current beside it; ← → step; Esc closes only the view
const frames = await page.locator('[data-testid="art-new-frames"] img').evaluateAll(es => es.map(e => ({ src: e.getAttribute('src'), ok: e.complete && e.naturalWidth > 0 })));
check(frames.length === 14 && frames.every(f => f.src.startsWith(STUB) && f.ok), `the 14 new frames show under the splash (${frames.filter(f => f.ok).length} loaded)`);
const inPanel = await page.evaluate(() => { const p = document.querySelector('[data-testid="art-new"]').getBoundingClientRect(); return [...document.querySelectorAll('[data-testid="art-new"] img')].every(i => { const r = i.getBoundingClientRect(); return r.left >= p.left - 1 && r.right <= p.right + 1; }); });
check(inPanel, 'the splashes and frames sit inside the new-art panel');
await click('[data-testid="art-new-frames"] [data-frame="work"]');
await page.waitForSelector('[data-testid="art-zoom"]', { timeout: 3000 }).catch(() => {});
const z = await page.evaluate(() => { const d = document.querySelector('[data-testid="art-zoom"]'), imgs = [...(d?.querySelectorAll('.az-pair img') ?? [])]; return { at: d?.getAttribute('data-frame'), n: imgs.length, w: imgs.map(i => Math.round(i.getBoundingClientRect().width)), src: d?.querySelector('[data-testid="art-zoom-new"]')?.getAttribute('src') }; });
check(z.at === 'work' && z.n === 2 && z.src === `${STUB}-work.webp` && z.w.every(w => w >= 400), `a frame's click opens it large, the current beside the new (${JSON.stringify(z)})`);
await page.keyboard.press('ArrowRight'); await page.waitForTimeout(150);
check(await page.locator('[data-testid="art-zoom"]').getAttribute('data-frame') === 'work-b', 'the right arrow steps to the next frame');
await page.waitForTimeout(300);
await page.screenshot({ path: join(OUT, 'art-zoom.png') });
await page.keyboard.press('Escape'); await page.waitForTimeout(250);
check(!(await page.locator('[data-testid="art-zoom"]').count()) && await page.locator('[data-testid="art-new"]').isVisible(), 'Esc closes the view, the card stays');
// the splash's zoom: both splashes large, side by side, the whole view on screen
await click('[data-testid="art-new-splash"]');
await page.waitForSelector('[data-testid="art-zoom"]', { timeout: 3000 }).catch(() => {});
await page.waitForTimeout(300);
const zs = await page.evaluate(() => {
  const d = document.querySelector('[data-testid="art-zoom"]'), b = d?.getBoundingClientRect(), imgs = [...(d?.querySelectorAll('.az-pair img') ?? [])].map(i => i.getBoundingClientRect());
  return { at: d?.getAttribute('data-frame'), box: b && [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)], scroll: d && [d.scrollWidth > d.clientWidth + 1, d.scrollHeight > d.clientHeight + 1],
    imgs: imgs.map(r => [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]) };
});
const vw = page.viewportSize();
check(zs.at === 'splash' && zs.imgs.length === 2 && zs.imgs.every(r => r[2] >= 250 && r[3] >= 300) && zs.imgs[0][0] + zs.imgs[0][2] <= zs.imgs[1][0] && !zs.scroll?.[0] && !zs.scroll?.[1]
  && zs.box[0] >= 0 && zs.box[1] >= 0 && zs.box[2] <= vw.width && zs.box[3] <= vw.height, `the splash's zoom shows both large, side by side, no scrolling (${JSON.stringify(zs)})`);
await page.screenshot({ path: join(OUT, 'art-zoom-splash.png') });
await page.keyboard.press('Escape'); await page.waitForTimeout(250);

// Keep new: the card shows the new set and its look
await click('[data-testid="art-new"] button:has-text("Keep new")');
await page.waitForSelector('[data-testid="art-new"]', { state: 'detached', timeout: 5000 }).catch(() => {});
const splash = await page.locator('.mc-splashimg img').first().getAttribute('src');
check(splash?.startsWith(STUB) === true, `after Keep new the card's splash is the new set's (${splash})`);
const look = await page.locator('[data-testid="merc-look"]').innerText().catch(() => '');
check(look.includes('a rugged ranger') && look.includes('moss'), 'the look line shows the kept look and its colours');
check(await page.locator('[data-testid="redraw-sprites"]').isEnabled(), 'with its own art, Redraw poses and sprites is on');
const note2 = await page.locator('.mc-job .note').first().innerText();
check(note2.includes('Poses and sprites: about 2 minutes'), `the note gives both parts' time and cost: "${note2}"`);
await page.screenshot({ path: join(OUT, 'kept.png'), fullPage: true });
console.log(join(OUT, 'new-art.png'), join(OUT, 'kept.png'));

await browser.close();
if (errors.length) console.log('CONSOLE ERRORS:\n' + errors.join('\n'));
if (errors.length || fails.length) process.exit(1);
console.log('ok: name and height edits, Redraw art with its progress, Keep new; no console errors');
