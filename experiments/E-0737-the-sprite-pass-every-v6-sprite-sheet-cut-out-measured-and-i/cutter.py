"""The cut of every merc's and thrall's sheet, E-0725 cutsheets.py's way: one key for the whole sheet; what is plainly not the background stays as drawn (dark plum cloth: the key alone eats it, D-1103 point 3695); cyan goes only where it is the layout's lines; a weapon or fist over its cell's line stays with its person.
raw/cut2/<id>.png: the 14 frames packed on one clear sheet; .json: size, and for each frame its box there, its place on the drawn sheet ("at"), its cell and whether the sheet's own edge cuts it.
  python3 -B cutter.py [WORKERS]   resumable, raw/STOP ends it        cutter.py names..   just those, again"""
import sys, os, json, time; ME = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ME + '/../../v5/server/unitart')
import numpy as np; from PIL import Image; from scipy import ndimage as nd; import magenta_key as mk
RAW = os.path.realpath(ME + '/raw'); C = RAW + '/cut2'; os.makedirs(C, exist_ok=True)
POSE = [['idle', 'sad', 'leisure', 'rest', 'surprised'], ['angry', 'talk', 'celebrate', 'work', 'work-b'], ['walk', 'walk-b', 'windup', 'attack']]; SHARE = [[216, 212, 230, 310, 288], [216, 212, 244, 292, 292], [240, 240, 300, 482]]
def runs(m): e = np.diff(np.r_[0, m.astype(int), 0]); return list(zip(np.flatnonzero(e == 1), np.flatnonzero(e == -1)))
def between(R, n): return [q for q in zip([0] + [r[1] for r in R], [r[0] for r in R] + [n]) if q[1] - q[0] > 60]
def border(im):
    """a frame the painter drew round the whole sheet, painted over with the ground: only rows and columns within 9 px of the edge that are foreign colour almost end to end"""
    im = im.copy(); f = im.astype(int); far = np.abs(f - (255, 0, 255)).sum(2) > 110; n = 0
    for ax, side in ((0, 0), (0, 1), (1, 0), (1, 1)):
        m = (far if ax == 0 else far.T).mean(1); m = m[::-1] if side else m; k = np.flatnonzero(m[:9] > .6)
        if len(k): e = int(k[-1]) + 2; n += 1; im[(np.s_[-e:] if side else np.s_[:e]) if ax == 0 else (np.s_[:, -e:] if side else np.s_[:, :e])] = (255, 0, 255)
    return im, n
def frames(path):
    im, nb = border(np.asarray(Image.open(path).convert('RGB'))); H, W = im.shape[:2]; cy = mk.cyan_of(im); note = []; A = np.array(mk.key_sheet(im)[0])
    f = im.astype(np.float32); e = np.median(f[2:12].reshape(-1, 3)[::7], 0); K = e if np.abs(e - (255, 0, 255)).sum() < 90 else np.array((255, 0, 255), np.float32)
    rows = between(runs(cy.mean(1) > .5), H)
    if len(rows) != 3: note.append(f'{len(rows)} rows found, thirds used'); rows = [(round(H * k / 3) + (3 if k else 0), round(H * (k + 1) / 3) - (3 if k < 2 else 0)) for k in range(3)]
    N = []; Z = np.zeros((H, W), np.int32); L0 = np.zeros((H, W), bool); [L0.__setitem__((slice(q[1] - 7, a + 7),), True) for q, (a, b) in zip(rows, rows[1:])]   # the whole strip between two rows, and between two cells
    for n, ((a, b), P) in enumerate(zip(rows, POSE)):
        X = between(runs(cy[a + 6:b - 6].mean(0) > .55), W)
        if len(X) != len(P): note.append(f'row {n + 1}: {len(X)} cells found, the layout used'); s = np.cumsum([0] + SHARE[n]) / sum(SHARE[n]) * W; X = [(int(s[k]) + 3, int(s[k + 1]) - 3) for k in range(len(P))]
        y0, y1 = (rows[n - 1][1] + a) // 2 if n else 0, (b + rows[n + 1][0]) // 2 if n < 2 else H
        for k, ((x0, x1), p) in enumerate(zip(X, P)):
            N.append((p, x0, x1, a, b)); Z[y0:y1, ((X[k - 1][1] + x0) // 2 if k else 0):((x1 + X[k + 1][0]) // 2 if k + 1 < len(X) else W)] = len(N)
            if k: L0[a:b, X[k - 1][1] - 7:x0 + 7] = True
    cy = (cy | (f[..., 1] > 150) & (f[..., 2] > 190) & (f[..., 0] < 150)) & L0; back = np.sqrt(((f - K) ** 2).sum(2)) < 130; solid = nd.distance_transform_edt(~(back | cy)) >= 3; A[solid, :3] = im[solid]; A[solid, 3] = 255; A[cy] = 0
    d = np.sqrt(((f - K) ** 2).sum(2)); g, k = nd.label((d < 30) & (A[..., 3] > 128)); z = np.bincount(g.ravel(), minlength=k + 1) >= 25; z[0] = False   # a gap beside drawn pink: the key takes both for one drawn thing and keeps them; flat ground colour always goes
    if z.any(): A[nd.binary_dilation(z[g], iterations=2) & (d < 90)] = 0
    lines = nd.binary_dilation(cy, iterations=4) & ~nd.binary_erosion(nd.binary_dilation(A[..., 3] > 200) & ~nd.binary_dilation(cy), iterations=5); A[lines] = 0
    L, m = nd.label(A[..., 3] > 60, np.ones((3, 3))); T = np.bincount(L.ravel() * (len(N) + 1) + Z.ravel(), minlength=(m + 1) * (len(N) + 1)).reshape(m + 1, -1); T[0] = 0; own = np.where((T.max(1) >= .85 * np.maximum(T.sum(1), 1))[L], T.argmax(1)[L], Z); own[L == 0] = 0
    ln = np.zeros((H, W), bool)
    for q, (a, b) in zip(rows, rows[1:]): ln[q[1] - 3:a + 3] = 1
    for g, (p, x0, x1, a, b) in zip(N, N[1:]): ln[a:b, g[2] - 3:x0 + 3] |= g[2] < x0
    sz = np.bincount(L.ravel(), minlength=m + 1); on = np.bincount(L.ravel(), ln.ravel(), minlength=m + 1); own[((on > .5 * np.maximum(sz, 1)) | (sz < 12))[L]] = 0; o = {}
    for n, (p, x0, x1, a, b) in enumerate(N, 1):
        mine = own == n; y, x = np.flatnonzero(mine.any(1)), np.flatnonzero(mine.any(0))
        if not len(y): note.append(p + ': empty'); continue
        j0, j1, i0, i1 = max(0, y[0] - 3), min(H, y[-1] + 4), max(0, x[0] - 3), min(W, x[-1] + 4); s = np.s_[j0:j1, i0:i1]; M = nd.binary_dilation(mine[s], iterations=2) & (mine[s] | (own[s] == 0))
        o[p] = dict(im=Image.fromarray(np.where(M[..., None], A[s], 0).astype(np.uint8), 'RGBA'), at=[int(i0), int(j0)], cell=[int(x0), int(a), int(x1), int(b)], edge=bool(x[0] < 2 or x[-1] > W - 3 or y[0] < 2 or y[-1] > H - 1))
    return o, [W, H], note
def pack(o, W=1408, gap=4):
    x = y = h = 0; B = {}
    for n, f in o.items():
        w, t = f['im'].size
        if x + w > W: x, y, h = 0, y + h + gap, 0
        B[n] = [x, y, x + w, y + t]; x += w + gap; h = max(h, t)
    S = Image.new('RGBA', (max(b[2] for b in B.values()), y + h)); [S.paste(o[n]['im'], tuple(B[n][:2])) for n in o]; return S, B
def make(u, again=False):
    if os.path.exists(f'{C}/{u}.json') and not again or os.path.exists(RAW + '/STOP'): return None
    try: o, size, note = frames(PEOPLE[u.replace('--', '/', 1)]['sheet'])
    except Exception as e: return u, 'ERR ' + repr(e)[:200]
    S, B = pack(o); t = f'{C}/{u}.{os.getpid()}'; S.save(t, 'PNG', compress_level=2); os.replace(t, f'{C}/{u}.png'); json.dump({'size': size, 'notes': note, 'frames': {n: {'box': B[n], 'at': f['at'], 'cell': f['cell'], 'edge': f['edge']} for n, f in o.items()}}, open(t, 'w')); os.replace(t, f'{C}/{u}.json'); return u, '; '.join(note)
def load(u):
    m = json.load(open(f'{C}/{u}.json')); S = Image.open(f'{C}/{u}.png').convert('RGBA'); return {n: {'im': S.crop(tuple(f['box'])), 'at': f['at'], 'cell': f['cell']} for n, f in m['frames'].items()}, m['size'], m['notes']
PEOPLE = json.load(open(RAW + '/people.json'))
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    A = sys.argv[1:]; names = [a for a in A if '--' in a]; U = names or sorted((i.replace('/', '--') for i in PEOPLE), key=lambda u: hash(u) if 0 else u[::-1]); w = int(A[0]) if A and A[0].isdigit() else 3
    with ProcessPoolExecutor(w) as X:
        for k, r in enumerate(X.map(make, U, [bool(names)] * len(U), chunksize=1), 1):
            if r and r[1]: print(*r, flush=True)
            if k % 100 == 0: print(time.strftime('%H:%M'), k, 'of', len(U), flush=True)
    print('END', flush=True)
