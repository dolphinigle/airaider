"""How much of the page's edge is paint, and how tall each mark is: after paint.cjs. Used to match the thrall's lashes to the merc's strokes"""
from PIL import Image; import numpy as np, sys
from scipy import ndimage as nd
for h in sys.argv[1:] or ('Silvan', 'Ilyra', 'Tala', 'Sulion'):
    im = Image.open(f'raw/look/paint-{h}.png').convert('L').resize((1920, 1080)); a = 1 - np.asarray(im) / 255.; c = a > .5; r = []
    for x in range(700, 900, 20): L, m = nd.label(c[:, x]); r += list(nd.sum(c[:, x], L, range(1, m + 1)))
    print(h, 'paint by 40 px from 480:', [round(float(a[:, x:x + 40].mean()), 2) for x in range(480, 1000, 40)], 'marks a column', len(r) / 10, 'median height', np.median(r), 'p90', np.percentile(r, 90))
