"""20 stories by chance from all the finished ones, each with a splash by chance of the same background, gender, merc or captive: python3 page9.py all [seed] -> raw/page9/"""
import html, os, random, re, sys
from pilot3 import D
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/raw/page9'; os.makedirs(O, exist_ok=True); e = html.escape; r = random.Random(int(sys.argv[2]) if len(sys.argv) > 2 else 1)
src = open(H + '/page8.py').read(); S = '/mnt/work/airaider/airaider-splash-v6/keyed/'; from PIL import Image
exec(src[src.index('def splash('):src.index("out = ''; heads")])
for f in os.listdir(O): os.remove(f'{O}/{f}')
from flag import allof
V = allof(); used = set(); out = ''; txt = ''; N = {'mw': 0, 'mm': 0, 'cw': 0, 'cm': 0}
for key in r.sample(sorted(V), 400):
    a, k, b, _ = key.split('|'); s, t, j = V[key]
    ok = [p for p, q in D.items() if p not in used and (q['bg'], q['held'], q['man']) == (b, k[0] == 'c', k[1] == 'm') and os.path.exists(S + p + '.webp')]
    if N[k] == 5 or not ok: continue
    N[k] += 1; p = r.choice(ok); used.add(p); f = p.replace('/', '-') + '.webp'; w, h = splash(p, f)
    out += f'<article><img src="{f}" alt="{e(D[p]["who"])}" width="{w}" height="{h}"><div><h3>{e(a[0].upper() + a[1:])}, {"captive" if k[0] == "c" else "merc"}</h3><p class="who">{b}: {e(j)}</p><p>{e(D[p]["line"])}</p><p>{e(s)} {"<em>" + e(t) + "</em>" if k[0] == "c" else e(t)}</p></div></article>'; txt += f'{a} {k} {b}: {j} | {s} || {t}\n'
t = open(H + '/raw/page8/index.html').read()
t = re.sub(r'<header>.*</main>', lambda m: '<header><h1>Background stories: the finished set</h1><p>Twenty stories by chance from all 47,880. The first line is the picture’s own, then comes the story. A captive’s slanted sentence shows only for some captives. The splash is picked by chance from the same background, as in the game.</p></header><main>' + out + '</main>', t, flags=re.S)
t = re.sub(r'<title>.*?</title>', '<title>Background stories by archetype</title>', t); t = re.sub(r'(name="claude:search" content=")[^"]*', r'\1A page to read: twenty short background stories for characters of the fantasy mercenary game Fort Misfits, each beside a large picture, on brown and cream paper. A writing sample.', t).replace('h3{font-size:26px', 'h3{font-size:22px')
open(O + '/index.html', 'w').write(t); print(txt); print(t.count('<article>'), sum(os.path.getsize(f'{O}/{x}') for x in os.listdir(O)) >> 10, 'KB')
