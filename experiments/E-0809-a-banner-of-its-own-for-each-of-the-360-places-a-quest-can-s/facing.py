"""E-0809: facing.py: of everything that goes to the right, Haiku says which way it faces, each drawing by itself and once more mirrored: only when both answers agree does it count -> raw/facing.json. Those that face left are to be mirrored (fixes.json "mirror")."""
import json, os, re, sys, time; from concurrent.futures import ThreadPoolExecutor; from PIL import Image, ImageOps
from onlook import ask, R, here
GO = ('fly', 'soar', 'run', 'ride', 'tramp', 'leap', 'hop', 'volley', 'blast', 'swing', 'flag'); F = here + '/raw/facing.json'; K = json.load(open(F)) if os.path.exists(F) else {}; OUT = here + '/raw/looks/'
def one(a):
    i, n = a; f = f'{here}/raw/cut/{i}-{n}.webp'; key = f'{i}-{n}'; m = f'{os.path.getsize(f)}'
    if K.get(key, [0])[0] == m: return key, K[key]
    im = Image.open(f).convert('RGBA'); b = Image.new('RGBA', (im.width + 80, im.height + 80), (120, 120, 130, 255)); b.alpha_composite(im, (40, 40)); b = b.convert('RGB'); r = R[i]; k = r['movement']['kind']; t = r['movement']['things'][min(n - 5, len(r['movement']['things']) - 1)] if n >= 5 else r['pieces']['big']; said = []
    for turned in (0, 1):
        p = f'{OUT}face-{key}-{turned}.png'; (ImageOps.mirror(b) if turned else b).save(p)
        q = 'To which side does the long arm stand out from the post' if k == 'swing' else 'To which side of its pole does the cloth stream' if k == 'flag' else 'To which side of the picture does it point, face or go: where is its head, bow or front end'
        a = ask(p, f'A cut-out drawing: {t}. {q}? Answer with one word: LEFT, RIGHT or NEITHER (if it has no front, or faces us).').upper(); os.remove(p); w = re.search('LEFT|RIGHT|NEITHER', a); said.append(w[0] if w else '?')
    return key, [m, *said]
todo = []
for i, r in R.items():
    k = r['movement']['kind']
    if k in GO and os.path.exists(f'{here}/raw/cut/{i}-5.webp'): todo += [(i, n) for n in ([1] if r['movement']['where'] == 'big' and k in ('ride', 'tramp') else [5, 6] if k in ('fly', 'soar', 'hop', 'flag') else [5])]
t0 = time.time(); most = float(sys.argv[1]) if len(sys.argv) > 1 else 9e9
with ThreadPoolExecutor(2) as p:
    for got in p.map(lambda a: one(a) if time.time() - t0 < most else None, todo):
        if got: K[got[0]] = got[1]
json.dump(K, open(F, 'w'), indent=0); S = {'left': [], 'unsure': []}
for key, (_, a, b) in K.items():
    if (a, b) == ('LEFT', 'RIGHT'): S['left'].append(key)
    elif (a, b) not in (('RIGHT', 'LEFT'), ('NEITHER', 'NEITHER')): S['unsure'].append((key, a, b))
print(len(K), 'of', len(todo), 'looked at;', S)
