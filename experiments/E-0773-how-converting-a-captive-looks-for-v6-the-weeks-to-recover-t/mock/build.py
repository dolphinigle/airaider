"""The accepted screens with the new conversion of captives on them -> raw/play/. python3 mock/build.py
Only patches: teaching (E-0721), a unit's own page (E-0732, as packed for its page), the captive list and the Roster (E-0734). conv.js holds the rule and the block that shows it."""
import base64, glob, io, json, os, re, shutil; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'raw/play/'; P = '/mnt/work/airaider/airaider-splash/pages/'; os.makedirs(O, exist_ok=True)
T = lambda f: open(f).read()
def W(f, s): open(O + f, 'w').write(s)
def S(s, *ab):
    for a, b in ab: assert s.count(a) == 1, (s.count(a), a[:100]); s = s.replace(a, b)
    return s
# ---- the block's own pictures: the finished icons
Q = json.load(open(X('0670') + 'where.json')); slug = lambda s: s.lower().replace(' ', '-')
def uri(i, px=84):
    im = Image.open(f"{X('0670')}raw/cut/{i}.webp").convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((px, px), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'webp', quality=88); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
PIC = {'work': 'Company numbers / Work', 'morale': 'Company numbers / Morale', 'terror': 'Company numbers / Terror', 'weeks': 'Time / Weeks left', 'bed': 'Company numbers / Beds', 'cell': 'Buildings / Prison'}
A = {k: uri(Q[v]) for k, v in PIC.items()}
for n in 'Stubborn Fickle Proud Humble Zealous Cynical Lazy Diligent Deceitful Honest Reckless Patient Wrathful Calm Craven Brave Cruel Kind'.split(): A['tr-' + n.lower()] = uri(Q['Personality and mood / ' + n], 64)
W('conv.js', 'window.CVI=' + json.dumps(A) + ';\n' + T('mock/conv.js')); css = T('mock/conv.css')
# ---- 1. teaching
B = X('0721') + 'raw/play/'
for f in ('art.js', 'splash.js', 'mw.woff2'): shutil.copy(B + f, O + ('teach-' + f if f != 'mw.woff2' else f))
s = T(X('0663') + 'mock/play/others.js'); TR = {p['n'].split(' ')[0]: [t[1] for t in p['traits']] for p in json.loads(s[s.index('[{'):s.rindex(']') + 1]) if p.get('kind') == 'captive'}
s = T(B + 'data.js'); D = json.loads(s[s.index('{'):s.rindex('}') + 1])
BS = P + 'better-screens/'; dat = lambda f: (lambda s: json.loads(s[s.index('{'):s.rindex('}') + 1]))(T(BS + f)); ro, ca = dat('roster-data.js'), dat('captives-data.js'); SEE = {u['n']: u for u in ro['U'] + ca['U']}
for u in D['U']:   # everybody's traits and attributes, as on the Roster and the captive list (the designer, point 4117)
    w = SEE[u['n']]; u['tp'] = [t[1] for t in w['tr']]; u['at'] = [v if isinstance(v, int) else v[0] + v[1] for v in w['at']]
    if u['t'] == 2: u['tr'] = TR[u['n']]
arts = {}
for f in ('roster-art.js', 'captives-art.js'): arts |= {k: v for k, v in re.findall(r'"((?:tr|at)-[a-z-]+)":\s*"(data:[^"]+)"', T(BS + f))}
D['TR'] = ro['TR'] | ca['TR']; miss = {k for u in D['U'] for k in (D['TR'][t] for t in u['tp'])} - set(arts); assert not miss or miss <= set(re.findall(r'--(tr-[a-z-]+)', T(BS + 'roster-art.js'))), miss
W('teach-traits.js', 'Object.assign(window.A,' + json.dumps(arts) + ');')
W('teach-data.js', 'window.D=' + json.dumps(D, ensure_ascii=False)); W('teach.css', T(B + 'style.css') + css + T('mock/rows.css') + T('mock/teach-more.css'))
s = S(T(X('0721') + 'mock/play/game.js'),
  ("k === 'thrall' ? 1 : k === 'merc' ? Math.ceil(1 + 6.25 * (1 - Math.min(1, D.WP[lv(t, 'Leadership')] / RESIST[Math.floor(u.r)]))) :", "CONV[k] ? 1 :"),
  ("const goalOf =", "const rec = (u, k, t) => CV.calc(k, u.r, lv(t, CONV[k].skill), u.tr), place = (u, k) => CONV[k] ? k === 'merc' ? 'hall' : 'yard' : home(u), HOLD = { merc: ['bed', 'bed'], thrall: ['cell', 'cell'] }; let free = 1;\nconst goalOf ="),
  ("w: weeks(u, k, t, goalOf(u, k, t)) }))", "w: CONV[k] ? rec(u, k, t).w : weeks(u, k, t, goalOf(u, k, t)) }))"),
  ("['thrall', 'merc'] : u.sk", "['thrall', 'merc'].filter(k => built[place(u, k)]) : u.sk"),
  ("filter(u => built[home(u)]);", "filter(u => u.t === 2 || built[home(u)]);"),
  ("const off = KD.includes(k) && !built[k === 'merc' ? 'hall' : 'yard'];", "const off = KD.includes(k) && k !== 'captive' && !built[k === 'merc' ? 'hall' : 'yard'];"),
  # a captive's two buttons are icons alone; their names and weeks stand on the card (the designer)
  ('title="${b ? \'\' : why(u, k)}" aria-pressed="${!!cur && cur.p === u.i && cur.k === k}">${I(CONV[k].icon)}<b>${CONV[k].name}</b></button>`; };', 'title="${CONV[k].name}${b ? \'\' : \': \' + why(u, k)}" aria-label="${CONV[k].name}" aria-pressed="${!!cur && cur.p === u.i && cur.k === k}">${I(CONV[k].icon)}</button>`; };'),
  ("conv(u, 'thrall') + conv(u, 'merc')", "can(u).map(k => conv(u, k)).join('')"),
  # the row: traits and attributes as everywhere; no "Captive" under a captive's name; their two buttons at the right edge
  ("const row = u => `<div class=\"rw ", "const ATT = ['str', 'dex', 'int', 'cha', 'con'], ATN = ['Strength', 'Dexterity', 'Intelligence', 'Charisma', 'Constitution'], trs = u => `<div class=\"tr\">${u.tp.map(t => I(D.TR[t], t)).join('')}</div>`, ats = u => `<div class=\"at\">${u.at.map((v, i) => `<span>${I('at-' + ATT[i], ATN[i])}<span class=\"${v >= 12 ? 'hi' : v <= 7 ? 'lo' : ''}\">${v}</span></span>`).join('')}</div>`;\nconst row = u => `<div class=\"rw ${u.t === 2 ? 'cpt' : ''} "),
  ("${work(u)}</div><div class=\"sks\">", "${work(u)}</div>${trs(u)}${ats(u)}<div class=\"sks\">"),
  ("u.t === 2 ? '<s></s>' +", "u.t === 2 ? '<s class=\"sp0\"></s>' +"),
  ("u.t === 2 ? `<span class=\"wk\">${I('captive')}Captive</span>`", "u.t === 2 ? ''"),
  # the card
  ("const k = cur.k, c = CONV[k],", "if (CONV[cur.k]) return top + convCard(u);\n  const k = cur.k, c = CONV[k],"),
  ("function draw(keep) {", """function convCard(u) {
  const k = cur.k, c = CONV[k], T = teachers(u, k), t = D.U[cur.t], h = place(u, k), own = learns(u), as = own && own.k === k && own.t === cur.t, r = rec(u, k, t), [hi, hn] = HOLD[k], one = at(h).filter(l => CONV[l.k] && l !== own), full = one.length ? one : at(h).filter(l => l !== own).length >= room() ? at(h).filter(l => l !== own) : [];
  return `<div class="two">${can(u).map(x => `<button data-u="${u.i}" data-k="${x}" aria-pressed="${x === k}">${I(CONV[x].icon)}${CONV[x].name}</button>`).join('')}</div>${CV.before(k, r)}
  <h4>Teacher<small>weeks to recover</small></h4>
  <div class="ts">${T.map(x => `<button data-t="${x.t.i}" aria-pressed="${x.t.i === cur.t}">${strip(x.t)}${face(x.t, 0)}<b class="tn">${x.t.n}</b><span class="tl">${sk(c.skill)}${lv(x.t, c.skill)}</span>${x.t.job ? I('b-' + slug(x.t.job), x.t.job, 'tj') : I('idle', 'No job', 'tj')}<span class="tw">${I('weeks')}${x.w}</span></button>`).join('')}</div>
  <div class="cost"><b>${I(PLACE[h][1], PLACE[h][0])}1 week</b><span>${t.job ? `Away from work: <span class="aw">${I('b-' + slug(t.job), t.job)}${t.n}</span>` : ''}<span class="aw ${free ? '' : 'none'}"><img src="${CVI[hi]}" alt="">${free ? `Takes a ${hn}` : `No free ${hn}`}</span></span></div>
  ${as ? '<button class="go stop" data-stop>Stop</button>' : !free ? `<button class="go" disabled>No free ${hn}</button>` : full.length ? `<div class="ins">${full.map(l => `<button class="go" data-ins="${l.id}">${face(D.U[l.p], 0, 0)}<span>Instead of ${D.U[l.p].n}</span></button>`).join('')}</div>` : `<button class="go" data-go>${own ? 'Change' : 'Start'}</button>`}</div></div>`;
}
function draw(keep) {"""),
  ("les.push({ id: ++id, h: home(u),", "les.push({ id: ++id, h: place(u, cur.k),"),
  ("if (d.n) { n = +d.n; start(); keep = 0; }", "if (d.go2) { const [p, k] = d.go2.split(','); start(); free = +!d.no; if (d.les) { choose(...JSON.parse(d.les)); put(D.U[cur.p], 1, 0); } fl = new Set(['captive']); choose(+p, k); keep = 0; $$('nav button').forEach(x => x.classList.toggle('sel', x === b)); } else if (d.n) { n = +d.n; start(); keep = 0; }"),
  ("\nstart(); draw(); fit();", "\nstart(); draw(); fit(); $('nav [data-go2]').click();"))
W('teach.js', s)
nav = ''.join(f'<button data-go2="{p},{k}"{x}>{t}</button>' for p, k, x, t in [(50, 'merc', '', '4★ captive to a merc'), (50, 'thrall', '', 'The same to a thrall'), (51, 'thrall', '', '2★ captive, helpful traits'), (52, 'merc', " data-les='[49,\"merc\"]'", 'Another one is in the Hall'), (49, 'merc', ' data-no="1"', 'No free bed')])
page = lambda t, nav, css, js: f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{t}</title><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="{css}"></head><body><nav>{nav}</nav><div id="box"><div id="g"></div></div>' + ''.join(f'<script src="{j}"></script>' for j in js) + '</body></html>'
W('teach.html', page('Teaching: a captive', nav, 'teach.css', ['conv.js', 'teach-art.js', 'teach-traits.js', 'teach-splash.js', 'teach-data.js', 'teach.js']))
# ---- 2. a unit's own page
for f in glob.glob(P + 'unit-bio/*.js') + [P + 'unit-bio/' + f for f in ('mwi.woff2', 'mw.woff2')]:
    f1 = os.path.basename(f); shutil.copy(f, O + ({'people.js': 'unit-people.js', 'art.js': 'unit-art.js', 'icons.js': 'unit-icons.js'}.get(f1, f1)))
s = T(P + 'unit-bio/unit.html')
for a, b in (('src="people.js"', 'src="unit-people.js"'), ('src="art.js"', 'src="unit-art.js"'), ('src="icons.js"', 'src="unit-icons.js"')): s = S(s, (a, b))
for f, o in ((P + 'better-screens/spectral.woff2', 'spectral.woff2'), (X('0663') + 'mock/play/sans.woff2', 'sans.woff2')): shutil.copy(f, O + o)
i = s.index('<div class="cv">${['); j = s.index("</button>`).join('')}</div>`", i) + len("</button>`).join('')}</div>`")
s = s[:i] + """<div class="cvs">${[['thrall', 'Make a thrall', 'Intimidation'], ['merc', 'Win over', 'Leadership']].map(([k, n, sk]) => { const [who, l] = LEAD[k]; return `<button class="cvb"><span class="cvh">${vi(k === 'thrall' ? 'mk-thrall' : 'win')}<b>${n}</b><span class="cvw">${fc(who)}${im('sk-' + sk.toLowerCase() + '.webp')}${l}</span></span>${CV.before(k, CV.calc(k, top, l, p.traits.map(t => t[1])))}</button>`; }).join('')}</div>`""" + s[j:]
s = S(s, ('</style></head>', css + T('mock/unit-more.css') + '</style></head>'), ('<script src="unit-people.js"></script>', '<script src="conv.js"></script><script src="unit-people.js"></script>'),
  ("const show1 = i => {", """const LEAD = { thrall: ['Vashti', 8], merc: ['Ceolnoth Howe', 9] }; // who would do it, and their level (stand-ins)
const NEED = { merc: [0, 0, 3, 6, 9, 12, 16, 20, 26, 32, 38, 45, 52, 59, 68, 78, 89, 102, 118, 137, 158], thrall: [0, 0, 3, 6, 10, 14, 19, 25, 31, 36, 41, 47, 54, 62, 71, 81, 92, 105, 121, 140, 161] };
for (const [n, lead, f] of [['Lyssi', 9, .6], ['Thessa', 13, .8], ['Tala', 8, .75], ['Ichie', 10, .5]]) { const p = PEOPLE.find(p => p.n.startsWith(n)), k = p.kind ?? 'merc', r = CV.calc(k, Math.max(...p.sk.map(z => z[1])), lead, p.traits.map(t => t[1])); r.left = Math.max(1, Math.round(r.w * f)); p.rec = r; const lost = Math.round(NEED[k][p.lv] * r.m * r.left / r.w); (p.sp ??= []).unshift(['conv', k === 'merc' ? 'Taken prisoner' : 'Recently converted', -lost]); p.tot = Math.max(0, p.tot - lost); p.now = Math.max(0, p.now - lost); }
const show1 = i => {"""),
  ("""/ ${p.need}</span></div></div>
<div class="ls">""", """/ ${p.need}</span></div></div>${p.rec ? CV.after(p.kind ?? 'merc', p.rec) : ''}
<div class="ls">"""))
W('unit.html', s)
# ---- 3. the captive list
for f in ('captives.css', 'captives-art.js', 'captives-splash.js', 'captives-data.js'): shutil.copy(P + 'better-screens/' + f, O + f)
W('captives.css', T(O + 'captives.css') + css + T('mock/list-more.css'))
s = S(T(P + 'better-screens/captives.js'),
  ("conv: 'merc', w: 3 }", "conv: 'merc', w: 1 }"), ("winW = u => WIN[Math.min(4, Math.floor(u.r))]", "winW = () => 1"),
  ("<small>on the teaching screen</small>", "<small>${I('weeks')}${CV.wk(CV.calc(f, u.r, f === 'thrall' ? 10 : 13, u.tr.map(t => t[1])).w)} to recover</small>"))
s = S(s, ("</div>${ats(u)}<div class=\"sks\">${u.sk.map(tile).join('')}</div><div class=\"tr\">${u.tr.map(t => I(D.TR[t[1]], t[1], t[1] === trait ? 'on' : '')).join('')}</div>", "</div><div class=\"tr\">${u.tr.map(t => I(D.TR[t[1]], t[1], t[1] === trait ? 'on' : '')).join('')}</div>${ats(u)}<div class=\"sks\">${u.sk.map(tile).join('')}</div>"))
W('captives.css', T(O + 'captives.css') + '.rw{grid-template-columns:28px 85px 176px 138px 172px minmax(0,1fr) 98px 150px;gap:0 6px}')
W('captives.js', s); W('captives.html', page('The captive list', '', 'captives.css', ['conv.js', 'captives-art.js', 'captives-splash.js', 'captives-data.js', 'captives.js']))
# ---- 4. the Roster
for f in ('roster.css', 'roster-art.js', 'roster-data.js'): shutil.copy(P + 'better-screens/' + f, O + f)
W('roster.css', T(O + 'roster.css') + css + T('mock/list-more.css'))
s = S(T(P + 'better-screens/roster.js'), ('<div class="wh">${who(u)}${xp(u)}</div>', '<div class="wh">${who(u)}${xp(u)}${rcv(u)}</div>'),
  ('const row = u =>', "const RC = D.U.filter(u => !out(u)).filter((u, i) => [2, 5, 9, 22].includes(i)).concat(D.U.filter(u => u.t && !out(u)).slice(1, 3)).map((u, i) => [u.i, [9, 21, 4, 13, 2, 6][i]]), rcv = u => { const r = RC.find(r => r[0] === u.i); return r && !out(u) ? `<span class=\"rcv\" title=\"Recovering, ${r[1]} weeks left\"><img src=\"${CVI.weeks}\" alt=\"Recovering\">${r[1]}</span>` : ''; };\nconst row = u =>"))
s = S(s, ("${ats(u)}${sks(u)}${traits(u)}<div class=\"en\">", "${traits(u)}${ats(u)}${sks(u)}<div class=\"en\">"))
s = S(s, ('${ats2(u)}${sks2(u)}<div class="tr">${u.tr.map(t => `<span>${I(D.TR[t[1]])}${t[1]}</span>`).join(\'\')}</div>', '${ats2(u)}<div class="tr">${u.tr.map(t => `<span>${I(D.TR[t[1]])}${t[1]}</span>`).join(\'\')}</div>${sks2(u)}'))   # the card in the captive's order: attributes, traits
W('roster.css', T(O + 'roster.css') + T('mock/rows.css'))
W('roster.js', s); W('roster.html', page('The Roster', '', 'roster.css', ['conv.js', 'roster-art.js', 'roster-data.js', 'roster.js']))
shutil.copy('mock/index.html', O + 'index.html')
n = [O + f for f in os.listdir(O)]; print(len(n), 'files', sum(map(os.path.getsize, n)) / 1e6, 'MB')
