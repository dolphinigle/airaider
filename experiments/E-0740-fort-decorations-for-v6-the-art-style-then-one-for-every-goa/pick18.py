"""Sheet all18 (31 December, the designer's newsboard), after `finish.py cut all18`: nine looks, one taken; faint pixels off, as pick17.py.  python3 pick18.py [number]"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as nd
from finish import SH
for i, n in (('newsboard', int(sys.argv[1]) if sys.argv[1:] else 1),):   # number on the sheet
    it = 2
    a = np.asarray(Image.open(f'raw/page/img/all18-{n}.webp').convert('RGBA')).copy(); al = a[..., 3].copy(); m = (al < 110) & ~nd.binary_dilation(al > 200, iterations=it); a[m] = 0
    im = Image.fromarray(a); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()); im.save(f'raw/all/{i}.webp', quality=95); print(i, SH['all18'][n - 1], im.size, 'faint pixels off', int(((al > 10) & m).sum()))
