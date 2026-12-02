# E-0437 side-by-side: per merc, one row per variant (set = the E-0213 in-game set's raw art, mo, m, t, c): the splash, the idle
# sprite (sheet cell 1) at 2x and its head at 4x (nearest-neighbour, so the pixels show as drawn), on the game's dark backdrop.
# Magenta images are keyed (magenta and cyan out). Writes samples/<id>.png and samples/blind/<id>-<letter>.png for the vision check.
import os, json, random
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
E213 = os.path.join(HERE, '..', 'E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass', 'raw', 'full')
IDS = ['human-woman__two-handed-heavy', 'human-man__bow', 'wolfkin-man__dual-wield']
VS = [('set', E213), ('mo', 'raw/mo'), ('m', 'raw/m'), ('t', 'raw/t'), ('c', 'raw/c'), ('th', 'raw/th'), ('ch', 'raw/ch')]
BG = (58, 52, 48, 255)

def keyed(p):
    im = Image.open(p).convert('RGBA'); a = np.asarray(im).copy()
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    if (a[..., 3] > 240).mean() > 0.97:
        a[((r > 170) & (b > 170) & (g < 110)) | ((g > 170) & (b > 170) & (r < 110)), 3] = 0
    else:
        a[((g > 170) & (b > 170) & (r < 110)), 3] = 0
    return Image.fromarray(a)

def on_bg(im):
    bg = Image.new('RGBA', im.size, BG); bg.alpha_composite(im); return bg.convert('RGB')

def cells(v, d, i):
    sp, sh = os.path.join(HERE, d, f'{i}-splash.png'), os.path.join(HERE, d, f'{i}-sheet.png')
    if not (os.path.exists(sp) and os.path.exists(sh)): return None
    s = keyed(sp); s = s.crop((0, 0, int(s.width * 0.72), s.height)).resize((369, 512), Image.LANCZOS)
    h = keyed(sh); rh = h.height // 3
    idle = h.crop((4, 4, h.width // 5 - 4, rh - 4))
    bb = idle.getbbox() or (0, 0, idle.width, idle.height)
    idle = idle.crop(bb)
    head = idle.crop((0, 0, idle.width, min(idle.height, int(idle.width * 0.9))))
    z2 = idle.resize((idle.width * 2, idle.height * 2), Image.NEAREST)
    z4 = head.resize((head.width * 4, head.height * 4), Image.NEAREST)
    return [on_bg(s), on_bg(z2), on_bg(z4)]

os.makedirs(os.path.join(HERE, 'samples', 'blind'), exist_ok=True)
key = {}
for i in IDS:
    rows = [(v, c) for v, d in VS if (c := cells(v, d, i))]
    W = 60 + sum(max(r[1][k].width for r in rows) + 12 for k in range(3)); H = sum(max(x.height for x in r[1]) + 12 for r in rows)
    out = Image.new('RGB', (W, H), (30, 28, 26)); dr = ImageDraw.Draw(out); y = 0
    colw = [max(r[1][k].width for r in rows) for k in range(3)]
    for v, c in rows:
        dr.text((8, y + 8), v, fill=(255, 255, 255)); x = 60
        for k, im in enumerate(c): out.paste(im, (x, y)); x += colw[k] + 12
        y += max(im.height for im in c) + 12
    out.save(os.path.join(HERE, 'samples', f'{i}.png'))
    if os.environ.get('NOBLIND'): continue
    # blind singles for the vision check: the idle sprite at 2x and the head at 4x, letters shuffled
    vs = [v for v, _ in rows]; random.Random(437 + len(i)).shuffle(vs); key[i] = {}
    for L, v in zip('ABCDE', vs):
        c = dict(rows)[v]; im = Image.new('RGB', (c[1].width + c[2].width + 12, max(c[1].height, c[2].height)), (30, 28, 26))
        im.paste(c[1], (0, 0)); im.paste(c[2], (c[1].width + 12, 0)); im.save(os.path.join(HERE, 'samples', 'blind', f'{i}-{L}.png')); key[i][L] = v
if not os.environ.get('NOBLIND'): json.dump(key, open(os.path.join(HERE, 'samples', 'blind', 'key.json'), 'w'), indent=1)
print(json.dumps(key))
