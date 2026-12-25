"""The strip designs (compose17.py, raw/pics/sp-X.png: six strips, merc, thrall, captive, each green and amber) -> mock/play/strips.js: a repeating piece of each, 112 px wide (shown at 56), for each kind and rarity. Green and amber are as drawn; grey, blue and purple are the green one with its colour turned, for the mock only."""
import base64, io, json, os, numpy as np
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); W = 112; out = {}
def turn(im, hue, sat): # every coloured point to one hue, its lightness kept; the cream and the ink stay
    h = np.asarray(im.convert('RGB').convert('HSV')).copy(); a = np.asarray(im)[..., 3]; on = np.clip((h[..., 1].astype(float) - 60) / 40, 0, 1) * ((h[..., 0] > 38) & (h[..., 0] < 130)); n = h.copy(); n[..., 0] = hue; n[..., 1] = np.clip(h[..., 1] * sat, 0, 255)
    A, B = (np.asarray(Image.fromarray(x, 'HSV').convert('RGB')).astype(float) for x in (h, n)); return Image.fromarray(np.dstack([A + (B - A) * on[..., None], a]).astype('u1'), 'RGBA')
for d in 'abcdef':
    im = Image.open(f'raw/pics/sp-{d}.png').convert('RGBA'); a = np.asarray(im)[..., 3] > 128; e = np.flatnonzero(np.diff(np.r_[0, (a.mean(0) > .5).astype(int), 0])); R = [(x, y) for x, y in zip(e[::2], e[1::2]) if y - x > 12]; seams = []
    for i, (x, y) in enumerate(R):
        s = np.asarray(im.crop((x, 0, y, im.height))).astype(float); p = s[..., :3] * s[..., 3:] / 255; H = len(p); w = 24
        q, t, l = min((np.abs(p[t:t + w] - p[t + l:t + l + w]).mean(), t, l) for t in range(6, 330, 4) for l in range(420, H - w - t - 6, 2)); seams.append((round(float(q)), int(l)))
        z = s[t:t + l + w].copy(); f = np.linspace(0, 1, w)[:, None, None]; z[:w] = s[t + l:t + l + w] * (1 - f) + z[:w] * f; z = z[:l] # the last rows melt into the first
        z = Image.fromarray(z.astype('u1'), 'RGBA').resize((W, round(l * W / (y - x))), Image.LANCZOS)
        for r, v in ({5: z} if i % 2 else {2: z, 1: turn(z, 20, .22), 3: turn(z, 152, 1), 4: turn(z, 194, .85)}).items(): b = io.BytesIO(); v.save(b, 'WEBP', quality=86); out[f'sp-{d}-{("merc", "thrall", "captive")[i // 2]}-{r}.webp'] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
    print(d, 'seam difference and repeat of each:', seams)
open('mock/play/strips.js', 'w').write('Object.assign(window.ART ??= {}, ' + json.dumps(out, indent=0) + ');\n'); print(len(out), 'pieces', os.path.getsize('mock/play/strips.js') // 1024, 'KB')
