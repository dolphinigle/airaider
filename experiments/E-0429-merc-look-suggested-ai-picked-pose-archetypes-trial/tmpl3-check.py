"""E-0429 round 3: checks a template FILE as saved (the display copy itself): alpha and transparency, every separator's start and end, each
row's cell height, and per cell the sample's fill, its feet gap to the cell bottom, the head line's distance under the cell top, and any
sample pixel on the cell's top, left or right edge (next to a separator or the image edge; the feet on the bottom are allowed).
  python3 tmpl3-check.py <file> [height_cm]   -> prints a table; writes <file>.check.json (with the cm: the head line y per cell against
  E-0211's formula, cell bottom - height_cm x cell height / 220)"""
import json, sys
import numpy as np
from PIL import Image
p = sys.argv[1]; CM = float(sys.argv[2]) if len(sys.argv) > 2 else None; im = Image.open(p); mode = im.mode
A = np.asarray(im.convert('RGBA')).astype(int); H, W = A.shape[:2]; r, g, b, a = [A[..., i] for i in range(4)]
cy = (b > 150) & (g > 100) & (b - r > 50) & (a > 0); yel = (r > 190) & (g > 150) & (b < 110) & (a > 0); fig = (a > 40) & ~cy & ~yel
def bands(idx):
    out = []
    for x in idx:
        if out and x - out[-1][-1] == 1: out[-1].append(x)
        else: out.append([x])
    return [(q[0], q[-1]) for q in out]
hl = bands([int(y) for y in np.where(cy.mean(1) > 0.9)[0]]); vl = bands([int(x) for x in np.where(cy.sum(0) > 100)[0]])
lines = [('horizontal', y0, y1, int(np.where(cy[y0])[0].min()), int(np.where(cy[y0])[0].max())) for y0, y1 in hl] + \
        [('vertical', x0, x1, int(np.where(cy[:, x0])[0].min()), int(np.where(cy[:, x0])[0].max())) for x0, x1 in vl]
rows = [(0, hl[0][0] - 1), (hl[0][1] + 1, hl[1][0] - 1), (hl[1][1] + 1, H - 1)]
cells = []
for ri, (y0, y1) in enumerate(rows):
    cut = [v for v in vl if int(np.where(cy[:, v[0]])[0].max()) >= y1 - 2]
    edges = [(0, cut[0][0] - 1)] + [(cut[i][1] + 1, (cut[i + 1][0] - 1) if i + 1 < len(cut) else W - 1) for i in range(len(cut))]
    for x0, x1 in edges:
        m = fig[y0:y1 + 1, x0:x1 + 1]; ys, xs = np.where(m); hh = y1 - y0 + 1
        yy = np.where(yel[y0:y1 + 1, x0:x1 + 1].sum(1) > 5)[0]
        cells.append({'row': ri, 'x': [x0, x1], 'y': [y0, y1], 'height': hh, 'height_fill_pct': round(100 * (ys.max() - ys.min() + 1) / hh, 1),
                      'width_fill_pct': round(100 * (xs.max() - xs.min() + 1) / (x1 - x0 + 1), 1), 'feet_gap_px': int(hh - 1 - ys.max()),
                      'head_line_below_top_px': int(yy.min()) if len(yy) else None, 'sample_top_below_top_px': int(ys.min()),
                      'head_line_y': round(y0 + float(yy.mean()), 1) if len(yy) else None, 'head_line_y_formula': round(y1 - CM * hh / 220, 1) if CM else None,
                      'touch_top_left_right_px': int(m[0].sum() + m[:, 0].sum() + m[:, -1].sum())})
res = {'file': p, 'mode': mode, 'size': [W, H], 'alpha': mode == 'RGBA', 'transparent_pct': round(100 * float((a < 10).mean()), 1),
       'lines': [{'kind': k, 'px': [p0, p1], 'start': s, 'end': e, 'last_px': (W - 1) if k == 'horizontal' else (H - 1)} for k, p0, p1, s, e in lines],
       'row_heights': [y1 - y0 + 1 for y0, y1 in rows], 'cells': cells}
json.dump(res, open(p + '.check.json', 'w'), indent=1)
print(f"{p}: mode {mode}, {W}x{H}, transparent {res['transparent_pct']}%, row heights {res['row_heights']}")
for l in res['lines']: print(f"  {l['kind']:10s} at {l['px']}: {l['start']} -> {l['end']} (last px {l['last_px']})")
print('  cell  x          y           fill h/w %    feet gap  head line y (formula)  space above line  sample top y  touching')
for i, c in enumerate(cells): print(f"  {i:2d}  {str(c['x']):10s} {str(c['y']):10s} {c['height_fill_pct']:5.1f}/{c['width_fill_pct']:5.1f}  {c['feet_gap_px']:4d}      {c['head_line_y']} ({c['head_line_y_formula']})      {str(c['head_line_below_top_px']):>4s}        {c['y'][0] + c['sample_top_below_top_px']:5d}      {c['touch_top_left_right_px']:4d}")
