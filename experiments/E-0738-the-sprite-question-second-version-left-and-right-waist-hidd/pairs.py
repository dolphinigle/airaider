"""The picture pairs (work, work-b) and (windup, attack): how far the second picture moves so the person stays put (FT-171).
Haiku names the part that does not move and marks it in both pictures ("stay" in raw/raw); code finds the same spot to the pixel: a patch round the first mark is searched for round the second one.
pair(u) -> {'work': {'shift': [dx, dy] the second picture's top left minus the first one's, in sheet pixels, 'how', 'part', 'travels', 'fit', 'jump' how far the body slid when both were laid on the body's middle}}
  python3 -B pairs.py names..   prints them"""
from read import *; from scipy.signal import fftconvolve
PAIRS = {'work': ('work', 'work-b', 1), 'windup': ('windup', 'attack', 2)}
def flat(im): b = Image.new('RGBA', im.size, (128, 128, 128, 255)); b.alpha_composite(im); return np.asarray(b.convert('RGB'))
def match(A, B, pa, pb, H):
    """the shift that lays B's picture on A's round the mark: (pa - qb, fit 0 to 1)"""
    r, s = int(.075 * H), int(.11 * H); m = r + s + 2; A, B = (np.pad(x, ((m, m), (m, m), (0, 0)), constant_values=128) for x in (A, B)); ax, ay, bx, by = (int(round(v)) + m for v in (*pa, *pb))
    t = A[ay - r:ay + r + 1, ax - r:ax + r + 1]; w = B[by - r - s:by + r + s + 1, bx - r - s:bx + r + s + 1]
    if t.shape[:2] != (2 * r + 1,) * 2 or w.shape[0] < t.shape[0] or w.shape[1] < t.shape[1] or t.std() < 6: return None, 0
    t = t.astype(float); w = w.astype(float); t -= t.mean((0, 1)); n = t.shape[0] * t.shape[1]; num_ = sum(fftconvolve(w[..., c], t[::-1, ::-1, c], 'valid') for c in range(3)); one = np.ones(t.shape[:2]); var = sum(fftconvolve(w[..., c] ** 2, one, 'valid') - fftconvolve(w[..., c], one, 'valid') ** 2 / n for c in range(3))
    q = num_ / np.sqrt(np.maximum(var, 1e3) * (t ** 2).sum()); y, x = np.unravel_index(int(np.argmax(q)), q.shape); return [bx - s + int(x) - m, by - s + int(y) - m], float(q[y, x])
def pair(u, fr=None, D=None, tag=''):
    fr = fr or load(u)[0]; out = {}
    if D is None and os.path.exists(f'{DATA}/{u}.json'): D = json.load(open(f'{DATA}/{u}.json'))['frames']
    for k, (a, b, g) in PAIRS.items():
        f = f'{RAW}/{u}-{g}-stay.json'; f = f if os.path.exists(f) and not tag else f'{RAW}/{u}-{g}{tag}.json'
        if not os.path.exists(f): continue
        r = json.load(open(f)); st = (r['answer'] or {}).get('stay') or {}; M = {n: np.asarray(fr[n]['im'].getchannel('A')) > 40 for n in (a, b)}; an = {n: [torso_x(M[n]), float(np.where(M[n].any(1))[0].max())] for n in (a, b)}; base = [an[a][i] - an[b][i] for i in (0, 1)]; H = float(np.median([fr[n]['im'].height for n in ('idle', 'talk', 'walk') if n in fr]))
        p = {}
        for n in (a, b):
            v = st.get(n); x0, y0, s = r['at'][n]
            if num(v): q = [(v[0] - x0) / s, (v[1] - y0) / s]; w, h = fr[n]['im'].size; p[n] = [min(max(q[0], 0), w - 1), min(max(q[1], 0), h - 1)] if -.05 * H < q[0] < w + .05 * H and -.05 * H < q[1] < h + .05 * H else None
        A, B = flat(fr[a]['im']), flat(fr[b]['im']); foot = re.search('foot|feet|heel|toe|boot|sole', str(st.get('part')), re.I); C = []
        belt = [(P[a]['waist'][i] - P[b]['waist'][i]) for i in (0, 1)] if (P := {n: ((D or {}).get(n) or {}).get('points') or {} for n in (a, b)}) and all('waist' in P[n] for n in (a, b)) else None
        def add(x, y, how, up=0):     # a try: the patch round x in the first picture looked for round y in the second one
            q, v = match(A, B, x, y, H)
            if q: C.append((v + up, v, [x[i] - q[i] for i in (0, 1)], how))
        if p.get(a) and p.get(b): add(p[a], p[b], 'found', .15)
        if not C or C[0][1] < .7:      # the feet on the outline too: each sole of the first picture against each of the second
            for x in soles(M[a]):
                for y in soles(M[b]): add([x[0], x[1] - .04 * H], [y[0], y[1] - .04 * H], 'soles')
        slid = lambda z: abs(z[0] - belt[0]) / H if belt else 0
        C = [c for c in C if abs(c[2][1] - base[1]) < .05 * H and slid(c[2]) < .42] or [c for c in C if c[3] == 'found' and not foot and c[1] >= .7]; best = max(C, default=None, key=lambda c: c[0] - .3 * slid(c[2])); fit = best[1] if best else 0
        if best and best[1] >= .55: sh, how = best[2], best[3]
        elif p.get(a) and p.get(b) and slid(z := [p[a][0] - p[b][0], base[1]]) < .42: sh, how = z, 'read'
        elif belt: sh, how = [belt[0], base[1]], 'belt'
        else: sh, how = base, 'body'
        out[k] = {'shift': [round(v, 1) for v in sh], 'how': how, 'part': str(st.get('part'))[:24], 'travels': bool(st.get('travels')), 'fit': round(fit, 2), 'hips': round((sh[0] - belt[0]) / H, 2) if belt else None, 'body': [round(v, 1) for v in base], 'jump': [round((sh[i] - base[i]) / H, 3) for i in (0, 1)], 'read': [round(p[a][i] - p[b][i], 1) for i in (0, 1)] if p.get(a) and p.get(b) else None}
    return out
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor as X; U = sys.argv[1:] or PILOT
    with X(3) as ex:
      for u, d in zip(U, ex.map(pair, U)):
        for k, v in d.items(): print(f'{u:44} {k:7}', *(f'{x}={v[x]}' for x in ('part', 'travels', 'how', 'fit', 'hips', 'read', 'shift', 'jump')))
