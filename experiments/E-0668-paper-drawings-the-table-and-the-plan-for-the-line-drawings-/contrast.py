"""How well the words read over each style: the ground right behind the facts (raw/look/ground-ID.png, in 15 px blocks as E-0663's contrast.cjs), the worst ratio to the ink and to the small grey words; and how dark the open paper is on average"""
import json, sys, numpy as np
from PIL import Image
F = json.load(open('raw/look/facts.json')); f = lambda v: np.where(v / 255 <= .04045, v / 255 / 12.92, ((v / 255 + .055) / 1.055) ** 2.4); Y = lambda a: (f(a.astype(float)) * [.2126, .7152, .0722]).sum(-1)
for s in sys.argv[1:]:
    im = Image.open(f'raw/look/ground-{s}.png').convert('RGB').crop((960, 30, 1905, 990)); y = Y(np.asarray(im.resize((63, 64), Image.BOX))); m = np.zeros((64, 63), bool)
    for a, b, w, h in F: m[max(0, int((b - 30) // 15)):int((b + h - 30) // 15) + 1, max(0, int((a + 854 - 960) // 15)):int((a + w + 854 - 960) // 15) + 1] = 1
    r = lambda ink: (y[m].min() + .05) / (float(Y(np.array(ink))) + .05); print(s, 'ink %.1f' % r([46, 30, 16]), 'grey %.1f' % r([110, 90, 70]), 'open paper lines %.1f%%' % (100 * (1 - y[~m].mean() / np.percentile(y, 99))))
