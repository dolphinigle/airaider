"""The woodblock strips (compose18.py, raw/pics/wb-KIND.png: five strips, grey, green, blue, purple, amber) -> mock/play/strips.js: a repeating piece of each, 112 px wide (shown at 56), wb-KIND-RARITY.webp"""
import base64, io, json, os, numpy as np
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); W = 112; out = {}
for d in ('merc', 'thrall', 'captive', 'relic'):
    im = Image.open(f'raw/pics/wb-{d}.png').convert('RGBA'); a = np.asarray(im)[..., 3] > 128; e = np.flatnonzero(np.diff(np.r_[0, (a.mean(0) > .5).astype(int), 0])); R = [(x, y) for x, y in zip(e[::2], e[1::2]) if y - x > 12]; seams = []
    for i, (x, y) in enumerate(R):
        s = np.asarray(im.crop((x, 0, y, im.height))).astype(float); p = s[..., :3] * s[..., 3:] / 255; H = len(p); w = 24
        q, t, l = min((np.abs(p[t:t + w] - p[t + l:t + l + w]).mean(), t, l) for t in range(6, 330, 4) for l in range(420, H - w - t - 6, 2)); seams.append((round(float(q)), int(l)))
        z = s[t:t + l + w].copy(); f = np.linspace(0, 1, w)[:, None, None]; z[:w] = s[t + l:t + l + w] * (1 - f) + z[:w] * f; z = z[:l] # the last rows melt into the first
        F = f'../../docs/img/concept-art/merc/strips/{d}-{("common", "uncommon", "rare", "epic", "legendary")[i]}.webp'; os.makedirs(os.path.dirname(F), exist_ok=True); Image.fromarray(z.astype('u1'), 'RGBA').save(F, lossless=True, method=6) # the piece for v6, at the size it was drawn
        z = Image.fromarray(z.astype('u1'), 'RGBA').resize((W, round(l * W / (y - x))), Image.LANCZOS)
        b = io.BytesIO(); z.save(b, 'WEBP', quality=88); out[f'wb-{d}-{i + 1}.webp'] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
    print(d, 'seam difference and repeat of each:', seams)
for i, r in enumerate(('common', 'uncommon', 'rare', 'epic')): # a carried relic's half stars (halves.py must have run)
    z = Image.open(f'../../docs/img/concept-art/merc/strips/relic-{r}-half.webp').convert('RGBA'); b = io.BytesIO(); z.resize((W, round(z.height * W / z.width)), Image.LANCZOS).save(b, 'WEBP', quality=88); out[f'wb-relic-{i + 1}h.webp'] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
open('mock/play/strips.js', 'w').write('Object.assign(window.ART ??= {}, ' + json.dumps(out, indent=0) + ');\n'); print(len(out), 'pieces', os.path.getsize('mock/play/strips.js') // 1024, 'KB')
