"""The nine factions' marks in their final colours (D-1103 point 2692; job: E-0673 emblems-job.md). python3 marks.py prompts | cut
A sheet holds four marks in two tones; cut() maps the two tones to the exact colours; the emblem is the mark on a disc of the cloth colour."""
import os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
CREAM = 'filled with one flat warm cream ink, with a bold dark brown outline and only a few dark brown inner lines'
DARK = 'one solid shape in very dark {}, with only a few thin cream lines carved into it'
# name: (sheet-place, what, how, mark colour, cloth colour)
M = {'Northern Jarldom': ('m-0-0', 'two crossed battle axes, blades up', DARK.format('navy blue'), '#1c3452', '#9ec7dc'),
 'Western Kingdom': ('m-0-1', 'a whole lion standing on its hind legs, seen from the side, facing left, as on a coat of arms', CREAM, '#efe2c0', '#233468'),
 'Eastern Empire': ('m-0-2', 'a round paper lantern with a tassel', CREAM, '#f3dfb4', '#af3328'),
 'Southern Isles': ('m-0-3', 'a half sun with thick rays rising over three waves', DARK.format('brown'), '#3a2410', '#f3a310'),
 'Wolfkin Tribes': ('m-1-0', 'one big curved wolf fang, its point down', CREAM, '#f0e2c4', '#775441'),
 'Catfolk Bazaar': ('m-1-1', 'one ornate key, upright', CREAM, '#f0dcb0', '#704063'),
 'Elven Woods': ('m-1-2', 'one broad leaf, its tip up to the right', DARK.format('green'), '#22461e', '#b2d67e'),
 'Dragon Throne': ('m-1-3', 'a closed treasure chest seen from the front, short rays of light round its keyhole', CREAM, '#e8a83a', '#2c2828'),
 'Orc Horde': ('m-2-0', 'one curved boar tusk, its point up', CREAM, '#e8d6aa', '#1e4a2c')}
def prompt(L):
    w = ['Top left', 'Top right', 'Bottom left', 'Bottom right']
    return f"""Four emblems for the flags of a fantasy game. 1:1 square sheet, two rows of two, every emblem the same size with wide clear gaps between them.

Each is a woodcut in two flat inks, bold and simple, made to be known at once on a small flag seen from far away. All four look made by the same hand.

{' '.join(f'{a}: {what}, {how}.' for a, (_, what, how, *_r) in zip(w, L))}

Each emblem is alone on nothing. The background is fully transparent. No letters."""
if __name__ == '__main__' and sys.argv[1] == 'prompts':
    V = list(M.values())
    for i in range(2): open(f'prompts/m-{i}.txt', 'w').write(prompt(V[i*4:i*4+4]))
    open('prompts/m-2.txt', 'w').write(prompt([V[8], V[4], V[7], V[2]]))  # the tusk, and the fang, chest and lantern once more as spares, so its lines are as bold as the others'
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
INK = (42, 28, 20)
def cut(name, out):
    import numpy as np
    from PIL import Image, ImageDraw
    from scipy import ndimage as nd
    at, _, how, mark, cloth = M[name]; s, n = at.rsplit('-', 1); n = int(n); f = f'raw/pics/{s}.png'
    if not os.path.exists(f): return None
    a = np.asarray(Image.open(f).convert('RGBA')).astype(float); A = np.clip((a[..., 3] - 12) / 235, 0, 1); H, W = A.shape
    lab, m = nd.label(nd.binary_dilation(A > .3, iterations=6)); own = np.zeros(m + 1, bool); edge = ''
    for j, (y, x) in enumerate(nd.center_of_mass(A > .3, lab, range(1, m + 1)), 1): own[j] = (int(y * 2 / H) * 2 + int(x * 2 / W) == n) and (A[lab == j] > .3).sum() > 60
    A = A * own[lab]; L = a[..., :3] @ np.array([.3, .59, .11]); t = np.clip((L - 60) / 130, 0, 1)[..., None]  # 0 = the dark ink, 1 = the light one
    dark, light = (rgb(mark), rgb(cloth)) if 'very dark' in how else (INK, rgb(mark))
    p = np.dstack([np.array(dark) * (1 - t) + np.array(light) * t, A * 255]).round().astype('uint8')
    ys, xs = np.where(A > .3); b = Image.fromarray(p).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    def square(z, k): c = Image.new('RGBA', (z, z)); r = z * k / max(b.size); q = b.resize((round(b.width * r), round(b.height * r)), Image.LANCZOS); c.alpha_composite(q, ((z - q.width) // 2, (z - q.height) // 2)); return c, q
    key = name.lower().replace(' ', '-'); square(512, .96)[0].save(f'{out}/mark-{key}.webp', lossless=True)
    Z = 512 * 4; d = Image.new('RGBA', (Z, Z)); g = ImageDraw.Draw(d); g.ellipse((24, 24, Z - 24, Z - 24), fill=INK); g.ellipse((84, 84, Z - 84, Z - 84), fill=rgb(cloth)); g.ellipse((140, 140, Z - 140, Z - 140), outline=rgb(mark), width=22); d = d.resize((512, 512), Image.LANCZOS)
    # as large as fits: its farthest point 0.78 of the way to the rim
    q = np.asarray(b)[..., 3] > 80; yy, xx = np.where(q); cy, cx = (yy.min() + yy.max()) / 2, (xx.min() + xx.max()) / 2; r = 256 * .76 / np.hypot(yy - cy, xx - cx).max(); e = b.resize((round(b.width * r), round(b.height * r)), Image.LANCZOS); d.alpha_composite(e, (round(256 - cx * r), round(256 - cy * r))); d.save(f'{out}/emblem-{key}.webp', lossless=True)
    return key
if __name__ == '__main__' and sys.argv[1] == 'cut':
    os.makedirs('raw/marks', exist_ok=True); print([cut(n, 'raw/marks') for n in M])
    from PIL import Image, ImageFilter
    for n in M:  # into the icon set, like every other icon: 384 px, and once with a paper rim
        for w in ('mark', 'emblem'):
            k = n.lower().replace(' ', '-'); q = Image.open(f'raw/marks/{w}-{k}.webp').convert('RGBA').resize((384, 384), Image.LANCZOS); q.save(f'raw/cut/fac-{w}-{k}.webp', quality=95)
            al = q.split()[3].point(lambda v: 255 if v > 90 else 0).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(1.5)); r = Image.new('RGBA', q.size, (243, 233, 211, 0)); r.putalpha(al); r.alpha_composite(q); r.save(f'raw/cut/fac-{w}-{k}-r.webp', quality=92)
