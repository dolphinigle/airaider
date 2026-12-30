"""20 stories by chance from actor.py's run, each with a splash by chance of the same background, gender, merc or captive: python3 page9.py RUN [seed] -> raw/page9/"""
import html, os, random, re, sys
from pilot3 import D
from readactor import load
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/raw/page9'; os.makedirs(O, exist_ok=True); e = html.escape; r = random.Random(int(sys.argv[2]) if len(sys.argv) > 2 else 1)
src = open(H + '/page8.py').read(); S = '/mnt/work/airaider/airaider-splash-v6/keyed/'; from PIL import Image
exec(src[src.index('def splash('):src.index("out = ''; heads")])
for f in os.listdir(O): os.remove(f'{O}/{f}')
F = list(load(sys.argv[1])); used = set(); out = ''; txt = ''
for n, (a, k, L, G) in enumerate(F):
    C = {}
    for i in G: C.setdefault(L[i - 1][0], []).append(i)
    ok = {b: [p for p, q in D.items() if (q['bg'], q['held'], q['man']) == (b, k[0] == 'c', k[1] == 'm') and os.path.exists(S + p + '.webp')] for b in C}
    out += f'<h2>{e(a[0].upper() + a[1:])}, {"captive" if k[0] == "c" else "merc"}</h2>'
    for i in r.sample([i for i in sorted(G) if ok[L[i - 1][0]]], 20 // len(F) + (n < 20 % len(F))):
        b, _, j = L[i - 1]; p = r.choice([x for x in ok[b] if x not in used]); used.add(p); f = p.replace('/', '-') + '.webp'; w, h = splash(p, f); s, t = G[i]
        out += f'<article><img src="{f}" alt="{e(D[p]["who"])}" width="{w}" height="{h}"><div><h3>{b}: {e(j)}</h3><p>{e(D[p]["line"])}</p><p>{e(s)} {"<em>" + e(t) + "</em>" if k[0] == "c" else e(t)}</p></div></article>'; txt += f'{a} {k} {b}: {j} | {s} || {t}\n'
t = open(H + '/raw/page8/index.html').read()
t = re.sub(r'<header>.*</main>', lambda m: '<header><h1>Background stories: one writer for each archetype</h1><p>Twenty stories by chance from the first 456, by six writers, each of whom knows one archetype. The first line is the picture’s own, then comes the new story. A captive’s slanted sentence shows only for some captives. The splash is picked by chance from the same background, as in the game.</p></header><main>' + out + '</main>', t, flags=re.S)
t = re.sub(r'<title>.*?</title>', '<title>Background stories by archetype</title>', t); t = re.sub(r'(name="claude:search" content=")[^"]*', r'\1A page to read: twenty short background stories for characters of the fantasy mercenary game Fort Misfits, grouped by six kinds of person, each beside a large picture, on brown and cream paper. A writing sample.', t).replace('h3{font-size:26px', 'h3{font-size:22px')
open(O + '/index.html', 'w').write(t); print(txt); print(t.count('<article>'), sum(os.path.getsize(f'{O}/{x}') for x in os.listdir(O)) >> 10, 'KB')
