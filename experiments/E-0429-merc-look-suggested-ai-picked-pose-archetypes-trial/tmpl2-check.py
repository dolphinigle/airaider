"""E-0429 round 2: measures the half-size sep2 template as saved: each row's cell height, every separator's start and end, each sample's
fill of its cell and the gap from its feet (lowest opaque pixel) to its cell's bottom. Writes templates/t-<cm>-sep2-measure.json."""
import json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
for cm in sys.argv[1:]:
    A = np.asarray(Image.open(os.path.join(HERE, 'templates', f't-{cm}-sep2.png')).convert('RGBA')).astype(int); H, W = A.shape[:2]
    r, g, b, a = [A[..., i] for i in range(4)]
    cy = (b > 150) & (g > 100) & (b - r > 50) & (a > 0); yel = (r > 190) & (g > 150) & (b < 110) & (a > 0); fig = (a > 40) & ~cy & ~yel
    hrows = [int(y) for y in np.where(cy.mean(1) > 0.9)[0]]; vcols = [int(x) for x in np.where(cy.sum(0) > 100)[0]]
    runs = lambda v: [(v[0], v[-1])] if v else []
    def bands(idx):
        g_ = []
        for x in idx:
            if g_ and x - g_[-1][-1] == 1: g_[-1].append(x)
            else: g_.append([x])
        return [(q[0], q[-1]) for q in g_]
    hl = bands(hrows); vl = bands(vcols)
    row_cells = [(0, hl[0][0] - 1), (hl[0][1] + 1, hl[1][0] - 1), (hl[1][1] + 1, H - 1)]
    lines = {'horizontal': [{'rows': [y0, y1], 'from_x': int(np.where(cy[y0])[0].min()), 'to_x': int(np.where(cy[y0])[0].max())} for y0, y1 in hl],
             'vertical': [{'cols': [x0, x1], 'from_y': int(np.where(cy[:, x0])[0].min()), 'to_y': int(np.where(cy[:, x0])[0].max())} for x0, x1 in vl]}
    cells = []
    for ri, (y0, y1) in enumerate(row_cells):
        cut = [v for v in vl if ri < 2 or lines['vertical'][vl.index(v)]['to_y'] >= y0]
        xs = [0] + [x for v in cut for x in v] + [W - 1]; spans = [(xs[0], cut[0][0] - 1)] + [(cut[i][1] + 1, (cut[i + 1][0] - 1) if i + 1 < len(cut) else W - 1) for i in range(len(cut))]
        for x0, x1 in spans:
            m = fig[y0:y1 + 1, x0:x1 + 1]; ys, xs_ = np.where(m)
            cells.append({'row': ri, 'cell': [x0, y0, x1, y1], 'height': y1 - y0 + 1, 'height_fill': round((ys.max() - ys.min() + 1) / (y1 - y0 + 1), 3),
                          'width_fill': round((xs_.max() - xs_.min() + 1) / (x1 - x0 + 1), 3), 'feet_gap_px': int((y1 - y0) - ys.max())})
    out = {'size': [W, H], 'row_cell_heights': [y1 - y0 + 1 for y0, y1 in row_cells], 'lines': lines, 'cells': cells}
    json.dump(out, open(os.path.join(HERE, 'templates', f't-{cm}-sep2-measure.json'), 'w'), indent=1)
    print(cm, 'size', out['size'], 'row heights', out['row_cell_heights'], '\n lines', lines, '\n feet gaps', [c['feet_gap_px'] for c in cells], '\n height fill', [c['height_fill'] for c in cells], '\n width fill', [c['width_fill'] for c in cells])
