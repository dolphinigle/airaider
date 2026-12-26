"""The factions' marks drawn in full colour (D-1103 points 2707, 2709; job: E-0673 emblems-job.md). python3 marks_full.py prompts | cut
A sheet holds four marks, transparent; code only crops them and lays the same mark on a disc of the cloth colour. The Orc Horde waits for the designer's idea."""
import os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
# name: (sheet-place, what, cloth)
M = {'Eastern Empire': ('mc-0-0', 'a round paper lantern with a tassel, its broad paper panels glowing bright red-orange and gold between thin black ribs, with a black cap and a black foot', '#af3328'),
 'Western Kingdom': ('mc-0-1', 'a whole golden lion standing on its hind legs, seen from the side, facing left, as on a coat of arms', '#233468'),
 'Elven Woods': ('mc-0-2', 'one broad deep green leaf with lighter veins, its tip up to the right', '#b2d67e'),
 'Catfolk Bazaar': ('mc-0-3', 'one ornate golden key, upright', '#704063'),
 'Northern Jarldom': ('mc-1-0', 'two crossed battle axes with white blades and brown wooden handles, blades up', '#9ec7dc'),
 'Southern Isles': ('mc-1-1', 'a teal half sun with thick rays rising over three teal waves', '#f3a310'),
 'Wolfkin Tribes': ('mc-1-2', 'one big curved ivory wolf fang, its point down', '#775441'),
 'Dragon Throne': ('mc-1-3', 'a closed brown treasure chest with broad golden bands, seen from the front, an orange glow in its keyhole', '#2c2828')}
def prompt(L):
    w = ['Top left', 'Top right', 'Bottom left', 'Bottom right']
    return f"""Four emblems for the flags of a fantasy game whose whole interface looks like paper and ink. 1:1 square sheet, two rows of two, every emblem the same size with wide clear gaps between them.

Each is a small colour woodcut: one bold carved dark brown outline all round, a few short carved strokes for the shadows, and two or three flat matte inks printed under the lines. Bold and simple, made to be known at once on a small flag seen from far away. All four look made by the same hand.

{' '.join(f'{a}: {what}.' for a, (_, what, _c) in zip(w, L))}

Each emblem is alone on nothing. The background is fully transparent. No letters."""
INK = (42, 28, 20)
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def cut(name):
    import numpy as np
    from PIL import Image, ImageDraw, ImageFilter
    from scipy import ndimage as nd
    at, _, cloth = M[name]; s, n = at.rsplit('-', 1); n = int(n); f = f'raw/pics/{s}.png'
    if not os.path.exists(f): return None
    p = np.asarray(Image.open(f).convert('RGBA')).copy(); A = p[..., 3] / 255; H, W = A.shape; lab, m = nd.label(nd.binary_dilation(A > .3, iterations=6)); own = np.zeros(m + 1, bool)
    for j, (y, x) in enumerate(nd.center_of_mass(A > .3, lab, range(1, m + 1)), 1): own[j] = (int(y * 2 / H) * 2 + int(x * 2 / W) == n) and (A[lab == j] > .3).sum() > 60
    p[..., 3] = p[..., 3] * own[lab]; ys, xs = np.where(p[..., 3] > 76); b = Image.fromarray(p).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); key = name.lower().replace(' ', '-')
    r = 512 * .96 / max(b.size); q = b.resize((round(b.width * r), round(b.height * r)), Image.LANCZOS); a = Image.new('RGBA', (512, 512)); a.alpha_composite(q, ((512 - q.width) // 2, (512 - q.height) // 2)); a.save(f'raw/marks/full-mark-{key}.webp', lossless=True)
    Z = 2048; d = Image.new('RGBA', (Z, Z)); g = ImageDraw.Draw(d); g.ellipse((24, 24, Z - 24, Z - 24), fill=INK); g.ellipse((84, 84, Z - 84, Z - 84), fill=rgb(cloth)); d = d.resize((512, 512), Image.LANCZOS)
    al = np.asarray(b)[..., 3] > 80; yy, xx = np.where(al); cy, cx = (yy.min() + yy.max()) / 2, (xx.min() + xx.max()) / 2; r = 256 * .8 / np.hypot(yy - cy, xx - cx).max(); e = b.resize((round(b.width * r), round(b.height * r)), Image.LANCZOS); d.alpha_composite(e, (round(256 - cx * r), round(256 - cy * r))); d.save(f'raw/marks/full-emblem-{key}.webp', lossless=True)
    return key, b.size
if __name__ == '__main__':
    V = list(M.values())
    if sys.argv[1] == 'prompts': [open(f'prompts/mc-{i}.txt', 'w').write(prompt(V[i*4:i*4+4])) for i in range(2)]
    else: os.makedirs('raw/marks', exist_ok=True); [print(n, cut(n)) for n in M]
