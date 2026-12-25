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
OPT = ('whip', 'chain', 'mix') # the thrall's marks (compose10.py): one mark, one colour. whip: lashes in turn in the three colours over a lashed edge; chain: three chains, one a colour, in front of a brushed edge; mix: lashes in two, a chain in the third. (Ropes and counted days did not read; sheets full of marks over each other read as one wash)
def marks(k):
    from scipy import ndimage as nd
    V = {}; Z = .62; h, w = int(H * Z), int(607 * Z); fade = ramp(1100, (0, 1), (900, 1), (926, .28), (990, .1), (1099, .05)); crisp = lambda a: np.clip((a - .25) * 1.8, 0, 1)
    def chain(n, mid, turn): a = crisp(ink(f'wm-chain-s{n}', w, h)); a = a[:, ::turn]; two = np.vstack([a, a[::-1]])[(n * 90) % (2 * h - H):][:H]; c = np.zeros((H, 1100)); x = int(mid - np.average(np.arange(w), weights=a.sum(0))); c[:, x:x + w] = two; return c # below its end it goes on mirrored, so the links meet
    def lashes(i, colours): # every lash whole, coloured in turn from the top
        C = np.zeros((3, H, 1100)); a = np.vstack([crisp(ink(f'wm-whip-d{3 - (i + q) % 2}', w, h))[::1 if (i + q) % 3 else -1] for q in (0, 1)])[:H]; L, m = nd.label(a > .2, np.ones((3, 3))); O = nd.find_objects(L); big = sorted((z for z in range(1, m + 1) if (O[z - 1][1].stop - O[z - 1][1].start) > 90), key=lambda z: O[z - 1][0].start)
        own = {z: colours[q % len(colours)] for q, z in enumerate(big)}; mid = {z: (O[z - 1][0].start + O[z - 1][0].stop) / 2 for z in big}
        for z in range(1, m + 1): o = O[z - 1]; y = (o[0].start + o[0].stop) / 2; c = own.get(z, own[min(big, key=lambda b: abs(mid[b] - y))]); u = C[c, o[0], o[1].start + 668:o[1].stop + 668]; np.maximum(u, np.where(L[o] == z, a[o], 0), out=u)
        return C
    e = ink('wm-whip-e1', 607, H); M = [edge(f) for f in ('sp-m-e1', 'sp-m-e4', 'st-edge')]
    for i in range(4):
        if k == 'chain': b = join(M[i % 3], M[(i + 1) % 3][::-1]); P = np.hstack([b[:, 8:], np.zeros((H, 108))]); q = (i % 2) * 2 - 1; C = np.stack([chain(1 + i % 3, 842, q), chain(1 + (i + 1) % 3, 778, -q), chain(1 + (i + 2) % 3, 892, q)])
        else: f = e[::1 if i % 2 else -1]; s = int(742 - np.median([np.nonzero(r < .5)[0].min(initial=607) for r in f])); P = np.zeros((H, 1100)); P[:, s:s + 607] = f[:, :min(607, 1100 - s)]; P[:, :s + 4] = 1; C = lashes(i, (0, 1, 2) if k == 'whip' else (0, 1))
        if k == 'mix': C[2] = chain(1 + i % 3, 836, 1 if i % 2 else -1)
        V[f'{k}-p{i}'] = uri(P[:, :860] * ramp(860, (840, 1), (856, 0)), .9)
        for c, m in zip('xyz', C): V[f'{k}-{c}{i}'] = uri(m * fade, .9)
        print(k, i, 'whole till', *np.percentile([np.nonzero(r < .5)[0].min(initial=860) for r in P], [10, 50, 90]).astype(int), 'colour px', *(C > .5).sum((1, 2)))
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
