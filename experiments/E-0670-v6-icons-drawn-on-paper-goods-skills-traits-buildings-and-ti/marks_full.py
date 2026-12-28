"""The factions' marks drawn in full colour (D-1103 points 2707, 2709; job: E-0673 emblems-job.md). python3 marks_full.py prompts | cut | final (into the icon set: raw/cut/fac-{mark,emblem}-KEY-full.webp, 384 px)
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
# the designer's three ideas for the orcs (point 2709 and after): one becomes the ninth mark
ORC = {'boar': ('mc-orc-0', "a boar's head seen from the side, facing left, black-brown with two white tusks", '#1e4a2c'), 'skull': ('mc-orc-1', 'one ivory skull stuck on a black iron spike', '#1e4a2c'), 'tusk': ('mc-orc-2', 'one big handsome curved ivory boar tusk with a plain black iron band at its root, its point up', '#1e4a2c'), 'tusks': ('mc-orc-3', 'a pair of curved ivory tusks side by side, points up and outwards, tied at the root with one red band', '#1e4a2c')}
# redrawn after the designer's look: the lantern was red over red; the first leaf and key were better, so the first style's words and pictures (f-0, f-1) are the reference
ALT = {'Eastern Empire gold': ('mc-2-0', 'one black paper lantern with a tassel, like the lantern in the first attached picture, but bright golden yellow light glows in broad panels between its black ribs', '#af3328'), 'Eastern Empire cream': ('mc-2-1', 'one round cream paper lantern with a black cap, a black foot, thin black ribs and a black tassel', '#af3328'),
 'Elven Woods first': ('mc-2-2', 'the same green leaf as in the second attached picture, a deep dark green', '#b2d67e'), 'Catfolk Bazaar first': ('mc-2-3', 'the same golden key as in the second attached picture', '#704063')}
def prompt2(L):
    s = open('prompts/f-1.txt').read().split('\n\n'); w = ['Top left', 'Top right', 'Bottom left', 'Bottom right']
    s[1] += ' Drawn in exactly the style of the attached pictures.'; s[2] = ' '.join(f'{a}: {x[1]}.' for a, x in zip(w, L)); s[3] = s[3].replace('no badges,', 'no badges, no round discs behind the objects,'); return '\n\n'.join(s)
# accepted (D-1103 point 2714): which drawing each faction flies
FINAL = {n: n for n in M} | {'Eastern Empire': 'Eastern Empire gold', 'Elven Woods': 'Elven Woods first', 'Catfolk Bazaar': 'Catfolk Bazaar first', 'Orc Horde': 'tusk'}
# redrawn in this same style and chosen 2026-12-28 (E-0725, D-1103 point 3550): name: (its picture in E-0725's raw/marks, cloth)
NEW = {'Eastern Empire': ('empire', '#af3328'), 'Wolfkin Tribes': ('tribes', '#775441'), 'Elven Woods': ('woods', '#deebc8'), 'Dragon Throne': ('throne', '#2c2828'), 'Orc Horde': ('horde', '#1e4a2c')}
FINAL |= {n: n + ' 2' for n in NEW}
INK = (42, 28, 20)
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def cut_new(n):
    import glob
    import numpy as np
    from PIL import Image, ImageDraw
    k, cloth = NEW[n]; b = Image.open(glob.glob('../E-0725-*/raw/marks/')[0] + k + '.png').convert('RGBA'); b = b.crop(b.split()[3].point(lambda v: 255 if v > 76 else 0).getbbox()); key = n.lower().replace(' ', '-') + '-2'
    r = 512 * .96 / max(b.size); q = b.resize((round(b.width * r), round(b.height * r)), Image.LANCZOS); a = Image.new('RGBA', (512, 512)); a.alpha_composite(q, ((512 - q.width) // 2, (512 - q.height) // 2)); a.save(f'raw/marks/full-mark-{key}.webp', lossless=True); emblem(b, cloth, key); return key, b.size
def emblem(b, cloth, key):
    import numpy as np
    from PIL import Image, ImageDraw
    Z = 2048; d = Image.new('RGBA', (Z, Z)); g = ImageDraw.Draw(d); g.ellipse((24, 24, Z - 24, Z - 24), fill=INK); g.ellipse((84, 84, Z - 84, Z - 84), fill=rgb(cloth)); d = d.resize((512, 512), Image.LANCZOS)
    al = np.asarray(b)[..., 3] > 80; yy, xx = np.where(al); cy, cx = (yy.min() + yy.max()) / 2, (xx.min() + xx.max()) / 2; r = 256 * .8 / np.hypot(yy - cy, xx - cx).max(); e = b.resize((round(b.width * r), round(b.height * r)), Image.LANCZOS); d.alpha_composite(e, (round(256 - cx * r), round(256 - cy * r))); d.save(f'raw/marks/full-emblem-{key}.webp', lossless=True)
def cut(name):
    import numpy as np
    from PIL import Image, ImageDraw, ImageFilter
    from scipy import ndimage as nd
    at, _, cloth = (M | ORC | ALT)[name]; s, n = at.rsplit('-', 1); n = int(n); f = f'raw/pics/{s}.png'
    if not os.path.exists(f): return None
    p = np.asarray(Image.open(f).convert('RGBA')).copy(); A = p[..., 3] / 255; H, W = A.shape; lab, m = nd.label(nd.binary_dilation(A > .3, iterations=6)); own = np.zeros(m + 1, bool)
    for j, (y, x) in enumerate(nd.center_of_mass(A > .3, lab, range(1, m + 1)), 1): own[j] = (int(y * 2 / H) * 2 + int(x * 2 / W) == n) and (A[lab == j] > .3).sum() > 60
    p[..., 3] = p[..., 3] * own[lab]; ys, xs = np.where(p[..., 3] > 76); b = Image.fromarray(p).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); key = name.lower().replace(' ', '-')
    r = 512 * .96 / max(b.size); q = b.resize((round(b.width * r), round(b.height * r)), Image.LANCZOS); a = Image.new('RGBA', (512, 512)); a.alpha_composite(q, ((512 - q.width) // 2, (512 - q.height) // 2)); a.save(f'raw/marks/full-mark-{key}.webp', lossless=True)
    emblem(b, cloth, key)
    return key, b.size
if __name__ == '__main__':
    V = list(M.values())
    if sys.argv[1] == 'prompts': open('prompts/mc-2.txt', 'w').write(prompt2(list(ALT.values()))); open('prompts/mc-orc.txt', 'w').write(prompt(list(ORC.values())).replace('Bold and simple,', 'One plain object with almost no lines inside it, bold and simple,')); [open(f'prompts/mc-{i}.txt', 'w').write(prompt(V[i*4:i*4+4])) for i in range(2)]
    elif sys.argv[1] == 'final':
        from PIL import Image, ImageFilter
        k = lambda n: n.lower().replace(' ', '-')
        [print(n, cut_new(n)) for n in NEW]
        for n, m in FINAL.items():
            for w in ('mark', 'emblem'):
                q = Image.open(f'raw/marks/full-{w}-{k(m)}.webp').convert('RGBA').resize((384, 384), Image.LANCZOS); f = f'raw/cut/fac-{w}-{k(n)}-full'; q.save(f + '.webp', quality=95)
                al = q.split()[3].point(lambda v: 255 if v > 90 else 0).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(1.5)); r = Image.new('RGBA', q.size, (243, 233, 211, 0)); r.putalpha(al); r.alpha_composite(q); r.save(f + '-r.webp', quality=92)  # with a paper rim
        print(len(FINAL))
    else: os.makedirs('raw/marks', exist_ok=True); [print(n, cut(n)) for n in M | ORC | ALT]
