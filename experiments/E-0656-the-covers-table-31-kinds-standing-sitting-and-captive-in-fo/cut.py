# Cuts sheets (the ruler and four figures) into raw/cut/<kind>-<star>-<version>.webp, hem dyed to the star; stands each four in the foyer as raw/page/img/<kind>-<version>.webp. Prints heights, widths and head widths against the sheet's ruler.  python3 cut.py [sheet ...]
import os, sys, glob, colorsys, numpy as np
from PIL import Image
from scipy import ndimage as N
from concurrent.futures import ProcessPoolExecutor as PP
H = os.path.dirname(os.path.abspath(__file__)); X = glob.glob(H + '/../E-0650-*')[0]
g = {'__file__': X + '/covers.py', '__name__': 'm'}; exec(open(X + '/covers.py').read().split('def save(')[0], g); K, DYE = g['K'], g['DYE']
HUE = [225] # the sheet's own trim hue, read off it in go(): sheets drift between 224 and 242
def trim_hue(a):
    a = a.astype(float); r, gr, b = a[..., 0], a[..., 1], a[..., 2]; mx, mn = a.max(-1), a.min(-1); h = 240 + 60 * (r - gr) / np.maximum(mx - mn, 1); m = (b == mx) & ((mx - mn) / np.maximum(mx, 1) > .85) & (mx > 150) & (h > 205) & (h < 252); return float(np.median(h[m])) if m.sum() > 500 else 225
def dye(im, c): # only the flat trim blue: saturated, its own hue, so blue cloth keeps its colour
    a = np.asarray(im).astype(float).copy(); r, gr, b = a[..., 0], a[..., 1], a[..., 2]; mx, mn = a[..., :3].max(-1), a[..., :3].min(-1); hue = np.where(mx > mn, 240 + 60 * (r - gr) / np.maximum(mx - mn, 1), 0)
    m = (b == mx) & ((mx - mn) / np.maximum(mx, 1) > .74) & (abs(hue - HUE[0]) < 12) & (mx > 80) & (a[..., 3] > 0); a[m, :3] = np.clip(np.array(DYE[c]) * np.clip(b[m] / 225, 0, 1.15)[:, None], 0, 255); return Image.fromarray(a.astype('uint8'), 'RGBA'), int(m.sum())
def go(s):
    a = np.asarray(Image.open(f'{H}/raw/pics/{s}.png').convert('RGB')); HUE[0] = trim_hue(a); q = f'{H}/raw/key/{s}.npy'; os.makedirs(H + '/raw/key', exist_ok=True) # the key is the slow step: kept, and made again when the sheet is newer
    if not (os.path.exists(q) and os.path.getmtime(q) > os.path.getmtime(f'{H}/raw/pics/{s}.png')): k = K.key(a.copy()); np.save(q, np.asarray(k[0] if isinstance(k, tuple) else k).astype('uint8'))
    k = np.load(q).copy(); note = f'hue {HUE[0]:.0f}'; f = k[..., :3].astype(int); pink = (np.minimum(f[..., 0], f[..., 2]) - f[..., 1] > 90) & (abs(f[..., 0] - f[..., 2]) < 45) & (k[..., 3] > 0); k[pink, 3] = 0 # the background seen through a bowstring or a chain
    def lab():
        l, _ = N.label(k[..., 3] > 60); z = np.bincount(l.ravel()); z[0] = 0; return l, z, N.find_objects(l)
    l, z, b = lab()
    for _ in range(4): # figures that touch: split the widest at its emptiest column
        ids = [i for i in np.argsort(z)[::-1][:5] if z[i] > 25000]
        if len(ids) == 5: break
        i = max(ids, key=lambda i: b[i - 1][1].stop - b[i - 1][1].start); c = (l == i).sum(0); x0, x1 = b[i - 1][1].start, b[i - 1][1].stop; q = (x1 - x0) // 4; x = x0 + q + int(np.argmin(c[x0 + q:x1 - q])); note += f' split@{x}:{int(c[x])}px'; k[:, x - 1:x + 1, 3] = 0; l, z, b = lab()
    ids = sorted(ids, key=lambda i: b[i - 1][1].start); mid = [(b[i - 1][1].start + b[i - 1][1].stop) / 2 for i in ids]; own = {i: [i] for i in ids}
    for i in np.nonzero(z > 40)[0]: # loose bits go to the figure they stand over
        if i not in own: x = (b[i - 1][1].start + b[i - 1][1].stop) / 2; own[ids[int(np.argmin([abs(x - m) for m in mid]))]].append(i)
    kind, v = s.rsplit('-', 1); ims, out = [], []
    for i in ids: m = k.copy(); m[~np.isin(l, own[i])] = 0; im = Image.fromarray(m, 'RGBA'); ims.append(im.crop(im.getbbox()))
    R = ims[0]; head = lambda im: float((np.asarray(im)[int(R.height * .16), :, 3] > 60).sum()) / R.height
    B = Image.open(X + '/mock/art/bg-t3.jpg').convert('RGBA').resize((1672, 941)); f = (600 if v != 'caged' else 470) / R.height; os.makedirs(H + '/raw/cut', exist_ok=True); os.makedirs(H + '/raw/page/img', exist_ok=True)
    for n, (im, st) in enumerate(zip(ims[1:], (2, 3, 4, 5))):
        im, px = dye(im, st); im.save(f'{H}/raw/cut/{kind}-{st}-{v}.webp', quality=92, method=4); out.append((round(im.height / R.height, 2), round(im.width / R.height, 2), round(head(im), 2), px)); im = im.resize((int(im.width * f), int(im.height * f)), Image.LANCZOS); B.alpha_composite(im, (max(0, 230 + n * 404 - im.width // 2), max(0, 895 - im.height)))
    B.convert('RGB').save(f'{H}/raw/page/img/{s}.webp', quality=86, method=4); return s, round(head(R), 2), out, note
if __name__ == '__main__':
    S = sys.argv[1:] or sorted(os.path.basename(f)[:-4] for f in glob.glob(H + '/raw/pics/*.png'))
    with PP(3) as ex:
        for s, h, o, n in ex.map(go, S): print(s, 'head', h, 'h/w/head/trim', o, n, flush=True)
