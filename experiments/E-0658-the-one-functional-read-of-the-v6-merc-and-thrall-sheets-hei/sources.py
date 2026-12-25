"""E-0658: a Haiku reader on particle sources: the picture with one box drawn on it, is that thing really there? Every fourth box is put on another part of the figure.
  python3 -B sources.py N"""
from fxlib import *; import read as R, random
from concurrent.futures import ThreadPoolExecutor
D = json.load(open(FX + '/points.json')); A = [(u, n, s) for u, d in D.items() for n, f in d['frames'].items() for s in f['sources']]; rg = random.Random(3); os.makedirs(FX + '/judge', exist_ok=True)
def one(j):
    i, (u, n, s) = j; im = R.load(u)[0][n]['im']; fake = i % 4 == 0; x, y = s['x'] * im.width, s['y'] * im.height; w, h = max(16, s['w'] * im.width), max(16, s['h'] * im.height); g = random.Random(i)
    if fake:
        a = np.argwhere(np.asarray(im)[..., 3] > 40); a = a[np.hypot(a[:, 1] - x, a[:, 0] - y) > .3 * im.height]
        if len(a): y, x = (float(v) for v in a[g.randrange(len(a))])
        else: fake = False
    z = min(2.6, 1300 / im.width); b = Image.new('RGBA', im.size, (118, 120, 126, 255)); b.alpha_composite(im); b = b.resize((int(im.width * z), int(im.height * z)), Image.LANCZOS).convert('RGB'); ImageDraw.Draw(b).rectangle([(x - w / 2) * z, (y - h / 2) * z, (x + w / 2) * z, (y + h / 2) * z], outline=(255, 0, 160), width=3); p = f'{FX}/judge/src-{i}.jpg'; b.save(p, quality=90)
    t = js(call([(p, '')], f'A game character. A pink box was drawn by a machine that wanted to mark a place where a "{s["type"]}" particle effect ({R.F.TYPES[s["type"]]}) belongs, because something drawn there burns, glows, smokes, steams or drips. Some boxes are wrong on purpose. Say what is really inside the box. Answer with only JSON: {{"inside": "a lit candle", "fits": "yes", "partly" or "no"}}')) or {}
    return fake, s['type'], n, t.get('fits'), t.get('inside'), u
with ThreadPoolExecutor(3) as X: O = list(X.map(one, enumerate(rg.sample(A, int(sys.argv[1])))))
json.dump(O, open(FX + '/judge/sources.json', 'w'))
for f in (True, False): L = [o for o in O if o[0] == f]; print('put elsewhere' if f else 'real', len(L), {k: sum(o[3] == k for o in L) for k in ('yes', 'partly', 'no')})
[print(o) for o in O if not o[0] and o[3] != 'yes']
