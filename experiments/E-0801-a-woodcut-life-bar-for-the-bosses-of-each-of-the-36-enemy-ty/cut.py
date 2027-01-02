"""cut.py [key ...]: each bar off its background, its life slot and its name strip measured -> raw/cut/<key>.webp (1400 wide), raw/cut/bars.json {key: {slot: [l,t,r,b], name: [l,t,r,b] in shares of the picture, ink}}; then a trial on a scene -> raw/try/<key>.png. Says what is wrong."""
import sys, json, os, glob, numpy as np; from PIL import Image, ImageDraw, ImageFont; from scipy import ndimage; from bars import BARS, G, C
J = 'raw/cut/bars.json'; out = json.load(open(J)) if os.path.exists(J) else {}
NAMES = {}  # the longest usual name everywhere
def rect(ok, seed):  # grows a level box from its middle while nearly all of each new line is calm
    x0, y0, x1, y1 = seed[0] - 6, seed[1] - 3, seed[0] + 6, seed[1] + 3; h, w = ok.shape; go = True
    while go:
        go = False
        for side in 'lrtb':
            n = 3
            if side == 'l' and x0 - n >= 0 and ok[y0:y1, x0 - n:x0].mean() > .94: x0 -= n; go = True
            if side == 'r' and x1 + n < w and ok[y0:y1, x1:x1 + n].mean() > .94: x1 += n; go = True
            if side == 't' and y0 - 1 >= 0 and ok[y0 - 1, x0:x1].mean() > .94: y0 -= 1; go = True
            if side == 'b' and y1 + 1 < h and ok[y1, x0:x1].mean() > .94: y1 += 1; go = True
    return x0, y0, x1, y1
GRAIN = {'northern-jarldom': 95}  # a name strip with a strong grain
def cut(k):
    P = np.asarray(Image.open(f'raw/pics/{k}.png').convert('RGB')).astype(float); g = BARS[k][3] == G; key = P[..., 1] - np.maximum(P[..., 0], P[..., 2]) if g else np.minimum(P[..., 0], P[..., 2]) - P[..., 1]
    back = key > 120; l, _ = ndimage.label(back); z = np.bincount(l.ravel()); back &= z[l] > 40; near = ndimage.binary_dilation(back, iterations=3) & ~back
    a = np.ones(back.shape); a[back] = 0; a[near] = np.clip(1 - key[near] / 160, 0, 1); spill = ndimage.binary_dilation(back, iterations=6) & (key > 0)
    if g: P[..., 1][spill] = np.maximum(P[..., 0], P[..., 2])[spill]
    else: P[..., 0][spill] = np.minimum(P[..., 0], P[..., 1] + 12)[spill]; P[..., 2][spill] = np.minimum(P[..., 2], P[..., 1] + 12)[spill]
    l, n = ndimage.label(a > .3); z = np.bincount(l.ravel()); z[0] = 0; keep = z > max(60, z.max() * .0004); a[~ndimage.binary_dilation(keep[l], iterations=3)] = 0
    ys, xs = np.where(a > .2); edge = min(ys.min(), xs.min(), a.shape[0] - 1 - ys.max(), a.shape[1] - 1 - xs.max()); im = Image.fromarray(np.dstack([P, a * 255]).astype('u1')).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); im = im.resize((1400, round(im.height * 1400 / im.width)), Image.LANCZOS)
    Q = np.asarray(im).astype(float); h, w = Q.shape[:2]; dark = (Q[..., :3].max(2) < 62) & (Q[..., 3] > 250); op = ndimage.binary_opening(dark, np.ones((12, 220))); l, n = ndimage.label(op); bad = []
    if not n: print(k, 'NO SLOT'); return
    o = max(ndimage.find_objects(l), key=lambda o: (o[1].stop - o[1].start) * (o[0].stop - o[0].start)); s = rect(dark, ((o[1].start + o[1].stop) // 2, (o[0].start + o[0].stop) // 2))
    my = max(8, s[1] - round((s[1]) * .45)); best = None
    for yy in range(12, s[1] - 12, 8):
        c = np.median(Q[yy - 4:yy + 4, w // 2 - 60:w // 2 + 60, :3].reshape(-1, 3), 0); ok = (np.abs(Q[..., :3] - c).max(2) < GRAIN.get(k, 60)) & (Q[..., 3] > 250); ok[s[1] - 4:] = False
        r = rect(ok, (w // 2, yy)); area = (r[2] - r[0]) * (r[3] - r[1])
        if best is None or area > best[0]: best = (area, r, c)
    _, r, c = best; ink = '#fff0d2' if c.mean() < 128 else '#241410'
    if edge < 3: bad.append('touches the edge')
    if s[2] - s[0] < w * .5: bad.append('short slot')
    if (s[3] - s[1]) < h * .09: bad.append('thin slot')
    if (r[2] - r[0]) < w * .28 or r[3] - r[1] < 50: bad.append('little room for the name')
    im.save(f'raw/cut/{k}.webp', lossless=True, exact=True); out[k] = {'slot': [round(s[0] / w, 4), round(s[1] / h, 4), round(s[2] / w, 4), round(s[3] / h, 4)], 'name': [round(r[0] / w, 4), round(r[1] / h, 4), round(r[2] / w, 4), round(r[3] / h, 4)], 'ink': ink}
    print(f'{k:20} {w}x{h} slot {s[2]-s[0]}x{s[3]-s[1]} name {r[2]-r[0]}x{r[3]-r[1]}', '; '.join(bad) or 'ok'); trial(k, im, s, r, ink)
def trial(k, im, s, r, ink):
    im = im.copy(); d = ImageDraw.Draw(im); x0, y0, x1, y1 = s; x, l = round(x0 + (x1 - x0) * .6), round(x0 + (x1 - x0) * .67)  # plain colours (point 4483): the carved strips were too much
    d.rectangle((x0, y0, l, y1), fill='#e0a91c'); d.rectangle((x0, y0, x, y1), fill='#c4201c'); d.rectangle((x0, y0, x, y0 + (y1 - y0) // 4), fill='#dd4331')
    t = 'Captain Bramblethorn'; z = 90
    while z > 20:
        f = ImageFont.truetype('/mnt/work/airaider/airaider-data/title-fonts/fonts/grenze.ttf', z); f.set_variation_by_axes([800]); b = d.textbbox((0, 0), t, font=f)
        if b[2] - b[0] <= (r[2] - r[0]) * .94 and b[3] - b[1] <= (r[3] - r[1]) * .8: break
        z -= 2
    d.text(((r[0] + r[2]) / 2 - (b[0] + b[2]) / 2, (r[1] + r[3]) / 2 - (b[1] + b[3]) / 2), t, font=f, fill=ink)
    bg = Image.open(glob.glob('../E-0791*/raw/pics/boss-still.png')[0]).convert('RGB').resize((1600, 900), Image.LANCZOS); q = bg.crop((0, 400, 1600, 560)).resize((1600, 300)); im.thumbnail((900, 190), Image.LANCZOS); p = bg.crop((300, 250, 1300, 480)); p.paste(im, ((1000 - im.width) // 2, (230 - im.height) // 2), im); p.save(f'raw/try/{k}.png')
if __name__ == '__main__':
    for k in sys.argv[1:] or [k for k in BARS if os.path.exists(f'raw/pics/{k}.png')]: cut(k)
    json.dump(out, open(J, 'w'), indent=1)
