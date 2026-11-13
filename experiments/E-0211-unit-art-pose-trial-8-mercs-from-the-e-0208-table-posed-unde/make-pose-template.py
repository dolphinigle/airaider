# E-0211 posed stand-in template: python3 make-pose-template.py <spec id> <out.png> [--scale 0.5]
# Designer: "best if the mannequin is doing poses too corresponding to each ... but very standard poses so the ai dont just copy it".
# Cuts the 7 stock poses out of raw/standin-poses.png (stand, step, pass, sit, kneel, crouch, lunge; one scale, one ground line), picks one
# per box from that box's pose text in trial-specs.json, scales all by one factor so the standing pose is height_cm of a 220 cm box, and
# stands it on each box's ground line under the yellow head line.
import sys, json, os, numpy as np
from PIL import Image, ImageDraw
here = os.path.dirname(os.path.abspath(__file__))
id, out = sys.argv[1], sys.argv[2]
SC = float(sys.argv[sys.argv.index('--scale') + 1]) if '--scale' in sys.argv else 1.0
sp = json.load(open(os.path.join(here, 'trial-specs.json')))[id]; cm = sp['height_cm']; p = sp['poses']
NAMES = ['stand', 'step', 'pass', 'sit', 'kneel', 'crouch', 'lunge']
src = Image.open(os.path.join(here, 'raw', 'standin-poses.png')).convert('RGBA'); a = np.asarray(src).astype(int)
key = (a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 110)
cols = (~key).sum(0) > 2; xs = np.where(cols)[0]; groups = []
for x in xs:
    if groups and x - groups[-1][-1] <= 6: groups[-1].append(x)
    else: groups.append([x])
groups = [g for g in groups if len(g) > 30]
assert len(groups) == 7, f'{len(groups)} figures found'
rgba = np.asarray(src).copy(); rgba[..., 3] = np.where(key, 0, 255); cut = Image.fromarray(rgba)
FIG = {}
for n, g in zip(NAMES, groups):
    sub = ~key[:, g[0]:g[-1] + 1]; ys = np.where(sub.any(1))[0]
    FIG[n] = cut.crop((g[0], ys.min(), g[-1] + 1, ys.max() + 1))
ground_src = max(f.height for f in FIG.values())  # all stand on one line; heights measured from it
def pick(text, default='stand'):
    t = text.lower()
    for word, n in [('sitting', 'sit'), ('seated', 'sit'), ('kneeling', 'kneel'), ('lunge', 'lunge'), ('leaping', 'lunge'), ('mid-air', 'lunge'), ('crouch', 'crouch')]:
        if word in t: return n
    return default
r, w = p['rest'], p['work']
BOXES = [pick(p['idle']), pick(p['idle']), pick(p['leisure']), pick(r['pose']), pick(r['pose']),
         pick(p['serious']), pick(p['hurt']), pick(p['victory']), pick(w['pose']), pick(w['pose']),
         'step', 'pass', pick(p.get('windup') or '', 'crouch'), pick(p['attack'], 'lunge')]
W, H, BOX_CM = 1280, 1024, 220; NARROW = W / 5; LW = max(1, round(1 / SC))
CYAN, MAG, YEL = (0, 255, 255), (255, 0, 255), (255, 255, 0)
im = Image.new('RGB', (W, H), MAG); d = ImageDraw.Draw(im); rh = H / 3; k = 0
for row in range(3):
    y0, y1 = round(row * rh), round((row + 1) * rh) - 1; ground = y1 - 8; top = y0 + 2; ppc = (ground - top) / BOX_CM
    s = cm * ppc / FIG['stand'].height  # one scale for every pose
    widths = [NARROW] * 5 if row < 2 else [NARROW] * 3 + [NARROW * 2]; x = 0
    for wd in widths:
        x0, x1 = round(x), round(x + wd) - 1
        d.rectangle((x0, y0, x1, y1), outline=CYAN, width=(2 if SC == 1 else LW))
        f = FIG[BOXES[k]]; f = f.resize((max(1, round(f.width * s)), max(1, round(f.height * s))), Image.LANCZOS)
        cx = round(x0 + wd / 2) if wd == NARROW else round(x0 + NARROW / 2 + f.width / 4)
        im.paste(f, (cx - f.width // 2, ground - f.height), f)
        if wd == NARROW:
            hy = round(ground - cm * ppc)
            for xx in range(x0 + 8, x1 - 8, 12 * LW): d.line((xx, hy, xx + 6 * LW, hy), fill=YEL, width=2 * LW)
        x += wd; k += 1
if SC != 1: im = im.resize((round(W * SC), round(H * SC)), Image.NEAREST)
im.save(out); print('ok', out, im.size, BOXES)
