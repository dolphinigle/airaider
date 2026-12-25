"""The shared brushwork of the merc's page: raw/pics/st-*.png -> mock/play/strokes.js. Black paint becomes alpha, so the page tints it; --pt masks the portrait, --edge the paint past its tips, --one, --two, --three the washes, all fading where the facts stand"""
import base64, io, os
import numpy as np
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); W, H = 1920, 1080
def ink(k): a = np.asarray(Image.open(f'raw/pics/st-{k}.png').convert('L').resize((W, H), Image.LANCZOS)).astype(float); return np.clip((238 - a) / 190, 0, 1)
def place(a, x0, sx, w): # the art's x runs from x0 at the scale sx, on a canvas w wide
    s = Image.fromarray((a * 255).astype('u1')).resize((int(W * sx), H), Image.LANCZOS); c = Image.new('L', (w, H)); c.paste(s, (int(x0), 0)); return np.asarray(c).astype(float) / 255
def uri(a, scale=1.0): im = Image.new('RGBA', (a.shape[1], a.shape[0]), 'black'); im.putalpha(Image.fromarray((np.clip(a, 0, 1) * 255).astype('u1'))); im = im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=82, alpha_quality=80); return 'url(data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode() + ')'
x = np.arange(W, dtype=float); ramp = lambda *p: np.interp(x, [a for a, _ in p], [b for _, b in p])[None, :]
e = ink('edge'); full = np.clip((e - .04) * 1.25, 0, 1) # no straight fades: only the bristles end the paint, on the portrait and, upside down so that the tips fall between, on the colour past it
left = lambda x1: (x < x1)[None, :].astype(float)
pt = np.maximum(place(full, 330, .5, W), left(480)) * ramp((800, 1), (858, 0))
ed = np.maximum(place(full[::-1], 330, .56, W), left(520)) * ramp((840, .85), (905, .35), (960, .1), (1060, 0))
wash = lambda k, x0, sx, *p: uri(place(ink(k), x0, sx, W) * ramp(*p), .7)
V = dict(pt=uri(pt[:, :860]), edge=uri(ed, .8), one=wash('one', 470, .76, (830, .95), (905, .5), (1000, .24), (1400, .2), (1920, .24)), two=wash('two', 260, .9, (840, .95), (905, .5), (1000, .32), (1920, .28)), three=wash('three', 40, 1, (840, .9), (900, .3), (960, .12), (1920, .12)))
b = io.BytesIO(); Image.open('raw/pics/st-paper.png').convert('RGB').resize((W, H), Image.LANCZOS).save(b, 'JPEG', quality=84); V['paper'] = 'url(data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode() + ')'
for k, mul in (('slate', (1, 1, 1)), ('kraft', (.62, .62, .62))): # the thrall's dark paper; the captive's wrapping paper, its orange calmed
    b = io.BytesIO(); a = np.asarray(Image.open(f'raw/pics/pp-{k}.png').convert('RGB').resize((W, H), Image.LANCZOS)).astype(float) * mul; a = a.mean((0, 1)) + (a - a.mean((0, 1))) * (1 if k == 'slate' else 2.4); Image.fromarray(np.clip(a, 0, 255).astype('u1')).save(b, 'JPEG', quality=84); V[k] = 'url(data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode() + ')'
i = Image.open('raw/pics/pp-iron.png').convert('RGB'); g = np.asarray(i).astype(float).min(2); al = np.clip((246 - g) / 60, 0, 1)
for k, box in (('iron', (0, 0, int(i.width * .74), i.height)), ('nail', (int(i.width * .76), 0, i.width, i.height))):
    q = al[box[1]:box[3], box[0]:box[2]]; ys, xs = np.nonzero(q > .3); c = np.dstack([np.asarray(i.crop(box)), (q * 255).astype('u1')]); c = Image.fromarray(c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]); c.thumbnail((460, 460) if k == 'iron' else (130, 130), Image.LANCZOS); b = io.BytesIO(); c.save(b, 'WEBP', quality=88); V[k] = 'url(data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode() + ')'; print(k, c.size)
open('mock/play/strokes.js', 'w').write('{ const s = document.createElement("style"); s.textContent = `:root{' + ';'.join(f'--{k}:{v}' for k, v in V.items()) + '}`; document.head.append(s); }\n'); print({k: len(v) // 1024 for k, v in V.items()}, 'KB')
