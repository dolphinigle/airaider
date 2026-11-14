# E-0214: E-0212's measure.py, unchanged but for this line. E-0212: measure each cut icon before it ships: size, transparent corners, leftover magenta, centring, coverage.
# Also writes a contact sheet of every icon at 20 px and 40 px on dark, cream and checker (samples/icons-small.png).
#   python3 measure.py <icon dir> [names,...]
import sys, os, json
import numpy as np
from PIL import Image, ImageDraw

d = sys.argv[1]
names = sys.argv[2].split(',') if len(sys.argv) > 2 else sorted(f[:-4] for f in os.listdir(d) if f.endswith('.png'))
rows = []
for n in names:
    im = Image.open(os.path.join(d, n + '.png')).convert('RGBA'); a = np.asarray(im).astype(int)
    al = a[..., 3]; H, W = al.shape
    corners = [int(al[y, x]) for y, x in ((0, 0), (0, W - 1), (H - 1, 0), (H - 1, W - 1))]
    border = int(max(al[0].max(), al[-1].max(), al[:, 0].max(), al[:, -1].max()))
    vis = al > 40
    mag = vis & (a[..., 0] > 200) & (a[..., 2] > 200) & (a[..., 1] < 90)  # near-key pink left on a visible pixel
    ys, xs = np.nonzero(vis)
    cx, cy = (xs.min() + xs.max()) / 2 / W - .5, (ys.min() + ys.max()) / 2 / H - .5
    rows.append({'icon': n, 'size': f'{W}x{H}', 'cornersAlpha': corners, 'borderMaxAlpha': border, 'coverage': round(vis.mean(), 3),
                 'bboxCentreOffset': [round(cx, 3), round(cy, 3)], 'magentaPx': int(mag.sum()), 'magentaShare': round(mag.sum() / max(1, vis.sum()), 4)})
print(json.dumps(rows, indent=1))

# contact sheet: per icon a row cell at 20 px and 40 px on three grounds
grounds = [(34, 34, 40), (240, 230, 208), None]
cell = 48 * 3 + 24 * 3 + 8
cols = 3
sheet = Image.new('RGBA', (cols * (cell + 120), ((len(names) + cols - 1) // cols) * 52), (255, 255, 255, 255))
dr = ImageDraw.Draw(sheet)
for i, n in enumerate(names):
    ic = Image.open(os.path.join(d, n + '.png')).convert('RGBA')
    X, Y = (i % cols) * (cell + 120), (i // cols) * 52
    dr.text((X + 2, Y + 18), n, fill=(0, 0, 0, 255))
    x = X + 110
    for g in grounds:
        for s in (20, 40):
            box = Image.new('RGBA', (s + 8, 48), g + (255,) if g else (0, 0, 0, 0))
            if not g:
                bd = ImageDraw.Draw(box)
                for yy in range(0, 48, 6):
                    for xx in range(0, s + 8, 6):
                        bd.rectangle([xx, yy, xx + 5, yy + 5], fill=(200, 200, 200, 255) if (xx // 6 + yy // 6) % 2 else (255, 255, 255, 255))
            box.alpha_composite(ic.resize((s, s), Image.LANCZOS), (4, (48 - s) // 2))
            sheet.alpha_composite(box, (x, Y + 2)); x += s + 10
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'samples', 'icons-small.png')
os.makedirs(os.path.dirname(out), exist_ok=True)
sheet.save(out)
print('wrote', out)
