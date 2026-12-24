# Packs mock/ into one page, raw/page/index.html, its pictures inside
import base64, os, re
H = os.path.dirname(os.path.abspath(__file__)); M = H + '/mock/'; os.makedirs(H + '/raw/page', exist_ok=True)
uri = lambda f: f'data:image/{"jpeg" if f.endswith("jpg") else "webp"};base64,' + base64.b64encode(open(M + 'art/' + f, 'rb').read()).decode()
P = {f: uri(f) for f in sorted(os.listdir(M + 'art'))}
css = open(M + 'style.css').read().replace('url(art/wool.jpg)', f'url({P["wool.jpg"]})')
js = open(M + 'app.js').read(); a = 'A = n => `art/${n}`'; b = 'url(art/bg-${cap() ? \'pens\' : \'gate\'}.jpg)'; assert js.count(a) == 1 and js.count(b) == 1
js = js.replace(a, 'A = n => ART[n]').replace(b, "url(${A(`bg-${cap() ? 'pens' : 'gate'}.jpg`)})")
h = open(M + 'index.html').read().replace('<link rel="stylesheet" href="style.css">', f'<style>{css}</style>').replace('<script src="app.js"></script>', '<script>const ART = {\n' + ',\n'.join(f'{k!r}: "{v}"' for k, v in P.items()) + '};</script>\n<script>' + js + '</script>')
assert 'art/' not in re.sub(r'data:[^"\')]+', '', h); open(H + '/raw/page/index.html', 'w').write(h); print(len(h) // 1024, 'KB')
import json
# Round 2: the drawn pictures as the first tab, beside the page in pics/
from PIL import Image
TH = [('cooking', 'Cooking'), ('magic', 'Magic'), ('wolfkin', 'Wolfkin'), ('eastern', 'Eastern human')]
PIC = [('Captives as silhouettes: three ways, the same four leans (Cooking, Magic, Wolfkin, Orc)', [('c4-s1-shadows', '1. Shadows with a rim of light'), ('c4-s2-cloth', '2. A shadow on the lit cloth of the cage'), ('c4-s3-cells', '3. Behind the bars of a lit cell'), ('c4-s2-stars', 'Way 2 in four star versions (Magic)'), ('c4-s2-opens', 'Way 2 opens')]), ('One cover, four star versions (1-2★, 3★, 4★, 5★)', [(f'c3-{k}-{r}', f'{n}, {w}') for k, n in TH for r, w in (('r', 'recruit, first idea'), ('r2', 'recruit, second idea'), ('c', 'captive'))]), ('First cover ideas', [('covers-strangers', 'Strangers: wool cloak, straw hat and grass cape, winter furs, carnival mask, sedan chair, patchwork blanket'), ('covers-captives', 'Captives: covered cage, crate, strongbox, canvas wagon, rolled carpet, wine barrel')]),
 ('A. On the spot', [('a-stranger-waits', 'A stranger waits'), ('a-stranger-cloak-off', 'The cloak flies off'), ('a-stranger-hat-off', 'Another cover: the straw hat and grass cape'), ('a-captive-cloth-off', 'A captive: the cloth comes off the cage'), ('a-captive-crate-bursts', 'Another cover: the crate bursts')]),
 ('B. The big picture', [('b-stranger-sweep', 'The cloak sweeps over the screen'), ('b-stranger-splash', 'It falls from the splash'), ('b-captive-sweep', 'A captive: the crate flies at you'), ('b-captive-splash', 'The canvas falls from the splash')])]
os.makedirs(H + '/raw/page/pics', exist_ok=True); g = ''; miss = []
for t, L in PIC:
    n0 = g; g += f'<h2>{t}</h2><div class="gal">'; got = 0
    for k, c in L:
        f = f'{H}/raw/pics/{k if k[:3] in ("c3-", "c4-") else "c2-" + k}.png'
        if not os.path.exists(f): miss.append(k); continue
        got += 1
        Image.open(f).convert('RGB').save(f'{H}/raw/page/pics/{k}.jpg', quality=90); g += f'<figure><a href="pics/{k}.jpg" target="_blank"><img src="pics/{k}.jpg" alt="{c}" width="1672" height="941"></a><figcaption>{c}</figcaption></figure>'
    g = g + '</div>' if got else n0
print('missing', miss)
rows = lambda kind: ''.join(f'<tr><th>{n}</th>' + ''.join(f'<td><p>{a}</p><p>{b}</p></td>' for a, b in ((r, r2), (c, c2), (o, o2))) + '</tr>' for n, k, r, c, o, r2, c2, o2 in json.load(open(H + '/covers.json')) if k == kind)
lst = '<main id="list" hidden><table><thead><tr><th></th><th>Recruit</th><th>Captive, a container</th><th>Captive, a silhouette</th></tr></thead><tbody>' + ''.join(f'<tr class="g"><td colspan="4">{t}</td></tr>' + rows(k) for t, k in (('No skill or race lean', '-'), ('Skills', 'skill'), ('Races', 'race'))) + '</tbody></table></main>'
h = h.replace('</style>', '#pics{padding:0 16px 32px;max-width:1700px;margin:auto}#pics h2{font:700 28px/1.2 "Spectral SC",serif;margin:26px 0 10px}.gal{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,620px),1fr));gap:18px}.gal figure{margin:0}.gal img{width:100%;height:auto;display:block;border-radius:8px}.gal figcaption{padding:6px 2px;color:#ddd0bd}#tabs{padding:12px 16px 0;display:flex;gap:8px}#tabs button{background:#2c231b;border:1px solid #5b4735;border-radius:8px;padding:9px 20px;min-height:44px;font-weight:700}#tabs button[aria-pressed=true]{background:#d9a441;color:#24180a}#list{padding:16px;max-width:1300px;margin:auto;overflow-x:auto}#list table{border-collapse:collapse;width:100%}#list th,#list td{text-align:left;vertical-align:top;padding:9px 12px;border-bottom:1px solid #43352a}#list tbody th{white-space:nowrap;color:#ffd76a}#list td p{margin:0 0 6px}#list td p+p{color:#cdbb9d}#list .g td{font:700 24px/1.2 "Spectral SC",serif;padding-top:24px}@media(max-width:600px){#list th,#list td{padding:8px 6px}#list tbody th{white-space:normal}}[hidden]{display:none!important}</style>', 1)
h = h.replace('<body>', '<body><nav id="tabs"><button data-t="pics" aria-pressed="true">Pictures</button><button data-t="list" aria-pressed="false">All covers, the list</button><button data-t="play" aria-pressed="false">Playable mock</button></nav><main id="pics">' + g + '</main>' + lst + '<div id="play" hidden>', 1).replace('</body>', '''</div><script>document.querySelector('#tabs').addEventListener('click', e => { const t = e.target.dataset.t; if (!t) return; for (const k of ['pics', 'list', 'play']) { document.getElementById(k).hidden = k !== t; document.querySelector(`[data-t=${k}]`).setAttribute('aria-pressed', k === t); } dispatchEvent(new Event('resize')); });</script></body>''', 1)
open(H + '/raw/page/index.html', 'w').write(h); print(len(h) // 1024, 'KB')
