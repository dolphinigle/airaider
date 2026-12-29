"""The accepted Roster (E-0715: mercs and thralls) and captive list (E-0723) with the stamp on whoever is not here -> mock/play/roster.html, captives.html. python3 mock/lists/build.py
Only patches: both screens stay as accepted. The captives' buttons Make a thrall and Win over lead to the teaching screen (point 3713)."""
import base64, glob, io, json, os, re, shutil; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'mock/play/'; os.makedirs(O, exist_ok=True); open(O + '.gitignore', 'w').write('*\n')
R, C, ST = X('0715') + 'raw/page/', X('0723') + 'raw/play/', open('mock/lists/stamp.css').read(); T = lambda f: open(f).read()
def W(f, s): open(O + f, 'w').write(s)
def P(s, *ab):
    for a, b in ab: assert s.count(a) == 1, (s.count(a), a[:90]); s = s.replace(a, b)
    return s
u64 = lambda b: 'data:image/webp;base64,' + base64.b64encode(b).decode()
page = lambda t, k, js: f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{t}</title><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="{k}.css"></head><body><nav></nav><div id="box"><div id="g"></div></div>' + ''.join(f'<script src="{j}"></script>' for j in js) + '</body></html>'
STAMP = "const OUT = { quest: ['AWAY', 'on-a-quest', 'On a quest'], loan: ['AWAY', 'hand', 'On loan'], lesson: ['BUSY', 'studying', 'In a lesson'], run: ['AWAY', 'run', 'Ran away'], conv: ['BUSY'], sold: ['SOLD'] }, stamp = u => out(u) ? `<b class=\"stamp\">${OUT[out(u)][0]}</b>` : '';\n"
# ---- the Roster
A, Z = {}, {}
for f in glob.glob(R + 'i/*.webp'):
    k = os.path.basename(f)[:-5]
    if k[:2] == 'pt': continue
    if re.fullmatch(r's\d+', k): im = Image.open(f).convert('RGB').resize((858, 1144), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'webp', quality=74, method=4); Z[k] = u64(b.getvalue())
    else: A[k] = u64(open(f, 'rb').read())
ca = T(C + 'art.js'); ca = json.loads(ca[ca.index('{'):ca.rindex('}') + 1])
for k in ('hand', 'studying', 'run', 'weeks'): A[k] = ca[k]
W('roster-art.js', 'window.A=' + json.dumps(A, indent=0) + ';window.Z=' + json.dumps(Z, indent=0)); shutil.copy(R + 'data.js', O + 'roster-data.js'); shutil.copy(R + 'mw.woff2', O)
s = P(T(X('0715') + 'mock/play/game.js'),
  ('`<img src="i/${k}.webp" alt', '`<img src="${A[k]}" alt'),
  ('let n = 48,', """{ const F = D.U.filter(u => !u.away && !u.hurt && !u.t), H = D.U.filter(u => u.t); D.U.forEach(u => { if (u.away) u.out = 'quest'; }); for (const [u, o, w] of [[F[1], 'loan', 3], [F[4], 'lesson', 2], [F[8], 'loan', 1], [H[1], 'run', 2], [H[3], 'lesson', 1]]) { u.out = o; u.w = w; } }
const out = u => u.out || '';
""" + STAMP + 'let n = 48,'),
  ("'on-a-quest': ['On a quest', u => u.away]", "'on-a-quest': ['Away or busy', u => u.out]"),
  ('background-image:url(i/ws-${u.t', 'background-image:var(--ws-${u.t'), ("${u.r % 1 ? '-half' : ''}.webp)\"></i>`, mark", "${u.r % 1 ? '-half' : ''})\"></i>`, mark"),
  ("mark = u => u.hurt ? 'hurt' : u.away ? 'on-a-quest' : u.t ? 'thrall' : ''", "mark = u => out(u) ? '' : u.hurt ? 'hurt' : u.t ? 'thrall' : ''"),
  ("<div class=\"fc ${u.away ? 'aw' : ''}\">${I('f' + u.i)}", "<div class=\"fc ${out(u) ? 'aw' : ''}\">${I('f' + u.i)}${stamp(u)}"), ('class="mk" src="i/${mark(u)}.webp"', 'class="mk" src="${A[mark(u)]}"'),
  ('work = u => u.job ?', "work = u => out(u) ? `<span class=\"wk\">${I(OUT[u.out][1])}${OUT[u.out][2]}${u.w ? `<span class=\"w\">${I('weeks', 'Weeks left')}${u.w}</span>` : ''}</span>` : u.job ?"),
  ('<button class="sp" data-big aria-label="See the picture large" style="background-image:url(i/s${u.i}.webp)">', '<button class="sp ${out(u) ? \'aw\' : \'\'}" data-big aria-label="See the picture large" style="background-image:url(${Z[\'s\' + u.i]})">${stamp(u)}'),
  ("${u.away ? `<span>${I('on-a-quest')}</span>` : ''}", ''), ('<img src="i/s${P.i}.webp"', '<img src="${Z[\'s\' + P.i]}"'))
W('roster.js', "const root = document.documentElement.style; root.setProperty('--bar', `url(${A.bar})`); root.setProperty('--ground', `url(${A.ground})`); for (const k in A) if (k.startsWith('ws-')) root.setProperty('--' + k, `url(${A[k]})`);\n" + s)
W('roster.css', T(X('0715') + 'mock/play/style.css').replace('url(i/bar.webp)', 'var(--bar)').replace('url(i/ground.webp)', 'var(--ground)') + ST); W('roster.html', page('The Roster', 'roster', ['roster-art.js', 'roster-data.js', 'roster.js']))
# ---- the captive list
for a, b in (('art.js', 'captives-art.js'), ('data.js', 'captives-data.js'), ('splash.js', 'captives-splash.js')): shutil.copy(C + a, O + b)
s = P(T(X('0723') + 'mock/play/game.js'),
  ('const face = (u, m = 1) =>', "const out = u => u.run ? 'run' : u.conv ? 'conv' : u.fate === 'sell' && done(u) ? 'sold' : '';\n" + STAMP + 'const face = (u, m = 1) =>'),
  ("<span class=\"fc\">${I('f' + u.i, m ? '' : u.n)}${m ? I(", "<span class=\"fc ${out(u) ? 'aw' : ''}\">${I('f' + u.i, m ? '' : u.n)}${stamp(u)}${m && !out(u) ? I("),
  ("['run', 'On the run', 'bad']", "['run', 'Ran away', 'bad']"), ('<div class="sp" style="background-image:url(${Z[u.i]})">', '<div class="sp ${out(u) ? \'aw\' : \'\'}" style="background-image:url(${Z[u.i]})">${stamp(u)}'),
  ("P('thrall', 'Make a thrall', lesson('thrall'), no('thrall'))", "TS('thrall', 'Make a thrall')"), ("P('merc', 'Win over', lesson('merc'), no('merc'))", "u.conv ? P('merc', 'Win over', lesson('merc'), 0) : TS('merc', 'Win over')"),
  ("  const lesson = f =>", "  const TS = (f, t) => `<button data-say=\"Opens the teaching screen with ${u.n} chosen. No Exercise Yard yet: it says to build one first\" ${u.conv ? 'disabled' : ''}>${I(f)}<span><b>${t}</b><small>on the teaching screen</small></span></button>`;\n  const lesson = f =>"),
  ('}, 1800)', '}, 3000)'))
W('captives.js', s); W('captives.css', T(C + 'style.css') + ST); W('captives.html', page('The captive list', 'captives', ['captives-art.js', 'captives-splash.js', 'captives-data.js', 'captives.js']))
print({f: os.path.getsize(O + f) // 1024 for f in sorted(os.listdir(O)) if f.startswith(('roster', 'captives'))})
