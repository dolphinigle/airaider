"""fix.py text <picture> <out>: the edit's prompt from fixes.txt; fix.py merge <picture> <edit> <out>: only the boxes are taken from the edit (soft edge), all else stays the painting's own pixels; prints how far the edit moved outside the boxes."""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
GROW = int(sys.argv[5]) if len(sys.argv) > 5 else 90
mode, pic = sys.argv[1:3]; F = [[c.strip() for c in r.split('|')] for r in open('fixes.txt') if r[0] != '#' and r.strip()]; F = [(tuple(map(int, b.split(','))), t) for p, b, t in F if p == pic]
if mode == 'text':
    where = lambda b: f'about {round((b[0] + b[2]) / 2 / 16.72)}% from the left and {round((b[1] + b[3]) / 2 / 9.41)}% from the top, {b[2] - b[0]} x {b[3] - b[1]} pixels'
    open(f'prompts/{sys.argv[3]}.txt', 'w').write('EDIT THE ATTACHED PICTURE\nIt is one tile of a fantasy game\'s world map, 16:9 landscape, 1672 x 941 pixels. Repaint only these ' + str(len(F)) + ' spots:\n' + '\n'.join(f'{i + 1}. {t} ({where(b)}).' for i, (b, t) in enumerate(F)) + '\n\nKEEP EVERYTHING ELSE EXACTLY AS IT IS\nEvery other landmark, tree, river, coast and colour stays in the same place, at the same size, in the same drawing. The new parts have the same drawing as the rest: bold dark outlines, clean colouring, hard-edged shadows, short chunky shapes, seen from the same height, and their ground joins the ground round them. Same framing, no zoom.\n\nNo words, letters, numbers, labels, discs, frame.\n'); print(open(f'prompts/{sys.argv[3]}.txt').read())
else:
    ed, out = sys.argv[3:5]; a = Image.open(f'raw/pics/{pic}.png').convert('RGB'); b = Image.open(f'raw/pics/{ed}.png').convert('RGB').resize(a.size)
    from scipy import ndimage as nd   # the edit stays in register, so the seam runs where both pictures are alike: what changed in and round the boxes, grown a little
    A, B = np.array(a, dtype=int), np.array(b, dtype=int); dif = np.abs(A - B).mean(2); m = Image.new('L', a.size, 0); d = ImageDraw.Draw(m); [d.rectangle(q, fill=255) for q, _ in F]; box = np.array(m) > 0
    ch = nd.gaussian_filter(dif, 5) > 22; lab, n = nd.label(ch & nd.binary_dilation(box, iterations=GROW)); keep = np.isin(lab, np.setdiff1d(np.unique(lab[box]), [0])); g = np.clip(nd.gaussian_filter(nd.binary_dilation(nd.binary_closing(keep, iterations=10), iterations=9).astype(float), 4), 0, 1)
    Image.fromarray((A * (1 - g[..., None]) + B * g[..., None]).round().astype('uint8')).save(f'raw/pics/{out}.png')
    print('taken from the edit', round((g > .5).mean() * 100, 1), '%; change on the seam', round(dif[(g > .1) & (g < .9)].mean(), 1), 'inside', round(dif[g > .99].mean(), 1), 'left out', round(dif[g < .01].mean(), 1))
