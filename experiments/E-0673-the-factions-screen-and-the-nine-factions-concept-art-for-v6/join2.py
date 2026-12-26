"""Round 8: a drawn slim bar (two halves) set to HT px high at 1,920 wide: its groups closed up, plain paper between, what hangs under it kept -> raw/look/s-bar-<k>.png (with what is see-through), s-screen-<k>.jpg. python3 join2.py d d2"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
HT = 54; HANG = 130
def halves(k):
    im = Image.open(f'raw/pics/bar-{k}.png').convert('RGB'); a = np.asarray(im).astype(int); nw = (255 - a.min(2)) > 14; ys = np.where(nw.mean(1) > .9)[0]; g = [x for x in np.split(ys, np.where(np.diff(ys) > 6)[0] + 1) if len(x) > 30]
    for i, x in enumerate(g):
        low = g[i + 1][0] - 8 if i + 1 < len(g) else im.height
        y0, y1 = x[0] + 2, x[-1] - 1; c = im.crop((4, y0, im.width - 4, min(y1 + HANG, low))); b = np.asarray(c).astype(int); w = (b.min(2) > 243); L, _ = nd.label(w); out = np.isin(L, [i for i in np.unique(L[-1]) if i]); al = (~out).astype(float); al[:y1 - y0] = 1; al = nd.gaussian_filter(al, .7); al[:y1 - y0 - 1] = 1
        c = c.convert('RGBA'); c.putalpha(Image.fromarray((al * 255).astype('u1'))); yield c, y1 - y0
def groups(c, h, gap=0): # columns with something printed on them, cut where the paper is empty for more than gap px
    b = np.asarray(c.convert('RGB')).astype(float)[int(h * .14):int(h * .8)]; busy = b.std(0).mean(1) > 12; al = (np.asarray(c)[h + 14:, :, 3] > 128).sum(0) > 12; busy |= al; gap = gap or (60 if h < 150 else 50); x = np.where(busy)[0]; return [(int(q[0]), int(q[-1])) for q in np.split(x, np.where(np.diff(x) > gap)[0] + 1) if q[-1] - q[0] > 6]
def slim(k, W=1920, gap=74, edge=12): # the finished bar, RGBA, W wide: groups from the left with even gaps, the last one at the right
    (l, h), (r, h2) = halves(k); P = []
    for c, hh in ((l, h), (r, h2)):
        z = HT / hh; c2 = c.resize((round(c.width * z), round(c.height * z)), Image.LANCZOS); P += [c2.crop((max(0, round(a * z) - 8), 0, min(c2.width, round(b * z) + 8), c2.height)) for a, b in groups(c, hh)]
    H = max(p.height for p in P); O = np.zeros((H, W, 4)); q = np.asarray(l.resize((round(l.width * HT / h), round(l.height * HT / h)), Image.LANCZOS)).astype(float); a, b = groups(l, h)[0][1], groups(l, h)[1][0]; m = q[:HT, round(a * HT / h) + 6:round(b * HT / h) - 6]; base = np.median(m, 1, keepdims=True); rng = np.random.default_rng(3); n = nd.gaussian_filter(rng.normal(0, 1, (HT, W)), 1.2); O[:HT] = base; O[:HT, :, :3] += (n / n.std() * m[6:40, :, :3].std() * .5)[..., None]; O[:HT, :, 3] = 255
    x = edge; at = []
    for i, p in enumerate(P):
        x = W - edge - p.width if i == len(P) - 1 else x; a = np.asarray(p).astype(float); f = np.ones(p.width); f[:8] = np.linspace(0, 1, 8); f[-8:] = f[:8][::-1]
        if i == 0: f[:8] = 1
        w = f[None, :, None]; top = a[:HT]; O[:HT, x:x + p.width] = O[:HT, x:x + p.width] * (1 - w) + top * w; O[HT:p.height, x:x + p.width] = a[HT:]; at.append((x, x + p.width)); x += p.width + gap
    O[:HT, :, 3] = 255; print(k, at); return Image.fromarray(O.clip(0, 255).astype('u1'))
if __name__ == '__main__':
    S = Image.open('raw/look/e-embassy.png').convert('RGB')
    for k in sys.argv[1:]: b = slim(k); b.save(f'raw/look/s-bar-{k}.png'); s = Image.new('RGB', (1920, 1080)); s.paste(S.crop((0, 72, 1920, 1080)).resize((1920, 1080 - HT)), (0, HT)); s.paste(b, (0, 0), b); s.save(f'raw/look/s-screen-{k}.jpg', quality=93)
