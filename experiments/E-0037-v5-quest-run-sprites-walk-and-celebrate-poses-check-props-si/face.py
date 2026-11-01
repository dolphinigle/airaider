# E-0037: cut a square face from a hero sheet's splash (keyed), for base-grid and roster faces. Boxes set by eye.
import numpy as np
from PIL import Image
import importlib.util, sys
spec = importlib.util.spec_from_file_location('cut', 'cut.py'); sys.argv = ['cut.py', 'x', 'raw/hero-wolf.png', '/dev/null']
BOX = {'wolf': (140, 45, 300, 205), 'lion': (160, 55, 310, 205), 'archer': (85, 100, 215, 230), 'boar': (140, 110, 280, 250)}
src = open('cut.py').read().split('kind, src, pre')[0]; exec(src)
m = Image.new('RGB', (4 * 170, 170), (40, 40, 48))
for i, (n, b) in enumerate(BOX.items()):
    a = np.asarray(Image.open(f'raw/hero-{n}.png').convert('RGB')).astype(np.int32)
    im = Image.fromarray(key(a)).crop(b).resize((128, 128), Image.LANCZOS); im.save(f'raw/cut/{n}-face.png')
    m.paste(im.resize((160, 160)), (i * 170, 5), im.resize((160, 160)))
m.save('raw/view-faces.jpg')
