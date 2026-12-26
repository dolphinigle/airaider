"""The goods column starts under the hanging End Week: in the pictures before (raw/look/NAME-base.png) it is moved down, its first and last rows' shade carried on -> raw/look/NAME-col.png. python3 mock/column.py"""
import os, numpy as np
from PIL import Image
from scipy import ndimage as nd
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X0 = 1697
for f, d, end in (('fort-1-busy', 98, 1080), ('fort-4-one-row', 98, 1080), ('fort-5-data-view', 98, 1080), ('fort-3-starter', 82, 350)):
    a = np.asarray(Image.open(f'raw/look/{f}-base.png').convert('RGB')).astype(float); o = a.copy(); t = 66
    c = a[t:, X0:]; n = c.shape[0] - d; o[t + d:, X0:] = c[:n]
    m = 1640 if end == 1080 else 1676; q = a[t:t + d, m:X0]; q = np.concatenate([q[:, ::-1], q], 1); q = np.tile(q, (1, 12, 1))[:, :1920 - X0]; q = nd.gaussian_filter(q, (1.2, 4 if end == 1080 else 9, 0)) # behind the board: the painting beside it, without the column's shade
    s = np.clip((np.arange(d) - (d - 16)) / 16., 0, 1)[:, None, None]; dark = nd.gaussian_filter(np.concatenate([c[:20]] * 5), (12, 6, 0))[:d]; o[t:t + d, X0:] = q * (1 - s) + dark * s
    if end < 1080: y = np.arange(1080); w = np.clip((y - (end + d - 30)) / 60., 0, 1)[:, None, None]; o[:, X0:] = o[:, X0:] * (1 - w) + a[:, X0:] * w
    e = np.clip((np.arange(1920 - X0)) / 5., 0, 1)[None, :, None]; o[:, X0:] = o[:, X0:] * e + a[:, X0:] * (1 - e)
    Image.fromarray(o.clip(0, 255).astype('u1')).save(f'raw/look/{f}-col.png')
