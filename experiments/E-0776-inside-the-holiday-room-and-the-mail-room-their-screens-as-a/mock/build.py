"""The two rooms' screens -> raw/play/. nice python3 mock/build.py [code]   'code': only the code. Nothing is drawn: the frame, top bar, toggles and upgrades are E-0678's page; the people E-0663's forty mercs and eight thralls as E-0773 packed them for the Roster; their leisure poses v6's own sprites; icons E-0670; rooms and strips of other buildings stand in."""
import base64, glob, io, json, os, re, shutil, sys; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'raw/play/'; os.makedirs(O, exist_ok=True); T = lambda f: open(f).read()
P = X('0678') + 'raw/page/'
for f in ('art.js', 'frame.css', 'ups.js', 'costs.js', 'art-mats.js', 'spectral.woff2', 'glow.js'): shutil.copy(P + f, O + f)
for f in ('room.html', 'room.css', 'room.js', 'index.html'): shutil.copy('mock/' + f, O + f)
shutil.copy('../../docs/img/concept-art/character-guide/13-memories.jpg', O + 'memories.jpg')
if 'code' in sys.argv: sys.exit()
A = {}
def put(k, im, q=88): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, alpha_quality=88, method=4); A[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def out(f, more=''): open(O + f, 'w').write('Object.assign(window.ART??={},' + json.dumps(A) + ');\n' + more); print(f, len(A), os.path.getsize(O + f) >> 10, 'KB'); A.clear()
W = json.load(open(X('0670') + 'where.json'))
def ico(k, n, z=96): im = Image.open(f"{X('0670')}raw/cut/{W[n]}.webp").convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((z, z), Image.LANCZOS); put(k, im)
for k, n in dict(vac='What a unit is or does / Resting', mail='Buttons / Order', idle='What a unit is or does / Idle', goods='Menus and layers / Goods', xp='Company numbers / Experience', wage='Company numbers / Wages', bed='Company numbers / Beds', weeks='Time / Weeks left', cal='Time / Calendar', morale='Company numbers / Morale', leave='Paper and events / Someone leaves', join='Paper and events / Someone joins', relics='Menus and layers / Items', welcome='Quest and route / Thralls welcome', thrall='What a unit is or does / Thrall', merc='What a unit is or does / Merc', dismiss='Buttons / Dismiss', bye='Bonds / Drifted apart', roster='Menus and layers / Roster', mem='Menus and layers / Memories').items(): ico(k, n, 150 if k in ('vac', 'mail', 'welcome') else 96)
for b, s in (('holiday', 'commonroom'), ('mail', 'scriptorium')):   # the strips stand in
    for t in range(1, 5): A[f'strip-{b}{t}'] = 'data:image/webp;base64,' + base64.b64encode(open(f"{X('0678')}raw/strips/{s}-t{t}.webp", 'rb').read()).decode()
for b, r in (('holiday', 'common-room'), ('mail', 'contracts-office')):   # so do the rooms
    for t in range(1, 5): im = Image.open(f"{X('0691')}raw/final/{r}-t{t}.png").convert('RGB'); put(f'room-{b}{t}', im, 86); put(f'small-{b}{t}', im.crop((444, 0, 1330, 887)).resize((300, 300), Image.LANCZOS), 84)
# the people
R = X('0773') + 'raw/play/'; s = T(R + 'roster-art.js'); D = json.loads((lambda d: d[d.index('{'):d.rindex('}') + 1])(T(R + 'roster-data.js'))); pid = {}
for f in ('people.js', 'others.js'):
    q = T(X('0663') + 'mock/play/' + f)
    for p in json.loads(q[q.index('[{'):q.rindex(']') + 1]): pid[p['n'].split(' ')[0]] = (p['pid'], p['cm'])
S = '/mnt/work/airaider/airaider-sprites-v6/cast/'
for k, v in re.findall(r'"((?:tr|at|sk|ra|f|ws)-?[\w-]*)":\s*"(data:[^"]+)"', s): A[k] = v
for u in D['U']:
    i, cm = pid[u['n']]; j = json.load(open(S + i + '.json')); x, y, x2, y2 = j['poses']['leisure']['box']; put(f"l{u['i']}", Image.open(S + i + '.webp').convert('RGBA').crop((x, y, x2, y2)), 90); g = j['poses']['leisure']['points']['ground']; u['lz'] = [x2 - x, y2 - y, j['pxPerCm'], g[0], g[1]]; u['cm'] = cm
out('room-art.js', 'window.D=' + json.dumps(D, ensure_ascii=False) + ';\n')
for k, v in re.findall(r'"(s\d+)":\s*"(data:[^"]+)"', s): im = Image.open(io.BytesIO(base64.b64decode(v.split(',')[1]))).convert('RGB'); im = im.crop((8, 0, im.width - 8, im.height)); im.thumbnail((780, 1040), Image.LANCZOS); put(k, im, 84)
out('room-splash.js')
