# Keeps the accepted board and takes only the right column from a drawing; the seam runs down the dark gap beside the scrollbar. Usage: merge.py <drawing> <out> <x0> <y0> [4]
import sys, os
import numpy as np
from PIL import Image, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); d, o, x0, y0 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
a = Image.open(f'{H}/raw/pics/{"ref-board4" if (sys.argv[5:] or [""])[0] == "4" else "ref-board"}.png').convert('RGB'); b = Image.open(f'{H}/raw/pics/{d}.png').convert('RGB'); print(b.size); b = b.resize(a.size)
A, B = np.asarray(a).astype(int), np.asarray(b).astype(int); D = abs(A - B).mean(2)
print('posters moved:', round(D[70:930, 10:1010].mean(), 1), '| column diff by x', {x: (round(D[60:940, x].mean(), 1), int(A[60:940, x].mean()), int(B[60:940, x].mean())) for x in range(1036, 1084, 4)}, '| row diff', {y: round(D[y, 1070:1660].mean(), 1) for y in range(48, 72, 4)})
m = Image.new('L', a.size, 0); m.paste(255, (x0, y0, *a.size)); f = Image.composite(b, a, m.filter(ImageFilter.GaussianBlur(1.5))); f.save(f'{H}/raw/pics/{o}.png')
s = '/tmp/claude-1000/s/625271536857/scratchpad/q'; f.save(f'{s}/{o}.jpg', quality=92); c = f.crop((1040, 50, 1672, 500)); c.resize((c.width * 2, c.height * 2)).save(f'{s}/{o}-notes.jpg', quality=92); c = f.crop((1040, 470, 1672, 941)); c.resize((c.width * 2, c.height * 2)).save(f'{s}/{o}-map.jpg', quality=92)
