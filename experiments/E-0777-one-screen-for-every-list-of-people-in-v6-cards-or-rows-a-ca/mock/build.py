"""One screen for every list of people -> raw/play/. nice python3 mock/build.py [code]   'code': only the code. Nothing is drawn: people, icons and top bar are E-0776's page (so the Roster's), captives E-0723's, their figures v6's own sprites, rooms E-0691, signs E-0685."""
import base64, glob, io, json, os, re, shutil, sys; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'raw/play/'; os.makedirs(O, exist_ok=True); T = lambda f: open(f).read()
H = X('0776'); P = H + 'raw/play/'
for f in ('art.js', 'frame.css', 'room-art.js', 'room-splash.js', 'spectral.woff2', 'memories.jpg'): shutil.copy(P + f, O + f)
shutil.copy(H + 'raw/pics/letters-2.png', 'raw/letters-2.png'); shutil.copy(H + 'mock/room.css', O + 'room.css')
shutil.copy(H + 'raw/play/letters-2.jpg', O + 'letters-2.jpg')
for f in ('index.html', 'people.html', 'people.css', 'people.js'): shutil.copy('mock/' + f, O + f) if os.path.exists('mock/' + f) else None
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
# the captives' faces, strips, traits and buttons, under names of their own
for k, v in re.findall(r'"([\w-]+)":\s*"(data:[^"]+)"', T(R + 'captives-art.js')):
    if re.match(r'f\d+$', k): A['c' + k] = v
    elif k.startswith(('ws-captive', 'tr-')) or k in ('thrall', 'merc', 'letgo', 'sell', 'gold', 'obedience', 'weeks', 'captive', 'pens'): A[k if k.startswith('ws-') else 'c-' + k] = v
for k, v in re.findall(r'"(\d+)":\s*"data:image/\w+;base64,([^"]+)"', T(R + 'captives-splash.js')): im = Image.open(io.BytesIO(base64.b64decode(v))).convert('RGB'); im.thumbnail((700, 940), Image.LANCZOS); put('cs' + k, im, 82)
# the painted stamps of the accepted letters: E-0776 raw/pics/letters-2.png, places found in stamps()
W = json.load(open(X('0670') + 'where.json'))
for k, n in {'terror': 'Company numbers / Terror', 'cards': 'Menus and layers / Paper', 'rows': 'Menus and layers / Roster', 'gold': 'Company numbers / Gold', 'cal': 'Time / Calendar', 'mem': 'Menus and layers / Memories'}.items():
    if n not in W: print('no icon', n); continue
    im = Image.open(f"{X('0670')}raw/cut/{W[n]}.webp").convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((96, 96), Image.LANCZOS); put('i-' + k, im)
open(O + 'people-art.js', 'w').write('Object.assign(window.ART??={},' + json.dumps(A) + ');\nwindow.FIG=' + json.dumps(Z) + ';window.CD=' + json.dumps(C, ensure_ascii=False) + ';\n'); print(len(A), os.path.getsize(O + 'people-art.js') >> 10, 'KB')
