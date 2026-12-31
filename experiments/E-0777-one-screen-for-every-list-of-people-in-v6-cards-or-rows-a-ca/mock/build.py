"""Cards in the accepted lists -> raw/play/. nice python3 mock/build.py [code]   'code': only the code. The Roster and the captive list ARE the accepted mocks (E-0773 raw/play), only patched here: their rows, filters, right cards and foot stay as they are; mock/cards.js adds the cards. The Mail Room is E-0776's. Nothing is drawn: figures are v6's own sprites, rooms E-0691, signs E-0685."""
import base64, glob, io, json, os, re, shutil, sys; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'raw/play/'; os.makedirs(O, exist_ok=True); T = lambda f: open(f).read()
P, M = X('0773') + 'raw/play/', X('0776') + 'raw/play/'
for f in ('roster-art.js', 'roster-data.js', 'captives-art.js', 'captives-data.js', 'captives-splash.js', 'conv.js', 'roster.css', 'captives.css', 'mw.woff2', 'mwi.woff2', 'sans.woff2'): shutil.copy(P + f, O + f)
for f in ('art.js', 'art-mats.js', 'costs.js', 'ups.js', 'frame.css', 'room.css', 'room.js', 'room.html', 'room-art.js', 'room-splash.js', 'spectral.woff2', 'memories.jpg', 'letters-2.jpg'): shutil.copy(M + f, O + f)
for f in ('index.html', 'cards.js', 'cards.css'): shutil.copy('mock/' + f, O + f)
def patch(f, *ab):
    s = T(P + f)
    for a, b, n in ab: assert s.count(a) == n, (f, s.count(a), a); s = s.replace(a, b)
    open(O + f, 'w').write(s)
for f in ('roster', 'captives'): patch(f + '.html', ('</head>', '<link rel="stylesheet" href="cards.css"></head>', 1), (f'<script src="{f}.js">', f'<script src="cards-art.js"></script><script src="cards.js"></script><script src="{f}.js">', 1))
KEYS = ("$('.rw[aria-pressed=true]').scrollIntoView", "$('.rw[aria-pressed=true],.pcd[aria-pressed=true]').scrollIntoView", 1)
patch('roster.js', ('L.map(row)', 'L.map(ROWS ? row : person)', 1), ('<div class="sc">', '<div class="sc ${ROWS ? \'\' : \'cds\'}">', 1), ('<div class="sl">${HOW.map(', '<div class="sl">${tabs()}${HOW.slice(1).map(', 1), ('<div id="K">', '<div id="K" class="k-${u.t ? \'pass\' : \'form\'}">', 1), ("<button class=\"so\" data-t", "${toggle()}<button class=\"so\" data-t", 1), ('${xp(u)}</div></div></button>', '${xp(u)}${caught(u)}</div></div></button>', 1), KEYS)
patch('captives.js', ('L.map(row)', 'L.map(ROWS ? row : captive)', 1), ('<div class="sc">', '<div class="sc ${ROWS ? \'\' : \'cds\'}">', 1), ("e.target.closest('.rw')", "e.target.closest('.rw,.pcd')", 1), ('<div id="K"><div class="sp', '<div id="K" class="k-writ"><div class="sp', 1), ("<button class=\"so\" data-t", "${toggle()}<button class=\"so\" data-t", 1), ('${stat(u)}</div></div></div><div class="bt">', '${stat(u)}${caught(u)}</div></div></div><div class="bt">', 1), KEYS)
if 'code' in sys.argv: sys.exit()
A = {}; slug = lambda s: s.lower().replace(' ', '-').replace("'", '-').replace('’', '-')
def put(k, im, q=86): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=4); A[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
js = lambda f: (lambda s: json.loads(s[s.index('{'):s.rindex('}') + 1]))(T(f)); R = X('0773') + 'raw/play/'; D = js(R + 'roster-data.js'); C = js(R + 'captives-data.js'); pid = {}
for f in ('people.js', 'others.js'):
    q = T(X('0663') + 'mock/play/' + f)
    for p in json.loads(q[q.index('[{'):q.rindex(']') + 1]): pid[p['n'].split(' ')[0]] = p['pid']
for n, race, g, look in re.findall(r"^new\('(\w+)', '(\w+)', '(\w+)', '([\w-]+)'", T(X('0723') + 'mock/pack.py'), re.M): pid[n] = f'{race}-{g}--thrall-{look}'
S = '/mnt/work/airaider/airaider-sprites-v6/cast/'; Z = {}
def figure(k, n, pose):
    i = pid[n]; j = json.load(open(S + i + '.json')); pose = pose if pose in j['poses'] else 'idle'; x, y, x2, y2 = j['poses'][pose]['box']; g = j['poses'][pose]['points']['ground']; put(k, Image.open(S + i + '.webp').convert('RGBA').crop((x, y, x2, y2)), 88); Z[k] = [x2 - x, y2 - y, j['pxPerCm'], g[0], g[1]]
rooms = set()
for u in D['U']: figure(f"w{u['i']}", u['n'], 'work' if u['job'] else 'rest'); rooms.add(slug(u['job']) if u['job'] else 'common-room')
for u in C['U']: figure(f"cw{u['i']}", u['n'], 'sad' if u['i'] % 3 else 'idle')
for r in rooms | {'prison'}:
    f = next((f for t in (2, 1, 3) for f in [f"{X('0691')}raw/final/{r}-t{t}.png"] if os.path.exists(f)), None)
    if not f: print('no room', r); continue
    im = Image.open(f).convert('RGB'); im.thumbnail((900, 700), Image.LANCZOS); put('room-' + r, im, 84)
    if r != 'prison': A['sign-' + r] = 'data:image/webp;base64,' + base64.b64encode(open(f"{X('0685')}mock/play/i/s-{r}.webp", 'rb').read()).decode()
open(O + 'cards-art.js', 'w').write('window.ART2=' + json.dumps(A) + ';\nwindow.FIG=' + json.dumps(Z) + ';\n'); print(len(A), os.path.getsize(O + 'cards-art.js') >> 10, 'KB')
