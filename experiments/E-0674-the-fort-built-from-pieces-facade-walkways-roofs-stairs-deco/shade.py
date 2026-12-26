"""The rooms set back behind the frame: darker and cooler, darkest under the beam and beside the posts, fires and lamps kept bright.  python3 shade.py -> raw/page/r (shaded), raw/page/o (as drawn)
The concept picture's wall behind the people is about half as light as the post in front of it."""
import os, glob, numpy as np; from PIL import Image; from multiprocessing import Pool; import cut as C
O = C.H + '/raw/page'; os.makedirs(O + '/o', exist_ok=True); WALL = 66; sm = lambda v, a, b: (lambda t: t*t*(3-2*t))(np.clip((v-a)/(b-a), 0, 1))
def one(f):
    n = os.path.basename(f); p = f'{O}/o/{n}'; os.path.exists(p) or os.rename(f, p); im = np.asarray(Image.open(p).convert('RGBA')).astype(float).copy(); h, w = im.shape[:2]; v = im[..., :3]; g = v.mean(-1); s = im[..., 3] > 200
    base = p.replace('-front', ''); b = np.asarray(Image.open(base).convert('RGBA')).astype(float); m = np.median(b[:h//2, :, :3].mean(-1)[b[:h//2, :, 3] > 200]) if (b[:h//2, :, 3] > 200).mean() > .15 else 95; out = (b[..., 3] > 200).mean() < .85 or 'gate' in n
    k = np.clip(WALL/m, .45, .95) if not out else np.clip(WALL/m*1.3, .62, 1); y, x = np.mgrid[:h, :w]; y = y/h; x = x/w
    dark = k + (min(1, k*1.6)-k)*sm(y, .5, .95); dark = dark*(1-.45*(1-sm(y, 0, .34)))*(1-.34*(1-sm(np.minimum(x, 1-x), 0, .16))); warm = sm((v[..., 0]*2+v[..., 1])/3, 178, 245)*sm(v[..., 0]-v[..., 2], 20, 90); dark = dark+(1-dark)*.85*warm
    grey = g[..., None]; cool = np.array([1., 1, 1]) if out else np.stack([.98+.02*warm, .94+.06*warm, 1.22-.22*warm], -1)   # daylight keeps its own colours: the farm had gone grey and cold (the designer)
    if out: dark = np.maximum(1-.22*(1-sm(y, 0, .3)), .7)
    else: v = grey+(v-grey)*(np.where(v[..., 0]-v[..., 2] > 0, .6, .95)[..., None]*(1-warm[..., None])+warm[..., None])
    im[..., :3] = np.clip(v*dark[..., None]*cool, 0, 255); Image.fromarray(im.astype('uint8'), 'RGBA').save(f'{O}/r/{n}', quality=88, method=4); return n, round(m), round(float(np.median(im[:h//2, :, :3].mean(-1)[s[:h//2]])) if s[:h//2].any() else 0)
if __name__ == '__main__':
    F = sorted(glob.glob(O + '/o/*')) and [f.replace('/o/', '/r/') for f in sorted(glob.glob(O + '/o/*'))] or sorted(glob.glob(O + '/r/*'))
    if not os.listdir(O + '/o'): [os.rename(f, f.replace('/r/', '/o/')) for f in F]   # all plain pictures first: a front piece reads its room
    with Pool(3) as p: print(*p.map(one, F))
