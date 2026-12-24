# Packs mock/ into one page: raw/page/index.html and art.js (the pictures inside). Writes only what changed
import base64, json, os
H = os.path.dirname(os.path.abspath(__file__)); M = H + '/mock/'; A = H + '/raw/art/'
def put(f, t):
    if not (os.path.exists(f) and open(f).read() == t): open(f, 'w').write(t); print('wrote', os.path.basename(f), len(t) // 1024, 'KB')
D = json.load(open(M + 'data.json'))
for u in D['units']: u['f'] = f"pk-{u.get('pid') or u['art'].replace('/', '--')}-f.webp"
put(H + '/raw/page/art.js', 'const ART = {\n' + ',\n'.join(f'{f!r}: "data:image/webp;base64,{base64.b64encode(open(A + f, "rb").read()).decode()}"' for f in sorted(os.listdir(A)) if f != 'room.webp') + '};\n')
js = open(M + 'app.js').read(); a = 'A = n => `raw/art/${n}`'; assert js.count(a) == 1
h = open(M + 'index.html').read().replace('<link rel="stylesheet" href="style.css">', '<style>' + open(M + 'style.css').read() + '</style>').replace('<script src="app.js"></script>', '<script src="art.js"></script><script>const DATA = ' + json.dumps(D, ensure_ascii=False) + ';\n' + js.replace(a, 'A = n => ART[n]') + '</script>')
# the finished pictures as the first tab, beside the page in pics/ (PIC: file in raw/pics, caption)
from PIL import Image
PIC = json.load(open(H + '/pics.json')) if os.path.exists(H + '/pics.json') else []; os.makedirs(H + '/raw/page/pics', exist_ok=True); g = ''
for k, c in PIC:
    f, o = f'{H}/raw/pics/{k}.png', f'{H}/raw/page/pics/{k}.jpg'
    if not os.path.exists(o) or os.path.getmtime(o) < os.path.getmtime(f): Image.open(f).convert('RGB').save(o, quality=91); print('wrote', k)
    g += f'<figure><button class="zoom" aria-label="Enlarge: {c}"><img src="pics/{k}.jpg" alt="{c}" width="1672" height="941"></button><figcaption>{c}</figcaption></figure>'
if PIC:
    h = h.replace('</style>', '#pics{padding:8px 16px 32px;max-width:1700px;margin:auto;display:grid;gap:22px}#pics figure{margin:0}#pics img{width:100%;height:auto;display:block;border-radius:8px}figcaption{padding:6px 2px;color:#ddd0bd}.zoom{border:0;padding:0;background:none;width:100%}#tabs{padding:12px 16px 0;display:flex;gap:8px}#tabs button{background:#2c231b;border:1px solid #5b4735;border-radius:8px;padding:8px 18px;min-height:44px}#tabs button[aria-pressed=true]{background:#d9a441;color:#24180a;font-weight:700}dialog{border:0;padding:0;background:#000;max-width:none;max-height:none;width:100vw;height:100vh}dialog img{width:100%;height:100%;object-fit:contain}[hidden]{display:none!important}</style>', 1)
    h = h.replace('<body>', '<body><nav id="tabs"><button data-t="pics" aria-pressed="true">Pictures</button><button data-t="play" aria-pressed="false">The mock</button></nav><main id="pics">' + g + '</main><div id="play" hidden>', 1).replace('</body>', """</div><dialog id="big"><img alt=""></dialog><script>{ const D = document.getElementById('big'), T = document.getElementById('tabs'); document.getElementById('pics').addEventListener('click', e => { const z = e.target.closest('.zoom'); if (z) { D.firstChild.src = z.firstChild.src; D.showModal(); } }); D.addEventListener('click', () => D.close());
T.addEventListener('click', e => { const t = e.target.dataset.t; if (!t) return; for (const k of ['pics', 'play']) { document.getElementById(k).hidden = k !== t; T.querySelector(`[data-t=${k}]`).setAttribute('aria-pressed', k === t); } dispatchEvent(new Event('resize')); }); }</script></body>""", 1)
put(H + '/raw/page/index.html', h)
