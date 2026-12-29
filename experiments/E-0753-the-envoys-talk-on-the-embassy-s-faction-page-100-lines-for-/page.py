"""The page to read the lines: python3 page.py -> raw/page (index.html, lines.json, img/)."""
import json, os, sys, re
from PIL import Image
sys.argv = ['x']; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); R = H + '/../..'
sys.argv = ['x', 'prompt', 'jarldom']; import embassy as e
UP = {m[0].strip(): [x.strip() for x in m[1].split('|')] for m in re.findall(r'^\| ([A-Z][a-z]+ [A-Z][a-z]+) \| (.*) \|$', open(R + '/docs/design/v6-modules/Factions.md').read().split('| Favour | −10')[1], re.M)}
C = dict(zip(e.o.V, re.findall(r'`(#\w{6})` / `(#\w{6})`', next(l for l in open(R + '/docs/design/ui-language.md') if 'final (D-1103 point 2692)' in l)))); assert len(C) == 9  # cloth, words
P = H + '/raw/page/'; os.makedirs(P + 'img', exist_ok=True)
F = [dict(id=v, name=e.o.NAME[v], c=C[v][0], k=C[v][1], up=UP[e.o.NAME[v]]) for v in e.o.V]; assert all(len(f['up']) == 6 for f in F)
D = {v: {} for v in e.o.V}
for v in D:
    for r in e.load(v): D[v].setdefault(r['f'], []).append(r['t'])
json.dump(D, open(P + 'lines.json', 'w'), ensure_ascii=False, indent=0)
def pic(a, b, w):
    if not os.path.exists(P + 'img/' + b): i = Image.open(a); i.resize((w, round(i.height * w / i.width)), Image.LANCZOS).save(P + 'img/' + b, quality=84)
import frieze_on as fo
FR = {}  # the woodcuts behind the step's name: where the middle is open, in parts of the picture
for v in e.o.V:
    if not os.path.exists(H + f'/raw/pics/frieze-{v}.png'): print('no woodcut', v); continue
    im, a, b, h = fo.cut(v); FR[v] = dict(a=round(a, 3), b=round(b, 3), h=round(float(h), 3), r=round(im.width / im.height, 3), ink=fo.INK[v]); im.resize((1320, round(1320 * im.height / im.width)), Image.LANCZOS).save(P + f'img/wood-{v}.webp', quality=92)
if os.path.exists(H + '/raw/pics/on-jarldom-1.png'): Image.open(H + '/raw/pics/on-jarldom-1.png').convert('RGB').resize((1672, 941), Image.LANCZOS).save(P + 'img/on-jarldom.webp', quality=93)
open(P + 'index.html', 'w').write(open(H + '/page.html').read().replace('/*F*/', json.dumps(F, ensure_ascii=False)).replace('/*W*/', json.dumps(FR)))
for v in e.o.V:
    pic(R + '/docs/img/concept-art/factions/home-' + e.o.NAME[v].lower().replace(' ', '-') + '.jpg', f'home-{v}.webp', 1400)
    for k in ('man', 'woman'): pic(f'/mnt/work/airaider/assets/v6/envoys/{v}-{k}1.webp', f'{v}-{k[0]}.webp', 640)
print({v: sum(map(len, D[v].values())) for v in D}, os.popen('du -sh ' + P).read())
