"""E-0429 round 2: display copies of the old and new separator templates (out/raw/template-sep-<cm>.webp, template-sep2-<cm>.webp) and
each cell's stand-in sample box against its cell (height and width fill), the separators' drawn lengths. Writes templates/measure.json."""
import json, os
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(os.path.join(HERE, 'out', 'raw'), exist_ok=True)
def cells():  # the 640x512 template's cells (5, 5, then 3 narrow and one wide)
    out = []
    for r in range(3):
        y0, y1 = round(r * 512 / 3), round((r + 1) * 512 / 3); ws = [128] * 5 if r < 2 else [128, 128, 128, 256]; x = 0
        for w in ws: out.append((x, y0, x + w, y1)); x += w
    return out
res = {}
for cm in ('177', '194'):
    for name in ('sep', 'sep2'):
        p = os.path.join(HERE, 'templates', f't-{cm}-{name}.png'); im = Image.open(p).convert('RGBA'); A = np.asarray(im).astype(int)
        r, g, b, a = [A[..., i] for i in range(4)]
        cy = (b > 150) & (g > 100) & (b - r > 50) & (a > 0); yel = (r > 190) & (g > 150) & (b < 110) & (a > 0)
        fig = (a > 40) & ~cy & ~yel
        fills = []
        for (x0, y0, x1, y1) in (cells() if name == 'sep' else []):  # sep2's cells differ (640x504): tmpl2-check.py measures it
            m = fig[y0 + 2:y1 - 2, x0 + 2:x1 - 2]; ys, xs = np.where(m)
            fills.append({'height_fill': round((ys.max() - ys.min() + 1) / (y1 - y0), 3), 'width_fill': round((xs.max() - xs.min() + 1) / (x1 - x0), 3)})
        yl = [int(y) for y in np.where(yel[:171].sum(1) > 20)[0]]
        seps = {'vertical': [(int(x), int(np.where(cy[:, x])[0].min()), int(np.where(cy[:, x])[0].max()), int(cy[:, x].sum())) for x in np.where(cy.sum(0) > 100)[0]],
                'horizontal': [(int(y), int(np.where(cy[y])[0].min()), int(np.where(cy[y])[0].max()), int(cy[y].sum())) for y in np.where(cy.sum(1) > 100)[0]]}
        res[f'{cm}-{name}'] = {'size': list(im.size), 'fills': fills, 'mean_height_fill': round(float(np.mean([f['height_fill'] for f in fills])), 3) if fills else None,
                               'head_line_rows_top_row': yl, 'separators_(at,from,to,drawn)': seps}
        bg = Image.new('RGBA', im.size, (40, 44, 52, 255)); bg.alpha_composite(im)  # a dark plate so the grey samples and lines show
        bg.save(os.path.join(HERE, 'out', 'raw', f'template-{name}-{cm}.webp'), 'WEBP', quality=92)
json.dump(res, open(os.path.join(HERE, 'templates', 'measure.json'), 'w'), indent=1)
for k, v in res.items(): print(k, 'mean height fill', v['mean_height_fill'], [f['height_fill'] for f in v['fills']], 'head line rows', v['head_line_rows_top_row'][:2], 'seps', v['separators_(at,from,to,drawn)'])
