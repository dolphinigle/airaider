"""The captives' carved strips with the rarity plain to see in a narrow row (point 3453) -> raw/strips/. The carving stays; its ground gets the full colour, the wood on it a tint of it."""
import colorsys, glob, os; import numpy as np; from PIL import Image, ImageFilter
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.makedirs('raw/strips', exist_ok=True)
C = dict(common='#8f897c', uncommon='#2f8a35', rare='#2273bd', epic='#8b3aa3', legendary='#e09a10'); N = list(C); rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
for f in sorted(glob.glob('../../docs/img/concept-art/merc/strips/captive-*.webp')):
    k = os.path.basename(f)[8:-5]; w = k.split('-')[0]; a = np.asarray(Image.open(f).convert('RGB'), float); L = a @ [.3, .59, .11]
    ground = np.clip((135 - L) / 40, 0, 1); ink = np.clip(L / 95, .25, 1.15)          # dark ground takes the colour, its black lines stay black
    A = np.zeros_like(a) + rgb(C[w]); B = A
    if 'half' in k:   # two colours: which of the two a ground pixel is, from its own hue
        B = np.zeros_like(a) + rgb(C[N[N.index(w) + 1]]); o = lambda n: np.asarray(Image.open(f'../../docs/img/concept-art/merc/strips/captive-{n}.webp').convert('RGB').resize((60, 600)), float); g = lambda n: np.median(o(n)[(o(n) @ [.3, .59, .11]) < 100], 0); s = np.asarray(Image.fromarray(a.astype('uint8')).filter(ImageFilter.GaussianBlur(1)), float); hue = lambda v: v - v.mean(-1, keepdims=True); d = lambda n: ((hue(s) - hue(g(n))) ** 2).sum(-1); near = (d(w) <= d(N[N.index(w) + 1]))
        m = Image.fromarray((np.where(ground > .5, np.where(near, 255, 0), 128)).astype('uint8')).filter(ImageFilter.GaussianBlur(9)); t = np.asarray(m, float)[..., None] > 127; A = np.where(t, A, B)
    col = A * ink[..., None]; wood = a * (.55 + .45 * A / 255 * 1.35); out = col * ground[..., None] + np.clip(wood, 0, 255) * (1 - ground[..., None])
    im = Image.fromarray(np.clip(out, 0, 255).astype('uint8')); im.save(f'raw/strips/captive-{k}.webp', quality=92); print(k, [int(v) for v in out.reshape(-1, 3).mean(0)])
