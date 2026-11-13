# E-0211 height mock: python3 height-mock.py <out.png> <run> id:cm [id:cm ...]
# Scales each sheet uniformly in code so its idle-A figure stands at cm/BOX_CM of a box (the E-0041 splash fix applied to sprites), then lays
# idle A, serious, victory and walk A of every merc side by side on one ground line inside 2.2 m cells, with a 1 m tick scale.
import sys, numpy as np
from PIL import Image, ImageDraw
BOX_CM, CELL_W, CELL_H = 220, 256, 341
def boxes(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    cyan = (b > 150) & (g > 100) & (b - r > 50)
    def runs(m):
        xs = np.where(m)[0]; gr = []
        for x in xs:
            if gr and x - gr[-1][-1] <= 3: gr[-1].append(x)
            else: gr.append([x])
        return [(q[0], q[-1]) for q in gr]
    hl = [h for h in runs(cyan.mean(1) > 0.5)]; out = []
    for k in range(len(hl) - 1):
        y0, y1 = hl[k][1] + 1, hl[k + 1][0]
        if y1 - y0 < 100: continue
        vl = runs(cyan[y0 + 20:y1 - 20].mean(0) > 0.5)
        out.append([(vl[c][1] + 1, y0, vl[c + 1][0], y1) for c in range(len(vl) - 1) if vl[c + 1][0] - vl[c][1] > 60])
    return out
def figure(img, box):
    x0, y0, x1, y1 = box; c = np.asarray(img.crop((x0 + 3, y0 + 3, x1 - 3, y1 - 3)).convert('RGB')).astype(int)
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    fg = ~(((r > 170) & (b > 170) & (g < 110)) | ((b > 150) & (g > 100) & (b - r > 50)))
    ys, xs = np.where(fg); crop = img.crop((x0 + 3 + xs.min(), y0 + 3 + ys.min(), x0 + 3 + xs.max() + 1, y0 + 3 + ys.max() + 1)).convert('RGBA')
    m = np.asarray(crop).copy(); rr, gg, bb = m[..., 0].astype(int), m[..., 1].astype(int), m[..., 2].astype(int)
    m[..., 3] = np.where((rr > 170) & (bb > 170) & (gg < 110), 0, 255); return Image.fromarray(m)
out, run, pairs = sys.argv[1], sys.argv[2], [p.split(':') for p in sys.argv[3:]]
PICK = [(0, 0, 'idle A'), (1, 0, 'serious'), (1, 2, 'victory'), (2, 0, 'walk A')]
W = Image.new('RGB', (CELL_W * len(PICK) * len(pairs) + 60, CELL_H + 40), (245, 244, 240)); d = ImageDraw.Draw(W)
ground = CELL_H + 10
for cm in (100, 200, 220): y = ground - round(cm / BOX_CM * CELL_H); d.line((0, y, W.width, y), fill=(200, 200, 200)); d.text((4, y - 12), f'{cm / 100:g} m', fill=(90, 90, 90))
x = 60
for id, cm in pairs:
    img = Image.open(f'raw/{run}/sheet-{id}.png'); B = boxes(np.asarray(img.convert('RGB')).astype(int))
    # per box: the model draws each figure to its own box, so normalise by the box height first (rows come out uneven), then one scale per merc
    bh = lambda bx: bx[3] - bx[1]
    ref = figure(img, B[0][0]); k = (int(cm) / BOX_CM * CELL_H) / (ref.height * CELL_H / bh(B[0][0]))
    for (ri, ci, label) in PICK:
        f = figure(img, B[ri][ci]); s = k * CELL_H / bh(B[ri][ci]); f = f.resize((max(1, round(f.width * s)), max(1, round(f.height * s))), Image.LANCZOS)
        W.paste(f, (x + (CELL_W - f.width) // 2, ground - f.height), f)
        d.text((x + 6, ground + 6), f'{id} {cm} cm: {label}', fill=(60, 60, 60)); d.line((x, 0, x, ground), fill=(220, 220, 220)); x += CELL_W
W.save(out); print('ok', out)
