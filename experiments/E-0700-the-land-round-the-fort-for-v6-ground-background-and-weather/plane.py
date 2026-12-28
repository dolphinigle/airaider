"""One ground to the horizon instead of layers (points 3264, 3290): every row moves by its own depth, and what stands up is cut out and moves with the row it stands on.
  python3 plane.py open <page folder> <out prefix> <back.webp> ... <front-most behind the lip.webp>   -> raw/earth/open-<P>.png (3840) and -s.png (1944): the land behind the front, whole, sky magenta; attach -s for the mask
  python3 plane.py hole <P> <mask id> [mask id]       -> finds each mask's best shift; raw/earth/hole-<P>.png: the standing things and a rim round them orange; attach it for the empty ground
  python3 plane.py lay <page folder> <P> <plane picture id> <mask id> [mask id] sea=<horizon>,<front row>   -> sky/tg-<P>plane.webp, sky/tg-<P>stand.webp, raw/earth/stand-<P>.json (its place in taiga.js: STAND)
  back=<P2>:<pieces.npy>: the things behind, cut from the picture without the near ones (the Savanna's terraces: pieces.py)
Units: a picture is 2332 wide; the masks are flat colours, one a thing (isles.py)"""
import sys, json, numpy as np; from PIL import Image; from scipy import ndimage as N; from isles import labels
W, H, w, h = 3840, 1600, 1944, 810; q, k = W/2332, w/2332; mode = sys.argv[1]
def rgb(f, s=None): a = Image.open(f).convert('RGB'); return np.asarray(a.resize(s, Image.LANCZOS) if s and a.size != s else a).astype(float)
pink = lambda a: (a[..., 0] > 200) & (a[..., 1] < 80) & (a[..., 2] > 200)
def masks(P, ids):
    a = rgb(f'raw/earth/open-{P}-s.png'); g = N.gaussian_gradient_magnitude(a.mean(2), 1); out = []
    for i in ids:
        if i.endswith('.npy'): out.append(np.load(i)); continue   # pieces already numbered and in place (pieces.py)
        L = labels(i); e = (L != np.roll(L, 1, 0)) | (L != np.roll(L, 1, 1)); best = max(((g*np.roll(e, (y, x), (0, 1))).sum(), y, x) for y in range(-5, 6) for x in range(-5, 6)); L = np.roll(L, best[1:], (0, 1))
        hot = (a[..., 0] > 140) & (a[..., 0] > 1.5*a[..., 2]) & (L == 0); near = N.distance_transform_edt(L == 0, return_indices=True); hot &= near[0] < 9; hot &= N.binary_closing(L > 0, iterations=8); L = L.copy(); L[hot] = L[near[1][0][hot], near[1][1][hot]]   # a lava fall belongs to the cliff it runs down, though the mask left out its bright core
        out.append(L)
        print(' ', i, 'best shift', best[1:], 'coloured', round((L > 0).mean()*100, 1), '%')
    return out
def things(Ls, least=60):
    for L in Ls:
        for v in range(1, int(L.max())+1):
            l, n = N.label(N.binary_opening(L == v, iterations=1))
            for j, s in enumerate(N.find_objects(l)):
                m = l == j+1
                if m[s].sum() >= least: yield m, s
def under(S, pic, F, reach=14):
    # each piece goes on a little behind the nearer pieces it touches, in its own edge colours: sliding apart never shows a gap
    small = np.asarray(Image.fromarray(pic.astype('uint8')).resize((w, h), Image.LANCZOS)).astype(float); near = np.full((h, w), -1.); R = round(reach*k); out = []
    for (m, s), f in zip(S, F): near[m] = np.maximum(near[m], f)
    for (m, s), f in zip(S, F):
        z = (slice(max(s[0].start-R, 0), min(s[0].stop+R, h)), slice(max(s[1].start-R, 0), min(s[1].stop+R, w))); mm = m[z]; dist, ix = N.distance_transform_edt(~mm, return_indices=True); e = (dist < R) & ~mm & (near[z] > f+4)
        l, n = N.label(e | N.binary_dilation(mm, iterations=2)); e &= np.isin(l, np.unique(l[mm])); inner = N.binary_erosion(mm, iterations=3); inner = inner if inner.any() else mm; ix = N.distance_transform_edt(~inner, return_distances=False, return_indices=True); c = small[z][ix[0], ix[1]]; c = np.stack([N.gaussian_filter(c[..., i], 2) for i in range(3)], -1); out.append((z, e, c))
    return out
def together(S, h0, h1, slide=8, touch=15, far=45, big_touch=40, big_far=160):   # small neighbours of nearly one depth; and landforms with a long common edge
    f = lambda y: max(0, min(.62, .5*(y-h0)/(h1-h0))); g = list(range(len(S))); root = lambda i: i if g[i] == i else root(g[i]); foot = [np.percentile(np.where(m)[0], 99)/k for m, s in S]; big = [m[s].sum() for m, s in S]
    for i, (m, s) in enumerate(S):
        d = N.binary_dilation(m[max(s[0].start-4, 0):s[0].stop+4, max(s[1].start-4, 0):s[1].stop+4], iterations=3)
        for j in range(i+1, len(S)):
            n = S[j][0][max(s[0].start-4, 0):s[0].stop+4, max(s[1].start-4, 0):s[1].stop+4]; t = (d & n).sum()/3/k
            large = t > big_touch and min(big[i], big[j]) > 2500 and abs(foot[i]-foot[j]) < big_far
            if (large or t > touch and abs(foot[i]-foot[j]) < far) and abs(f(foot[i])-f(foot[j]))*320 > slide: g[root(j)] = root(i)
    out = list(foot)
    for q_ in {root(i) for i in range(len(S))}:
        I = [i for i in range(len(S)) if root(i) == q_]
        if len(I) > 1: v = sum(foot[i]*big[i] for i in I)/sum(big[i] for i in I); print('  moves as one:', len(I), 'pieces, feet', [round(foot[i]) for i in I], '->', round(v))
        for i in I:
            if len(I) > 1: out[i] = v
    return out
if mode == 'open':
    O, P = sys.argv[2:4]; c = np.zeros((H, W, 3))+[255, 0, 255]
    for f in sys.argv[4:]:
        a = Image.open(f'{O}/sky/{f}').convert('RGBA'); a = np.asarray(a.resize((W, round(a.height*W/a.width)), Image.LANCZOS)).astype(float)[:H]; al = a[..., 3:]/255; c[:len(a)] = c[:len(a)]*(1-al)+a[..., :3]*al
    im = Image.fromarray(c.astype('uint8')); im.save(f'raw/earth/open-{P}.png'); im.resize((w, h), Image.LANCZOS).save(f'raw/earth/open-{P}-s.png')
if mode == 'hole':
    P = sys.argv[2]; Ls = masks(P, sys.argv[3:]); up = np.zeros((h, w), bool); n = 0
    for m, s in things(Ls):
        n += 1
        for dy in range(0, 9, 2):
            for dx in (-4, 0, 4): up |= np.roll(m, (-dy, dx), (0, 1))
    a = rgb(f'raw/earth/open-{P}-s.png'); a[up & ~pink(a)] = (255, 120, 0); Image.fromarray(a.astype('uint8')).save(f'raw/earth/hole-{P}.png'); np.save(f'raw/earth/hole-{P}.npy', up); print(P, n, 'things; empty', round(up.mean()*100, 1), '%')
if mode == 'lay':
    O, P, pid = sys.argv[2:5]; ids = [a for a in sys.argv[5:] if '=' not in a]; full = rgb(f'raw/earth/open-{P}.png'); pl = rgb(f'raw/pics/{pid}.png', (W, H)); up = np.asarray(Image.fromarray(np.load(f'raw/earth/hole-{P}.npy')).resize((W, H))) > 0
    sky = pink(full); lo = lambda z: N.uniform_filter(z, 81); near = N.binary_dilation(up[::2, ::2], iterations=20).repeat(2, 0).repeat(2, 1) & ~up & ~sky; W1 = lo(near.astype(float))+1e-6; sh = np.stack([lo((full[..., i]-pl[..., i])*near)/W1 for i in range(3)], -1)*np.clip(W1/.03, 0, 1)[..., None]
    m = N.gaussian_filter(up.astype(float), 2)[..., None]; f = full*(1-m)+(pl+sh.clip(-35, 35))*m; ph = (np.minimum(pl[..., 0], pl[..., 2])-pl[..., 1]) > 110; a = N.gaussian_filter(np.where(sky | (up & ph), 0, 255.), .8); print(P, 'plane beside the holes differs by', np.abs(full-pl)[near].mean().round(1))
    Image.fromarray(np.dstack([f.clip(0, 255), a]).astype('uint8')[:round(790*q)]).save(f'{O}/sky/tg-{P}plane.webp', quality=94, method=4)
    T = []; R = []
    S = list(things(masks(P, ids))); src = [full]*len(S); bk = [a[5:].split(':') for a in sys.argv if a.startswith('back=')]
    for P2, mid in bk: S2 = list(things(masks(P2, [mid]))); S += S2; src += [rgb(f'raw/earth/open-{P2}.png')]*len(S2)
    h0, h1 = [float(v) for v in [a for a in sys.argv if a.startswith('sea=')][0][4:].split(',')]; nf = len(S)-(len(S2) if bk else 0); F = together(S[:nf], h0, h1)+(together(S[nf:], h0, h1) if bk else []); own_ = [np.percentile(np.where(m)[0], 99)/k for m, s in S]; EX = under(S[:nf], full, own_[:nf])+(under(S[nf:], src[-1], own_[nf:]) if bk else [])
    for (m, s), foot, fu, ex in zip(S, F, src, EX):
        z, e, col = ex; y0, y1, x0, x1 = z[0].start, z[0].stop, z[1].start, z[1].stop; X0, Y0, X1, Y1 = [round(v*W/w) for v in (x0, y0, x1, y1)]
        M = np.asarray(Image.fromarray((m[y0:y1, x0:x1]*255).astype('uint8')).resize((X1-X0, Y1-Y0), Image.BICUBIC)).astype(float); M = (N.gaussian_filter(M, 1.6) > 105) & ~sky[Y0:Y1, X0:X1]; E = (np.asarray(Image.fromarray((e*255).astype('uint8')).resize((X1-X0, Y1-Y0), Image.BICUBIC)) > 128) & ~M; pix = fu[Y0:Y1, X0:X1].copy(); C = np.asarray(Image.fromarray(col.clip(0, 255).astype('uint8')).resize((X1-X0, Y1-Y0), Image.BICUBIC)); pix[E] = C[E]; ownfoot = (np.percentile(np.where(M)[0], 99)+Y0)/q if M.any() else 0; M = M | E; y, x = np.where(M)
        if len(y): T.append((foot, ownfoot, M[y.min():y.max()+1, x.min():x.max()+1], x.min()+X0, y.min()+Y0, pix[y.min():y.max()+1, x.min():x.max()+1]))
    cv = np.zeros((9000, W, 4), 'uint8'); cx = cy = row = 0
    for foot, own, M, a, b, fu in sorted(T, key=lambda t: -t[2].shape[0]):
        if M.shape[1] > W-4: t = (M.shape[1]-W+5)//2; M = M[:, t:t+W-4]; fu = fu[:, t:t+W-4]; a += t   # a belt of trees as wide as the land (round 78)
        d, c = M.shape
        if cx+c+4 > W: cx = 0; cy += row; row = 0
        cv[cy+2:cy+2+d, cx+2:cx+2+c, :3] = fu; cv[cy+2:cy+2+d, cx+2:cx+2+c, 3] = N.gaussian_filter(M.astype(float), .7)*255; R.append([int(cx+2), int(cy+2), c, d, float(round(a/q, 2)), float(round(b/q, 2)), float(round(foot, 1)), 0, float(round(own, 1))]); cx += c+4; row = max(row, d+4)
    Image.fromarray(cv[:cy+row]).save(f'{O}/sky/tg-{P}stand.webp', quality=94, method=4); R.sort(key=lambda r: r[8]); R = [v[:8] for v in R]; json.dump(R, open(f'raw/earth/stand-{P}.json', 'w')); print(P, len(R), 'things; sheet', cy+row, 'high; feet', R[0][6], 'to', R[-1][6])
