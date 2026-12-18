# E-0563 (from E-0562): code checks on the drawn splashes (unit-art.md section 10): size, the cyan separator's column, magenta in the face strip and none in the painted panel.
import glob, os, sys, numpy as np
from PIL import Image
for f in sorted(glob.glob(os.path.dirname(os.path.abspath(__file__)) + '/raw/' + (sys.argv[1] if len(sys.argv) > 1 else 'pics') + '/*.png')):
    a = np.asarray(Image.open(f).convert('RGB')).astype(int); h, w, _ = a.shape
    cy = ((a[..., 0] < 90) & (a[..., 1] > 180) & (a[..., 2] > 180)).sum(0); col = int(cy.argmax())
    mag = (a[..., 0] > 200) & (a[..., 1] < 80) & (a[..., 2] > 200)
    print(f'{os.path.basename(f)[:-4]:32s} {w}x{h} separator at {col / w:.1%} ({cy[col] / h:.0%} tall)  magenta: faces {mag[:, col + 3:].mean():.0%}, panel {mag[:, :col - 3].mean():.1%}')
