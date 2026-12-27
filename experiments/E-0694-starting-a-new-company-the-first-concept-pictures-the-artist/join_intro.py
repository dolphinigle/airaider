"""The opening story: the picked picture's woodcut, with the title strip (rows 28 to 140) and the words (578 to 789) of the second one, so only the text is new. -> raw/pics/intro-misfits-3.png"""
from PIL import Image
import numpy as np
a, b = (np.asarray(Image.open(f'raw/pics/intro-misfits{v}.png').convert('RGB')).astype(float) for v in ('', '-2')); o = a.copy(); bg = np.array([251, 233, 200])
for v, n in ((a, 'first'), (b, 'second')): print(n, 'rows with ink between the title and the woodcut', [(y, int((np.abs(v[y, 330:1345] - bg).sum(1) > 90).sum())) for y in range(132, 150, 2)])
def put(x0, x1, y0, y1, e):
    sh = np.median(a[590:785, 330:1340].reshape(-1, 3), 0) - np.median(b[590:785, 330:1340].reshape(-1, 3), 0); m = np.ones((y1 - y0, x1 - x0))
    for i in range(e): t = (i + 1) / (e + 1); m[i] = np.minimum(m[i], t); m[-1 - i] = np.minimum(m[-1 - i], t); m[:, i] = np.minimum(m[:, i], t); m[:, -1 - i] = np.minimum(m[:, -1 - i], t)
    o[y0:y1, x0:x1] = o[y0:y1, x0:x1] * (1 - m[..., None]) + (b[y0:y1, x0:x1] + sh) * m[..., None]
put(322, 1350, 28, 140, 2); put(318, 1352, 578, 789, 6)
o[137:149, 1120:1156] = b[137:149, 1120:1156]; o[138:141, 664:692] = b[138:141, 664:692]  # the tails of the old title's two y
Image.fromarray(o.clip(0, 255).round().astype('uint8')).save('raw/pics/intro-misfits-3.png'); print('woodcut pixels changed', int((o[140:578] != a[140:578]).any(2).sum()), 'of', 438 * a.shape[1]); t = np.array([86, 12, 8]); print('old title left', int((np.abs(o[138:147, 1125:1152] - t).sum(2) < 70).sum()))
im = Image.open('raw/pics/intro-misfits-3.png'); im.crop((900, 90, 1350, 190)).resize((1800, 400), Image.LANCZOS).save('raw/ref/crop-intro.png')
