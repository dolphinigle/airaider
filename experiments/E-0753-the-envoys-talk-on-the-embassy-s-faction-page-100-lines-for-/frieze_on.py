"""A faction's coloured woodcut with a step's name on the Embassy's sheet: python3 frieze_on.py <key> <top> <bottom> "<name>" ["<name>" ..] -> raw/pics/on-<key>-<n>.png (1672 x 941). Top and bottom: the place of the old heading in head-frieze.png"""
import os, sys, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
H0 = os.path.dirname(os.path.abspath(__file__)); L, R = 1006, 1664; S = 2
F = '../../v6/apps/game/fonts/merriweather/Merriweather[opsz,wdth,wght].ttf'; INK = dict(jarldom='#1c3452', kingdom='#233468', empire='#7d1f18', isles='#3a2410', tribes='#4a3020', bazaar='#4d2742', woods='#22461e', throne='#2c2828', horde='#1e4a2c')  # Claude's: each faction's dark colour
def cut(K):  # the drawing without its empty paper, and the open middle in it
    f = Image.open(f'{H0}/raw/pics/frieze-{K}.png').convert('RGB'); g = np.asarray(f.convert('L')); k = g < 200; r = np.where(k.sum(1) > 3)[0]; f = f.crop((0, r[0], f.width, r[-1] + 1)); k = k[r[0]:r[-1] + 1]
    top = np.array([np.where(k[:, x])[0].min() if k[:, x].any() else k.shape[0] for x in range(k.shape[1])]); low = top > k.shape[0] * .7; m = k.shape[1] // 2; a = b = m
    while a > 0 and low[a]: a -= 1
    while b < len(low) - 1 and low[b]: b += 1
    return f, a / f.width, b / f.width, top[a + 5:b - 5].min() / f.height
if __name__ == '__main__':
    os.chdir(H0); K, A, B = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); f, a, b, h = cut(K); w = R - L; H = round(w * f.height / f.width); print('drawing', (w, H), 'open', round(a, 2), round(b, 2), 'to', round(h, 2))
    for n, name in enumerate(sys.argv[4:], 1):
        s = Image.open('raw/pics/head-frieze.png').convert('RGB').resize((1672, 941)); p = np.asarray(s, float).copy(); clean = np.median(p[A - 4:A - 1, L:R], (0, 1)); random.seed(1)
        grain = np.random.default_rng(1).normal(0, 1.6, (B - A, R - L, 1)); p[A:B, L:R] = clean + grain; s = Image.fromarray(np.clip(p, 0, 255).astype('uint8')); s = s.resize((1672 * S, 941 * S), Image.LANCZOS)
        y = A + max(0, (B - A - H) // 2); d = f.resize((w * S, H * S), Image.LANCZOS); q = np.asarray(s, float).copy(); z = q[y * S:(y + H) * S, L * S:R * S]; z *= np.minimum(1, np.asarray(d, float) / 250); s = Image.fromarray(q.astype('uint8'))
        x0, x1 = L + a * w + 8, L + b * w - 8; y0, y1 = y + 4, y + h * H - 3; dr = ImageDraw.Draw(s); best = None
        W = name.split(); ways = [[name]] + [[' '.join(W[:i]), ' '.join(W[i:])] for i in range(1, len(W))]
        for lines in ways:
            for z in range(90, 10, -1):
                ft = ImageFont.truetype(F, z * S); ft.set_variation_by_axes([900, 100, 144]) if len(ft.get_variation_axes()) == 3 else None
                if max(dr.textlength(t, ft) for t in lines) <= (x1 - x0) * S and len(lines) * z * 1.12 <= y1 - y0:
                    if not best or z > best[0] * (1.25 if len(lines) > len(best[1]) else 1): best = (z, lines, ft)
                    break
        z, lines, ft = best; print(name, 'letters', z, lines); cy = (y0 + y1) / 2
        for i, t in enumerate(lines): dr.text(((x0 + x1) / 2 * S, (cy + (i - (len(lines) - 1) / 2) * z * 1.08) * S), t, INK[K], ft, anchor='mm')
        s.save(f'raw/pics/on-{K}-{n}.png')
