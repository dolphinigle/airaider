// GUI check, the moment's scene (D-1147): loads a save whose paper has a moment of the week and a solo moment (made with
// `npx tsx test/gui/moment-save.ts <path>`), opens the paper and checks in code: the pair's scene with two sprites whose images loaded,
// its bubbles coming in turn and holding at the end, a click skipping to the end, the line still printed as text below, the solo
// moment's scene with one sprite and a thought bubble, nothing wider than the viewport; the moment's opinion change under it (D-1155: its
// ▲/▼ the moment's way in the ok/bad colour); the front page's merc comments as face portraits at the line's expression with speech
// bubbles (D-1155, D-1159; points 642, 646);
// then the same paper under reduced motion (the end at once). The paper's strip of the coming 12 weeks (D-1147, point 618): 12 cells from this week, the save's threat deadline on its
// due week, and the paper's Coming up lines each on the strip's cell for their week. No console or page errors. Screenshots to
// test/screens/ (m01-...).
//   AI_PROXY_PORT=$AIRAIDER_PROXY_PORT npx vite --port $AIRAIDER_TEST_PORT --strictPort &   (then)   node test/gui/moment.mjs --save <path> [--url http://localhost:$AIRAIDER_TEST_PORT/]
// The AI stays off (the proxy is blocked). Exits 1 on any console error or failed check.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = arg('--url', `http://localhost:${process.env.AIRAIDER_TEST_PORT ?? 5199}/`), SAVE = arg('--save'), WIDTH = Number(arg('--width', '1366'));
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), OUT = join(ROOT, 'test', 'screens');
mkdirSync(OUT, { recursive: true });
const save = readFileSync(SAVE, 'utf8');
const cache = join(homedir(), '.cache', 'ms-playwright');
const shell = existsSync(cache) ? readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse()
  .map(d => join(cache, d, 'chrome-headless-shell-linux64', 'chrome-headless-shell')).find(existsSync) : undefined;
let browser;
try { browser = await chromium.launch(); } catch { browser = await chromium.launch({ executablePath: process.env.PW_CHROME ?? shell }); }
const errors = [], fails = [];
let n = 0;

/** A page on the save's paper (the headlines popup closed first; the paper opens by itself, else by its button on the base). */
async function paperPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 900 }, ...opts });
  await ctx.route(u => new globalThis.URL(u).pathname.startsWith('/ai/'), r => r.abort());
  await ctx.addInitScript(() => { try { localStorage.setItem('airaider.v5.ai', 'off'); } catch { /* */ } });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error' && !/ai\/|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(URL);
  await page.evaluate(s => localStorage.setItem('airaider.v5.save', s), save);
  await page.reload();
  await page.locator('button:has-text("Continue")').first().click();
  for (let i = 0; i < 8; i++) {
    if (await page.locator('[data-testid="paper"]').count()) break;
    const btn = page.locator('[role="dialog"] button:has-text("▸")').last();
    if (await btn.count()) { await btn.click().catch(() => {}); await page.waitForTimeout(300); } else await page.waitForTimeout(300);
  }
  if (!(await page.locator('[data-testid="paper"]').count())) {
    await page.locator('button:has-text("paper")').first().click();
    await page.waitForSelector('[data-testid="paper"]');
  }
  return page;
}
const shot = async (page, name, sel) => {
  const f = join(OUT, `m${String(++n).padStart(2, '0')}-${name}.png`);
  if (sel) await page.locator(sel).first().screenshot({ path: f }); else await page.screenshot({ path: f, fullPage: true });
  console.log(f);
};
/** A scene's facts: its step, sprites (and whether their shown images loaded), bubbles, and anything past the viewport. */
const facts = (page, sel) => page.evaluate(s => {
  const root = document.querySelector(s);
  if (!root) return null;
  const vw = document.documentElement.clientWidth, r = root.getBoundingClientRect();
  const imgs = [...root.querySelectorAll('img')].filter(i => i.style.visibility !== 'hidden');
  return { step: root.getAttribute('data-step'), units: root.querySelectorAll('.msc-u').length, sprites: imgs.length, loaded: imgs.filter(i => i.complete && i.naturalWidth > 0).length,
    bubbles: [...root.querySelectorAll('.msc-b')].map(b => b.textContent), think: root.querySelectorAll('.msc-b.think').length, names: [...root.querySelectorAll('.aname')].map(e => e.textContent),
    wide: r.right > vw + 1 || r.left < -1, w: Math.round(r.width), h: Math.round(r.height) };
}, sel);
const PAIR = '[data-testid="paper-moment-scene"]', SOLO = '[data-testid="paper-solo-scene"]';
/** D-1187: the paper's pages (Front page, World, Company): open one by its tab. */
const tab = async (page, key) => { void key; await page.waitForTimeout(50); }; // D-1103 point 777: one page, no tabs

// 0. the strip of the coming 12 weeks
const game = JSON.parse(save);
let page = await paperPage();
const strip = await page.evaluate(() => [...document.querySelectorAll('[data-testid="ahead-week"]')].map(c => ({
  week: Number(c.getAttribute('data-week')), now: c.classList.contains('now'), items: [...c.querySelectorAll('[data-testid="ahead-item"]')].map(x => x.textContent.trim()) })));
console.log('strip', strip.map(c => `W${c.week}${c.now ? '*' : ''}${c.items.length ? ` [${c.items.join('; ')}]` : ''}`).join(' '));
if (strip.length !== 12) fails.push(`strip: ${strip.length} weeks (want 12)`);
if (strip[0]?.week !== game.week || !strip[0]?.now) fails.push(`strip: does not start at this week (${strip[0]?.week} vs ${game.week})`);
if (strip.some((c, i) => i && c.week !== strip[i - 1].week + 1)) fails.push('strip: weeks not in a row');
for (const q of game.quest.board.filter(q => q.threat && q.stands >= game.week && q.stands < game.week + 12)) {
  const cell = strip.find(c => c.week === q.stands);
  if (!cell?.items.some(t => t.includes(`Deadline: ${q.title}`))) fails.push(`strip: the deadline "${q.title}" is not on W${q.stands}`);
}
await tab(page, 'world'); // D-1187: Coming up is on the World page, each row its week and its title
const coming = await page.evaluate(() => [...document.querySelectorAll('[data-testid="paper-coming"] li')].map(li => ({
  week: Number(li.querySelector('.pp-when b')?.textContent.replace('W', '')), title: (li.querySelector('.pp-tt')?.childNodes[0]?.textContent ?? '').trim() })));
for (const l of coming) {
  const cell = strip.find(c => c.week === l.week);
  if (!l.title || !cell?.items.some(t => t.includes(l.title))) fails.push(`strip: the Coming up row W${l.week} "${l.title}" has no item on its week`);
}
if (!coming.length) fails.push('strip: the save forecasts nothing (no Coming up lines)');
const rs = await page.evaluate(() => { const r = document.querySelector('[data-testid="ahead-strip"]').getBoundingClientRect(); return { right: r.right, vw: document.documentElement.clientWidth }; });
if (rs.right > rs.vw + 1) fails.push('strip: past the viewport');
await shot(page, 'ahead', '[data-testid="paper-ahead"]');

// 1. the pair's scene plays in turn and holds (D-1187: on the Company page)
page = await paperPage();
await tab(page, 'company');
const line = await page.locator('[data-testid="paper-moment"] p').first().innerText().catch(() => '');
console.log(`moment line (text): ${line}`);
if (line.length < 10) fails.push('moment: the line is not printed as text');
// D-1155 (point 639): the opinion change under the scene, its arrow the moment's way, ▲ in the ok colour and ▼ in the bad one
const ch = await page.evaluate(() => {
  const p = document.querySelector('[data-testid="paper-moment-change"]'), b = p?.querySelector('b'), css = getComputedStyle(document.documentElement);
  const rgb = v => { const d = document.createElement('i'); d.style.color = css.getPropertyValue(v); document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; };
  return p && { text: p.textContent.trim(), cls: b?.className ?? '', color: b ? getComputedStyle(b).color : '', ok: rgb('--ok'), bad: rgb('--bad') };
});
const ev = game.events.log.find(e => e.id === 'moment' && e.paper === game.week);
console.log('moment change', JSON.stringify(ch));
if (!ch) fails.push('moment: no opinion-change line');
else {
  if (!/^Opinion of each other: (▲ \+\d+|▼ -\d+|no change) \(now [+-]?\d+\)(; they [a-z ]+)?\.$/.test(ch.text)) fails.push(`moment change: "${ch.text}"`);
  const arrow = ch.text.includes('▲') ? 'up' : ch.text.includes('▼') ? 'down' : '';
  if (arrow && arrow !== (ev?.good === false ? 'down' : 'up')) fails.push(`moment change: ${arrow} on a ${ev?.good === false ? 'bad' : 'good'} moment`);
  if (arrow && ch.color !== (arrow === 'up' ? ch.ok : ch.bad)) fails.push(`moment change: the arrow's colour ${ch.color} (want ${arrow === 'up' ? ch.ok : ch.bad})`);
}
let f0 = await facts(page, PAIR);
console.log('pair at open', JSON.stringify(f0));
if (!f0) fails.push('pair: no scene');
else {
  if (f0.units !== 2) fails.push(`pair: ${f0.units} units`);
  if (f0.step === 'end') fails.push('pair: ended at once (no animation)');
  await page.waitForTimeout(700);
  const f1 = await facts(page, PAIR);
  console.log('pair after 0.7 s', JSON.stringify(f1));
  if (f1.bubbles.length !== 1) fails.push(`pair: ${f1.bubbles.length} bubbles after the first beat (want 1)`);
  await page.waitForTimeout(3200); // the default 2× speed: 250 ms, then 1.1 s a beat
  const f2 = await facts(page, PAIR);
  console.log('pair at the end', JSON.stringify(f2));
  if (f2.step !== 'end') fails.push(`pair: not ended after 3.9 s (step ${f2.step})`);
  if (f2.bubbles.length !== 2) fails.push(`pair: ${f2.bubbles.length} bubbles at the end (want 2)`);
  if (f2.loaded < 2) fails.push(`pair: ${f2.loaded} of ${f2.sprites} shown sprite images loaded`);
  if (f2.wide) fails.push('pair: past the viewport');
  await page.locator('[data-testid="paper-moment"]').evaluate(e => e.scrollIntoView({ block: 'center' }));
  await shot(page, 'moment-pair', '[data-testid="paper-moment"]');
  // a click on the ended scene plays it again; a click mid-play skips to the end
  await page.locator(PAIR).click();
  await page.waitForTimeout(100);
  const f3 = await facts(page, PAIR);
  if (f3.step === 'end' || f3.bubbles.length) fails.push(`pair: a click at the end did not replay (step ${f3.step})`);
  await page.locator(PAIR).click();
  await page.waitForTimeout(100);
  const f4 = await facts(page, PAIR);
  console.log('pair after a skip', JSON.stringify(f4));
  if (f4.step !== 'end' || f4.bubbles.length !== 2) fails.push(`pair: a click mid-play did not skip to the end (step ${f4.step})`);
}
// D-1155, D-1159 (points 642, 646): the front page's merc comments as the merc's face with the line in a speech bubble (still text)
await tab(page, 'front');
const said = game.events.log.filter(e => e.paper === game.week && e.class === 'headline' && e.comment).sort((a, b) => b.star - a.star); // the paper's order
const says = await page.evaluate(() => [...document.querySelectorAll('[data-testid="paper-says"]')].map(d => {
  const img = d.querySelector('.says-fig img.face'), b = d.querySelector('.says-b'), r = d.getBoundingClientRect();
  return { text: b?.textContent ?? '', src: img?.getAttribute('src') ?? '', mood: d.getAttribute('data-mood'), loaded: !!img && img.complete && img.naturalWidth > 0, h: Math.round(r.height), wide: r.right > document.documentElement.clientWidth + 1 };
}));
console.log('says', JSON.stringify(says));
if (says.length !== said.length) fails.push(`says: ${says.length} bubbles for ${said.length} headline comments`);
for (const [k, e] of said.entries()) {
  const x = says[k];
  if (!x) continue;
  if (!x.text.endsWith(e.comment.line)) fails.push(`says: bubble "${x.text}" is not the comment "${e.comment.line}"`);
  if (!x.loaded) fails.push('says: the face image did not load');
  // D-1159 (point 646): the face portrait at the line's expression (a template comment: good news happy, bad news serious)
  const want = e.good === false ? 'serious' : 'happy';
  if (x.mood !== want || !x.src.endsWith(`-face-${want}.webp`)) fails.push(`says: face ${x.src} (mood ${x.mood}) is not the ${want} face`);
  if (x.h > 110) fails.push(`says: ${x.h} px tall (want compact, at most 110)`);
  if (x.wide) fails.push('says: past the viewport');
}
if (said.length) { await page.locator('[data-testid="paper-says"]').first().evaluate(e => e.scrollIntoView({ block: 'center' })); await shot(page, 'says', '[data-testid="paper-front"]'); }
const s0 = await facts(page, SOLO);
console.log('solo', JSON.stringify(s0));
if (!s0) fails.push('solo: no scene (the save has a solo moment)');
else {
  await page.waitForTimeout(1500);
  const s1 = await facts(page, SOLO);
  if (s1.units !== 1 || s1.think !== 1 || s1.loaded < 1) fails.push(`solo: ${JSON.stringify(s1)}`);
  if (s1.wide) fails.push('solo: past the viewport');
  await page.locator(SOLO).evaluate(e => e.scrollIntoView({ block: 'center' }));
  await shot(page, 'moment-solo', '[data-testid="paper-news"]:has([data-testid="paper-solo-scene"])');
}
await shot(page, 'paper');

// 2. reduced motion: the end at once
page = await paperPage({ reducedMotion: 'reduce' });
await tab(page, 'company');
const r0 = await facts(page, PAIR);
console.log('reduced motion', JSON.stringify(r0));
if (!r0 || r0.step !== 'end' || r0.bubbles.length !== 2) fails.push(`reduced motion: not at the end at once (${JSON.stringify(r0)})`);

await browser.close();
if (errors.length) console.log('CONSOLE ERRORS:\n' + errors.join('\n'));
if (fails.length) console.log('FAILED:\n' + fails.join('\n'));
if (errors.length || fails.length) process.exit(1);
console.log('ok: the scenes play, skip, hold and print their lines; no console errors');
