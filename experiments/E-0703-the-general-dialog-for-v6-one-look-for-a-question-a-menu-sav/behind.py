"""Behind Load and Options: the accepted screen of the plan, darkened, in place of the artist's copy of it; the box and its shadow stay the artist's. -> raw/pics/NAME-2.png"""
import numpy as np; from PIL import Image, ImageFilter, ImageDraw
for n, h in (('load', 792), ('options', 662)):
    p, q = (Image.open(f'raw/{d}/{n}.png').convert('RGB') for d in ('pics', 'plan')); z = 1672 / 1920; w = 1080; x0, y0, x1, y1 = [v * z for v in (960 - w / 2, 560 - h / 2, 960 + w / 2, 560 + h / 2)]
    a = np.asarray(p).astype(float); b = np.asarray(q).astype(float); g = 34; out = np.ones(a.shape[:2], bool); out[int(y0 - g):int(y1 + g), int(x0 - g):int(x1 + g)] = False
    # the box as painted: bright paper columns/rows
    c = a.min(2) > 165; r, k = np.where(c.mean(1) > .2)[0], np.where(c[int(y0 + 40):int(y1 - 40)].mean(0) > .4)[0]; print(n, 'plan', [round(v) for v in (x0, y0, x1, y1)], 'paper', k[0], r[0], k[-1], r[-1], 'outside mean', a[out].mean(0).round(), b[out].mean(0).round())
    m = Image.new('L', p.size, 0); ImageDraw.Draw(m).rectangle((x0 - 20, y0 - 18, x1 + 20, y1 + 24), fill=255); m = m.filter(ImageFilter.GaussianBlur(7)); Image.composite(p, q, m).save(f'raw/pics/{n}-2.png')
