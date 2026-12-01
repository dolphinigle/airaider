"""E-0429 (the designer: "same for sprite, i think you dont want it to SURROUND"): E-0213's stand-in height template (t-<cm>-clear.png, read
only) with the cyan outer border taken off: the lines between cells stay (each pair of touching cell outlines), the line along the image's
outer edge goes; the yellow head line and the stand-ins stay.  python3 make-sep-template.py <cm> -> templates/t-<cm>-sep.png"""
import os, subprocess, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); E13 = os.path.join(HERE, '..', 'E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass')
cm = sys.argv[1]; src = os.path.join(E13, 'templates', f't-{cm}-clear.png')
if not os.path.exists(src): subprocess.run(['python3', os.path.join(E13, 'make-template.py'), cm, src], check=True)
im = np.asarray(Image.open(src).convert('RGBA')).copy(); r, g, b, a = [im[..., i].astype(int) for i in range(4)]
cy = (b > 150) & (g > 100) & (b - r > 50) & (a > 0); H, W = cy.shape
edge = np.zeros_like(cy); edge[:2] = edge[-2:] = True; edge[:, :2] = edge[:, -2:] = True
im[cy & edge, 3] = 0
Image.fromarray(im, 'RGBA').save(os.path.join(HERE, 'templates', f't-{cm}-sep.png'))
left = (cy & ~(cy & edge))
print(cm, 'removed', int((cy & edge).sum()), 'px of border; separator columns', np.where(left.mean(0) > 0.5)[0].tolist(), 'rows', np.where(left.mean(1) > 0.5)[0].tolist())
