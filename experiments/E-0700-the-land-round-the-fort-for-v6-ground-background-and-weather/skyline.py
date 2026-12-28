"""python3 skyline.py <whole.png> ...   how high the far land reaches, in units: the game's screen starts at 47, so nothing far may stand above 95 (the Jungle's highest peak lost its tip, point 3241). Only the open middle is measured, between the front trees; X0= X1= in units change it"""
import os, sys, numpy as np; from PIL import Image; from scipy import ndimage as N
x0, x1 = int(os.environ.get('X0', 480)), int(os.environ.get('X1', 1780))
for f in sys.argv[1:]:
    a = np.asarray(Image.open(f).convert('RGB').resize((2332, 972), Image.LANCZOS), float); r, g, b = a[..., 0], a[..., 1], a[..., 2]; land = (g > b*1.02) | ((a.max(2) < 150) & (b < 150)) ; land = N.uniform_filter(land.astype(float), 7) > .7; t = np.where(land.any(0), land.argmax(0), 999)[x0:x1]; print(f.split('/')[-1], 'highest far land', t.min(), 'at x', x0+int(t.argmin()), 'middle', int(np.median(t)), '   CUT OFF' if t.min() < 95 else '')
