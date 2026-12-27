"""python3 lowflowers.py <left id> <right id> <out id>   the low flowers laid into the full-size front: only where Codex's halves differ, only in the meadow; everything else stays the paid picture's own pixels"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
L, R, out = sys.argv[1:]; B = np.asarray(Image.open('raw/pics/paid-taiga-front-fromopenai.png').convert('RGB'), float); O = B.copy(); s = 2332/3840
for f, x in ((L, 0), (R, 1920)):
    e = np.asarray(Image.open(f'raw/pics/{f}.png').convert('RGB').resize((1920, 800), Image.LANCZOS), float); b = B[560:1360, x:x+1920]; mg = lambda a: (a[..., 0] > 200) & (a[..., 2] > 200) & (a[..., 1] < 90) & (np.abs(a[..., 0]-a[..., 2]) < 60)
    pur = lambda a: (a[..., 0] > a[..., 1]+20) & (a[..., 2] > a[..., 1]+20) & ~N.binary_dilation(mg(a), iterations=2); tall = np.zeros(b.shape[:2], bool); l, n = N.label(N.binary_closing(pur(b), iterations=4))
    for i, o in enumerate(N.find_objects(l), 1):
        if (o[0].stop-o[0].start)*s > 22: tall |= l == i
    blue = (b[..., 2] > b[..., 1]+18) & (b[..., 2] > b[..., 0]+18) & (b[..., 2] > 95); l, n = N.label(N.binary_closing(blue, iterations=4)); ok = (np.arange(800)+560)*s > 560
    for i, o in enumerate(N.find_objects(l), 1):
        if (o[0].stop-o[0].start)*s > 22: tall |= (l == i) & ok[:, None]
    d = N.gaussian_filter(np.abs(e-b).mean(2), 5); near = N.binary_dilation(tall, iterations=34); y = (np.arange(800)+560)*s; m = ((d > 13) & near) | N.binary_dilation(tall, iterations=9); m |= N.binary_opening(d > 24, iterations=9) & (y[:, None] > 560);   # ferns and all else that is plainly another thing now
    m = N.binary_closing(m, iterations=10) & (y[:, None] > 440) & (y[:, None] < 752); m = N.binary_opening(m, iterations=3)
    w = np.clip(N.gaussian_filter(N.binary_dilation(m, iterations=5).astype(float), 3.5), 0, 1); hard = mg(e) | mg(b); w = np.where(hard, (w > .5).astype(float), w); O[560:1360, x:x+1920] = b*(1-w[..., None])+e*w[..., None]; print(f, 'laid over', f'{(w > .5).mean():.1%}', 'of the half; tall patches', int(N.label(tall)[1]))
Image.fromarray(O.clip(0, 255).astype('uint8')).save(f'raw/pics/{out}.png')
