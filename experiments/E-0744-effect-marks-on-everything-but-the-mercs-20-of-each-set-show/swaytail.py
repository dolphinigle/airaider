"""Tails, braids, hair, capes: the marks of E-0737's read (root and end) and two ways to the curve between them. python3 -B swaytail.py pick -> 8 people; curve -> the way by code beside the way by a look"""
from sway import *; import random, re, collections; sys.path.insert(0, '/mnt/work/airaider/4/tools'); from concurrent.futures import ThreadPoolExecutor as X
Y = glob.glob(H + '/../E-0737-*')[0]; R2, C2 = Y + '/raw/raw2/', Y + '/raw/cut2/'
GEN = '/mnt/work/airaider/1/v5/public/img/gen/'      # pictures the game itself had drawn (read only)
def idle(u):
    if u.startswith('gen_'):
        S = Image.open(f'{GEN}{u[4:]}/u-idle.webp').convert('RGBA'); S = S.crop(S.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox()); return S, None, next(c for c in json.load(open(f'{H}/raw/a/one-{u}.json'))['answer']['cells'] if c['cell'] == 'idle')
    if '--' not in u:      # an enemy (units.py): its read was made with 8 clear pixels round the picture
        S = Image.open(f'{H}/raw/units/cut/{u}-idle.png').convert('RGBA'); return S, None, next(c for c in json.load(open(f'{H}/raw/units/raw/{u}-0.json'))['answer']['cells'] if c['cell'] == 'idle')
    m = json.load(open(f'{C2}{u}.json'))['frames']['idle']; S = Image.open(f'{C2}{u}.png').convert('RGBA').crop(tuple(m['box'])); return S, m['at'], next(c for c in json.load(open(f'{R2}{u}-0.json'))['answer']['cells'] if c['cell'] == 'idle')
if __name__ == '__main__' and sys.argv[1] == 'pick':
    U = [os.path.basename(f)[:-7] for f in sorted(glob.glob(R2 + '*-0.json'))]; random.Random(30).shuffle(U); got = {}; want = [('catkin-woman', 'tail'), ('wolfkin-man', 'tail'), ('dragonkin-woman', 'tail'), ('catkin-man', 'tail'), ('', 'cape'), ('', 'braid'), ('', 'ponytail'), ('elf-woman', 'hair'), ('', 'sash')]
    for u in U:
        for w in want:
            if w in got or w[0] not in u or u in got.values(): continue
            try: S, at, c = idle(u)
            except Exception: break
            L = [l for l in c.get('loose') or [] if w[1] in str(l.get('name')).lower()]
            if L and len(c['loose']) >= (2 if w[1] == 'tail' else 1): got[w] = u; print(w, u, S.size, at, [(l['name'], l['root'], l['end']) for l in c['loose']], c['behind']); break
        if len(got) == len(want): break
    json.dump(list(got.values()), open(Q + 'tails.json', 'w'))
BEHIND = r'tail|cape|cloak|wing|coat|mantle'      # hangs behind the body; the rest hangs in front of it (hair and ponytails keep their place in the picture)
def frame(u, z=2):
    """the standing picture twice as large, its points and loose things in its own pixels"""
    S, _, c = idle(u); gen = u.startswith('gen_'); en = '--' not in u and not gen; J = json.load(open(f'{H}/raw/a/one-{u}.json' if gen else f'{H}/raw/units/raw/{u}-0.json' if en else f'{R2}{u}-0.json')); x0, y0, s = J['at']['idle']; x0 += 8 * s * en; y0 += 8 * s * en; f = lambda v: [(v[0] - x0) / s * z, (v[1] - y0) / s * z]; S = S.resize((S.width * z, S.height * z), Image.LANCZOS); P = {k: f(v) for k, v in c['points'].items() if isinstance(v, list)}
    return S, P, [dict(name=l['name'], root=f(l['root']), end=f(l['end'])) for l in c.get('loose') or [] if l.get('root') and l.get('end')], [[f(i[k]) for k in ('grip', 'base', 'tip', 'head', 'end', 'mouth') if isinstance(i.get(k), list)] for i in c.get('items') or []]
def lines(S):
    """how much of a drawn line each pixel is: darker than what lies round it; the clear ground counts as line too"""
    a = np.asarray(S).astype(np.float32); l = a[..., :3] @ np.array((.3, .5, .2), np.float32); A = a[..., 3] > 128; l[~A] = 0; big = nd.grey_closing(l, size=(9, 9)); d = np.clip((big - l) / 60, 0, 1); g = np.hypot(nd.gaussian_gradient_magnitude(l, 1), 0); d = np.clip(d + np.clip(g / 60, 0, .6), 0, 1); d[~A] = 1; return d, A
def path(S, r, e):
    """the way from root to end through the painted thing: costly over a line, cheap down the middle"""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra
    q = 2; d, A = lines(S); d, A = d[::q, ::q], A[::q, ::q]; mid = nd.distance_transform_edt(d < .55); c = 1 + 14 * d + 7 / (1 + mid) + 60 * ~A; h, w = c.shape; N = np.arange(h * w).reshape(h, w); I, J, V = [], [], []
    for dy, dx, L in ((0, 1, 1), (1, 0, 1), (1, 1, 1.414), (1, -1, 1.414)):
        a = np.s_[:h - dy, max(0, -dx):w - max(0, dx)]; b = np.s_[dy:, max(0, dx):w + min(0, dx)]; I.append(N[a].ravel()); J.append(N[b].ravel()); V.append(((c[a] + c[b]) / 2 * L).ravel())
    G = coo_matrix((np.concatenate(V), (np.concatenate(I), np.concatenate(J))), shape=(h * w, h * w)).tocsr(); clip = lambda p: (min(h - 1, max(0, int(p[1] / q))), min(w - 1, max(0, int(p[0] / q)))); s, t = N[clip(r)], N[clip(e)]; _, pr = dijkstra(G, directed=False, indices=s, return_predecessors=True); o = [t]
    while o[-1] != s: o.append(pr[o[-1]])
    o = np.array([(n % w * q, n // w * q) for n in o[::-1]], float); return nd.gaussian_filter1d(o, 5, axis=0, mode='nearest') if len(o) > 5 else o
def thin(o, n=9): t = np.r_[0, np.cumsum(np.hypot(*np.diff(o, axis=0).T))]; q = np.linspace(0, t[-1], n); return np.c_[np.interp(q, t, o[:, 0]), np.interp(q, t, o[:, 1])]
def look(u, S, L):
    """the small extra look: start, middle, end and thickness"""
    from art_vision import read_haiku; k = 1.5; b = Image.new('RGB', S.size, '#9a9a9a'); b.paste(S, (0, 0), S); b = b.resize((round(b.width * k), round(b.height * k)), Image.LANCZOS); d = ImageDraw.Draw(b)
    for i in range(0, 101, 10): x, y = i * b.width / 100, i * b.height / 100; d.line((x, 0, x, b.height), fill='#ffffff'); d.line((0, y, b.width, y), fill='#ffffff'); d.text((x + 2, 1), str(i), fill='#ff00d4'); d.text((1, y + 1), str(i), fill='#ff00d4')
    f = Q + f'look-{u}.png'; b.save(f); q = 'A game character. The grid counts percent of the picture, from the left and from the top. These things hang loose: ' + '; '.join(f"{i}. {l['name']}, held near x {l['root'][0] / S.width * 100:.0f}, y {l['root'][1] / S.height * 100:.0f}" for i, l in enumerate(L, 1)) + '. For each give five points down the MIDDLE of the thing, following its bends, from where it leaves the body to its very tip, and how wide it is halfway, in percent of the picture\'s width. Answer with only JSON: {"1": {"curve": [[x, y], [x, y], [x, y], [x, y], [x, y]], "wide": 8}, ...}'
    for _ in range(3):
        try: r = json.loads(re.search(r'\{.*\}', read_haiku([f], q, 'You read places on a grid exactly.'), re.S)[0]); return [[[p[0] / 100 * S.width, p[1] / 100 * S.height] for p in r[str(i)]['curve']] for i in range(1, len(L) + 1)]
        except Exception as e: err = e
    raise err
if __name__ == '__main__' and sys.argv[1] == 'curve':
    U = json.load(open(Q + 'tails.json')); F = {u: frame(u) for u in U}
    with X(6) as ex: K = dict(zip(U, ex.map(lambda u: look(u, F[u][0], F[u][2]), U)))
    out = {}
    for u in U:
        S, P, L, it = F[u]; b = Image.new('RGB', S.size, '#9a9a9a'); b.paste(S, (0, 0), S); d = ImageDraw.Draw(b); out[u] = []; dist = nd.distance_transform_edt(lines(S)[0] < .55)
        for l, k in zip(L, K[u]):
            o = path(S, l['root'], l['end']); t = thin(o); d.line([tuple(p) for p in o], fill='#00ff40', width=3); d.line([tuple(p) for p in k], fill='#ff00d4', width=3); far = [float(np.hypot(*(o - p).T).min()) for p in np.array(k)]; out[u].append(dict(l, code=t.tolist(), look=k)); print(u, l['name'], 'length', round(float(np.hypot(*np.diff(o, axis=0).T).sum())), 'straight', round(float(np.hypot(*(np.array(l['end']) - l['root'])))), '| look is off the code curve by', [round(v) for v in far])
        b.save(Q + f'curve-{u}.png')
    json.dump(out, open(Q + 'curves.json', 'w'))
