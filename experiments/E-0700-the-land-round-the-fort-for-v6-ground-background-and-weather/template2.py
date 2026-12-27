"""The white template of the ledge and the valley (point after 3148): python3 template2.py -> raw/earth/template-ledge.png, prompts ledge-taiga-{k,l}{1,2}. Units: 2332 x 972; the Gate's opening is y 686 to 769 (its floor = the ledge), so the ledge's brow is at 769-40"""
import numpy as np, os; from PIL import Image, ImageDraw; from scipy import ndimage as N; H = os.path.dirname(os.path.abspath(__file__)); Z = 3840/2332; k = 2*Z; im = Image.new('RGB', (7680, 3200), 'white'); d = ImageDraw.Draw(im); X = np.linspace(0, 2332, 600); g = np.random.default_rng(5)
def roll(w, a): q = N.gaussian_filter1d(g.normal(size=600), w); return q/np.abs(q).max()*a
line = lambda x, y, c, w=5: d.line([(a*k, b*k) for a, b in zip(x, y)], fill=c, width=round(w*2), joint='curve')
line(X, 175+roll(9, 40), (150, 150, 160)); line(X, 425+roll(40, 5), (40, 120, 60)); line(X, 560+roll(30, 14), (40, 110, 210)); line(X, 729+roll(12, 4), (240, 140, 20), 6); line(X, np.full(600, 769.), (150, 90, 40), 6)
for a, b in ((1144, 1150), (1190, 1184)): line([a, b], [769, 729], (220, 60, 50), 4)
y = np.linspace(724, 610, 200); t = (724-y)/114; line(1200+np.sin(t*9)*46*(1-t*.75)+t*40, y, (220, 60, 50), 3)
im.resize((3840, 1600), Image.LANCZOS).save(f'{H}/raw/earth/template-ledge.png')
LOOK = {'k': "The attached white template only marks places; none of its lines is painted.", 'l': "The first attached picture shows the country and the art style to keep: its mountains, forest, lake, birches, colours, light and finish. The second, a white template, only marks the new places; none of its lines is painted."}
P = """A taiga landscape for a side-on fantasy game, a wide view straight from the side on a clear summer day. {look}

The picture has two grounds, one high and near, one low and far.

THE LEDGE, near: a narrow, flat, level strip of short grass along the whole width, seen almost edge-on, between the brown line (its front edge) and the orange line (its back edge, where the ground drops away out of sight). A footpath crosses it straight from front to back between the two red lines. Small stones, tufts and low flowers, ankle high. At the far left and the far right some tall white birches with bright leaves and slender spruces stand on it. Below the brown line the ground is cut open: grey stony earth with roots and boulders.

THE VALLEY, far below and behind the ledge's edge: a wide open meadow in soft drifts of flower colour, seen from above, everything in it tiny with distance, little groves like toys. The same path runs on through it as a thin winding thread, along the thin red line, until it is lost far away. Then the lake, from the blue line to the green line, a dark spruce forest on its far shore, and blue mountains with snow in their folds up to the grey line.

Between the ledge and the valley there is a clear jump in distance and size. The far land is calm and soft. Japanese mobile RPG anime background art, smooth digital colouring, sharp controlled linework, hard-edged cel shadows. No buildings, nobody, no animals, no writing.
"""
for v in 'kl':
    for i in (1, 2): open(f'{H}/prompts/ledge-taiga-{v}{i}.txt', 'w').write(P.format(look=LOOK[v]))
print(len(P.split()))
