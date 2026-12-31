"""Sheet all17 (31 December, D-1103 point 4112 and the one after it), after `finish.py cut all17`: the better try under the plain name, faint pixels beside the things taken off, as pick16.py.  python3 pick17.py"""
import numpy as np; from PIL import Image; from scipy import ndimage as nd
from finish import SH
for i, n in (('hanging-cage', 1), ('flower-cage', 2), ('friends-bench', 6)):   # number on the sheet
    it = 1 if 'cage' in i else 2   # the gaps between the bars are narrow
    a = np.asarray(Image.open(f'raw/page/img/all17-{n}.webp').convert('RGBA')).copy(); al = a[..., 3].copy(); m = (al < 110) & ~nd.binary_dilation(al > 200, iterations=it); a[m] = 0
    im = Image.fromarray(a); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()); im.save(f'raw/all/{i}.webp', quality=95); print(i, SH['all17'][n - 1], im.size, 'faint pixels off', int(((al > 10) & m).sum()))
