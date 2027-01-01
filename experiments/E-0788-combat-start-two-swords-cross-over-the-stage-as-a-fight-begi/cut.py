"""E-0788: cuts the two swords out of raw/pics/swords.png -> cut/sword-red.webp, sword-blue.webp (lossless, exact alpha), and both pictures small for Haiku"""
from PIL import Image
import numpy as np, os
os.makedirs('cut', exist_ok=True); m = Image.open('raw/pics/swords.png'); a = np.array(m); al = a[..., 3]
rows = (al > 16).any(1); ys = np.flatnonzero(rows); gap = [i for i in range(len(ys) - 1) if ys[i + 1] - ys[i] > 20]; print('bands', len(gap) + 1)
mid = (ys[gap[0]] + ys[gap[0] + 1]) // 2
for n, s in (('red', slice(0, mid)), ('blue', slice(mid, None))):
    part = a[s].copy(); part[part[..., 3] < 8] = 0; i = Image.fromarray(part); i = i.crop(Image.fromarray((part[..., 3] > 8).astype('uint8') * 255).getbbox()); i.save(f'cut/sword-{n}.webp', lossless=True, exact=True, quality=100); print(n, i.size)
Image.open('raw/pics/start.png').convert('RGB').save('samples/start.jpg', quality=92)
g = Image.new('RGBA', (1400, 700), (70, 110, 90, 255))
for k, n in enumerate(('red', 'blue')):
    i = Image.open(f'cut/sword-{n}.webp'); i = i.resize((1200, i.height * 1200 // i.width)); g.alpha_composite(i, (100, 60 + k * 330))
g.convert('RGB').save('raw/swords-look.jpg', quality=90)
