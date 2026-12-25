"""The shared paint of the unit pages: raw/pics/sp-*.png (compose6.py) and st-edge/st-paper -> mock/play/strokes.js. Black paint becomes alpha, the page tints it.
For each kind (m merc, t thrall, c captive): six edges, each two drawings one above the other (turned over or not, joined where their tips agree best) as --K-pN, which cuts the portrait, and --K-eN, the paint just past its tips; and four sheets of small marks --K-aN"""
import base64, io, json, multiprocessing, os, random, sys
import numpy as np
from PIL import Image, ImageFilter
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); W, H, S = 1920, 1080, .55; TIP, IN = 846, 715 # the longest tips, the shortest ones
def ink(f, w, h): a = np.asarray(Image.open(f'raw/pics/{f}.png').convert('L').resize((w, h), Image.LANCZOS)).astype(float); return np.clip((238 - a) / 190, 0, 1)
def uri(a, scale=1.0): im = Image.new('RGBA', (a.shape[1], a.shape[0]), 'black'); im.putalpha(Image.fromarray((np.clip(a, 0, 1) * 255).astype('u1'))); im = im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=70, alpha_quality=75, method=3); return 'url(data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode() + ')'
ramp = lambda w, *p: np.interp(np.arange(w), [a for a, _ in p], [b for _, b in p])[None, :]
def ends(a): return np.array([(np.nonzero(r > .5)[0].max(initial=0)) for r in a], float)
def edge(f): # a drawing at the page's size: its longest tips at TIP, its shortest no further in than IN; solid left of them
    h = int(1152 * S); a = np.clip((ink(f, 2048, 1152) - .04) * 1.25, 0, 1); a = np.clip((a - .3) * 2.2, 0, 1) if '-c-' in f else a; # a captive's ink is crisp, no grey haze
    e = ends(np.asarray(Image.fromarray((a * 255).astype('u1')).resize((2048, h), Image.BOX)) / 255); lo, hi = np.percentile(e, [8, 95]); sx = min(S, (TIP - IN) / max(hi - lo, 1)); w = int(2048 * sx)
    s = np.asarray(Image.fromarray((a * 255).astype('u1')).resize((w, h), Image.LANCZOS)).astype(float) / 255; x0 = int(TIP - hi * sx); c = np.zeros((h, 1000)); x = np.arange(1000) - x0; ok = (x >= 0) & (x < w); c[:, ok] = s[:, x[ok]]; c[:, :max(0, x0 + 8)] = 1; c[:, :620] = 1; print(f, 'sx', round(sx, 2), 'tips', *(np.percentile(e, [8, 50, 95]) * sx + x0).round().astype(int)); return c
def join(a, b): # b below a, at the height where their tips agree best
    h = a.shape[0]; ea, eb = ends(a), ends(b); best = min(range(H - h, h - 24), key=lambda y: np.abs(ea[y - 12:y + 12] - eb[y + h - H - 12:y + h - H + 12]).mean() if y + h - H >= 12 else 9e9); c = np.zeros((H, a.shape[1])); t = np.clip((np.arange(H) - best + 5) / 10, 0, 1)[:, None]; A = np.zeros_like(c); A[:h] = a; A[h:] = a[-1]; B = np.zeros_like(c); B[H - h:] = b; B[:H - h] = b[0]; return A * (1 - t) + B * t
def kind(k):
    V = {}; E = dict((('m', ['st-edge', 'sp-m-e1', 'sp-m-e2', 'sp-m-e3', 'sp-m-e4']), ('t', [f'sp-t-e{i}' for i in range(1, 7)]), ('c', [f'sp-c-e{i}' for i in (1, 2, 5, 4, 6)])))[k]
    D = [edge(f) for f in E]; R = random.Random(k + '5'); P = dict(m=[(0, 1), (2, 3), (4, 0), (1, 4), (3, 1), (4, 2)], t=[(0, 4), (5, 1), (2, 3), (4, 1), (3, 5), (2, 0)], c=[(0, 1), (2, 3), (4, 0), (1, 2), (3, 4), (2, 0)])[k]; J = [join(D[a][::R.choice((1, -1))], D[b][::R.choice((1, -1))]) for a, b in P]
    for i, j in enumerate(J):
        V[f'{k}-p{i}'] = uri(j[:, :860] * ramp(860, (846, 1), (859, 0)), .8); q = J[(i + 2) % 6][::-1]; q = np.hstack([np.ones((H, 38)), q])[:, :1000]; V[f'{k}-e{i}'] = uri(q * ramp(1000, (600, 0), (640, 1), (862, .95), (900, .6), (935, 0)), .8)
    for i in range(1, 5): V[f'{k}-a{i - 1}'] = uri(ink(f'sp-{k}-a{i}', W, H), .6)
    return V
def ash(k): # the thrall: the portrait burns away into ashes. Of each drawing the piece still whole is the portrait (p), charred at its rim (r); a loose flake is a bit of the portrait at the rim, then char (c), then ash in one of the three colours (x, y, z), more surely the further it has drifted
    from scipy import ndimage as nd
    V = {}; R = np.random.default_rng(5); Z = .4; h = int(1152 * Z); X0 = 704; W2 = 1100; D = []
    for n in range(1, 6): a = ink(f'as-e{n}', int(2048 * Z), h); g = np.median([np.nonzero(r < .5)[0].min(initial=999) for r in a]); s = int(X0 - g); c = np.zeros((h, W2)); w = min(W2 - s, a.shape[1]); c[:, s:s + w] = a[:, :w]; c[:, :s + 4] = 1; D.append(c)
    F = [ink(f'as-d{n}', 840, 472) for n in range(1, 5)]; first = lambda q: np.array([np.nonzero(r < .5)[0].min(initial=999) for r in q], float)
    for i, T3 in enumerate([(0, 1, 2), (2, 3, 4), (4, 0, 3), (1, 2, 0), (3, 4, 1), (2, 0, 4)]):
        P = np.zeros((H, W2)); Q = np.zeros((H, W2)); C = np.zeros((4, H, W2)); tops = [0, (H - h) // 2, H - h]; cuts = [0]
        for u in (0, 1): a, b, d = first(D[T3[u]]), first(D[T3[u + 1]]), tops[u + 1] - tops[u]; cuts.append(tops[u] + min(range(d + 8, h - 8), key=lambda y: np.abs(a[y - 8:y + 8] - b[y - d - 8:y - d + 8]).mean()))
        cuts.append(H)
        def flakes(q, top, keep, loose): # whole flakes only: a flake belongs to the drawing its middle lies in, so no cut runs through one
            L, m = nd.label(q > .3); body = L[q.shape[0] // 2, 0] if not loose else -1
            for z, o in enumerate(nd.find_objects(L), 1):
                w = np.where(L[o] == z, q[o], 0); y0, x0 = o[0].start + top, o[1].start; cy, d = (o[0].start + o[0].stop) / 2 + top, (o[1].start + o[1].stop) / 2 - X0
                if z == body: ys = np.arange(o[0].start, o[0].stop) + top; w = w * ((ys >= keep[0]) & (ys < keep[1]))[:, None]; T = P
                elif not keep[0] <= cy < keep[1] or w.sum() < .7: continue
                elif not loose and R.random() < 1 - (d + 20) / 55: T = Q
                else: T = C[3] if R.random() < .6 - d / 140 else C[R.integers(3)]
                e = min(H, y0 + w.shape[0]); u = T[max(y0, 0):e, x0:x0 + w.shape[1]]; np.maximum(u, w[max(-y0, 0):max(-y0, 0) + u.shape[0]], out=u)
        for u in (0, 1, 2): flakes(D[T3[u]], tops[u], (cuts[u], cuts[u + 1]), False)
        for u in range(3): q = np.zeros((472, W2)); q[:, 742:] = F[(i + u) % 4][:, :W2 - 742]; flakes(q, u * 330 - 30, (u * 330, u * 330 + 330 if u < 2 else H), True)
        soft = lambda a, s: np.asarray(Image.fromarray((a * 255).astype('u1')).filter(ImageFilter.GaussianBlur(s))).astype(float) / 255; C *= (1 - np.maximum(P, Q))[None]; C[3] *= .85 * ramp(W2, (0, 1), (830, 1), (895, 0)); P = np.maximum(P * np.clip((soft(P, 34) - .42) / .5, 0, 1) ** .8, Q * .9); # the whole piece fades into the paper over some 70 px, its loose bits stay crisp
        fade = ramp(W2, (0, 1), (900, 1), (930, .4), (990, .18), (1099, .1)); P = P * ramp(W2, (0, 1), (850, 1), (858, 0)); blur = lambda s: np.asarray(Image.fromarray((P * 255).astype('u1')).filter(ImageFilter.GaussianBlur(s))).astype(float) / 255
        V[f'ash-p{i}'] = uri(P[:, :860], .9); V[f'ash-r{i}'] = uri((np.clip((1 - blur(50)) * 1.1 - .04, 0, .72) * P)[:, :860], .6)
        for c, m in zip('xyzc', C): V[f'ash-{c}{i}'] = uri(m * fade, .9)
        print('ash', i, 'cuts', cuts[1:3], 'whole till', *np.percentile(first(P[:, :860]), [10, 50, 90]).astype(int), 'shares x y z char', (C.sum((1, 2)) / C.sum()).round(2))
    V['ash-a0'] = uri(ink('th-burn-a1', W, H), .6); return V
def part(k): # each kind on its own, kept in raw/strokes, drawn again only when named on the command line or missing
    f = f'raw/strokes/{k}.json'
    if k in sys.argv[1:] or not os.path.exists(f): json.dump(kind(k) if len(k) == 1 else ash(k), open(f, 'w'))
    return json.load(open(f))
os.makedirs('raw/strokes', exist_ok=True)
with multiprocessing.Pool(3) as pool: V = {a: b for d in pool.map(part, ('m', 'c', 'ash'), 1) for a, b in d.items()}
b = io.BytesIO(); Image.open('raw/pics/st-paper.png').convert('RGB').resize((W, H), Image.LANCZOS).save(b, 'JPEG', quality=84); V['paper'] = 'url(data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode() + ')'
i = Image.open('raw/pics/pp-iron.png').convert('RGB'); g = np.asarray(i).astype(float).min(2); al = np.clip((246 - g) / 60, 0, 1)
for k, box in (('iron', (0, 0, int(i.width * .74), i.height)), ('nail', (int(i.width * .76), 0, i.width, i.height))):
    q = al[box[1]:box[3], box[0]:box[2]]; ys, xs = np.nonzero(q > .3); c = np.dstack([np.asarray(i.crop(box)), (q * 255).astype('u1')]); c = Image.fromarray(c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]); c.thumbnail((460, 460) if k == 'iron' else (130, 130), Image.LANCZOS); b = io.BytesIO(); c.save(b, 'WEBP', quality=88); V[k] = 'url(data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode() + ')'
open('mock/play/strokes.js', 'w').write('{ const s = document.createElement("style"); s.textContent = `:root{' + ';'.join(f'--{k}:{v}' for k, v in V.items()) + '}`; document.head.append(s); }\n'); print(sum(map(len, V.values())) // 1024, 'KB', {k: len(v) // 1024 for k, v in V.items() if k[-1] in '05r'})
