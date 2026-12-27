"""strips.py [map picture]: a look along every border: raw/look-r/st-<a>-<b>-<n>.png, 1000 x 700 px of the map each, with a small copy beside it on which the border is red."""
import sys, json, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
J = Image.open(sys.argv[1] if len(sys.argv) > 1 else 'raw/pics/joined.png').convert('RGB'); p = np.array(Image.open('raw/plan/pieces.png')).astype(int); names = ['tribes', 'jarldom', 'woods', 'kingdom', 'throne', 'empire', 'horde', 'isles', 'bazaar', 'sea']; z = np.load('raw/plan/world.npz'); land = np.kron(z['area'] >= 0, np.ones((5, 5), bool))[::2, ::2]; P = {}
for dy, dx in ((0, 1), (1, 0)):
    a, b = p[:900 - dy, :1600 - dx], p[dy:, dx:]
    for y, x in np.argwhere((a != b) & (a < 10) & (b < 10) & land[:900 - dy, :1600 - dx]): P.setdefault(tuple(sorted((a[y, x], b[y, x]))), []).append((x, y))
E = Image.fromarray((nd.maximum_filter(p, 3) != nd.minimum_filter(p, 3)).astype('uint8') * 255).resize((4000, 2250), 0); red = J.copy(); red.paste((255, 0, 0), mask=E); out = []
for (a, b), q in P.items():
    if len(q) < 25: continue
    q = np.array(q) * 2.5; n = 0
    while len(q):   # windows until the whole border is covered
        s = q[np.argmin(q[:, 0] + .3 * q[:, 1])]; g = q[(np.abs(q[:, 0] - s[0]) < 900) & (np.abs(q[:, 1] - s[1]) < 600)]; c = (g.min(0) + g.max(0)) / 2; x, y = int(np.clip(c[0] - 500, 0, 3000)), int(np.clip(c[1] - 350, 0, 1550)); inn = (q[:, 0] >= x + 20) & (q[:, 0] < x + 980) & (q[:, 1] >= y + 20) & (q[:, 1] < y + 680)
        if not inn.any(): inn = (q == s).all(1)
        n += 1; o = Image.new('RGB', (1500, 700)); o.paste(J.crop((x, y, x + 1000, y + 700)), (0, 0)); o.paste(red.crop((x, y, x + 1000, y + 700)).resize((500, 350), 3), (1000, 0))
        if inn.sum() > 12: f = f'st-{names[a - 1]}-{names[b - 1]}-{n}'; o.save(f'raw/look-r/{f}.png'); out.append((f, x, y))
        q = q[~inn]
json.dump(out, open('raw/look-r/strips.json', 'w')); print(*out, sep='\n')
