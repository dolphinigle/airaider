"""warp.py: the river is the border (the designer, 2026-12-28). Both neighbours painted every border river, 1 to 4 units apart; each painting is bent a little near its border rivers so that both rivers lie on ONE common line. river_lines() -> {(a, b): line}; field(k) -> what to add to a map position to find it in the painting as join.py places it (10 px a unit, in units)."""
import json, numpy as np
from scipy import ndimage as nd
K = 10; H, W = 900, 1600
T = json.load(open('raw/plan/trace.json')); box = json.load(open('raw/plan/boxes.json')); T = {k: [(x * box[k.split('/')[2]][2] + box[k.split('/')[2]][0], y * box[k.split('/')[2]][3] + box[k.split('/')[2]][1]) for x, y in o] for k, o in T.items()}
def even(p, n): p = np.array(p, float); p = np.stack([nd.gaussian_filter1d(p[:, i], 2, mode='nearest') for i in (0, 1)], 1); s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; q = np.linspace(0, s[-1], n); return np.stack([np.interp(q, s, p[:, i]) for i in (0, 1)], 1), s[-1]
def match(A, B):   # which point of B belongs to which of A: cheapest way through both, never backwards
    d = np.hypot(*(A[:, None] - B[None]).transpose(2, 0, 1)) ** 2 + .02; n, m = d.shape; c = np.full((n + 1, m + 1), np.inf); c[0, :] = np.r_[0, np.full(m, np.inf)]
    for i in range(n):
        for j in range(m): c[i + 1, j + 1] = d[i, j] + min(c[i, j], c[i, j + 1], c[i + 1, j])
    i, j = n, m; o = []
    while i and j: o.append((i - 1, j - 1)); t = np.argmin([c[i - 1, j - 1], c[i - 1, j], c[i, j - 1]]); i, j = (i - 1, j - 1) if t == 0 else (i - 1, j) if t == 1 else (i, j - 1)
    o = np.array(o[::-1]); j = np.array([o[o[:, 0] == q, 1].mean() for q in range(n)]); j = nd.gaussian_filter1d(j, 2.5, mode='nearest'); return np.stack([np.interp(j, np.arange(m), B[:, q]) for q in (0, 1)], 1)
LINE, PULL = {}, {}
# here the other one put its own landmarks (the great wall, the silver gates) across its river: the border is this one's river beyond them, and the other's own river there is taken out by an edit (patch.py)
ONE = {('empire', 'bazaar'): 'bazaar', ('jarldom', 'woods'): 'woods'}
for t in sorted({tuple(q.split('/')[:2]) for q in T} | set(ONE)):
    a, b = t
    if t in ONE:
        LINE[t] = even(T[f'{a}/{b}/{ONE[t]}'], 300)[0]
        continue
    A, la = even(T[f'{a}/{b}/{a}'], 400); B, lb = even(T[f'{a}/{b}/{b}'], max(40, int(400 * even(T[f'{a}/{b}/{b}'], 9)[1] / la)))
    # where only one of the two reaches, that one's river is the border
    part = lb < .7 * la, la < .7 * lb
    if part[1]: A, B = even(T[f'{a}/{b}/{a}'], 200)[0], even(T[f'{a}/{b}/{b}'], 400)[0]
    long, short = (B, A) if part[1] else (A, B); sa = np.full(len(long), .5)
    if any(part):
        near = np.array([np.hypot(*(short - q).T).argmin() for q in long]); inn = (near > 1) & (near < len(short) - 2); i0, i1 = np.flatnonzero(inn)[[0, -1]]; seg = long[i0:i1 + 1]; oth = match(seg, short); f = np.arange(len(seg)); e0, e1 = i0 > 8, i1 < len(long) - 9; sh = np.minimum(np.where(e0, f / 60, 1), np.where(e1, f[::-1] / 60, 1)).clip(0, 1) * .5   # the long one's share of the bending
        M = long.copy(); M[i0:i1 + 1] = seg + (oth - seg) * sh[:, None]; LINE[t] = M; ks = (b, a) if part[1] else (a, b)
        PULL.setdefault(ks[0], []).append((M, long - M)); PULL.setdefault(ks[1], []).append((M[i0:i1 + 1], oth - M[i0:i1 + 1]))
    else:
        B = match(A, B); M = (A + B) / 2; LINE[t] = M; PULL.setdefault(a, []).append((M, A - M)); PULL.setdefault(b, []).append((M, B - M))
def field(k, reach=10.):
    if k not in PULL: return np.zeros((H, W, 2), 'float32')
    s, c = np.zeros((H, W, 2)), np.zeros((H, W))
    for M, D in PULL[k]:
        n = 8; f = np.linspace(0, len(M) - 1, len(M) * n); P = np.stack([np.interp(f, np.arange(len(M)), v) for v in (*M.T, *D.T)], 1); y, x = (P[:, 1] * K).astype(int).clip(0, H - 1), (P[:, 0] * K).astype(int).clip(0, W - 1); s[y, x] = P[:, 2:]; c[y, x] = 1
    dist, ix = nd.distance_transform_edt(c == 0, return_indices=True); dist /= K; near = s[ix[0], ix[1]]; out = near.copy(); prev = 0.
    for sg, at in ((.4, .5), (1.2, 2.), (3., 5.)):   # the farther from the river, the smoother
        g = np.stack([nd.gaussian_filter(near[::2, ::2, q], sg * K / 2) for q in (0, 1)], -1); g = np.stack([nd.zoom(g[..., q], 2, order=1) for q in (0, 1)], -1)[:H, :W]; m = np.clip((dist - prev) / (at - prev), 0, 1)[..., None]; out = out * (1 - m) + g * m; prev = at
    return (out * (.5 + .5 * np.cos(np.pi * np.clip(dist / reach, 0, 1)))[..., None]).astype('float32')
if __name__ == '__main__':
    for t, m in LINE.items(): print(t, len(m), m[0].round(1), m[-1].round(1))
    for k in PULL:
        f = field(k); gx = np.abs(np.gradient(f[..., 0], axis=1)).max() * K, np.abs(np.gradient(f[..., 1], axis=0)).max() * K; print(k, 'bent at most', round(float(np.hypot(f[..., 0], f[..., 1]).max()), 1), 'units; steepest', np.round(gx, 2), '95 %', round(float(np.percentile(np.abs(np.gradient(f[..., 0], axis=1))[np.abs(f[..., 0]) > .05], 95) * K), 2))
