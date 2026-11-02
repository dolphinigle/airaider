// E-0041: builds the designer's review page for every full spec (specs/*.json), at the level of the four-sample page, with each sheet's whole prompt.
//   node specs-page.mjs <out.html>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { subject } from './units.mjs';
import { sheet } from './prompt.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const FILES = ['wolfkin', 'human', 'elf', 'catkin', 'dragonkin', 'orc'].flatMap(r => [`${r}-man`, `${r}-woman`]).concat('foes');
const specs = FILES.flatMap(f => { const p = path.join(here, 'specs', `${f}.json`); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')).map(s => ({ ...s, foe: f === 'foes' })) : []; });
const BATTLE = ['Two-handed', 'Polearm', 'Weapon and Shield', 'Dual Wield', 'Single Weapon', 'Unarmed', 'Shooting', 'Throwing', 'Fire Magic', 'Frost Magic', 'Lightning Magic', 'Holy Magic', 'Dark Magic', 'Animal Companion'];
const data = specs.map(s => ({
  name: s.name, race: s.race, gender: s.gender, skill: s.skill, archetype: s.archetype || '', persona: s.persona || '', build: s.build || '',
  kind: s.foe ? 'foe' : BATTLE.includes(s.skill) ? 'battle' : 'work',
  body: s.body, face: s.face, personality: s.personality, expression: s.expression, colors: s.colors || [], clothes: s.clothes, gear: s.gear, details: s.details, poses: s.poses || {},
  prompt: sheet({ who: subject(s), furry: s.furry, posture: s.posture, race: s.race, gender: s.gender, foe: s.foe, ...s.poses }),
}));
const races = [...new Set(data.map(d => d.race))];
const html = `<title>Unit Art Specs</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya+Sans+SC:wght@800&family=Alegreya+Sans:wght@400;500;700&family=IBM+Plex+Mono:wght@400;500&display=swap">
<style>
/* Layout: the four-sample dossier card, repeated for every sheet; sticky filters slice by race, gender and skill kind; cards render in pages of 24 so the long list stays light. */
:root {
  --bg: #f4f3f7; --card: #ffffff; --ink: #1d1b24; --muted: #5d5a69; --line: #e2dfe9;
  --accent: #b5136f; --accent-soft: #fbe6f2; --battle: #9c3b12; --battle-soft: #fbeadf; --work: #12634f; --work-soft: #e0f2ea; --foe: #4b3a8f; --foe-soft: #ebe7fa;
  --display: "Alegreya Sans SC", "Trebuchet MS", sans-serif; --body: "Alegreya Sans", "Segoe UI", sans-serif; --mono: "IBM Plex Mono", ui-monospace, monospace;
}
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {
  --bg: #15131b; --card: #1f1c27; --ink: #ece9f3; --muted: #a8a3b6; --line: #34303f;
  --accent: #ff5fb4; --accent-soft: #3a1830; --battle: #ff9a6b; --battle-soft: #3a2116; --work: #5fd3ad; --work-soft: #123329; --foe: #b6a6ff; --foe-soft: #2a2347; color-scheme: dark } }
:root[data-theme="dark"] {
  --bg: #15131b; --card: #1f1c27; --ink: #ece9f3; --muted: #a8a3b6; --line: #34303f;
  --accent: #ff5fb4; --accent-soft: #3a1830; --battle: #ff9a6b; --battle-soft: #3a2116; --work: #5fd3ad; --work-soft: #123329; --foe: #b6a6ff; --foe-soft: #2a2347; color-scheme: dark }
body { background: var(--bg); color: var(--ink); font: 400 15px/1.5 var(--body); }
body::before { content: ""; position: fixed; inset: 0 0 auto; height: env(safe-area-inset-top, 0px); z-index: 10; background: var(--bg); }
.wrap { max-width: 1180px; margin: 0 auto; padding-block: 24px 48px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); display: grid; gap: 16px; }
h1 { font: 800 clamp(28px, 4vw, 40px)/1.05 var(--display); margin: 0; letter-spacing: .02em; }
header p { margin: 6px 0 0; color: var(--muted); max-width: 80ch; }
.bar { position: sticky; top: env(safe-area-inset-top, 0px); z-index: 5; background: var(--bg); padding-block: 8px; display: grid; gap: 8px; border-bottom: 1px solid var(--line); }
.group { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.group b { font: 500 11px/1 var(--mono); letter-spacing: .08em; text-transform: uppercase; color: var(--muted); width: 5.5em; }
button.f, button.more { font: 500 13px/1 var(--body); padding: 6px 10px; border-radius: 999px; border: 1px solid var(--line); background: var(--card); color: var(--ink); cursor: pointer; }
button.f[aria-pressed="true"] { background: var(--accent); border-color: var(--accent); color: #fff; }
button:focus-visible, #q:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
#q { font: 400 14px/1 var(--body); padding: 7px 10px; border-radius: 8px; border: 1px solid var(--line); background: var(--card); color: var(--ink); min-width: 0; flex: 1 1 220px; max-width: 360px; }
.count { font: 500 13px/1 var(--mono); color: var(--muted); }
#cards { display: grid; gap: 14px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 520px), 1fr)); }
article { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 16px; display: grid; gap: 10px; align-content: start; }
article h2 { font: 800 22px/1.1 var(--display); margin: 0; }
.chips { display: flex; flex-wrap: wrap; gap: 5px; }
.chip { font: 500 12px/1 var(--mono); padding: 4px 7px; border-radius: 4px; background: var(--accent-soft); color: var(--accent); }
.k-battle .chip.sk { background: var(--battle-soft); color: var(--battle); }
.k-work .chip.sk { background: var(--work-soft); color: var(--work); }
.k-foe .chip.sk { background: var(--foe-soft); color: var(--foe); }
h3 { font: 500 11px/1 var(--mono); letter-spacing: .08em; text-transform: uppercase; color: var(--muted); margin: 4px 0 4px; }
dl { display: grid; grid-template-columns: 7.5em 1fr; gap: 4px 10px; margin: 0; }
dt { font-weight: 700; color: var(--muted); }
dd { margin: 0; }
.swatches { display: flex; flex-wrap: wrap; gap: 8px; }
.swatch { display: inline-flex; align-items: center; gap: 5px; }
.swatch i { width: 14px; height: 14px; border-radius: 3px; border: 1px solid var(--line); display: inline-block; }
details summary { cursor: pointer; color: var(--accent); font-weight: 500; }
pre { white-space: pre-wrap; font: 400 12px/1.45 var(--mono); background: var(--bg); padding: 10px; border-radius: 8px; overflow-wrap: anywhere; }
.foot { display: flex; justify-content: center; }
</style>
<div class="wrap">
  <header>
    <h1>Unit art specs</h1>
    <p>The full spec for every sheet in the set, at the level of the four reviewed samples: look, colors, clothes, expression and all seven poses, with the whole prompt each sheet will be generated from. Every sheet has a body type (Bara, Hunk, Curvy hourglass…) and an archetype (hot-blooded himbo, cool kuudere…); the archetype goes into the prompt's personality line. ${data.filter(d => d.kind !== 'foe').length} units and ${data.filter(d => d.kind === 'foe').length} foes. No images yet.</p>
  </header>
  <div class="bar" role="region" aria-label="Filters">
    <div class="group"><b>Race</b>${['all', ...races].map(r => `<button class="f" data-k="race" data-v="${r}" aria-pressed="${r === 'all'}">${r}</button>`).join('')}</div>
    <div class="group"><b>Gender</b>${['all', 'man', 'woman'].map(g => `<button class="f" data-k="gender" data-v="${g}" aria-pressed="${g === 'all'}">${g}</button>`).join('')}<b style="width:auto;margin-left:12px">Skill</b>${['all', 'battle', 'work', 'foe'].map(k => `<button class="f" data-k="kind" data-v="${k}" aria-pressed="${k === 'all'}">${k === 'work' ? 'non-battle' : k}</button>`).join('')}</div>
    <div class="group"><input id="q" type="search" placeholder="Search any field: bara, femme fatale, halberd…" aria-label="Search any field"><span class="count" id="count"></span></div>
  </div>
  <div id="cards"></div>
  <div class="foot"><button class="more" id="more" hidden>Show more</button></div>
</div>
<script>
const D = ${JSON.stringify(data)};
const st = { race: 'all', gender: 'all', kind: 'all', q: '', n: 24 };
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cap = s => { s = String(s ?? ''); return s ? s[0].toUpperCase() + s.slice(1) : ''; };
const row = (k, v) => v ? '<dt>' + k + '</dt><dd>' + esc(cap(v)) + '</dd>' : '';
function card(d) {
  const P = d.poses, sw = d.colors.map(c => '<span class="swatch"><i style="background:' + esc(c[1]) + '"></i>' + esc(c[0]) + '</span>').join('');
  return '<article class="k-' + d.kind + '"><h2>' + esc(d.name) + '</h2>'
    + '<div class="chips"><span class="chip">' + esc(d.race) + '</span><span class="chip">' + esc(d.gender) + '</span><span class="chip sk">' + esc(d.skill) + '</span>'  + '</div>'
    + '<div><h3>Look</h3><dl>' + row('Body type', d.archetype) + row('Archetype', d.persona) + row('Build', d.body) + row('Face', d.face) + row('Personality', d.personality) + row('Expression', d.expression)
    + '<dt>Colors</dt><dd><span class="swatches">' + sw + '</span></dd>' + row('Clothes', d.clothes) + row('Carries', d.gear) + row('Details', d.details) + '</dl></div>'
    + '<div><h3>Poses</h3><dl>' + row('Splash', P.splash) + row('Idle', P.idle) + '<dt>Walk</dt><dd>Mid-stride to the right (same for everyone)</dd>' + row('Attack', P.attack) + row('Hurt', P.hurt) + row('Celebrate', P.cheer) + row(d.kind === 'foe' ? 'Sixth' : 'Work', P.work) + '</dl></div>'
    + '<details><summary>The whole prompt for this sheet</summary><pre>' + esc(d.prompt) + '</pre></details></article>';
}
function draw() {
  const q = st.q.toLowerCase();
  const rows = D.filter(d => (st.race === 'all' || d.race === st.race) && (st.gender === 'all' || d.gender === st.gender) && (st.kind === 'all' || d.kind === st.kind)
    && (!q || JSON.stringify(d).toLowerCase().includes(q)));
  document.getElementById('cards').innerHTML = rows.slice(0, st.n).map(card).join('');
  document.getElementById('count').textContent = Math.min(st.n, rows.length) + ' of ' + rows.length + ' shown (' + D.length + ' sheets)';
  document.getElementById('more').hidden = rows.length <= st.n;
}
document.querySelectorAll('button.f').forEach(b => b.addEventListener('click', () => {
  st[b.dataset.k] = b.dataset.v; st.n = 24;
  document.querySelectorAll('button.f[data-k="' + b.dataset.k + '"]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  draw();
}));
document.getElementById('q').addEventListener('input', e => { st.q = e.target.value; st.n = 24; draw(); });
document.getElementById('more').addEventListener('click', () => { st.n += 24; draw(); });
draw();
</script>
`;
fs.writeFileSync(process.argv[2], html);
console.log('wrote', process.argv[2], data.length, 'specs');
