# E-0208 review page: python3 page.py <out.html>  (reads table/*.json and quotas-v3.json)
import json, glob, os, sys
here = os.path.dirname(os.path.abspath(__file__))
T = {os.path.basename(f)[:-5]: json.load(open(f)) for f in sorted(glob.glob(os.path.join(here, 'table', '*.json')))}
Q = json.load(open(os.path.join(here, 'quotas-v3.json')))
data = json.dumps({'tables': T, 'quotas': Q['tables']}, separators=(',', ':')).replace('</', '<\\/')
page = r'''<title>Unit Art Roster</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap">
<style>
/* Layout: a muster roll. Pick a race-gender, rows grouped by class, each row one card line: name, persona, clothes, gear, swatches. */
:root { --bg:#f3f2ee; --panel:#fff; --fg:#1d1f24; --mute:#6a6d75; --line:#dcdad3; --accent:#b4532a; --soft:#f1ddd2; --new:#2f7a54; --edit:#9a6a12;
  --f-display:"Chakra Petch","Segoe UI",system-ui,sans-serif; --f-body:"IBM Plex Sans",system-ui,sans-serif; --f-mono:"IBM Plex Mono",ui-monospace,Menlo,monospace; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg:#16171a; --panel:#1f2125; --fg:#e8e6e1; --mute:#9a9ca3; --line:#34363c; --accent:#e08a5e; --soft:#3a2a22; --new:#6cc196; --edit:#e0b052; color-scheme:dark } }
:root[data-theme="dark"] { --bg:#16171a; --panel:#1f2125; --fg:#e8e6e1; --mute:#9a9ca3; --line:#34363c; --accent:#e08a5e; --soft:#3a2a22; --new:#6cc196; --edit:#e0b052; color-scheme:dark }
body { background:var(--bg); color:var(--fg); font:14px/1.5 var(--f-body); }
.wrap { max-width:1100px; margin:0 auto; padding-left:max(16px, env(safe-area-inset-left, 0px)); padding-right:max(16px, env(safe-area-inset-right, 0px)); padding-block:24px 64px; display:grid; gap:18px; }
h1,h2 { font-family:var(--f-display); margin:0; text-wrap:balance; }
h1 { font-size:28px; } h2 { font-size:17px; font-weight:600; display:flex; gap:10px; align-items:baseline; }
h2 small { font:12px var(--f-mono); color:var(--mute); font-weight:400; }
p { margin:0; max-width:72ch; } .lede { color:var(--mute); }
.pick { display:flex; flex-wrap:wrap; gap:6px; }
.pick button { font:500 13px var(--f-body); padding:5px 10px; border-radius:5px; border:1px solid var(--line); background:var(--panel); color:var(--fg); cursor:pointer; }
.pick button[aria-pressed="true"] { background:var(--accent); border-color:var(--accent); color:var(--bg); }
.pick button:focus-visible, input:focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
.tools { display:flex; flex-wrap:wrap; gap:10px; align-items:center; }
input[type=search] { font:14px var(--f-body); padding:6px 10px; border:1px solid var(--line); border-radius:5px; background:var(--panel); color:var(--fg); min-width:0; flex:1 1 220px; max-width:360px; }
.sum { display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:10px 24px; font-size:12.5px; }
.sum div { min-width:0; } .sum b { font-family:var(--f-display); font-weight:600; font-size:13px; display:block; margin-bottom:2px; }
.sum span { display:inline-block; margin:0 10px 2px 0; font-family:var(--f-mono); font-size:12px; }
.sum span i { font-style:normal; color:var(--mute); }
.group { display:grid; gap:6px; }
.row { background:var(--panel); border:1px solid var(--line); border-radius:6px; padding:9px 12px; display:grid; grid-template-columns:minmax(0,15em) minmax(0,1fr) 64px; gap:4px 16px; }
.row .id { display:grid; gap:2px; align-content:start; min-width:0; }
.skill { font:500 11px var(--f-mono); text-transform:uppercase; letter-spacing:.06em; color:var(--accent); }
.name { font:600 15px var(--f-display); }
.tags { display:flex; flex-wrap:wrap; gap:4px; margin-top:3px; }
.tag { font:11.5px var(--f-mono); padding:1px 6px; border-radius:3px; background:var(--soft); }
.tag.new { color:var(--new); background:transparent; border:1px solid var(--new); }
.tag.edit { color:var(--edit); background:transparent; border:1px solid var(--edit); }
.tag.keep { color:var(--mute); background:transparent; border:1px solid var(--line); }
.body { display:grid; gap:3px; min-width:0; font-size:13.5px; }
.body .k { font:500 11px var(--f-mono); color:var(--mute); text-transform:uppercase; letter-spacing:.05em; margin-right:6px; }
.persona { font-weight:500; }
.sw { display:flex; flex-direction:column; gap:3px; }
.sw i { display:block; height:16px; border-radius:3px; border:1px solid var(--line); }
.chg { color:var(--mute); font-size:12.5px; }
.none { color:var(--mute); padding:20px 0; }
@media (max-width:640px) { .row { grid-template-columns:1fr; } .sw { flex-direction:row; } .sw i { flex:1; } }
</style>
<div class="wrap">
  <header style="display:grid;gap:8px">
    <h1>Unit Art Roster</h1>
    <p class="lede">Step 1 of 3 for the unit art set (E-0208): who each of the 540 characters is. One image per race, gender and top skill; a combat skill counts by its fight style. Poses and images come later. Green = new character, amber = an old one changed (reason under the row), grey = kept.</p>
  </header>
  <div class="pick" id="pick" role="group" aria-label="Race and gender"></div>
  <div class="tools"><input type="search" id="q" placeholder="Filter: a skill, persona, garment…" aria-label="Filter rows"><span id="n" class="lede"></span></div>
  <div class="sum" id="sum"></div>
  <div id="list" style="display:grid;gap:18px"></div>
</div>
<script>
const D = __DATA__;
const ORDER = ['human','elf','catkin','wolfkin','orc','dragonkin'].flatMap(r => [r+'-man', r+'-woman']);
const CLS = ['Melee','Ranged','Magic','Spirit','Work'];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const label = t => t.replace('-', ' ').replace(/\b\w/g, c => c.toUpperCase()).replace('Catkin','Catkin');
let cur = 'human-man';
try { cur = localStorage.getItem('roster-t') || cur; } catch {}
if (!D.tables[cur]) cur = ORDER.find(t => D.tables[t]);
const pick = document.getElementById('pick');
for (const t of ORDER) if (D.tables[t]) { const b = document.createElement('button'); b.textContent = label(t); b.dataset.t = t; b.onclick = () => { cur = t; try { localStorage.setItem('roster-t', t); } catch {} render(); }; pick.append(b); }
document.getElementById('q').oninput = render;
function count(rows, f) { const c = {}; for (const r of rows) c[r[f]] = (c[r[f]] || 0) + 1; return c; }
function render() {
  for (const b of pick.children) b.setAttribute('aria-pressed', b.dataset.t === cur);
  const rows = D.tables[cur], q = D.quotas[cur], f = document.getElementById('q').value.toLowerCase().trim();
  const bc = count(rows, 'body'), cc = count(rows, 'clothing_family'), fc = Object.entries(count(rows, 'archetype_family')).sort((a, b) => b[1] - a[1]);
  const ac = count(rows, 'action');
  document.getElementById('sum').innerHTML =
    `<div><b>Bodies (count / quota)</b>${Object.keys(q.body).filter(k => q.body[k] || bc[k]).map(k => `<span>${esc(k)} ${bc[k] || 0}<i>/${q.body[k]}</i></span>`).join('')}</div>` +
    `<div><b>Clothing (count / quota)</b>${Object.keys(q.clothing).filter(k => q.clothing[k] || cc[k]).map(k => `<span>${esc(k)} ${cc[k] || 0}<i>/${q.clothing[k]}</i></span>`).join('')}</div>` +
    `<div><b>Personas</b>${fc.map(([k, n]) => `<span>${esc(k)} ${n}</span>`).join('')}</div>` +
    `<div><b>Rows</b><span>new ${ac.new || 0}</span><span>changed ${ac.edit || 0}</span><span>kept ${ac.keep || 0}</span></div>`;
  const shown = rows.filter(r => !f || JSON.stringify(r).toLowerCase().includes(f));
  document.getElementById('n').textContent = `${shown.length} of ${rows.length} rows`;
  const list = document.getElementById('list'); list.innerHTML = '';
  for (const c of CLS) {
    const g = shown.filter(r => r.class === c); if (!g.length) continue;
    const sec = document.createElement('section'); sec.className = 'group';
    sec.innerHTML = `<h2>${c === 'Work' ? 'Work skills' : c}<small>${g.length}</small></h2>` + g.map(r => `
      <div class="row">
        <div class="id"><span class="skill">${esc(r.skill)}</span><span class="name">${esc(r.name)}</span>
          <div class="tags"><span class="tag">${esc(r.body)}</span><span class="tag ${esc(r.action)}">${r.action === 'edit' ? 'changed' : esc(r.action)}</span>${r.furry && r.furry !== 'none' ? `<span class="tag">${esc(r.furry)}</span>` : ''}</div></div>
        <div class="body">
          <div><span class="k">${esc(r.archetype_family)}</span><span class="persona">${esc(r.twist)}</span></div>
          <div>${esc(r.personality)} · <em>${esc(r.expression)}</em></div>
          <div><span class="k">${esc(r.clothing_family)}${r.clothing_subtype ? ' / ' + esc(r.clothing_subtype) : ''}</span>${esc(r.clothing)}</div>
          <div><span class="k">gear</span>${esc(r.gear)}</div>
          ${r.transform ? `<div><span class="k">beast form</span>${esc(r.transform)}</div>` : ''}
          ${r.work && r.work !== r.key ? `<div><span class="k">work</span>${esc(r.work.replace('-', ' '))}</div>` : ''}
          ${r.change ? `<div class="chg">${r.from ? 'was ' + esc(r.from) + ': ' : ''}${esc(r.change)}</div>` : ''}
        </div>
        <div class="sw" aria-label="colors">${(r.colors || []).map(([n, h]) => `<i style="background:${esc(h)}" title="${esc(n)} ${esc(h)}"></i>`).join('')}</div>
      </div>`).join('');
    list.append(sec);
  }
  if (!shown.length) list.innerHTML = '<p class="none">No row matches that filter.</p>';
}
render();
</script>
'''
open(sys.argv[1], 'w').write(page.replace('__DATA__', data))
print('ok', sum(len(v) for v in T.values()), 'rows')
