"""The page to pick a layout on: unit.html packed with fifteen people -> airaider-splash/pages/unit-bio/. Usage: page.py (after mock/build.py)"""
import base64, json, os, re, shutil
H = os.path.dirname(os.path.abspath(__file__)); M = H + '/mock/'; O = '/mnt/work/airaider/airaider-splash/pages/unit-bio'; os.makedirs(O, exist_ok=True)
load = lambda f: json.JSONDecoder().raw_decode((s := open(M + f).read())[s.index('[{'):])[0]
def others():
    s = open(M + 'others.js').read(); i = s.index('{"n"'); s = '[' + s[i:]; s = s[:s.rindex('}') + 1] + ']'; return json.loads(s)
KEEP = 'Ilyra Renji Gurda Silvan Vashti Rukh Dagan Lyssi Thessa Ceolnoth Ichie Tala Burkloz Ruzga Azkar'.split()
P = [p for p in load('people.js') + others() if p['n'].split()[0] in KEEP]; print(len(P), [p['n'] for p in P])
open(O + '/people.js', 'w').write('const PEOPLE = ' + json.dumps(P, ensure_ascii=False) + ';'); D = M + 'art/'; pids = {p['pid'] for p in P}
allp = {p['pid'] for p in load('people.js') + others()}; txt = json.dumps(P) + open(M + 'unit.html').read()
def want(f):
    q = re.sub(r'(-f\d?)?\.(jpg|webp)$', '', f)
    if q in allp: return q in pids
    if '--' in f and not f.startswith('dc-'): return f.endswith('-f.webp')  # somebody else: only the face
    if f.startswith('sy-'): return f[3] == '4'
    if f.startswith('dc-'): return any(f.startswith('dc-' + x.split('--')[0]) for x in pids)
    if f.startswith('rel-'): return any(p.get('rel') and f == f"rel-{p['rel']['id']}.webp" for p in P)
    return True
# first only what every page needs and the first person; every other person is a small file of its own, fetched when shown or quietly afterwards
import io, glob, hashlib
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
def small(b):
    if b.lstrip()[:1] == b'<': return b  # a drawing, not a photo
    im = Image.open(io.BytesIO(b)); im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB'); o = io.BytesIO(); im.save(o, 'WEBP', quality=84, method=4); o = o.getvalue(); return o if len(o) < len(b) else b
uri = lambda b: ('data:image/webp;base64,' if b[:4] == b'RIFF' else 'data:image/jpeg;base64,' if b[:2] == b'\xff\xd8' else 'data:image/svg+xml;base64,' if b.lstrip()[:1] == b'<' else 'data:image/png;base64,') + base64.b64encode(b).decode()
A = {f: open(D + f, 'rb').read() for f in sorted(os.listdir(D)) if f.endswith(('.webp', '.jpg')) and want(f) and f[:3] not in ('at-', 'sk-', 'bd-', 'tr-') and f[:2] != 'g-'}
for f in ('deco.js', 'strips.js'):
    s = open(M + f).read(); A.update({k: base64.b64decode(v) for k, v in re.findall(r'"([^"]{1,80})":\s*"data:[^,"]*,([^"]*)"', s)})
with ThreadPoolExecutor(4) as x: A = dict(zip(A, x.map(small, A.values())))
def owner(f):  # the people whose page needs the picture; none = every page
    if f.startswith('dc-'): return [p['pid'] for p in P if f.startswith('dc-' + p['pid'].split('--')[0] + '-') and f.split('-')[3] == (p.get('kind') or 'merc')]
    q = re.sub(r'(-f\d)?\.(jpg|webp)$', '', f); return [q] if q in pids else None
packs = {p['pid']: {} for p in P}; base = {}
for f, b in A.items():
    o = owner(f)
    if o is None: base[f] = uri(b)
    for q in o or []: packs[q][f] = uri(b)
for f in glob.glob(O + '/*.js'):
    if not f.endswith('people.js'): os.remove(f)
js = lambda d: 'Object.assign(window.ART ??= {}, ' + json.dumps(d) + ');'
open(O + '/art.js', 'w').write(js(base)); PK = [f"p{i}.js" for i in range(len(P))]
for f, p in zip(PK, P): open(O + '/' + f, 'w').write(js(packs[p['pid']]))
for f in ('strokes.js', 'sans.woff2', 'spectral.woff2', 'mw.woff2', 'mwi.woff2', 'icons.js'): shutil.copy(M + f, O + '/' + f)
u = open(M + 'unit.html').read(); assert not re.search('src="p0', u)
for f in ('deco.js', 'strips.js'): assert u.count(f'<script src="{f}"></script>') == 1; u = u.replace(f'<script src="{f}"></script>', '')
u = u.replace('<script src="others.js"></script>', '<script src="art.js"></script>')
a = 'const show = i => {'; assert u.count(a) == 1
u = u.replace(a, 'const PK = ' + json.dumps(PK) + """, GOT = {}, pack = i => GOT[i] ??= new Promise(ok => { const e = document.createElement('script'); e.src = PK[i]; e.onload = () => { GOT[i].done = 1; ok(); }; e.onerror = () => { delete GOT[i]; tell({ failed: 1 }); }; document.body.append(e); }), tell = m => parent !== window && parent.postMessage(m, '*'); let WANT = -1;
const rest = async () => { for (let i = 0; i < PK.length; i++) await pack(i); };
const show = i => { WANT = i; tell({ busy: !GOT[i]?.done }); pack(i).then(() => { if (WANT !== i) return; show1(i); tell({ busy: false }); if (!rest.on) { rest.on = 1; setTimeout(rest, 800); } }); };
const show1 = i => {"""); open(O + '/unit.html', 'w').write(u)
T = [('a', 'The page, new icons', 'The working page with the finished v6 icons everywhere, to click. Its look is what the painting replaces.')]
W = [('Silvan', 'A merc'), ('Thessa', 'A merc with everything'), ('Ichie', 'A thrall with everything'), ('Ruzga', 'A captive')]
open(O + '/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Unit page with bio and archetype</title><meta name="claude:search" content="The page of one character in the fantasy mercenary game Fort Misfits, with the archetype and bio as muted flavour text at the bottom of the paper, painted designs of the whole page for each of them, and four woodcut designs for its experience and Morale block. Clickable, for a merc, a thrall and a captive."><meta name="viewport" content="width=device-width,initial-scale=1"><style>:root{color-scheme:dark}*{box-sizing:border-box;margin:0}body{background:#17120d;color:#f1e6cf;font:18px/1.4 Georgia,'Times New Roman',serif;padding:12px 16px 40px}nav{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}button{font:inherit;color:inherit;padding:8px 16px;min-height:44px;border:1px solid #7a5a2c;border-radius:8px;background:#2b2118;cursor:pointer}button[aria-pressed=true]{background:#d9a441;color:#1c140c;font-weight:700}button:focus-visible{outline:3px solid #ffd77a;outline-offset:2px}p{margin:0 0 10px;font-size:20px;max-width:1100px}#m{display:block;width:min(100%,1672px);height:auto;margin:auto;border-radius:6px}[hidden]{display:none!important}#s{min-height:1.4em;color:#e8b46a}#f{display:block;border:0;border-radius:6px;background:#0d0a08;aspect-ratio:16/9;width:min(100%,calc((100vh - 200px)*16/9));min-width:min(100%,640px);margin:auto}#full{margin-left:auto}#f:fullscreen{width:100%;height:100%;border-radius:0}</style></head><body><nav aria-label="Bio text" id="t">''' + ''.join(f'<button data-v="{k}">{n}</button>' for k, n, _ in T) + '<button data-v="p">Merc, painted</button><button data-v="q">Thrall, painted</button><button data-v="r">Captive, painted</button><button data-v="m">The bars: 4 designs</button><button id="full">Full screen</button></nav><nav aria-label="Person" id="w">' + ''.join(f'<button data-v="{k}">{n}</button>' for k, n in W) + '''</nav><p id="d"></p><p id="s" role="status">Loading…</p><img id="m" src="page-2.webp" width="1672" height="941" alt="The painted redesign"><iframe id="f" title="The unit page" allowfullscreen></iframe><script>{
const D = ''' + json.dumps({k: d for k, _, d in T}) + ''', f = document.getElementById('f'); let [l, w] = location.hash.slice(1).split(','); l = D[l] || 'pqrm'.includes(l) && l ? l : 'p'; w = w || 'Silvan'; let up = false; const first = l + w;
D.p = 'The whole page redesigned by OpenAI: the same layout, words and icons, a new look, and the carved bars of design A. The workplace is now a big icon without a box.'; D.q = 'A thrall in the same look: Terror in place of Morale, a relic and three injuries.'; D.r = 'A captive in the same look: price, Obedience, who wants to have them, and the two choices, make a thrall or win over.'; const PIC = { p: ['page-2.webp', 1672, 941], q: ['thrall-1.webp', 1672, 941], r: ['captive-1.webp', 1672, 941], m: ['block-1.webp', 1536, 1024] }; D.m = 'The experience and Morale block, painted by OpenAI as a woodcut, four ways. Pick a letter, or mix them ("the bar of A with the pictures of D").'; const go = () => { document.getElementById('d').textContent = D[l]; const M = !!PIC[l], mi = document.getElementById('m'); mi.hidden = !M; if (M) { [mi.src, mi.width, mi.height] = PIC[l]; mi.alt = D[l]; } f.hidden = document.getElementById('s').hidden = document.getElementById('w').hidden = document.getElementById('full').hidden = M; for (const b of document.querySelectorAll('#t [data-v]')) b.setAttribute('aria-pressed', b.dataset.v === l); history.replaceState(null, '', '#' + l + ',' + w); if (M) return; for (const [i, v] of [['t', l], ['w', w]]) document.querySelectorAll('#' + i + ' [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); history.replaceState(null, '', '#' + l + ',' + w); const u = 'unit.html#' + w + ',2,' + l; if (up) f.contentWindow.postMessage({ lay: l, who: w }, '*'); else if (!f.src) f.src = u; };
addEventListener('message', e => { if (e.source !== f.contentWindow) return; const s = document.getElementById('s'); if (e.data.failed) { s.textContent = 'This character did not load. Press the button again.'; return; } s.textContent = e.data.busy ? 'Loading…' : ''; if (!e.data.busy && !up) { up = true; if (first !== l + w) go(); } });
document.querySelectorAll('#t [data-v]').forEach(b => b.onclick = () => { l = b.dataset.v; go(); }); document.querySelectorAll('#w [data-v]').forEach(b => b.onclick = () => { w = b.dataset.v; go(); }); document.getElementById('full').onclick = () => f.requestFullscreen?.().catch(() => {}); go(); }
</script></body></html>'''); n = [O + '/' + f for f in os.listdir(O)]; print(len(A), 'pictures', len(n), 'files', sum(map(os.path.getsize, n)) / 1e6, 'MB')
