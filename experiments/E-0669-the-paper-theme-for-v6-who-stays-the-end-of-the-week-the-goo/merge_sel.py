"""The merc selectors on paper: the new panel of raw/pics/dr-sel-*.png set into the accepted picture, all else untouched -> raw/pics/sel-*.png; the seam is the calmest line near the panel's edge"""
import os, numpy as np
from PIL import Image
from scipy import ndimage as nd
os.chdir(os.path.dirname(os.path.abspath(__file__))); S = (2048, 1152)
for k, (x, y) in dict(quest=(1372, 140), relic1=(1150, 88), relic2=(1150, 88)).items():
    A = np.asarray(Image.open(f'raw/look/before-{k}.jpg').convert('RGB').resize(S, Image.LANCZOS)).astype(float); B = np.asarray(Image.open(f"raw/pics/dr-sel{'' if k == 'quest' else '2'}-{k}.png").convert('RGB')).astype(float); d = np.abs(A - B).mean(2)
    cx = [d[y + 30:1140, i - 3:i + 4].mean() for i in range(x - 40, x + 14)]; sx = x - 40 + int(np.argmin(cx)); cy = [d[i - 3:i + 4, sx:].mean() for i in range(y - 30, y + 14)]; sy = y - 30 + int(np.argmin(cy))
    m = np.zeros(d.shape); m[sy:, sx:] = 1; m = nd.gaussian_filter(m, 3)[..., None]; o = Image.fromarray((A * (1 - m) + B * m).clip(0, 255).astype('u1')); o.save(f'raw/pics/sel-{k}.png'); print(k, 'seam', sx, sy, 'difference on it', round(min(cx), 1), round(min(cy), 1))
    o.crop((sx - 60, 0, 2048, 640)).resize((int((2108 - sx) * 1.7), 1088), Image.LANCZOS).save(f'raw/look/sel-{k}-top.jpg', quality=92); o.crop((sx - 60, 560, 2048, 1152)).resize((int((2108 - sx) * 1.7), 1006), Image.LANCZOS).save(f'raw/look/sel-{k}-low.jpg', quality=92)
    o0 = Image.fromarray(A.astype('u1')); o0.crop((sx - 60, 0, 2048, 1152)).resize((int((2108 - sx) * 1.2), 1382), Image.LANCZOS).save(f'raw/look/sel-{k}-was.jpg', quality=92)
# the relic screens after points 2534, 2535 (dr-sel4-*): everything below the top bar is new, the bar stays the accepted one -> raw/pics/sel-relic*.png
for k in ('relic1', 'relic2'):
    A = np.asarray(Image.open(f'raw/look/was2-{k}.png').convert('RGB')).astype(float); B = np.asarray(Image.open(f'raw/pics/dr-sel4-{k}.png').convert('RGB')).astype(float); d = np.abs(A - B).mean(2); c = [d[i - 3:i + 4].mean() for i in range(60, 100)]; sy = 60 + int(np.argmin(c)); m = np.zeros(d.shape); m[sy:] = 1; m = nd.gaussian_filter(m, 3)[..., None]; o = Image.fromarray((A * (1 - m) + B * m).clip(0, 255).astype('u1')); o.save(f'raw/pics/sel-{k}.png'); print(k, 'bar seam', sy, round(min(c), 1))
    for n, (a, b) in dict(list=(0, 760), card=(700, 1160), people=(1100, 2048)).items(): o.crop((a, 60, b, 1152)).resize((int((b - a) * 1.35), 1474), Image.LANCZOS).save(f'raw/look/s4-{k}-{n}.jpg', quality=92)
