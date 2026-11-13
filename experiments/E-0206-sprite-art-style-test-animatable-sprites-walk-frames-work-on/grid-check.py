# E-0206 round 8: how far each drawn box line sits from the asked grid. For each row band, finds the vertical lines (columns over 50% cyan or
# its fringe) and compares them with the asked positions; prints the worst miss per row in pixels.   python3 grid-check.py <png> <asked rows...>
# asked rows: comma lists of box widths in units, e.g. 1,1,1,1,1 1,1,1,2 1,2,2 (unit = image width / units in the row)
import sys, numpy as np
from PIL import Image
rgb = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int); H, W = rgb.shape[:2]
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]; line = (b > 150) & (g > 100) & (b - r > 50)
rows = [list(map(int, x.split(','))) for x in sys.argv[2:]]; n = len(rows); worst = 0; out = []
for k, units in enumerate(rows):
    y0, y1 = k * H // n, (k + 1) * H // n
    cf = line[y0 + 40:y1 - 40].mean(0) > 0.5; xs = np.where(cf)[0]; groups = []
    for x in xs:
        if groups and x - groups[-1][-1] <= 3: groups[-1].append(x)
        else: groups.append([x])
    got = [int(np.mean(gp)) for gp in groups]
    u = W / sum(units); asked = [round(u * sum(units[:i])) for i in range(len(units) + 1)]
    if len(got) != len(asked): out.append(f'row{k+1}: {len(got)-1} boxes drawn, {len(units)} asked'); worst = max(worst, 999); continue
    miss = max(abs(a - b2) for a, b2 in zip(asked, got)); worst = max(worst, miss)
    out.append(f'row{k+1}: worst miss {miss}px')
print(f'{sys.argv[1].split("/")[-1]:42s} worst {worst:4d}px | ' + ' | '.join(out))
