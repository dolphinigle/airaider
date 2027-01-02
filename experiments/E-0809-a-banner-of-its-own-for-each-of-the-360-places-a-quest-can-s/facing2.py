"""E-0809: facing2.py: what facing.py left open: posts and flags measured (on which side the foot is), the rest shown to Haiku beside its mirror image, in both orders."""
import json, os, re, numpy as np; from concurrent.futures import ThreadPoolExecutor; from PIL import Image, ImageOps
from onlook import ask, R, here; import moves as V
K = json.load(open(here + '/raw/facing.json')); F = here + '/raw/facing2.json'; D = json.load(open(F)) if os.path.exists(F) else {}
def one(key):
    i, n = key.rsplit('-', 1); r = R[i]; k = r['movement']['kind']; f = f'{here}/raw/cut/{key}.webp'; im = Image.open(f).convert('RGBA'); m = str(os.path.getsize(f))
    if D.get(key, [0])[0] == m: return key, D[key]
    if k in ('swing', 'flag'): p = V.Pic(key, np.asarray(im.getchannel('A'))); c = (p.base[0] + p.base[1]) / 2; return key, [m, 'RIGHT' if c < .45 else 'LEFT' if c > .55 else '?', f'foot at {c:.2f}', k]
    im.thumbnail((620, 620)); t = r['movement']['things'][0] if n != '1' else r['pieces']['big']; said = []
    for turned in (0, 1):
        two = Image.new('RGBA', (im.width * 2 + 120, im.height + 80), (120, 120, 130, 255)); a = im.convert('RGBA'); b = ImageOps.mirror(a); two.alpha_composite(b if turned else a, (40, 40)); two.alpha_composite(a if turned else b, (80 + im.width, 40)); p = f'{here}/raw/looks/two-{key}-{turned}.png'; two.convert('RGB').save(p)
        w = ask(p, f'The same drawing twice, the second time mirrored: {t}. In one of the two it would move towards the RIGHT edge of the picture if it went forwards (head, bow or front end to the right). Which one: FIRST (left one) or SECOND (right one)? Look where the head or front is, think in one short sentence, then end with the one word FIRST, SECOND or NEITHER.').upper(); os.remove(p); w = re.findall('FIRST|SECOND|NEITHER', w); said.append(w[-1] if w else '?')
    return key, [m, {('FIRST', 'SECOND'): 'RIGHT', ('SECOND', 'FIRST'): 'LEFT', ('NEITHER', 'NEITHER'): 'NEITHER'}.get(tuple(said), '?'), *said, k]
todo = [k for k, (_, a, b) in K.items() if (a, b) != ('RIGHT', 'LEFT') and (a, b) != ('NEITHER', 'NEITHER') or R[k.rsplit('-', 1)[0]]['movement']['kind'] in ('swing', 'flag')]
with ThreadPoolExecutor(2) as p:
    for k, v in p.map(one, todo): D[k] = v; json.dump(D, open(F, 'w'), indent=0)
for w in ('LEFT', '?', 'NEITHER'): print(w, [(k, *v[2:]) for k, v in D.items() if v[1] == w])
print('right', sum(v[1] == 'RIGHT' for v in D.values()))
