"""The newspaper's adverts (FT-147, woodcuts.md section 4), nine to a sheet (the designer: "generate several per prompt"). Run from this folder.
make.py table     table.json for the art gate
make.py prompts   prompts/sheet<N>.txt
make.py cut       every sheet cut into raw/ink/<key>.webp: the drawing in the paper's brown on a clear ground; FAULT where a drawing touches its cell's edge"""
import json, os, sys
import numpy as np
from PIL import Image
T = {r[0]: r[1:] for r in ([c.strip() for c in l.split('|')] for l in open('adverts.txt') if l.strip() and l[0] != '#')}
K = list(T); SHEETS = {f'sheet{i // 9 + 1}': K[i:i + 9] for i in range(0, len(K), 9)}
INK = (0x3c, 0x1e, 0x08) # the brown of the accepted pages, measured on paper-1 and paper-3
def prompt(ks): return f'''A sheet of {len(ks)} tiny pictures cut from the pages of an old printed newspaper, 1536 x 1024 pixels: three across and three down, each a small landscape picture in the middle of its own equal cell, with wide empty white between them and no dividing lines.

''' + '\n'.join(f'{i + 1}. {T[k][1][0].upper()}{T[k][1][1:]}.' for i, k in enumerate(ks)) + '''

Style: tiny newspaper engravings in black ink on plain white, simply drawn. Strong dark outlines, a few short parallel lines on the shaded side, and more than half of each picture left as bare paper. Fur, leather, stone, wood and thatch are only hinted at with two or three strokes. A few strokes of ground under each thing and a few loose slanting lines behind it, fading out into the paper. All are drawn by one hand at one size. The attached strip shows this hand and how little is drawn; take only that from it.

No frames. No people. No words, letters or numbers anywhere.'''
if __name__ == '__main__':
    if sys.argv[1] == 'table': json.dump([dict(id=k, concept=T[k][0], artConcept=T[k][1]) for k in T], open('table.json', 'w'), indent=1); print(len(T), 'rows')
    for n, ks in SHEETS.items():
        f = f'raw/pics/{n}.png'
        if sys.argv[1] == 'prompts': open(f'prompts/{n}.txt', 'w').write(prompt(ks))
        elif sys.argv[1] == 'cut' and not os.path.exists(f): print('not drawn yet', n)
        elif sys.argv[1] == 'cut':
            d = 255 - np.asarray(Image.open(f).convert('L')).astype(int); d[d < 12] = 0; H, W = d.shape; w, h = W // 3, H // 3; print(n, (W, H))
            for i, k in enumerate(ks):
                c = d[i // 3 * h:(i // 3 + 1) * h, i % 3 * w:(i % 3 + 1) * w]; e = max((c[:4] > 60).mean(), (c[-4:] > 60).mean(), (c[:, :4] > 60).mean(), (c[:, -4:] > 60).mean())
                y, x = np.where(c > 60); t, b, l, r = max(y.min() - 6, 0), y.max() + 7, max(x.min() - 6, 0), x.max() + 7; c = c[t:b, l:r]; c = 255 * (1 - (1 - c / 255) ** 2) # printed 190 px wide it is then as dark as the accepted ones (mean 181 of 255; 203 without)
                Image.fromarray(np.dstack([np.full(c.shape + (3,), INK, 'u1'), c]).astype('u1'), 'RGBA').save(f'raw/ink/{k}.webp', quality=90); print('FAULT at the edge' if e else 'ok', k, c.shape[::-1], f'ink {(c > 127).mean():.0%}')
