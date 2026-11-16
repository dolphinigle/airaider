# E-0359: the designer's "Unit Art Roster" page (claude.ai/artifact/5QZxedoXwV5zCT3rWi5xei), rebuilt on the current tables:
# a Mercs tab (the E-0354 tables, 9 races x 2 genders x 45) and a Thralls tab (this experiment's tables, 21 rows each).
#   python3 roster.py <out.html>
import json, os, sys, glob, re, collections
here = os.path.dirname(os.path.abspath(__file__)); X = os.path.dirname(here)
E54 = glob.glob(os.path.join(X, 'E-0354-*'))[0]
Q = json.load(open(os.path.join(E54, 'quotas-v4.json')))
DEAL = json.load(open(os.path.join(here, 'deal.json')))
ORDER = [f'{r}-{g}' for r in ['northerner', 'westerner', 'easterner', 'southerner', 'elf', 'catkin', 'wolfkin', 'orc', 'dragonkin'] for g in ['man', 'woman']]
MK = ['key', 'skill', 'class', 'name', 'heritage', 'skin', 'look', 'body', 'bulge', 'body_hair', 'dress', 'archetype_family', 'twist', 'personality', 'expression',
      'clothing_family', 'clothing_subtype', 'clothing', 'colors', 'furry', 'gear', 'work', 'transform', 'height_cm']
TK = ['key', 'skill', 'cls', 'name', 'heritage', 'skin', 'look', 'body_note', 'body', 'bulge', 'body_hair', 'furry', 'archetype_family', 'temperament', 'before', 'personality',
      'expression', 'rags_cut', 'rags', 'weight', 'restraints', 'keepsake', 'job_piece', 'colors', 'height_cm']
mercs = {t: [{k: r.get(k) for k in MK if k in r} for r in json.load(open(os.path.join(E54, 'table', t + '.json')))] for t in ORDER}
thralls = {}
for t in ORDER:
    f = os.path.join(here, 'table', t + '.json')
    if os.path.exists(f): thralls[t] = [{k: r.get(k) for k in TK if k in r} for r in json.load(open(f))]
mq = {t: {'body': Q['tables'][t]['body'], 'clothing': Q['tables'][t]['clothing']} for t in ORDER}
tq = {}
for t in ORDER:
    rs = [r for i, r in DEAL.items() if i.startswith(t + '/')]
    tq[t] = {'body': dict(collections.Counter(r['body'] for r in rs)), 'cut': dict(collections.Counter(r['rags_cut'] for r in rs))}
TEMP = {k: v for k, v in json.load(open(glob.glob(os.path.join(X, 'E-0358-*', 'temperaments.json'))[0])).items() if not k.startswith('_')}
D = {'mercs': mercs, 'thralls': thralls, 'mq': mq, 'tq': tq, 'temps': {k: v['restraints'] for k, v in TEMP.items()}}
head = open(os.path.join(here, 'roster-head.html')).read()
head = head.replace('''<p class="lede">Step 1 of 3 for the unit art set (E-0208): who each of the 540 characters is. One image per race, gender and top skill; a combat skill counts by its fight style. Poses and images come later. Each row also shows its camp trade (work) and, for Beast form, the beast. Green = new character, amber = an old one changed (reason under the row), grey = kept.</p>''',
'''<p class="lede" id="lede"></p>''')
head = head.replace('<div class="pick" id="pick" role="group" aria-label="Race and gender"></div>',
'<div class="pick mode" id="mode" role="group" aria-label="Mercs or thralls"></div>\n  <div class="pick" id="pick" role="group" aria-label="Race and gender"></div>')
head = head.replace('.none { color:var(--mute); padding:20px 0; }', '''.none { color:var(--mute); padding:20px 0; }
.mode button { font:600 15px var(--f-display); padding:7px 16px; }
.tag.w-none { color:var(--mute); background:transparent; border:1px solid var(--line); } .tag.w-light { background:var(--soft); } .tag.w-middle { color:var(--edit); background:transparent; border:1px solid var(--edit); } .tag.w-heavy { color:var(--bg); background:var(--accent); }
.tag.t { font-weight:500; }''')
LEDE = {'mercs': 'Who each of the 810 mercs is (E-0354): one image per race, gender and top skill, a combat skill counted by its fight style. Nine races, the four human races with their heritage looks. Each row shows the archetype and twist, the outfit, the gear, the camp trade and, for Beast form, the beast. Images for all 810 are drawn (E-0354 run full).',
        'thralls': 'Who each of the 378 thralls and captives is (E-0359, D-0861): one image per race, gender and top skill, the four combat classes counted once each (no image per fight style) plus the 17 work skills. Each thrall is a new person, never the merc on the same slot (D-0862). Body, bulge, heritage and archetype mix come from the race’s own merc table; the temperament from the archetype; the restraints by temperament (none, light, middle, heavy; D-0863, D-0864); rags in undyed tones with one keepsake in their old colour and a job piece. No poses or images yet.'}
js = r'''
<script>
const D = __DATA__;
const LEDE = __LEDE__;
const ORDER = __ORDER__;
const CLS = ['Melee','Ranged','Magic','Spirit','Work'];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const label = t => t.replace('-', ' ').replace(/\b\w/g, c => c.toUpperCase()).replace('Northerner','Northern').replace('Westerner','Western').replace('Easterner','Eastern').replace('Southerner','Southern');
let mode = 'thralls', cur = 'northerner-man';
try { mode = localStorage.getItem('roster-m') || mode; cur = localStorage.getItem('roster-t2') || cur; } catch {}
if (location.hash === '#mercs' || location.hash === '#thralls') mode = location.hash.slice(1);
if (!Object.keys(D.thralls).length) mode = 'mercs';
const modeEl = document.getElementById('mode'), pick = document.getElementById('pick');
for (const [m, n] of [['mercs', 'Mercs'], ['thralls', 'Thralls']]) { const b = document.createElement('button'); b.textContent = n; b.dataset.m = m; b.onclick = () => { mode = m; try { localStorage.setItem('roster-m', m); } catch {} history.replaceState(null, '', '#' + m); render(); }; modeEl.append(b); }
for (const t of ORDER) { const b = document.createElement('button'); b.textContent = label(t); b.dataset.t = t; b.onclick = () => { cur = t; try { localStorage.setItem('roster-t2', t); } catch {} render(); }; pick.append(b); }
document.getElementById('q').oninput = render;
window.addEventListener('hashchange', () => { if (location.hash === '#mercs' || location.hash === '#thralls') { mode = location.hash.slice(1); render(); } });
const count = (rows, f) => { const c = {}; for (const r of rows) { const v = typeof r[f] === 'object' ? JSON.stringify(r[f]) : r[f]; c[v] = (c[v] || 0) + 1; } return c; };
const sw = r => `<div class="sw" aria-label="colors">${(r.colors || []).map(([n, h]) => `<i style="background:${esc(h)}" title="${esc(n)} ${esc(h)}"></i>`).join('')}</div>`;
const line = (k, v) => v ? `<div><span class="k">${k}</span>${esc(v)}</div>` : '';
function mercRow(r) {
  return `<div class="row"><div class="id"><span class="skill">${esc(r.skill)}</span><span class="name">${esc(r.name)}</span>
    <div class="tags"><span class="tag">${esc(r.body)}</span>${r.bulge === 'large' ? '<span class="tag">bulge</span>' : ''}${r.heritage ? `<span class="tag">${esc(r.heritage)}</span>` : ''}${r.dress ? `<span class="tag keep">${esc(r.dress)} dress</span>` : ''}${r.furry && r.furry !== 'none' ? `<span class="tag">${esc(r.furry)}</span>` : ''}<span class="tag keep">${esc(r.height_cm)} cm</span></div></div>
    <div class="body"><div><span class="k">${esc(r.archetype_family)}</span><span class="persona">${esc(r.twist)}</span></div>
      <div>${esc(r.personality)} · <em>${esc(r.expression)}</em></div>${line('look', r.look)}
      <div><span class="k">${esc(r.clothing_family)}${r.clothing_subtype ? ' / ' + esc(r.clothing_subtype) : ''}</span>${esc(r.clothing)}</div>
      ${line('gear', r.gear)}${line('beast form', r.transform)}${r.work && r.work !== r.key ? line('work', r.work.replace('-', ' ')) : ''}</div>${sw(r)}</div>`;
}
function thrallRow(r) {
  return `<div class="row"><div class="id"><span class="skill">${esc(r.skill)}</span><span class="name">${esc(r.name)}</span>
    <div class="tags"><span class="tag t">${esc(r.temperament)}</span><span class="tag w-${esc(r.weight)}">${r.weight === 'none' ? 'no restraints' : esc(r.weight)}</span><span class="tag">${esc(r.body)}</span>${r.bulge === 'large' ? '<span class="tag">bulge</span>' : ''}${r.heritage ? `<span class="tag">${esc(r.heritage)}</span>` : ''}${r.furry && r.furry !== 'none' ? `<span class="tag">${esc(r.furry)}</span>` : ''}<span class="tag keep">${esc(r.rags_cut)} rags</span><span class="tag keep">${esc(r.height_cm)} cm</span></div></div>
    <div class="body"><div><span class="k">${esc(r.archetype_family)}</span><span class="persona">${esc(r.before)}</span></div>
      <div>${esc(r.personality)} · <em>${esc(r.expression)}</em></div>${line('look', r.look)}${line('body', r.body_note)}
      ${line('rags', r.rags)}${r.weight !== 'none' ? line('restraints', r.restraints) : ''}${line('keepsake', r.keepsake)}${line('job piece', r.job_piece)}</div>${sw(r)}</div>`;
}
function render() {
  document.getElementById('lede').textContent = LEDE[mode];
  for (const b of modeEl.children) b.setAttribute('aria-pressed', b.dataset.m === mode);
  const tabs = D[mode];
  for (const b of pick.children) { b.setAttribute('aria-pressed', b.dataset.t === cur); b.hidden = !tabs[b.dataset.t]; }
  if (!tabs[cur]) cur = ORDER.find(t => tabs[t]);
  const rows = tabs[cur] || [], f = document.getElementById('q').value.toLowerCase().trim();
  const span = (o, q) => Object.keys({...(q || {}), ...o}).filter(k => k !== 'undefined').map(k => `<span>${esc(k)} ${o[k] || 0}${q ? `<i>/${q[k] || 0}</i>` : ''}</span>`).join('');
  const fam = Object.entries(count(rows, 'archetype_family')).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<span>${esc(k)} ${n}</span>`).join('');
  let sum;
  if (mode === 'mercs') {
    const q = D.mq[cur];
    sum = `<div><b>Bodies (count / quota)</b>${span(count(rows, 'body'), q.body)}</div><div><b>Clothing (count / quota)</b>${span(count(rows, 'clothing_family'), q.clothing)}</div><div><b>Archetypes</b>${fam}</div>`
      + (rows[0]?.heritage ? `<div><b>Heritage</b>${span(count(rows, 'heritage'))}</div><div><b>Dress</b>${span(count(rows, 'dress'))}</div>` : '')
      + (cur.endsWith('-man') ? `<div><b>Bulge</b>${span(count(rows, 'bulge'))}</div>` : '');
  } else {
    const q = D.tq[cur];
    sum = `<div><b>Bodies (count / dealt from the merc quota)</b>${span(count(rows, 'body'), q.body)}</div><div><b>Rags (count / dealt)</b>${span(count(rows, 'rags_cut'), q.cut)}</div>`
      + `<div><b>Temperaments</b>${Object.entries(count(rows, 'temperament')).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<span>${esc(k)} ${n}</span>`).join('')}</div>`
      + `<div><b>Restraints</b>${span(count(rows, 'weight'))}</div><div><b>Archetypes</b>${fam}</div>`
      + (rows[0]?.heritage ? `<div><b>Heritage</b>${span(count(rows, 'heritage'))}</div>` : '') + (cur.endsWith('-man') ? `<div><b>Bulge</b>${span(count(rows, 'bulge'))}</div>` : '');
  }
  document.getElementById('sum').innerHTML = sum;
  const shown = rows.filter(r => !f || JSON.stringify(r).toLowerCase().includes(f));
  document.getElementById('n').textContent = `${shown.length} of ${rows.length} rows`;
  const list = document.getElementById('list'); list.innerHTML = '';
  for (const c of CLS) {
    const g = shown.filter(r => (r.class || r.cls) === c); if (!g.length) continue;
    const sec = document.createElement('section'); sec.className = 'group';
    sec.innerHTML = `<h2>${c === 'Work' ? 'Work skills' : c}<small>${g.length}</small></h2>` + g.map(mode === 'mercs' ? mercRow : thrallRow).join('');
    list.append(sec);
  }
  if (!shown.length) list.innerHTML = '<p class="none">No row matches that filter.</p>';
}
render();
</script>
'''
js = js.replace('__DATA__', json.dumps(D, ensure_ascii=False)).replace('__LEDE__', json.dumps(LEDE)).replace('__ORDER__', json.dumps(ORDER))
open(sys.argv[1], 'w').write(head + js)
print(sys.argv[1], sum(len(v) for v in mercs.values()), 'mercs', sum(len(v) for v in thralls.values()), 'thralls', os.path.getsize(sys.argv[1]) // 1024, 'KB')
