# c4-person-a: DEX's and Athletics' last stars on the big card, drawn full, replaced by the half star the painter drew in c4-relic-a
import numpy as np
from PIL import Image
op = lambda k: np.asarray(Image.open(f'raw/pics/{k}.png').convert('RGB')).astype(float)
a, r = op('c4-person-a'), op('c4-relic-a'); sx, sy, W, H = 896, 606, 20, 19; s = r[sy:sy + H, sx:sx + W]
rim = lambda q: np.median(np.concatenate([q[0], q[-1]]), 0); f = np.minimum.outer(np.minimum(np.arange(H), np.arange(H)[::-1]), np.full(W, 99)); f = np.minimum(f, np.minimum(np.arange(W), np.arange(W)[::-1])[None]); f = np.clip(f / 2, 0, 1)[..., None]
for x, y in ((895, 545), (896, 602)):
    X, Y = x - 4, y - 4; t = a[Y:Y + H, X:X + W]; print(rim(t), rim(s)); a[Y:Y + H, X:X + W] = t * (1 - f) + np.clip(s + rim(t) - rim(s), 0, 255) * f
Image.fromarray(a.round().astype('uint8')).save('raw/pics/c4-person-c.png')
o = Image.new('RGB', (1200, 1050))
for i, k in enumerate(('c4-person-a', 'c4-person-c')): o.paste(Image.open(f'raw/pics/{k}.png').convert('RGB').crop((820, 530, 940, 690)).resize((590, 787), 3), (i * 600, 0))
o.save('raw/look/c4/mend2.png')
