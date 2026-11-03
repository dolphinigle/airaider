// E-0041: builds the designer's review page for the table redo (table/redo-v2.json): per entry, body, archetype + twist, clothing + variant, keep or regen, beside the current sheet's splash.
//   python3 -I thumbs.py && node redo-page.mjs <out.html>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const { quotas, tables } = JSON.parse(fs.readFileSync(path.join(here, 'table', 'redo-v2.json'), 'utf8'));
const RACES = ['human', 'elf', 'catkin', 'wolfkin', 'orc', 'dragonkin'];
const KEYS = RACES.flatMap(r => [`${r}-man`, `${r}-woman`]);
const BATTLE = ['Two-handed', 'Polearm', 'Weapon and Shield', 'Dual Wield', 'Single Weapon', 'Unarmed', 'Shooting', 'Throwing', 'Fire Magic', 'Frost Magic', 'Lightning Magic', 'Holy Magic', 'Dark Magic', 'Animal Companion', 'Berserk'];
const PRICE = 0.009; // gpt-image-2 low, one 2048x1024 sheet (E-0041 spend log)
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const thumb = (key, skill) => {
  const p = path.join(here, 'raw', 'thumbs', key, `${slug(skill)}.webp`);
  return fs.existsSync(p) ? `data:image/webp;base64,${fs.readFileSync(p).toString('base64')}` : '';
};
const entries = KEYS.flatMap(key => tables[key].rows.map(r => ({
  key, race: key.split('-')[0], gender: key.split('-')[1], kind: BATTLE.includes(r.skill) ? 'battle' : 'work',
  skill: r.skill, name: r.name, action: r.action, change: r.change,
  body: r.body, arch: r.archetype_family, twist: r.twist, cloth: r.clothing_family, variant: r.clothing_variant, fur: r.furry,
  was: r.action === 'new' ? null : { body: r.current.body, arch: r.current.archetype, cloth: r.current.clothing_family, variant: r.current.clothing_variant, fur: r.current.furry },
  img: thumb(key, r.skill),
})));
const tally = (rows, f) => rows.reduce((m, r) => (m[r[f]] = (m[r[f]] || 0) + 1, m), {});
const summary = KEYS.map(key => {
  const rows = tables[key].rows, [race, gender] = key.split('-');
  return { key, race, gender, regen: tables[key].regen, keep: rows.filter(r => r.action === 'keep').length, nw: rows.filter(r => r.action === 'new').length,
    body: tally(rows, 'body'), cloth: tally(rows, 'clothing_family'), arch: tally(rows, 'archetype_family'), q: quotas[race][gender], converged: tables[key].converged };
});
const regen = summary.reduce((a, s) => a + s.regen, 0), nw = summary.reduce((a, s) => a + s.nw, 0), keep = summary.reduce((a, s) => a + s.keep, 0);
const data = { entries, summary, totals: { regen, nw, keep, cost: ((regen + nw) * PRICE).toFixed(2) } };

const html = `<title>Unit Art Table v2</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya+Sans+SC:wght@800&family=Alegreya+Sans:wght@400;500;700&family=IBM+Plex+Mono:wght@400;500&display=swap">
<style>
/* Layout: a muster roll. Summary strip of the 12 race-gender tables, sticky filters, then one row per sheet: splash, the four fields, and what changed. */
:root {
  --bg: #f4f3f7; --card: #ffffff; --ink: #1d1b24; --muted: #5d5a69; --line: #e2dfe9; --stage: #ebe8f1;
  --accent: #b5136f; --accent-soft: #fbe6f2; --keep: #12634f; --keep-soft: #e0f2ea; --regen: #9c3b12; --regen-soft: #fbeadf; --new: #4b3a8f; --new-soft: #ebe7fa;
  --display: "Alegreya Sans SC", "Trebuchet MS", sans-serif; --body: "Alegreya Sans", "Segoe UI", sans-serif; --mono: "IBM Plex Mono", ui-monospace, monospace;
}
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {
  --bg: #15131b; --card: #1f1c27; --ink: #ece9f3; --muted: #a8a3b6; --line: #34303f; --stage: #2a2634;
  --accent: #ff5fb4; --accent-soft: #3a1830; --keep: #5fd3ad; --keep-soft: #123329; --regen: #ff9a6b; --regen-soft: #3a2116; --new: #b6a6ff; --new-soft: #2a2347; color-scheme: dark } }
:root[data-theme="dark"] {
  --bg: #15131b; --card: #1f1c27; --ink: #ece9f3; --muted: #a8a3b6; --line: #34303f; --stage: #2a2634;
  --accent: #ff5fb4; --accent-soft: #3a1830; --keep: #5fd3ad; --keep-soft: #123329; --regen: #ff9a6b; --regen-soft: #3a2116; --new: #b6a6ff; --new-soft: #2a2347; color-scheme: dark }
body { background: var(--bg); color: var(--ink); font: 400 15px/1.5 var(--body); }
body::before { content: ""; position: fixed; inset: 0 0 auto; height: env(safe-area-inset-top, 0px); z-index: 10; background: var(--bg); }
.wrap { max-width: 1180px; margin: 0 auto; padding-block: 24px 48px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); display: grid; gap: 18px; }
h1 { font: 800 clamp(28px, 4vw, 40px)/1.05 var(--display); margin: 0; letter-spacing: .02em; text-wrap: balance; }
h2 { font: 800 22px/1.1 var(--display); margin: 0; letter-spacing: .03em; }
header { display: grid; gap: 8px; }
header p { margin: 0; color: var(--muted); max-width: 78ch; }
.totals { display: flex; flex-wrap: wrap; gap: 8px 18px; font: 500 14px/1.4 var(--mono); font-variant-numeric: tabular-nums; }
.totals b { font-weight: 500; }
.sum { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 8px; }
.tile { background: var(--card); border: 1px solid var(--line); border-radius: 8px; padding: 10px 12px; display: grid; gap: 4px; cursor: pointer; text-align: left; font: inherit; color: inherit; }
.tile:hover, .tile[aria-pressed="true"] { border-color: var(--accent); }
.tile .t { font: 800 16px/1 var(--display); letter-spacing: .03em; }
.bar { display: flex; height: 6px; border-radius: 3px; overflow: hidden; background: var(--line); }
.bar i { display: block; } .bar .k { background: var(--keep); } .bar .r { background: var(--regen); } .bar .n { background: var(--new); }
.tile .c { font: 400 12px/1.3 var(--mono); color: var(--muted); font-variant-numeric: tabular-nums; }
.filters { position: sticky; top: env(safe-area-inset-top, 0px); z-index: 5; background: var(--bg); padding-block: 10px; display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; border-bottom: 1px solid var(--line); }
.seg { display: flex; flex-wrap: wrap; gap: 4px; }
.seg button { font: 500 13px/1 var(--body); padding: 7px 10px; border-radius: 999px; border: 1px solid var(--line); background: var(--card); color: var(--ink); cursor: pointer; }
.seg button[aria-pressed="true"] { background: var(--accent); border-color: var(--accent); color: var(--card); }
button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.count { font: 400 13px var(--mono); color: var(--muted); margin-left: auto; }
.group { display: grid; gap: 10px; }
.ghead { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 14px; padding-top: 8px; }
.ghead .mix { font: 400 12px/1.5 var(--mono); color: var(--muted); min-width: 0; }
.row { background: var(--card); border: 1px solid var(--line); border-radius: 8px; display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 14px; padding: 10px 14px 10px 10px; }
.row.regen { box-shadow: inset 3px 0 0 var(--regen); } .row.new { box-shadow: inset 3px 0 0 var(--new); }
.pic { width: 96px; height: 144px; background: var(--stage); border-radius: 6px; display: grid; place-items: center; overflow: hidden; }
.pic img { width: 100%; height: 100%; object-fit: contain; }
.pic span { font: 400 11px/1.3 var(--mono); color: var(--muted); text-align: center; padding: 6px; }
.main { display: grid; gap: 6px; min-width: 0; align-content: start; }
.top { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; }
.skill { font: 700 16px/1.2 var(--body); }
.name { color: var(--muted); }
.pill { font: 500 11px/1 var(--mono); text-transform: uppercase; letter-spacing: .08em; padding: 4px 7px; border-radius: 4px; }
.pill.keep { background: var(--keep-soft); color: var(--keep); } .pill.regen { background: var(--regen-soft); color: var(--regen); } .pill.new { background: var(--new-soft); color: var(--new); }
.pill.fur { background: var(--accent-soft); color: var(--accent); }
dl { margin: 0; display: grid; grid-template-columns: 82px minmax(0, 1fr); gap: 3px 10px; }
dt { font: 500 11px/1.9 var(--mono); text-transform: uppercase; letter-spacing: .08em; color: var(--muted); }
dd { margin: 0; min-width: 0; }
dd .fam { font-weight: 700; }
dd .was { display: block; font-size: 13px; color: var(--muted); }
dd .was s { text-decoration-color: var(--regen); }
.note { font-size: 13px; color: var(--muted); font-style: italic; }
.more { justify-self: center; font: 500 14px var(--body); padding: 9px 18px; border-radius: 999px; border: 1px solid var(--accent); background: var(--card); color: var(--accent); cursor: pointer; }
@media (max-width: 520px) { .row { grid-template-columns: 72px minmax(0, 1fr); gap: 10px; } .pic { width: 72px; height: 108px; } dl { grid-template-columns: 1fr; } dt { line-height: 1.2; padding-top: 4px; } }
</style>
<div class="wrap">
  <header>
    <h1>Unit Art Table v2</h1>
    <p>The 12 race-gender tables, rebuilt against the E-0048 ideal mix with as few new sheets as possible. Every entry shows its body type, archetype with its twist, clothing family with its variant, and whether the sheet is kept or regenerated. A struck-through line under a field is what the current sheet shows. Each table passed the code check (quotas within one, keeps unchanged in body, clothing and fur) and an image critic, then a cross-table pass. No images are made until you OK this.</p>
    <div class="totals" id="totals"></div>
  </header>
  <div class="sum" id="sum"></div>
  <div class="filters">
    <div class="seg" id="f-race"></div>
    <div class="seg" id="f-gender"></div>
    <div class="seg" id="f-action"></div>
    <div class="seg" id="f-kind"></div>
    <span class="count" id="count"></span>
  </div>
  <div id="list" class="group"></div>
  <button class="more" id="more" hidden>Show more</button>
</div>
<script>
const D = ${JSON.stringify(data)};
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const t = D.totals;
document.getElementById('totals').innerHTML = '<span><b>' + t.keep + '</b> kept</span><span><b>' + t.regen + '</b> regenerated</span><span><b>' + t.nw + '</b> new (Berserk)</span><span>about <b>$' + t.cost + '</b> at low quality</span>';
const F = { race: 'all', gender: 'all', action: 'all', kind: 'all' };
try { Object.assign(F, JSON.parse(localStorage.getItem('redo-filters') || '{}')); } catch (e) {}
const OPTS = { race: ['all', 'human', 'elf', 'catkin', 'wolfkin', 'orc', 'dragonkin'], gender: ['all', 'man', 'woman'], action: ['all', 'regen', 'keep', 'new'], kind: ['all', 'battle', 'work'] };
const LABEL = { all: 'All', man: 'Men', woman: 'Women', regen: 'Regenerate', keep: 'Keep', new: 'New', battle: 'Battle skills', work: 'Work skills' };
const ent = s => Object.entries(s).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', ');
function tiles() {
  document.getElementById('sum').innerHTML = D.summary.map(s => {
    const on = F.race === s.race && F.gender === s.gender;
    return '<button class="tile" data-k="' + s.key + '" aria-pressed="' + on + '"><span class="t">' + cap(s.race) + ' ' + (s.gender === 'man' ? 'men' : 'women') + '</span>' +
      '<span class="bar"><i class="k" style="width:' + s.keep / 32 * 100 + '%"></i><i class="r" style="width:' + s.regen / 32 * 100 + '%"></i><i class="n" style="width:' + s.nw / 32 * 100 + '%"></i></span>' +
      '<span class="c">' + s.keep + ' keep · ' + s.regen + ' regen · ' + s.nw + ' new</span></button>';
  }).join('');
  document.querySelectorAll('.tile').forEach(b => b.onclick = () => {
    const s = D.summary.find(x => x.key === b.dataset.k), on = F.race === s.race && F.gender === s.gender;
    F.race = on ? 'all' : s.race; F.gender = on ? 'all' : s.gender; F.action = 'all'; draw();
  });
}
function segs() {
  for (const k in OPTS) {
    const el = document.getElementById('f-' + k);
    el.innerHTML = OPTS[k].map(v => '<button data-v="' + v + '" aria-pressed="' + (F[k] === v) + '">' + (LABEL[v] || cap(v)) + '</button>').join('');
    el.querySelectorAll('button').forEach(b => b.onclick = () => { F[k] = b.dataset.v; draw(); });
  }
}
const field = (now, was, fmt) => fmt(now) + (was != null && was !== now ? '<span class="was"><s>' + esc(was) + '</s></span>' : '');
function row(e) {
  const w = e.was || {};
  const furNow = e.fur === 'none' ? '' : e.fur, furWas = w.fur && w.fur !== e.fur ? ' (was ' + w.fur + ')' : '';
  return '<article class="row ' + e.action + '"><div class="pic">' + (e.img ? '<img loading="lazy" alt="Current ' + esc(e.name) + ' sheet" src="' + e.img + '">' : '<span>no sheet yet</span>') + '</div>' +
    '<div class="main"><div class="top"><span class="skill">' + esc(e.skill) + '</span><span class="name">' + esc(e.name) + '</span><span class="pill ' + e.action + '">' + e.action + '</span>' +
    (furNow ? '<span class="pill fur">' + esc(furNow + furWas) + '</span>' : '') + '</div><dl>' +
    '<dt>Body</dt><dd>' + field(e.body, w.body, v => '<span class="fam">' + esc(v) + '</span>') + '</dd>' +
    '<dt>Archetype</dt><dd><span class="fam">' + esc(e.arch) + '</span>: ' + esc(e.twist) + (w.arch ? '<span class="was">now: ' + esc(w.arch) + '</span>' : '') + '</dd>' +
    '<dt>Clothing</dt><dd><span class="fam">' + esc(e.cloth) + '</span>: ' + esc(e.variant) + (w.cloth && (w.cloth !== e.cloth || e.action === 'regen') ? '<span class="was"><s>' + esc(w.cloth + ': ' + w.variant) + '</s></span>' : '') + '</dd>' +
    '</dl><div class="note">' + esc(e.change) + '</div></div></article>';
}
let shown = 40;
function draw(keepShown) {
  try { localStorage.setItem('redo-filters', JSON.stringify(F)); } catch (e) {}
  if (!keepShown) shown = 40;
  segs(); tiles();
  const list = D.entries.filter(e => (F.race === 'all' || e.race === F.race) && (F.gender === 'all' || e.gender === F.gender) && (F.action === 'all' || e.action === F.action) && (F.kind === 'all' || e.kind === F.kind));
  document.getElementById('count').textContent = list.length + ' of ' + D.entries.length + ' entries';
  let html = '', last = '', n = 0;
  for (const e of list.slice(0, shown)) {
    if (e.key !== last) {
      const s = D.summary.find(x => x.key === e.key);
      html += '<div class="ghead"><h2>' + cap(e.race) + ' ' + (e.gender === 'man' ? 'men' : 'women') + '</h2><span class="mix">body: ' + ent(s.body) + '<br>clothing: ' + ent(s.cloth) + '<br>archetypes: ' + ent(s.arch) + '</span></div>';
      last = e.key;
    }
    html += row(e); n++;
  }
  document.getElementById('list').innerHTML = html;
  const more = document.getElementById('more');
  more.hidden = list.length <= shown;
  more.textContent = 'Show more (' + (list.length - shown) + ' left)';
}
document.getElementById('more').onclick = () => { shown += 60; draw(true); };
draw();
</script>
`;
fs.writeFileSync(process.argv[2] || path.join(here, 'raw', 'redo-page.html'), html);
console.log('entries', entries.length, 'regen', regen, 'new', nw, 'keep', keep);
