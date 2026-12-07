"""E-0472: the redrawn glaive angel's cast wind-up glaive crosses the cyan line into the cast cell (the model drew the blade over the
line). The v76 cut clips it at the cell edge and leaves the tip as a stray piece at the cast frame's left. This re-cuts the cast wind-up
exactly as cut_v76 does (same cell origin, scale and paste offset) but with the blade's crossing part added (the sheet pixels right of the
cell that connect to the figure through the line), and deletes the stray piece from the cast frame.
python3 blade-fix.py <keyed sheet> <cut dir> <cut report> <slug>"""
import importlib.util, json, sys, os
import numpy as np
from PIL import Image
from scipy import ndimage
sheet, cut, rep, slug = sys.argv[1:5]
spec = importlib.util.spec_from_file_location('cfs', '/home/irvan/airaider/4/v5/scripts/cut-foe-sheets.py'); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
ua = M.load_ua(); im = np.asarray(Image.open(sheet).convert('RGBA')); H, W = im.shape[:2]
cells, rows, lines, d_h, bcy, LN, AL = M.cells_v76(ua, im)
cellOf = dict(zip(M.V76_NAMES, cells)); R = json.load(open(rep))[slug]; s = R['cut_scale']
x0, y0, x1, y1 = cellOf['cast-windup']; cx0 = cellOf['cast'][0]
c = im[y0:y1, x0:x1]; f = M.figure_v76(ua, LN[y0:y1, x0:x1], AL[y0:y1, x0:x1], (y0 > 0, y1 < H, x0 > 0, x1 < W), c)
ys, xs = np.where(f); g = int(ys.max()); fh = max(1, g - int(ys.min()))
bnd = f[max(0, int(g - 0.85 * fh)):max(1, int(g - 0.55 * fh))]; bxs = np.where(bnd)[1]; ax = float(np.median(bxs)) if len(bxs) else c.shape[1] / 2
# the extension: opaque, non-cyan px from the cell's right edge up to 120 px into the cast cell, kept where connected to the figure
X1 = min(W, x1 + 120); ext = im[y0:y1, x0:X1]; cy = LN[y0:y1, x0:X1]
m = (ext[..., 3] > 40) & ~cy; m[:, :x1 - x0] |= f
lab, _ = ndimage.label(m, structure=np.ones((3, 3))); fw = np.zeros_like(m); fw[:, :x1 - x0] = f; keep = set(np.unique(lab[fw & (lab > 0)]))
fx = np.isin(lab, list(keep)); fx[:, :x1 - x0] = f        # the cell itself exactly as cut_v76 had it
added = int(fx[:, x1 - x0:].sum()); print('added px right of the cell:', added)
cc = ext.copy(); cc[..., 3] = np.where(fx, cc[..., 3], 0)
img = Image.fromarray(cc, 'RGBA'); img = img.resize((max(1, round(img.width * s)), max(1, round(img.height * s))), Image.LANCZOS)
cv = Image.new('RGBA', (M.V76_CW, M.CH)); cv.paste(img, (round(M.V76_CW / 2 - ax * s), round(M.GROUND - g * s)), img)
old = np.asarray(Image.open(os.path.join(cut, f'{slug}-cast-windup.webp')).convert('RGBA'))
print('old vs new (left part) max alpha diff:', int(np.abs(old[..., 3].astype(int)[:, :700] - np.asarray(cv)[..., 3].astype(int)[:, :700]).max()), 'canvas right-edge px:', int((np.asarray(cv)[:, -3:, 3] > 40).sum()))
cv.save(os.path.join(cut, f'{slug}-cast-windup.webp'), 'WEBP', quality=90, method=4)
# the cast frame: drop the stray piece (a component wholly in the left 15% of the canvas, not the body)
p = os.path.join(cut, f'{slug}-cast.webp'); a = np.array(Image.open(p).convert('RGBA'))
lab, k = ndimage.label(a[..., 3] > 0, structure=np.ones((3, 3))); objs = ndimage.find_objects(lab); sizes = ndimage.sum(np.ones_like(lab), lab, range(1, k + 1))
main = int(np.argmax(sizes)) + 1
for i, o in enumerate(objs, 1):
    if i != main and o[1].stop < 0.15 * a.shape[1] and sizes[i - 1] > 50:
        print('cast: removed stray piece', (o[1].start, o[0].start, o[1].stop, o[0].stop), int(sizes[i - 1]), 'px'); a[lab == i, 3] = 0
Image.fromarray(a, 'RGBA').save(p, 'WEBP', quality=90, method=4)
