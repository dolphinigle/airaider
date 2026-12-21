# E-0606 detail 7: key a magenta parts picture (raw/pics/<id>.png) to RGBA with v5's live sprite key, then cut it into its pieces
# (connected components of the alpha, joined across small gaps). Usage: python3 cut-parts.py <id> [min_area]
# Writes raw/parts/<id>-keyed.png and raw/parts/<id>-NN.png (sorted top-to-bottom by row, then left-to-right), prints each box.
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(here, '../../v5/server/unitart'))
from magenta_key import key_sheet
pid = sys.argv[1]; mina = int(sys.argv[2]) if len(sys.argv) > 2 else 4000
rgb = np.array(Image.open(f'{here}/raw/pics/{pid}.png').convert('RGB'))
rgba, info = key_sheet(rgb)
os.makedirs(f'{here}/raw/parts', exist_ok=True)
Image.fromarray(rgba).save(f'{here}/raw/parts/{pid}-keyed.png')
a = rgba[..., 3] > 40
lab, n = ndimage.label(ndimage.binary_dilation(a, iterations=6))
boxes = []
for i, sl in enumerate(ndimage.find_objects(lab), 1):
    area = int((a[sl] & (lab[sl] == i)).sum())
    if area < mina: continue
    boxes.append((sl, i, area))
H = rgb.shape[0]
rowkey = lambda b: (round(b[0][0].start / (H / 6)), b[0][1].start)
boxes.sort(key=lambda b: (b[0][0].start + b[0][0].stop) / 2)
# group into rows by vertical overlap, then left-to-right
rows = []
for b in boxes:
    cy = (b[0][0].start + b[0][0].stop) / 2
    for r in rows:
        if r['y0'] <= cy <= r['y1']: r['b'].append(b); break
    else: rows.append({'y0': b[0][0].start, 'y1': b[0][0].stop, 'b': [b]})
k = 0
for r in rows:
    for sl, i, area in sorted(r['b'], key=lambda b: b[0][1].start):
        piece = rgba[sl].copy(); piece[..., 3] = np.where(lab[sl] == i, piece[..., 3], 0)
        Image.fromarray(piece).save(f'{here}/raw/parts/{pid}-{k:02d}.png')
        print(f'{pid}-{k:02d} x={sl[1].start}-{sl[1].stop} y={sl[0].start}-{sl[0].stop} area={area}')
        k += 1
print('size', rgb.shape[1], rgb.shape[0], 'pieces', k, 'info', {kk: v for kk, v in info.items() if not hasattr(v, 'shape')} if isinstance(info, dict) else '')
