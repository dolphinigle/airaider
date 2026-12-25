"""The five drawn sets of merc, thrall and captive (raw/pics/sy-N.png, three in a row on nothing) -> mock/play/art/sy-N-KIND.webp, each trimmed and centred on a square"""
import os
import numpy as np
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
for n in range(1, 6):
    i = Image.open(f'raw/pics/sy-{n}.png').convert('RGBA'); a = np.asarray(i)[..., 3] > 40; c = np.diff(np.r_[0, a.any(0).astype(int), 0]); runs = [(x, y) for x, y in zip(np.nonzero(c == 1)[0], np.nonzero(c == -1)[0]) if y - x > 30]; assert len(runs) == 3, (n, runs)
    for k, (x, y) in zip(('merc', 'thrall', 'captive'), runs): r = np.nonzero(a[:, x:y].any(1))[0]; q = i.crop((x, r[0], y, r[-1] + 1)); s = max(q.size); o = Image.new('RGBA', (s, s)); o.paste(q, ((s - q.width) // 2, (s - q.height) // 2)); o.resize((240, 240), Image.LANCZOS).save(f'mock/play/art/sy-{n}-{k}.webp', quality=90)
print('15 symbols')
