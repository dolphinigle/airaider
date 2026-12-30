"""Each loose thing cut out along its drawn outline (watershed: its curve against the rest of the figure), the body filled where it stood before it: python3 -B swaycut.py -> sway-merc.json in the job's folder"""
from sway import *; from swaytail import idle, frame, lines, X, re; from swaylook import loose
#            degrees at the tip, seconds a swing, how late the tip follows
HOW = [(r'tail(?!or)', 13, 3.4, 1.7), (r'cape|cloak|mantle|wing', 4.5, 4.6, 1.3), (r'pony|braid', 6, 3.6, 1.4), (r'hair|mane|lock', 3.6, 4.2, 1.2), (r'sash|scarf|ribbon|tassel|sleeve|chain|cloth|band|belt', 8, 2.9, 1.5), (r'', 5, 3.5, 1.4)]
WRONG = {('northerner-woman--artistry-1', 'sash tassels')}      # the check's 'wrong thing'
def dense(c, n=60): c = np.array(c, float); t = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T) + 1e-6)]; q = np.linspace(0, t[-1], n); o = np.c_[np.interp(q, t, c[:, 0]), np.interp(q, t, c[:, 1])]; g = nd.gaussian_filter1d(o, 3, axis=0, mode='nearest'); g[0], g[-1] = o[0], o[-1]; return g
def cut(u):
    z = 2; S, P, _, items = frame(u, z); a = np.asarray(S); rgb = a[..., :3]; al = a[..., 3]; d, A = lines(S); HH, W = A.shape; L = [l for l in loose(u) if (u, l['name']) not in WRONG]; T = []; used = np.zeros_like(A)
    for l in L:
        c = dense(np.array(l['curve']) * z); yy, xx = np.mgrid[0:HH, 0:W]; D = np.full((HH, W), 1e9); N = np.zeros((HH, W), int)
        for i, p in enumerate(c): q = np.hypot(xx - p[0], yy - p[1]); s = q < D; D[s] = q[s]; N[s] = i
        im = Image.new('L', S.size, 0); ImageDraw.Draw(im).polygon([(x * z, y * z) for x, y in l['outline']], fill=255); poly = np.asarray(im) > 0; deep = nd.distance_transform_edt(poly); off = nd.distance_transform_edt(~poly); r = max(6, float(np.percentile(deep[poly], 90)) if poly.any() else 6); ln = float(np.hypot(*np.diff(c, axis=0).T).sum())
        inn = A & poly & (deep > r * .45) & (d < .7); out = A & (off > r * .55 + 4); body = draw((W, HH), [[P[k]] for k in ('neck', 'chest', 'waist', 'head', 'mouth', 'handL', 'handR', 'footL', 'footR', 'shoulderL', 'shoulderR') if k in P], 3) & ~poly
        M = np.zeros((HH, W), np.int32); M[out] = 2; M[body & A] = 2; held = draw((W, HH), [i for i in items if len(i) > 1], 7) & A; M[~A] = 3; M[inn] = 1; M[held] = 2; inn &= ~held
        if inn.sum() < 20: print('no middle', u, l['name']); continue
        m = nd.watershed_ift((np.clip(d, 0, 1) * 255).astype(np.uint8), M, np.ones((3, 3))) == 1; m &= A; m = nd.binary_opening(m, iterations=1) | inn; lab, n = nd.label(m, np.ones((3, 3))); zc = np.bincount(lab.ravel()); zc[0] = 0; m = lab == zc.argmax(); m = nd.binary_dilation(m, iterations=2) & A & ~used; m = nd.binary_fill_holes(m) & A & ~held      # its own outline goes with it
        ed = m & nd.binary_dilation(A & ~m, iterations=1)
        if m.sum() < 300: print('too small', u, l['name']); continue
        used |= m; T.append(dict(l=l, m=m, w=N / 59., c=c, len=ln, area=int(m.sum()), touch=float(ed.sum() / max(1, m.sum()) ** .5)))
    if T:      # what is left of its outline goes with it: thin slivers beside the cut, and the half-clear rim of the picture
        keep = A & ~used; core = nd.binary_opening(keep, iterations=2); sl = keep & ~nd.binary_dilation(core, iterations=3) & nd.binary_dilation(used, iterations=6); keep &= ~sl; own = np.zeros((HH, W), int)
        for k, t in enumerate(T): own[t['m']] = k + 1
        dm, ix = nd.distance_transform_edt(~used, return_indices=True); dk = nd.distance_transform_edt(~keep); add = (al > 0) & ~used & ~keep & (dm < 7) & (dm <= dk + 1)
        for k, t in enumerate(T): t['m'] = t['m'] | add & (own[ix[0], ix[1]] == k + 1); used = used | t['m']
    hole = used; keep = (al > 0) & ~hole; body = nd.binary_closing(np.pad(keep, 40), iterations=24)[40:-40, 40:-40] & hole; al2 = np.where(hole, 0, al)
    front = np.zeros_like(hole)
    for t in T:
        if t['l']['side'] == 'front': front |= t['m']
    fill = body & front; plate = rgb.copy(); q = grow(rgb, keep & (d < .7), fill | nd.binary_dilation(hole, iterations=1)) if hole.any() else rgb.astype(np.float32); plate[fill] = q[fill].astype(np.uint8); al2 = np.where(fill, 255, al2).astype(np.uint8); i = nd.distance_transform_edt(~(keep | fill), return_distances=False, return_indices=True); rim = ~(keep | fill); plate[rim] = plate[i[0], i[1]][rim]
    out = []; dbg = Image.new('RGB', S.size, '#a8a8a8'); dbg.paste(S, (0, 0), S); g = np.asarray(dbg).copy(); COL = [(0, 255, 255), (0, 255, 64), (255, 0, 212), (255, 255, 0), (255, 128, 0)]
    for k, t in enumerate(T):
        l, m = t['l'], t['m']; h = next(h for h in HOW if re.search(h[0], l['name'].lower())); beh = l['side'] != 'front'; big = nd.binary_dilation(m, iterations=9) & (keep | m) & (t['w'] < .97) | m if beh else m; pad = int(20 + t['len'] * .25); al3 = np.where(m, al, 255 * big).astype(np.uint8); inner = np.where(m[..., None], rgb, 0)
        j = nd.distance_transform_edt(~m, return_distances=False, return_indices=True); col = rgb[j[0], j[1]]; pp = np.pad(big, pad); cp = np.pad(col, ((pad, pad), (pad, pad), (0, 0)), 'edge'); ap = np.pad(al3, pad); wp = np.pad(t['w'], pad, 'edge'); q = part(cp, pp, wp, ap, m=pad, mode='bend', root=[float(v) for v in t['c'][0]], A=h[1], T=h[2], lag=h[3], z=-1 if beh else 1, name=l['name'], curve=[[round(float(x), 1), round(float(y), 1)] for x, y in t['c'][::6]] + [[round(float(v), 1) for v in t['c'][-1]]]); q['box'] = [v - pad for v in q['box']]; out.append(q); g[nd.binary_dilation(m, iterations=1) & ~m] = COL[k % 5]
    Image.fromarray(g).save(f'{Q}cut-{u}.png'); print(u, [(t['l']['name'], t['l']['side'], t['area'], round(t['touch'], 2)) for t in T]); return dict(id=u, size=[W, HH], still=url(a, 90), plate=url(np.dstack([plate, al2]), 90), parts=out)
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    U = [a for a in sys.argv[1:]] or json.load(open(Q + 'tails.json'))
    with ProcessPoolExecutor(3) as ex: R = list(ex.map(cut, U))
    json.dump(R, open(Q + 'sway-merc.json', 'w')); print(os.path.getsize(Q + 'sway-merc.json') // 1000, 'KB')
