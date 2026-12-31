"""Sheet all16 (31 December, v6-todo B58), after `finish.py cut all16`: the better try under the plain name, and the faint glow and smudges that were painted beside the things taken off (the game adds its own light).  python3 pick16.py"""
import numpy as np; from PIL import Image; from scipy import ndimage as nd
from finish import SH
for i, n in (('silver-wind-chimes', 1), ('tall-bookcase', 2), ('strawberry-pot', 7), ('golden-carousel', 9)):   # number on the sheet, by Haiku's comparison
    a = np.asarray(Image.open(f'raw/page/img/all16-{n}.webp').convert('RGBA')).copy(); al = a[..., 3].copy(); m = (al < 110) & ~nd.binary_dilation(al > 200, iterations=2); a[m] = 0
    im = Image.fromarray(a); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()); im.save(f'raw/all/{i}.webp', quality=95); print(i, SH['all16'][n - 1], im.size, 'faint pixels off', int(((al > 10) & m).sum()))
