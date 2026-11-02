// E-0041: builds the designer's review page for the whole unit art table (key fields only) from table/*.json.
//   node table-page.mjs <out.html>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const RACES = ['wolfkin', 'human', 'elf', 'catkin', 'dragonkin', 'orc'];
const rows = [...RACES.flatMap(r => JSON.parse(fs.readFileSync(path.join(here, 'table', `${r}.json`), 'utf8'))),
  ...JSON.parse(fs.readFileSync(path.join(here, 'table', 'foes.json'), 'utf8')).map(f => ({ ...f, foe: true }))];
const BATTLE = ['Two-handed', 'Polearm', 'Weapon and Shield', 'Dual Wield', 'Single Weapon', 'Unarmed', 'Shooting', 'Throwing', 'Fire Magic', 'Frost Magic', 'Lightning Magic', 'Holy Magic', 'Dark Magic', 'Animal Companion'];
const kind = r => r.foe ? 'foe' : BATTLE.includes(r.skill) ? 'battle' : 'work';
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const data = rows.map(r => ({ u: r.foe ? `${r.race} ${r.skill.toLowerCase()}` : `${r.race} ${r.gender}`, race: r.race, gender: r.gender, skill: r.skill, kind: kind(r), archetype: r.archetype || '', persona: r.persona || '', body: r.body, color: r.color, personality: r.personality, work: r.work, carries: r.carries }));
const races = [...new Set(data.map(d => d.race))];

const html = `<title>Unit Art Table</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya+Sans+SC:wght@800&family=Alegreya+Sans:wght@400;500;700&family=IBM+Plex+Mono:wght@400;500&display=swap">
<style>
/* Layout: one long scannable table, key columns first; filter chips stick to the top so the designer can slice by race, gender and skill kind. Magenta accent from the art sheets. */
:root {
  --bg: #f4f3f7; --card: #ffffff; --ink: #1d1b24; --muted: #5d5a69; --line: #e2dfe9; --stripe: #faf9fc;
  --accent: #b5136f; --accent-soft: #fbe6f2; --battle: #9c3b12; --battle-soft: #fbeadf; --work: #12634f; --work-soft: #e0f2ea; --foe: #4b3a8f; --foe-soft: #ebe7fa;
  --display: "Alegreya Sans SC", "Trebuchet MS", sans-serif; --body: "Alegreya Sans", "Segoe UI", sans-serif; --mono: "IBM Plex Mono", ui-monospace, monospace;
}
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {
  --bg: #15131b; --card: #1f1c27; --ink: #ece9f3; --muted: #a8a3b6; --line: #34303f; --stripe: #232030;
  --accent: #ff5fb4; --accent-soft: #3a1830; --battle: #ff9a6b; --battle-soft: #3a2116; --work: #5fd3ad; --work-soft: #123329; --foe: #b6a6ff; --foe-soft: #2a2347; color-scheme: dark } }
:root[data-theme="dark"] {
  --bg: #15131b; --card: #1f1c27; --ink: #ece9f3; --muted: #a8a3b6; --line: #34303f; --stripe: #232030;
  --accent: #ff5fb4; --accent-soft: #3a1830; --battle: #ff9a6b; --battle-soft: #3a2116; --work: #5fd3ad; --work-soft: #123329; --foe: #b6a6ff; --foe-soft: #2a2347; color-scheme: dark }
body { background: var(--bg); color: var(--ink); font: 400 15px/1.45 var(--body); }
body::before { content: ""; position: fixed; inset: 0 0 auto; height: env(safe-area-inset-top, 0px); z-index: 10; background: var(--bg); }
.wrap { max-width: 1500px; margin: 0 auto; padding-block: 24px 48px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); display: grid; gap: 16px; }
h1 { font: 800 clamp(28px, 4vw, 40px)/1.05 var(--display); margin: 0; letter-spacing: .02em; }
header p { margin: 6px 0 0; color: var(--muted); max-width: 80ch; }
.bar { position: sticky; top: env(safe-area-inset-top, 0px); z-index: 5; background: var(--bg); padding-block: 8px; display: grid; gap: 8px; border-bottom: 1px solid var(--line); }
.group { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.group b { font: 500 11px/1 var(--mono); letter-spacing: .08em; text-transform: uppercase; color: var(--muted); width: 5.5em; }
button.f { font: 500 13px/1 var(--body); padding: 6px 10px; border-radius: 999px; border: 1px solid var(--line); background: var(--card); color: var(--ink); cursor: pointer; }
button.f[aria-pressed="true"] { background: var(--accent); border-color: var(--accent); color: #fff; }
button.f:focus-visible, #q:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
#q { font: 400 14px/1 var(--body); padding: 7px 10px; border-radius: 8px; border: 1px solid var(--line); background: var(--card); color: var(--ink); min-width: 0; flex: 1 1 220px; max-width: 360px; }
.count { font: 500 13px/1 var(--mono); color: var(--muted); }
.scroll { overflow-x: auto; background: var(--card); border: 1px solid var(--line); border-radius: 10px; }
table { border-collapse: collapse; width: 100%; min-width: 1100px; }
th, td { text-align: left; vertical-align: top; padding: 8px 10px; border-bottom: 1px solid var(--line); }
th { font: 500 11px/1.2 var(--mono); letter-spacing: .08em; text-transform: uppercase; color: var(--muted); background: var(--card); position: sticky; top: 0; }
tbody tr:nth-child(even) td { background: var(--stripe); }
td.unit { white-space: nowrap; }
td.unit .name { font-weight: 700; }
td.unit .sk { display: inline-block; margin-top: 3px; font: 500 12px/1 var(--mono); padding: 3px 6px; border-radius: 4px; }
.k-battle .sk { background: var(--battle-soft); color: var(--battle); }
.k-work .sk { background: var(--work-soft); color: var(--work); }
.k-foe .sk { background: var(--foe-soft); color: var(--foe); }
td.arch { width: 11%; } td.arch .pa { color: var(--muted); } td.body { width: 16%; } td.color { width: 22%; } td.pers { width: 14%; } td.work { width: 18%; } td.carry { width: 17%; }
.fixed { font: 500 10px/1 var(--mono); color: var(--accent); background: var(--accent-soft); padding: 2px 5px; border-radius: 4px; margin-left: 4px; vertical-align: 1px; }
@media (prefers-reduced-motion: reduce) { * { scroll-behavior: auto; } }
</style>
<div class="wrap">
  <header>
    <h1>Unit art table</h1>
    <p>Every sheet in the fixed art set, key fields only: the body archetype and persona (weighted by what fans find hottest, from research), body type, color (natural coloring, then the outfit's 2–3 colors), personality, work pose and what they carry. ${data.filter(d => d.kind !== 'foe').length} units (6 races × 2 genders × 31 top skills) and ${data.filter(d => d.kind === 'foe').length} foe sheets. Clothes, expressions and poses come later. Rows marked <span class="fixed">reviewed</span> are the four you already set.</p>
  </header>
  <div class="bar" role="region" aria-label="Filters">
    <div class="group"><b>Race</b>${['all', ...races].map(r => `<button class="f" data-k="race" data-v="${r}" aria-pressed="${r === 'all'}">${r}</button>`).join('')}</div>
    <div class="group"><b>Gender</b>${['all', 'man', 'woman'].map(g => `<button class="f" data-k="gender" data-v="${g}" aria-pressed="${g === 'all'}">${g}</button>`).join('')}<b style="width:auto;margin-left:12px">Skill</b>${['all', 'battle', 'work', 'foe'].map(k => `<button class="f" data-k="kind" data-v="${k}" aria-pressed="${k === 'all'}">${k === 'work' ? 'non-battle' : k}</button>`).join('')}</div>
    <div class="group"><label class="sr" for="q" hidden>Search</label><input id="q" type="search" placeholder="Search any field: bara, femme fatale, lute…" aria-label="Search any field"><span class="count" id="count"></span></div>
  </div>
  <div class="scroll"><table>
    <thead><tr><th>Unit · top skill</th><th>Archetype · persona</th><th>Body type</th><th>Color</th><th>Personality</th><th>Work</th><th>Carries</th></tr></thead>
    <tbody id="rows"></tbody>
  </table></div>
</div>
<script>
const D = ${JSON.stringify(data)};
const FIXED = new Set(['wolfkin|man|Two-handed', 'human|man|Weapon and Shield', 'elf|woman|Frost Magic', 'catkin|woman|Dual Wield']);
const st = { race: 'all', gender: 'all', kind: 'all', q: '' };
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function draw() {
  const q = st.q.toLowerCase();
  const rows = D.filter(d => (st.race === 'all' || d.race === st.race) && (st.gender === 'all' || d.gender === st.gender) && (st.kind === 'all' || d.kind === st.kind)
    && (!q || [d.u, d.skill, d.archetype, d.persona, d.body, d.color, d.personality, d.work, d.carries].join(' ').toLowerCase().includes(q)));
  document.getElementById('rows').innerHTML = rows.map(d => '<tr class="k-' + d.kind + '"><td class="unit"><span class="name">' + esc(d.u) + '</span>' + (FIXED.has(d.race + '|' + d.gender + '|' + d.skill) ? '<span class="fixed">reviewed</span>' : '') + '<br><span class="sk">' + esc(d.skill) + '</span></td><td class="body">' + esc(d.body) + '</td><td class="color">' + esc(d.color) + '</td><td class="pers">' + esc(d.personality) + '</td><td class="work">' + esc(d.work) + '</td><td class="carry">' + esc(d.carries) + '</td></tr>').join('');
  document.getElementById('count').textContent = rows.length + ' of ' + D.length + ' sheets';
}
document.querySelectorAll('button.f').forEach(b => b.addEventListener('click', () => {
  st[b.dataset.k] = b.dataset.v;
  document.querySelectorAll('button.f[data-k="' + b.dataset.k + '"]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  draw();
}));
document.getElementById('q').addEventListener('input', e => { st.q = e.target.value; draw(); });
draw();
</script>
`;
fs.writeFileSync(process.argv[2], html);
console.log('wrote', process.argv[2], data.length, 'rows');
