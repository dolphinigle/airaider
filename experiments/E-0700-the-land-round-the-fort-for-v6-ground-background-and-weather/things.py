"""python3 things.py <cleared picture> <out.png>   sets the painted pieces (raw/pics/wasteH-things1|2.png) into the cleared land at their true size: heights in persons (55 units of 2332)"""
import sys, numpy as np, gate as K; from PIL import Image, ImageFilter; from scipy import ndimage as N
W = 3840; k = W/2332; im = Image.open(sys.argv[1]).convert('RGB').resize((W, 1600), Image.LANCZOS); P = {}
for i in (1, 2):
    u = np.asarray(K._g['unmix'](Image.open(f'raw/pics/wasteH-things{i}.png').convert('RGB'), 12)).copy(); l, n = N.label(N.binary_dilation(u[..., 3] > 120, iterations=4)); z = [s for s in N.find_objects(l) if s[0].stop-s[0].start > 30 and s[1].stop-s[1].start > 30]; z.sort(key=lambda s: (s[0].start > 300, s[1].start)); assert len(z) == 11, len(z)
    e = N.binary_dilation(u[..., 3] < 60, iterations=2); r = np.minimum(u[..., 0], u[..., 2]).astype(int)-u[..., 1]; c = np.where(e, np.clip(r-6, 0, None), np.clip(r-40, 0, None)); u[..., 0] = np.clip(u[..., 0]-c, 0, 255); u[..., 2] = np.clip(u[..., 2]-c, 0, 255)
    for j, s in enumerate(z): p = Image.fromarray(u[s].astype('uint8')); P[i, j] = p.crop(p.split()[3].point(lambda v: 255*(v > 90)).getbbox())
a = np.asarray(P[1, 3])[..., 3] > 128; back_left = a[:a.shape[0]//3].nonzero()[1].mean() < a.shape[1]/2; print('the knight leans', 'left' if back_left else 'right')
def put(key, x, high, foot=760, flip=False, dark=1, ground=True, wide=None):
    p = P[key]; p = p.transpose(Image.FLIP_LEFT_RIGHT) if flip else p; h = round((wide*55*p.height/p.width if wide else high*55)*k); w = round(p.width*h/p.height); p = p.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA'); q = np.asarray(p, float).copy()
    if ground: t = np.arange(h)[::-1, None]/(3.2*k); q[..., 3] *= np.clip(t+N.gaussian_filter1d(np.random.default_rng(w).random(w), 1.5)[None]*1.6-.7, 0, 1)   # the foot is lost in the grass, unevenly
    q[..., :3] *= dark; X, Y = round(x*k-w/2), round(foot*k-h)
    if ground: s = Image.new('L', im.size, 0); from PIL import ImageDraw; ImageDraw.Draw(s).ellipse((X-4*k, foot*k-4*k, X+w+4*k, foot*k+3*k), fill=120); s = s.filter(ImageFilter.GaussianBlur(3*k)); im.paste(Image.new('RGB', im.size, (14, 14, 18)), (0, 0), s)
    p = Image.fromarray(q.clip(0, 255).astype('uint8')); im.paste(p, (X, Y), p); print(key, 'at', x, 'high', round(h/k/55, 2), 'wide', round(w/k/55, 2)); return w/k
for i in (1, 2):   # the two big ruins of each sheet (point 3204)
    u = np.asarray(K._g['unmix'](Image.open(f'raw/pics/wasteH-ruins{i}.png').convert('RGB'), 12)).copy(); l, n = N.label(N.binary_dilation(u[..., 3] > 120, iterations=6)); z = sorted([s for s in N.find_objects(l) if s[0].stop-s[0].start > 300], key=lambda s: s[1].start); assert len(z) == 2, len(z)
    e = N.binary_dilation(u[..., 3] < 60, iterations=3); r = np.minimum(u[..., 0], u[..., 2]).astype(int)-u[..., 1]; c = np.where(e, np.clip(r+4, 0, None), np.clip(r-10, 0, None)); u[..., 0] = np.clip(u[..., 0]-c, 0, 255); u[..., 2] = np.clip(u[..., 2]-c, 0, 255)
    for j, s in enumerate(z): p = Image.fromarray(u[s].astype('uint8')); P['r', i, j] = p.crop(p.split()[3].point(lambda v: 255*(v > 90)).getbbox())
G = lambda i, j: (i, 3+j)   # graves 1..5
put(('r', 2, 0), 206, 5.0, 757); put(('r', 1, 0), 2062, 5.2, 757)
for i, j, x, h, fl, ft in ((2, 2, 26, .66, 0, 752), (1, 1, 62, .56, 0, 760), (2, 3, 424, .62, 0, 753), (1, 5, 478, .34, 0, 761), (2, 1, 536, .52, 1, 755), (1, 3, 1862, .62, 0, 756), (2, 4, 1922, .54, 0, 761), (1, 2, 2200, .68, 1, 757), (2, 5, 2300, .34, 0, 760)): put(G(i, j), x, h, ft, bool(fl))
put((1, 2), 2246, 3.6, 759)
w = P[1, 3].width/P[1, 3].height*.76*55; put((1, 3), 318+w/2, .76, 762, not back_left)
for i, j, x, y in ((1, 9, 140, 838), (2, 10, 420, 872), (1, 10, 1986, 846), (2, 9, 2196, 884)): put((i, j), x, 0, y, dark=.62, ground=False, wide=1.25)
im.save(sys.argv[2])
