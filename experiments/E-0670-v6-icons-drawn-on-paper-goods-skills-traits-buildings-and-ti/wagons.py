"""The Embassy's gift wagons again with the final marks and colours (D-1103 points 3550, 3667). python3 wagons.py prompts | cut   -> prompts/wg-0.txt, wg-1.txt (four a sheet, the accepted Kingdom's and Isles' wagons and the marks attached), raw/cut/wg-*.webp; rest.py names them in where.json. ./draw-codex.sh wg-0 raw/ref/wg-hand.png raw/ref/wg-0.png"""
import os, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
os.chdir(os.path.dirname(os.path.abspath(__file__)))
M = {'eastern-empire': ('Empire', '#af3328', 'crimson red cloth with a white five-petal cherry blossom on it'), 'wolfkin-tribes': ('Tribes', '#775441', 'earth brown cloth trimmed with fur, with a white howling wolf on it'), 'elven-woods': ('Woods', '#deebc8', 'very pale light green cloth with a dark green tree on it'), 'dragon-throne': ('Throne', '#2c2828', 'charcoal black cloth with a light red flying dragon with yellow belly, horns and claws on it'),
     'orc-horde': ('Horde', '#1e4a2c', 'dark forest green cloth with an ivory orc skull with a red stripe on it'), 'northern-jarldom': ('Jarldom', '#9ec7dc', 'pale snow blue cloth with two crossed white axes on it'), 'southern-isles': ('Isles', '#f3a310', 'saffron yellow cloth with a teal sun over waves on it'), 'catfolk-bazaar': ('Bazaar', '#704063', 'plum violet cloth with a golden key on it')}
S = [list(M)[:4], list(M)[4:]]
if sys.argv[1] == 'prompts':
    os.makedirs('raw/ref', exist_ok=True); h = Image.new('RGB', (800, 400), 'white')
    for i, k in enumerate(('k-tiles-1', 'z-t31-2')): q = Image.open(f'raw/cut/{k}.webp').convert('RGBA'); h.paste(q, (8 + i * 400, 8), q)
    h.save('raw/ref/wg-hand.png')
    for n, L in enumerate(S):
        r = Image.new('RGB', (1024, 1024), 'white')
        for i, k in enumerate(L): t = Image.new('RGBA', (492, 492), M[k][1]); m = Image.open(f'raw/cut/fac-mark-{k}-full.webp').convert('RGBA').resize((420, 420), Image.LANCZOS); t.alpha_composite(m, (36, 36)); r.paste(t.convert('RGB'), (10 + i % 2 * 512, 10 + i // 2 * 512))
        r.save(f'raw/ref/wg-{n}.png'); w = ' '.join(f'{p}: a wooden wagon heaped with gifts, covered in {M[k][2]}.' for p, k in zip(('Top left', 'Top right', 'Bottom left', 'Bottom right'), L))
        open(f'prompts/wg-{n}.txt', 'w').write(f"""Four little pictures of gift wagons for a fantasy game whose whole interface looks like paper and ink. 1:1 square sheet, two rows of two. Each is a square picture with straight edges, filled to its edges, all the same size with even gaps between them.

They continue the set of the first attached picture: the same hand, the same bold carved dark brown lines, shadows cut as a few short strokes, three or four flat matte inks printed under the lines, the same high angle and the same size of the wagon in its square. Each has its own leading colour and its own gifts.

{w}

The second attached picture shows the four marks in the same places: keep each mark's shape and colours exactly. The mark lies large and whole on the side of the cloth that faces us, following its folds, printed with the same carved lines, with nothing in front of it.

Easy to tell apart at the size of a postage stamp. No people, no lettering. Everything outside the four pictures is fully transparent.""")
else:
    for n in range(len(S)):
        im = Image.open(f'raw/pics/wg-{n}.png').convert('RGBA'); a = np.array(im)[..., 3] > 128; H, W = a.shape
        for c in range(4):
            y0, x0 = c // 2 * H // 2, c % 2 * W // 2; q = a[y0:y0 + H // 2, x0:x0 + W // 2]; L, m = nd.label(q); L = L == 1 + np.argmax(nd.sum(q, L, range(1, m + 1))); ys, xs = np.where(L); b = im.crop((x0 + xs.min(), y0 + ys.min(), x0 + xs.max() + 1, y0 + ys.max() + 1)); s = int(max(b.size) * 1.08); o = Image.new('RGBA', (s, s)); o.paste(b, ((s - b.width) // 2, (s - b.height) // 2)); o.resize((384, 384), Image.LANCZOS).save(f'raw/cut/wg-{n}-{c}.webp', quality=92); print(n, c, S[n][c], b.size)
