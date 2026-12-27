"""The white template of a panorama (point 3141): only lines, one colour each.  python3 template.py  -> raw/earth/template-taiga.png (3840 x 1600; the picture is 2332 x 972 units) and the prompt template-taiga"""
import numpy as np; from PIL import Image, ImageDraw; from scipy import ndimage as N; import os; H = os.path.dirname(os.path.abspath(__file__)); Z = 3840/2332; im = Image.new('RGB', (3840*2, 1600*2), 'white'); d = ImageDraw.Draw(im); k = 2*Z; X = np.linspace(0, 2332, 600); g = np.random.default_rng(5)
def roll(w, a): q = N.gaussian_filter1d(g.normal(size=600), w); return q/np.abs(q).max()*a
line = lambda x, y, c, w=5: d.line([(a*k, b*k) for a, b in zip(x, y)], fill=c, width=round(w*2), joint='curve')
line(X, 158+roll(9, 34), (150, 150, 160)); line(X, 309+roll(40, 6), (40, 120, 60)); line(X, 468+roll(30, 28), (40, 110, 210)); line(X, np.full(600, 769.), (150, 90, 40), 6)
T = np.array([(637, 1203, 4), (651, 1187, 9), (667, 1176, 14), (687, 1168, 22), (707, 1163, 30), (741, 1161, 42), (769, 1161, 46)], float); y = np.linspace(637, 769, 200); c, w = (np.interp(y, T[:, 0], T[:, i]) for i in (1, 2)); line(c-w/2, y, (220, 60, 50), 4); line(c+w/2, y, (220, 60, 50), 4)
im.resize((3840, 1600), Image.LANCZOS).save(f'{H}/raw/earth/template-taiga.png')
P = """A taiga landscape for a side-on fantasy game: the world around the player's fort, before the fort is built. A wide view, seen straight from the side, on a clear summer day.

Blue mountains with snow in their folds. A dark spruce forest on the far shore of a long cold lake that mirrors the mountains. In front, a meadow with white birches with bright leaves, slender spruces at both sides, purple fireweed and boulders with orange lichen. A slim footpath of packed earth, just wide enough for one person, about one fiftieth of the picture's width, winds back into the meadow until it is lost. At the bottom the ground is cut open: short grass and moss over grey stony earth with boulders.

The attached white template only marks places, and none of its lines is painted. Grey: the mountains' ridge. Green: the far shore. Blue: the near shore. The two red lines: the two edges of the footpath; it is never wider than the gap between them. Brown: the level edge where the grass ends and the cut earth begins.

The far land is calm and soft; the meadow is the richest. Japanese mobile RPG anime background art, smooth digital colouring, sharp controlled linework, hard-edged cel shadows. No buildings, nobody, no animals, no writing.
"""
for n in ('template-taiga3', 'template-taiga4', 'paid-taiga-template'): open(f'{H}/prompts/{n}.txt', 'w').write(P)
print(len(P.split()), 'words')
