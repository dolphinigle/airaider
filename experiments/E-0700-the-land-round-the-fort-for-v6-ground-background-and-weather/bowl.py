"""python3 bowl.py <whole.png> <out.png> <edge units> <magenta|orange> [near top units]   the front ground of a draft made thin and curved: its back edge is a shallow bowl, 45 units thick at the path, rising to both sides; what lay above that curve is empty, down from <near top>, so the painter puts a near land there (the third layer); the path no longer runs down through the cut earth; the front edge is brought to 769 (points 3248, 3249)"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
f, o, e, c = sys.argv[1:5]; e = float(e); top = float((sys.argv[5:] or [560])[0]); W, H = 1944, 810; k = W/2332; a = np.asarray(Image.open(f).convert('RGB').resize((W, H), Image.LANCZOS)).copy(); C = {'magenta': (255, 0, 255), 'orange': (255, 120, 0)}[c]; n = round((e-769)*k)
if n > 0: a = np.concatenate([a[n:], np.full((n, W, 3), C, 'uint8')])
X = np.arange(W)/k; Y = np.arange(H)[:, None]/k; d = np.abs(X-1167); rng = np.random.default_rng(4); wob = N.gaussian_filter1d(rng.normal(size=W), 30*k)*18
curve = 724-105*np.clip((d-60)/640, 0, 1)**1.5+wob*np.clip(d/250, .3, 1)            # the bowl: 724 in the middle, about 620 at 700 from it
near = top+np.clip((d-420)/330, 0, 1)*0+wob*2; side = d < 700
m = side & (Y > near) & (Y < curve); m |= (np.abs(X-1167) < 92) & (Y > 775); m = N.binary_opening(m, iterations=2); a[m] = C; Image.fromarray(a).save(o); print(o, 'empty', round(m.mean()*100), '%', 'moved up', n, 'px')
