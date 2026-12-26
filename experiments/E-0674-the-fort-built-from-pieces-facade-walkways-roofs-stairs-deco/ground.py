"""One long piece of ground instead of a tile: the drawn earth quilted along ragged lines, its top edge level under the fort and rolling outside it, the drawn turf along it.  python3 ground.py -> raw/page/k/ground.webp (at .6 of the fort's scale, left end at x -3000), and the pit's edges in the earth's own colour"""
import numpy as np, json; from PIL import Image; from scipy import ndimage as N; import cut as C
Z, X0, WW, HH, UP = .6, -3000, 12400, 3300, 140; O = C.H + '/raw/page/k/'; R = np.random.default_rng(4)
def top(x): d = np.maximum(np.maximum(-150-x, x-6550), 0); return -(d**.5)*1.5*np.sin(d/520+.4) - np.minimum(d*.02, 50)   # the ground's height at x; 0 under the fort
def noise(h, w, s): n = N.zoom(R.normal(size=(h//s+3, w//s+3)), s, order=1)[:h, :w]; return n/n.std()
if __name__ == '__main__':
    E = np.asarray(Image.open(C.H + '/raw/pics/earth.png').convert('RGB')).astype(np.float32); k = Z*1.25; E = np.asarray(Image.fromarray(E.astype('uint8')).resize((round(E.shape[1]*k), round(E.shape[0]*k)), Image.LANCZOS)).astype(np.float32)
    E = np.clip(E-E.mean((0, 1))+[107, 76, 78], 0, 255).astype(np.float32)   # the concept picture's earth: greyish mauve, not orange brown
    w, h = round(WW*Z), round((HH+UP)*Z); g = np.zeros((h, w, 3), np.float32); ph, pw = E.shape[:2]; m0 = 90; yy, xx = np.mgrid[:ph, :pw]; edge = np.minimum(np.minimum(xx, pw-1-xx), np.minimum(yy, ph-1-yy)).astype(np.float32)
    for y in range(-m0, h, ph-2*m0-60):
        for x in range(-int(R.integers(100, 900)), w, pw-2*m0-60):
            p = E[:, ::-1] if R.random() < .5 else E; a = np.clip((edge - m0*.6 + noise(ph, pw, 40)*22 + noise(ph, pw, 12)*7)/7, 0, 1)[..., None]
            u, v = max(0, y), max(0, x); q = g[u:y+ph, v:x+pw]; sl = np.s_[u-y:u-y+q.shape[0], v-x:v-x+q.shape[1]]; first = q.sum(-1, keepdims=True) == 0; q[:] = np.where(first, p[sl], q*(1-a[sl])+p[sl]*a[sl])
    mean = g.mean((0, 1)); g *= (1 + .07*noise(h, w, 260))[..., None]; Y = np.arange(h)/Z-UP; g *= np.interp(Y, [0, 60, 260, HH], [.72, .82, 1, .74])[:, None, None]
    x = np.arange(w)/Z+X0; t = top(x); al = np.clip((Y[:, None]-t[None]-30)*Z+.5, 0, 1); im = Image.fromarray(np.dstack([np.clip(g, 0, 255), al*255]).astype('uint8'), 'RGBA')
    T = [np.asarray(Image.open(f'{O}grass-{n}.webp').convert('RGBA').resize((round(1672*Z), round(206*Z)), Image.LANCZOS)) for n in 'ab']; s = np.concatenate([T[i % 2][:, ::-1] if i % 3 == 2 else T[i % 2] for i in range(9)], 1)[:, :w]; gh = s.shape[0]; G = np.zeros((h, w, 4), 'uint8')
    for c in range(w): a = round((t[c]+UP+30)*Z-gh*.55); b = max(a, 0); G[b:a+gh, c] = s[b-a:gh, c]
    im.alpha_composite(Image.fromarray(G, 'RGBA')); im.save(O + 'ground.webp', quality=84, method=4); print(im.size, 'x', X0, 'top', UP)
    import pieces as P; f = C.H + '/raw/kit/kit.json'; K = json.load(open(f)); K.update(P.one('pit'))
    for n in 'lrb':
        p = Image.open(f'{O}pit-{n}.webp').convert('RGBA'); a = np.asarray(p).astype(float); far = {'l': np.s_[:, :110], 'r': np.s_[:, -110:], 'b': np.s_[-110:, :]}[n]; q = a[far]; q = q[q[..., 3] > 60][:, :3]; a[..., :3] = np.clip((a[..., :3]-q.mean(0))*np.minimum(E.std((0, 1))/q.std(0), 1.25)+mean*.93, 0, 255); Image.fromarray(a.astype('uint8'), 'RGBA').save(f'{O}pit-{n}.webp', quality=90, method=4); print(n, q.mean(0).round(), '->', mean.round())
    json.dump(K, open(f, 'w'))
