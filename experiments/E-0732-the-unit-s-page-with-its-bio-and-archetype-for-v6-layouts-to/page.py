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
    if f.startswith('sy-'): return f[3] == '4'
    if f.startswith('dc-'): return any(f.startswith('dc-' + x.split('--')[0]) for x in pids)
    if f.startswith('rel-'): return any(p.get('rel') and f == f"rel-{p['rel']['id']}.webp" for p in P)
    return True
L = [f for f in sorted(os.listdir(D)) if want(f)]; uri = lambda f: f'data:image/{"jpeg" if f.endswith("jpg") else "webp"};base64,' + base64.b64encode(open(D + f, 'rb').read()).decode()
open(O + '/art.js', 'w').write('Object.assign(window.ART ??= {}, ' + json.dumps({f: uri(f) for f in L}) + ');')
for f in ('strokes.js', 'deco.js', 'strips.js', 'sans.woff2', 'spectral.woff2'): shutil.copy(M + f, O + '/' + f)
u = open(M + 'unit.html').read().replace('<script src="others.js"></script>', '<script src="art.js"></script>'); open(O + '/unit.html', 'w').write(u)
T = [('a', 'A: on the paper', 'The archetype and the bio open the paper. Always in view, nothing on the picture.'), ('b', 'B: a Story page', 'The archetype stands under the name. The bio is behind the Story tab, together with where they are from, who they are close to and what they remember.'), ('c', 'C: on the picture', 'The archetype and the bio stand under the name, on the picture. The traits move to the top of the paper.')]
W = [('Silvan', 'A merc'), ('Thessa', 'A merc with everything'), ('Ichie', 'A thrall with everything'), ('Ruzga', 'A captive')]
open(O + '/index.html', 'w').write('''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Unit page with bio and archetype</title><meta name="claude:search" content="Three clickable layouts of a unit's own page in the fantasy mercenary game Fort Misfits, each with the unit's archetype and bio: on the paper, on a Story page, or on the picture. Shown for a merc, a thrall and a captive. For the designer to pick one."><meta name="viewport" content="width=device-width,initial-scale=1"><style>:root{color-scheme:dark}*{box-sizing:border-box;margin:0}body{background:#17120d;color:#f1e6cf;font:18px/1.4 Georgia,'Times New Roman',serif;padding:12px 16px 40px}nav{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}button{font:inherit;color:inherit;padding:8px 16px;min-height:44px;border:1px solid #7a5a2c;border-radius:8px;background:#2b2118;cursor:pointer}button[aria-pressed=true]{background:#d9a441;color:#1c140c;font-weight:700}button:focus-visible{outline:3px solid #ffd77a;outline-offset:2px}p{margin:0 0 10px;font-size:20px;max-width:1100px}#f{display:block;border:0;border-radius:6px;background:#0d0a08;aspect-ratio:16/9;width:min(100%,calc((100vh - 200px)*16/9));min-width:min(100%,640px);margin:auto}#full{margin-left:auto}#f:fullscreen{width:100%;height:100%;border-radius:0}</style></head><body><nav aria-label="Layout" id="t">''' + ''.join(f'<button data-v="{k}">{n}</button>' for k, n, _ in T) + '<button id="full">Full screen</button></nav><nav aria-label="Person" id="w">' + ''.join(f'<button data-v="{k}">{n}</button>' for k, n in W) + '''</nav><p id="d"></p><iframe id="f" title="The unit page" allowfullscreen></iframe><script>{
const D = ''' + json.dumps({k: d for k, _, d in T}) + ''', f = document.getElementById('f'); let [l, w] = location.hash.slice(1).split(','); l = D[l] ? l : 'a'; w = w || 'Silvan';
const go = () => { document.getElementById('d').textContent = D[l]; for (const [i, v] of [['t', l], ['w', w]]) document.querySelectorAll('#' + i + ' [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); history.replaceState(null, '', '#' + l + ',' + w); const u = 'unit.html#' + w + ',2,' + l; if (f.contentWindow && f.src) f.contentWindow.postMessage({ lay: l, who: w }, '*'); else f.src = u; };
document.querySelectorAll('#t [data-v]').forEach(b => b.onclick = () => { l = b.dataset.v; go(); }); document.querySelectorAll('#w [data-v]').forEach(b => b.onclick = () => { w = b.dataset.v; go(); }); document.getElementById('full').onclick = () => f.requestFullscreen?.().catch(() => {}); go(); }
</script></body></html>'''); n = [O + '/' + f for f in os.listdir(O)]; print(len(L), 'pictures', len(n), 'files', sum(map(os.path.getsize, n)) / 1e6, 'MB')
