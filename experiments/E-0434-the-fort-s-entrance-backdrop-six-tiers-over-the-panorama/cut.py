"""E-0434: the Entrance sheet's six panels (2 x 3) at the drawn dark gutters (opaque, dark rows and columns across the sheet), the
alpha snapped (E-0430 fixalpha: medium transparent output comes back at alpha 251-253), each panel inset 6 px and resized to
1520x855 like a hold room -> /home/irvan/airaider-assets/hold/entrance/entrance-t<n>.webp; a check JPG of each over a panorama strip
(the hills in summer, its bottom 20 px under the tier's wall line) -> cut/.   python3 cut.py"""
import os
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); OUT = '/home/irvan/airaider-assets/hold/entrance'; CUT = os.path.join(H, 'cut')
os.makedirs(OUT, exist_ok=True); os.makedirs(CUT, exist_ok=True)
im = Image.open(os.path.join(H, 'raw', 'entrance.png')).convert('RGBA'); a = np.asarray(im).astype(int); Hh, W = a.shape[:2]
dark = (a[..., 3] > 200) & (a[..., :3].mean(2) < 45)
def band(prof, at, span):
    idx = [i for i in range(int(at - span), int(at + span)) if prof[i] > 0.6]
    if not idx: return int(at), int(at)
    return min(idx), max(idx) + 1
cx = [band(dark.mean(0), W / 2, W * .05)]; cy = [band(dark.mean(1), Hh * k / 3, Hh * .05) for k in (1, 2)]
xs = [(0, cx[0][0]), (cx[0][1], W)]; ys = [(0, cy[0][0]), (cy[0][1], cy[1][0]), (cy[1][1], Hh)]
print('gutters x', cx, 'y', cy)
al = a[..., 3]; a2 = a.copy(); a2[..., 3] = np.where(al >= 128, 255, np.where(al < 40, 0, al)); im = Image.fromarray(a2.astype(np.uint8))
pano = Image.open('/home/irvan/airaider-assets/hold/pano/hills-s2.webp').convert('RGBA') if os.path.exists('/home/irvan/airaider-assets/hold/pano/hills-s2.webp') else None
def wall_line(p):   # the first row the wall covers 90% across: the panorama's bottom sits 20 px under it (the game reads entrance.json)
    op = (np.asarray(p)[..., 3] > 200).mean(1); return int(next(y for y in range(len(op)) if op[y] > 0.9))
lines = {}
t = 0
for y0, y1 in ys:
    for x0, x1 in xs:
        t += 1; p = im.crop((x0 + 6, y0 + 6, x1 - 6, y1 - 6)).resize((1520, 855), Image.LANCZOS)
        p.save(os.path.join(OUT, f'entrance-t{t}.webp'), quality=88, method=4); lines[f't{t}'] = wall_line(p)
        bg = Image.new('RGBA', p.size, (170, 210, 240, 255))
        if pano:
            pw = pano.resize((1520, round(pano.height * 1520 / pano.width)), Image.LANCZOS); bg.alpha_composite(pw, (0, max(0, wall_line(p) + 20 - pw.height)))
        bg.alpha_composite(p); bg.convert('RGB').save(os.path.join(CUT, f'entrance-t{t}.jpg'), quality=88)
        q = np.asarray(p)[..., 3]; print(f't{t}', 'transparent top row %', round(100 * (q[:20] < 10).mean(), 1), 'opaque bottom quarter %', round(100 * (q[641:] > 245).mean(), 1))
import json; json.dump({'size': [1520, 855], 'wall_line': lines, 'pano_bottom_below_wall_px': 20}, open(os.path.join(OUT, 'entrance.json'), 'w'), indent=1); print('wall lines', lines)
