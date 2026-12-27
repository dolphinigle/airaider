"""join.py [px a unit = 25]: a rough whole of the nine paintings along the kingdoms' borders -> raw/pics/joined.png. A kingdom's own landmarks (read/<kingdom>-<last>.txt) stay its own even where they were painted over the border."""
import json, sys, glob, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
from areas import *
K = float(sys.argv[1]) if len(sys.argv) > 1 else 25; W, H = int(160 * K), int(90 * K); Q = 5; h, wd = 90 * Q, 160 * Q   # labels at 5 cells a unit
PIC = dict(tribes='tribes-2', jarldom='jarldom-2', woods='woods-4', kingdom='kingdom-4', throne='throne-2', empire='empire-2', horde='horde-2', isles='isles-2', bazaar='bazaar-3'); PLAN = {k: k + '-1' for k in PIC} | dict(woods='woods-3')
PIC = {k: v if os.path.exists(f'raw/pics/{v}.png') else k + '-1' for k, v in PIC.items()}
z = np.load('raw/plan/world.npz'); w = json.load(open('raw/plan/world.json')); keys = list(PIC); ow = np.full(z['area'].shape, -1)
for i, l in enumerate(LANDS): ow[z['area'] == i] = keys.index(l['owner'])
for p, k in SEA_OWNER.items(): x, y = w['spots'][str(p)]; yy, xx = np.mgrid[0:360, 0:640] / 4; ow[(np.hypot(xx - x, yy - y) < R[p] + 1)] = keys.index(k)
ix = nd.distance_transform_edt(ow < 0, return_indices=True)[1]; ow = ow[ix[0], ix[1]]; ow = ow[(np.arange(h) * 4 / Q).astype(int)][:, (np.arange(wd) * 4 / Q).astype(int)]; yy, xx = np.mgrid[0:h, 0:wd] / Q
score = []
for i, k in enumerate(keys):
    b = json.load(open(f'raw/plan/{PLAN[k]}.json'))['box']; m = ow == i; s = nd.distance_transform_edt(m) - nd.distance_transform_edt(~m); f = 1672 / b[2]
    for r in open(sorted(glob.glob(f'read/{k}-*.txt'))[-1]):
        c = [q.strip() for q in r.split('|')]
        if len(c) > 2 and (c[0].isdigit() or c[0].startswith('CITY')) and c[1].count(',') == 3 and c[2] != 'missing':
            u = [float(v) / f for v in c[1].split(',')]; x0, y0, x1, y1 = u[0] + b[0], u[1] + b[1], u[2] + b[0], u[3] + b[1]; e = ((xx - (x0 + x1) / 2) / ((x1 - x0) / 2 + .35)) ** 2 + ((yy - (y0 + y1) / 2) / ((y1 - y0) / 2 + .35)) ** 2; s = np.where(e < 1.25, np.maximum(s, 25 - 8 * e), s)
    s[(xx < b[0] + .25 * (b[0] > 0)) | (yy < b[1] + .25 * (b[1] > 0)) | (xx > b[0] + b[2] - .25 * (b[0] + b[2] < 159.9)) | (yy > b[1] + b[3] - .25 * (b[1] + b[3] < 89.9))] = -1e6; score.append(s)
score = np.array(score); lab = score.argmax(0); none = score.max(0) < -1e5; print('not covered', round(none.mean() * 100, 1), '% of the map (open sea at the corners)')
# in open water the pieces run softly into each other over some units; on land the join stays sharp
deep = nd.distance_transform_edt(z['sea'] & (z['area'] < 0)) / 4; soft = np.array(Image.fromarray((np.clip((deep - .5) / 2, 0, 1) * 255).astype('uint8')).resize((W, H), Image.BILINEAR), dtype='float32') / 255
out = np.zeros((H, W, 3), 'float32'); tot = np.zeros((H, W, 1), 'float32')
base = np.array(Image.open('raw/pics/map-sprite-5.png').convert('RGB').resize((W, H), Image.LANCZOS), dtype='float32')
for i, k in enumerate(keys):
    b = json.load(open(f'raw/plan/{PLAN[k]}.json'))['box']; m = np.array(Image.fromarray(((lab == i) & ~none).astype('uint8') * 255).resize((W, H), Image.BILINEAR), dtype='float32') / 255; big = np.array(Image.fromarray((nd.gaussian_filter(((lab == i) & ~none).astype('float32'), 2 * Q) * 255).astype('uint8')).resize((W, H), Image.BILINEAR), dtype='float32') / 255; m = nd.gaussian_filter(m, 5) * (1 - soft) + big * soft
    x0, y0 = round(b[0] * K), round(b[1] * K); pw, ph = round(b[2] * K), round(b[3] * K); q = np.array(Image.open(f'raw/pics/{PIC[k]}.png').convert('RGB').resize((pw, ph), Image.LANCZOS), dtype='float32'); ph, pw = min(ph, H - y0), min(pw, W - x0); q = q[:ph, :pw]; gy, gx = np.mgrid[0:ph, 0:pw]; e = np.full((ph, pw), 9e9, 'float32')
    for on, dd in ((b[0] > .1, gx), (b[1] > .1, gy), (b[0] + b[2] < 159.9, round(b[2] * K) - 1 - gx), (b[1] + b[3] < 89.9, round(b[3] * K) - 1 - gy)): e = np.minimum(e, dd) if on else e
    sf = soft[y0:y0 + ph, x0:x0 + pw]; g = (m[y0:y0 + ph, x0:x0 + pw] * np.clip(e / (4 + 3 * K * sf), 0, 1))[..., None]
    out[y0:y0 + ph, x0:x0 + pw] += q * g; tot[y0:y0 + ph, x0:x0 + pw] += g
r = np.clip(1 - tot, 0, 1); out = (out + base * r) / (tot + r); Image.fromarray(out.clip(0, 255).astype('uint8')).save('raw/pics/joined.png'); print('joined', (W, H), PIC)
