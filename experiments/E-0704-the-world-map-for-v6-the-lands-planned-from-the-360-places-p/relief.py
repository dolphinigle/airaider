"""Mountains on the plans as a shaded terrain model (ridges, spurs, valleys, snow), the same for the whole map and for every kingdom's picture: relief.py -> raw/plan/relief.npz at 20 px a map unit. Thin bands and triangles were both painted as rows of equal cones (rounds 8 to 10)."""
import json, numpy as np
from scipy import ndimage as nd
S = 20
def fbm(seed, waves, H, W):   # ridged noise: sharp crests, wide valleys
    r = np.random.default_rng(seed); out = np.zeros((H, W)); amp = 1; tot = 0
    for wl in waves:
        n = r.standard_normal((int(90 / wl) + 6, int(160 / wl) + 6)); g = nd.zoom(n, S * wl, order=3)[:H, :W]; g = g / g.std(); out += amp * (1 - np.minimum(np.abs(g), 1.6) / 1.6); tot += amp; amp *= .55
    return out / tot
def build():
    from areas import LANDS
    w = json.load(open('raw/plan/world.json')); z = np.load('raw/plan/world.npz'); H, W = 90 * S, 160 * S; up = lambda m: nd.zoom(m.astype(float), S / 4, order=1)[:H, :W]
    env = np.zeros((H, W)); r = np.random.default_rng(8)
    for q in w['ridges']:   # a range: wide in its middle, thin at its ends, never of one width, a low pass now and then
        m = np.full((H // 4, W // 4), 0.); yy, xx = np.mgrid[0:H // 4, 0:W // 4] / (S / 4); n = len(q); wid = 1.9 + .9 * nd.gaussian_filter1d(r.standard_normal(n), 5) / .3; hi = 1 + .35 * nd.gaussian_filter1d(r.standard_normal(n), 4) / .3
        for i in range(0, n, 2): x, y = q[i]; e = min(1, .35 + min(i, n - 1 - i) / 10); s = np.clip(wid[i], 1.1, 3.2) * e; a, b = int(max(0, (y - 9) * S / 4)), int((y + 9) * S / 4); c, d = int(max(0, (x - 9) * S / 4)), int((x + 9) * S / 4); m[a:b, c:d] = np.maximum(m[a:b, c:d], np.clip(hi[i], .55, 1.3) * np.exp(-((xx[a:b, c:d] - x) ** 2 + (yy[a:b, c:d] - y) ** 2) / (2 * s * s)))
        env = np.maximum(env, nd.zoom(m, 4, order=1)[:H, :W])
    mt = np.isin(z['area'], [i for i, l in enumerate(LANDS) if l['biome'] == 'mountains']); env = np.maximum(env, .72 * nd.gaussian_filter(up(mt), 14))
    ok = nd.gaussian_filter(up((z['area'] >= 0) & ~z['lakes'] & ~np.isin(z['area'], [i for i, l in enumerate(LANDS) if l['key'] in CITY])), 8); env *= np.clip(ok * 1.6 - .6, 0, 1)
    h = env * (.35 + .95 * fbm(11, (6, 3, 1.5, .75), H, W)); hs = nd.gaussian_filter(h, 1.5); gy, gx = np.gradient(hs * 34); sh = np.clip((.62 - .55 * gx - .55 * gy) / np.sqrt(1 + gx ** 2 + gy ** 2), .12, 1)
    np.savez_compressed('raw/plan/relief.npz', a=(np.clip((h - .3) / .06, 0, 1) * 255).astype('uint8'), sh=(sh * 255).astype('uint8'), snow=(np.clip((hs - .74) / .05, 0, 1) * 255).astype('uint8')); print('mountain share of the map', round(float((h > .33).mean()), 3), 'snow', round(float((hs > .77).mean()), 3))
def lay(im, x0, y0, K):   # onto a plan (array) whose left top is x0, y0 and scale K
    q = np.load('raw/plan/relief.npz'); OH, OW = im.shape[:2]; yy, xx = np.mgrid[0:OH, 0:OW]; c = [np.clip((yy / K + y0) * S, 0, 90 * S - 1), np.clip((xx / K + x0) * S, 0, 160 * S - 1)]; g = lambda k: nd.map_coordinates(q[k].astype(float), c, order=1)[..., None] / 255
    a, sh, sn = g('a'), g('sh'), g('snow'); rock = (1 - sn) * np.array([150, 144, 146]) + sn * np.array([250, 252, 255]); return (im * (1 - a) + a * rock * (.35 + .75 * sh)).clip(0, 255).astype('uint8')
from areas import CITY
if __name__ == '__main__': build()
