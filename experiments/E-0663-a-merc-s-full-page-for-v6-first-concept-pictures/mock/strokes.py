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
OPT = ('whip',) # the thrall's marks (compose10.py), picked by the designer: a dense wide band of whip lashes over the whole height of the page's edge, going blurred and see-through to the left, over the portrait. (Before: chains, both, ropes, counted days: git history)
def marks(k):
    from scipy import ndimage as nd
    S = [] # every lash on its own
    for f in range(1, 5):
        a = np.clip((ink(f'bg-whip{f}', 607, H) - .25) * 1.8, 0, 1); L, m = nd.label(a > .2, np.ones((3, 3))); O = nd.find_objects(L); n = nd.sum(a > .2, L, range(1, m + 1))
        for z in np.nonzero(n > 20000)[0]: # with the drops nearest to it
            o = O[z]; q = a[o] * (L[o] == z + 1); small = np.isin(L[o], np.nonzero(n < 900)[0] + 1) & ((nd.maximum_filter(q, 47) > .5)); S.append(np.maximum(q, a[o] * small))
    V = {}; X = np.arange(1100); N = 15
    for i in range(6): # few and huge, as many as a merc's strokes: fifteen down the edge, three across them the other way
        R = random.Random({2: 192, 5: 185}.get(i, 170 + i)); C = np.zeros((3, H, 1100)); deck = R.sample(S, len(S)) * 3
        head = [(deck[q], 0, -40 + (H + 80) * q / (N - 1) + R.uniform(-14, 14), R.uniform(.92, 1.08), R.uniform(-7, 7), R.uniform(764, 796), False) for q in range(N)]; tail = [(deck[N + q], 0, H * (q + R.uniform(.25, .75)) / 3, R.uniform(.7, .85), R.uniform(-8, 8), R.uniform(775, 800), True) for q in range(3)]; R.shuffle(head)
        def lay(s, y, z, turn, x, flip):
            im = Image.fromarray((s[::-1 if flip else 1] * 255).astype('u1')); im = im.resize((int(im.width * z * .6), int(im.height * z)), Image.LANCZOS)
            b = np.asarray(im) / 255.; hh, ww = b.shape; th = hh * .42; v = np.arange(hh)[:, None] + np.arange(ww)[None] * (hh - th) / ww * (-1 if flip else 1); n = nd.gaussian_filter1d(np.random.RandomState(R.randrange(10 ** 6)).rand(3 * hh + 9), 1.6); n = n.argsort().argsort() / len(n); at = (np.arange(ww) / ww)[None]; dry = np.clip((at - .5) / .46, 0, 1) ** 1.3 * .95 # its far end runs dry: streaks along the lash, more and more of them
            b = b * np.clip((n[np.clip(v + hh, 0, len(n) - 1).astype(int)] - dry) * 9 + 1, 0, 1) * np.clip((at - .04) / .4, 0, 1); im = Image.fromarray((b * 255).astype('u1')).rotate(turn, Image.BICUBIC, expand=True); a = np.asarray(im) / 255.; full = np.zeros((H, 1100)); y0, x0 = int(y - a.shape[0] / 2), int(x - a.shape[1] / 2); t0, b0, r0 = max(0, y0), min(H, y0 + a.shape[0]), min(1100, x0 + a.shape[1])
            if b0 <= t0: return full
            full[t0:b0, x0:r0] = a[t0 - y0:b0 - y0, :r0 - x0]; return full
        pic = np.zeros((H, 1100)); own = set(R.sample(range(1, N - 1, 2), 3) + R.sample(range(2, N - 1, 2), 2)) # five of the fifteen are bitten out of the page by the picture itself, as in the merc's edge
        order = [(q, *h) for q, h in enumerate(sorted(head, key=lambda h: h[2]))]; R.shuffle(order)
        for q, s, c, y, z, turn, x, flip in order + [(-1, *h) for h in tail]:
            full = lay(s, y, z, turn, x + (14 if q in own else 0), flip); rows = np.nonzero(full.any(1))[0]
            if not len(rows): continue
            t0, b0 = max(0, rows[0] - 8), min(H, rows[-1] + 9); gone = 1 - np.clip(nd.maximum_filter(full[t0:b0], 7), 0, 1); C[:, t0:b0] *= gone; pic[t0:b0] *= gone
            if q in own: pic = np.maximum(pic, full)
            else: c = int(C.sum((1, 2)).argmin()); C[c] = np.maximum(C[c], full)
        wob = nd.gaussian_filter1d(np.random.RandomState(40 + i).randn(H), 26, mode='wrap'); XX = X[None] + (wob / wob.std() * 24)[:, None]; see = np.interp(XX, (610, 690), (0, 1)); soft = np.interp(XX, (670, 765), (1, 0)); ground = np.interp(XX, (690, 790), (0, 1)); # nowhere a straight start
        right = np.interp(X, (895, 925, 985), (1, .2, .05))
        cover = np.maximum(C.max(0), pic); U = nd.binary_closing(np.pad(cover > .4, 20, mode='edge'), iterations=9)[20:-20, 20:-20]; U = nd.gaussian_filter(nd.binary_erosion(U, iterations=2, border_value=1).astype(float), 1.2); U = U * (1 - nd.gaussian_filter(nd.maximum_filter(pic, 3), 1)) * np.interp(X, (786, 830), (1, 0)); V[f'{k}-u{i}'] = uri((U * (1 - soft) + nd.gaussian_filter(U, 9) * soft) * ground * right, .9) # the dark that lies under them all, closes every gap
        C = np.stack([(m * (1 - soft) + nd.gaussian_filter(m, 9) * soft) * see * right for m in C])
        edge_x = 786 + 14 * nd.gaussian_filter1d(np.random.RandomState(i).randn(H), 30, mode='wrap') * 8; P = np.clip((edge_x[:, None] + 22 - X[None, :860]) / 44, 0, 1); P = np.maximum(P, (pic * np.interp(X, (838, 858), (1, 0)))[:, :860]) # the portrait's own end, soft, under the lashes
        V[f'{k}-p{i}'] = uri(P, .9)
        for c, m in zip('xyz', C): V[f'{k}-{c}{i}'] = uri(m, .9)
        band = np.nonzero(cover[:, 560:] > .5); print(k, i, 'edge covered', round(float((np.maximum(cover, U)[:, 740:790] > .5).mean()), 2), 'worst 40 rows', round(float(nd.uniform_filter1d((np.maximum(cover, U)[:, 765:810] > .5).mean(1), 40).min()), 2), 'colour px', *(C > .5).sum((1, 2)))
    return V
def part(k): # each kind on its own, kept in raw/strokes, drawn again only when named on the command line or missing
    f = f'raw/strokes/{k}.json'
    if k in sys.argv[1:] or not os.path.exists(f): json.dump(kind(k) if len(k) == 1 else marks(k), open(f, 'w'))
    return json.load(open(f))
os.makedirs('raw/strokes', exist_ok=True)
with multiprocessing.Pool(3) as pool: V = {a: b for d in pool.map(part, ('m', 'c') + OPT, 1) for a, b in d.items()}
b = io.BytesIO(); Image.open('raw/pics/st-paper.png').convert('RGB').resize((W, H), Image.LANCZOS).save(b, 'JPEG', quality=84); V['paper'] = 'url(data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode() + ')'
i = Image.open('raw/pics/pp-iron.png').convert('RGB'); g = np.asarray(i).astype(float).min(2); al = np.clip((246 - g) / 60, 0, 1)
for k, box in (('iron', (0, 0, int(i.width * .74), i.height)), ('nail', (int(i.width * .76), 0, i.width, i.height))):
    q = al[box[1]:box[3], box[0]:box[2]]; ys, xs = np.nonzero(q > .3); c = np.dstack([np.asarray(i.crop(box)), (q * 255).astype('u1')]); c = Image.fromarray(c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]); c.thumbnail((460, 460) if k == 'iron' else (130, 130), Image.LANCZOS); b = io.BytesIO(); c.save(b, 'WEBP', quality=88); V[k] = 'url(data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode() + ')'
open('mock/play/strokes.js', 'w').write('{ const s = document.createElement("style"); s.textContent = `:root{' + ';'.join(f'--{k}:{v}' for k, v in V.items()) + '}`; document.head.append(s); }\n'); print(sum(map(len, V.values())) // 1024, 'KB', {k: len(v) // 1024 for k, v in V.items() if k[-1] in '05r'})
