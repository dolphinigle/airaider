"""E-0789: cuts the pieces out of the sheets (raw/pics) by what hangs together -> cut/<name>.webp (lossless) and cut/pieces.json for the game's quest-ui: size, stretch [left, top, right, bottom] = what must not be stretched, drawn = its usual width on a page 1920 wide. Also raw/look-<sheet>.jpg"""
from PIL import Image
import numpy as np, json, os
from scipy import ndimage as N
os.makedirs('cut', exist_ok=True)
# sheet: (how far apart still hangs together, names by rows and from left to right; (name, usual width, stretch left/right as shares of the height or None))
S = {
 'ribbons': (7, 130, [('ribbon', 1000, 2.0), ('ribbon-small', 420, 1.1), ('cloth', 560, None), ('rod', 600, 1.2), ('tab', 222, None)]),
 'rounds': (1, 400, [('round', 72, None), ('round-lit', 72, None), ('round-gold', 72, None), ('round-silver', 72, None), ('ring', 72, None), ('ring-gauge', 148, None), ('coin-gold', 44, None), ('coin-iron', 44, None)]),
 'frames': (7, 60, [('band', 1449, 1.3), ('iron', 662, .6), ('boss-bar', 864, 1.6), None]),
 'moments': (7, 1000, [('clash', 700, None), ('red-moon', 620, None), ('fog-faces', 900, None)]),
 'heat': (7, 250, [('fire-band', 950, None), ('brush', 620, None), ('treasure', 700, None)]),
}
FRAMES = {(783, 555): ('slip', 260, .9), (35, 560): ('place', 124, .25), (402, 560): ('place-gold', 124, .25), (1448, 555): ('divider', 8, None), (784, 721): ('plate', 240, .6), (785, 863): ('plate-red', 240, .6)}
J = {}
for s, (near, row, names) in S.items():
    a = np.asarray(Image.open(f'raw/pics/{s}.png').convert('RGBA')).copy(); a[a[..., 3] < 6] = 0; al = a[..., 3]; al[al >= 250] = 255
    lab, n = N.label(N.binary_dilation(al > 24, iterations=near)); box = N.find_objects(lab); big = [k for k in range(1, n + 1) if (lab[box[k - 1]] == k).sum() > 6000]
    mid = {k: ((box[k - 1][0].start + box[k - 1][0].stop) / 2, (box[k - 1][1].start + box[k - 1][1].stop) / 2) for k in range(1, n + 1)}
    for k in range(1, n + 1):   # sparks and drops belong to the nearest piece
        if k not in big: lab[lab == k] = min(big, key=lambda b: np.hypot(*(np.subtract(mid[k], mid[b]))))
    big.sort(key=lambda k: (int(mid[k][0] // row), mid[k][1])) if s != 'moments' else big.sort(key=lambda k: mid[k][1])
    for i, k in enumerate(big):
        m = (lab == k) & (al > 0); ys, xs = np.where(m); t, l, b, r = ys.min(), xs.min(), ys.max() + 1, xs.max() + 1
        who = names[i] if i < len(names) and names[i] else next((v for q, v in FRAMES.items() if abs(q[0] - l) < 12 and abs(q[1] - t) < 12), None) if s == 'frames' else names[i] if i < len(names) else None
        if not who: print('??', s, i, l, t, r - l, b - t); continue
        name, drawn, st = who; p = a[t:b, l:r].copy(); p[~m[t:b, l:r]] = 0; im = Image.fromarray(p)
        if s == 'rounds': im = im.resize((360, 360), Image.LANCZOS)
        if name in ('ring', 'ring-gauge'):   # the middle open
            q = np.asarray(im).copy(); yy, xx = np.mgrid[:360, :360]; d = np.hypot(yy - 179.5, xx - 179.5); print(name, 'across', [(x, *[int(v) for v in q[180, x]]) for x in range(180, 360, 12)])
        im.save(f'cut/{name}.webp', lossless=True, exact=True); w, h = im.size; e = None if st is None else round(h * st)
        J[name] = {'size': [w, h], 'drawn': drawn, **({'stretch': [e, e if name.startswith('place') else 0, e, e if name.startswith('place') else 0]} if e else {})}; print(s, name, w, h)
    g = Image.new('RGBA', (1536, 1024), (96, 132, 110, 255)); g.alpha_composite(Image.fromarray(a)); g.convert('RGB').save(f'raw/look-{s}.jpg', quality=90)
json.dump(J, open('cut/pieces.json', 'w'), indent=1)
