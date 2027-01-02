"""The newspaper's adverts (FT-147, woodcuts.md section 4), nine to a sheet (the designer: "generate several per prompt"). Run from this folder.
make.py table     table.json for the art gate
make.py prompts   prompts/sheet<N>.txt; one that is there stays
make.py cut       every sheet cut into raw/ink/<key>.webp: the drawing in the paper's brown on a clear ground; FAULT where a drawing touches its cell's edge"""
import json, os, sys
import numpy as np
from PIL import Image
T, SHEETS = {}, {}
for l in open('adverts.txt'):
    if l.startswith('## '): SHEETS[l[3:].strip()] = S = []
    elif l.strip() and l[0] != '#': r = [c.strip() for c in l.split('|')]; T[r[0]] = r[1:]; S.append(r[0])
kind = lambda k: T[k][2] if len(T[k]) > 2 else 'advert'
K = [k for k in T if kind(k) != 'unused']
INK = (0x3c, 0x1e, 0x08) # the brown of the accepted pages, measured on paper-1 and paper-3
LIST = lambda ks: '\n'.join(f'{i + 1}. {T[k][1][0].upper()}{T[k][1][1:]}.' for i, k in enumerate(ks))
def prompt(ks): return news(ks) if kind(ks[0]) == 'news' else f'''A sheet of {len(ks)} tiny pictures cut from the pages of an old printed newspaper, 1536 x 1024 pixels: three across and three down, each a small landscape picture in the middle of its own equal cell, with wide empty white between them and no dividing lines.{' The bottom row stays empty.' if len(ks) == 6 else ''}

{LIST(ks)}

Style: tiny newspaper engravings in black ink on plain white, simply drawn. Strong dark outlines, a few short parallel lines on the shaded side, and more than half of each picture left as bare paper. Fur, leather, stone, wood and thatch are only hinted at with two or three strokes. A few strokes of ground under each thing and a few loose slanting lines behind it, fading out into the paper. All are drawn by one hand at one size. The attached strip shows this hand and how little is drawn; take only that from it.

No frames. No people. No words, letters or numbers anywhere.'''
# the news: the words the accepted bridge was drawn with (E-0615 prompts/FPE.txt: "a tiny engraving-style picture", "small and plain, shaded with parallel lines only and no cross-hatching", "filling its frame edge to edge"), at nearly its size
def news(ks): return f'''A sheet of {len(ks)} tiny engraving-style pictures from the news column of an old printed newspaper, 1536 x 768 pixels, landscape 2:1: three across and three down, all the same size, each a wide low rectangle twice as wide as high, with plain white gutters between them.

{LIST(ks)}

Each picture is a whole little scene that fills its rectangle edge to edge, out to four straight sides: the ground in front, the thing itself large and whole in the middle, a simple background, and an open sky of a few parallel lines above it.

Style: drawn in the paper's own engraving style, in black ink on plain white, small and plain, shaded with parallel lines only and no cross-hatching. Thin clean outlines, simple shapes, and about half of each picture left as bare paper, water and trees too. All are drawn by one hand. The attached picture shows this hand and how much is drawn; take only that from it.

No people. No words, letters or numbers anywhere.'''
if __name__ == '__main__':
    if sys.argv[1] == 'table': json.dump([dict(id=k, concept=T[k][0], artConcept=T[k][1]) for k in K], open('table.json', 'w'), indent=1); print(len(K), 'rows', {n: sum(kind(k) == n for k in K) for n in ('advert', 'news', 'newyear')})
    for n, ks in SHEETS.items():
        if sys.argv[2:] and n not in sys.argv[2:]: continue # cut: only the sheets named, or all
        f = f'raw/pics/{n}.png'
        if sys.argv[1] == 'prompts' and not os.path.exists(f'prompts/{n}.txt'): open(f'prompts/{n}.txt', 'w').write(prompt(ks))
        elif sys.argv[1] == 'cut' and not os.path.exists(f): print('not drawn yet', n)
        elif sys.argv[1] == 'cut':
            d = 255 - np.asarray(Image.open(f).convert('L')).astype(int); d[d < 12] = 0; H, W = d.shape; w = W // 3; full = np.flatnonzero((d > 60).any(1)); rows = np.split(full, np.flatnonzero(np.diff(full) > 14) + 1)
            if len(rows) != (len(ks) + 2) // 3: # rows that touch: cut at the emptiest line near each third
                q = (d > 60).mean(1); c = [0] + [int(t * H / 3 - 60 + np.argmin(q[int(t * H / 3 - 60):int(t * H / 3 + 60)])) for t in (1, 2)] + [H]; rows = [np.arange(c[i], c[i + 1]) for i in range(3)]; print('rows touch', n)
            print(n, (W, H), len(rows), 'rows') # rows are found, not reckoned
            for i, k in enumerate(ks):
                if kind(k) == 'unused': continue
                R = rows[i // 3]; c = np.pad(d[R[0]:R[-1] + 1, i % 3 * w:(i % 3 + 1) * w], ((8, 8), (0, 0))); e = max((c[:, :4] > 60).mean(), (c[:, -4:] > 60).mean()); g = 6
                if kind(k) == 'news': R, C = (c > 60).mean(1) > .1, (c > 60).mean(0) > .1; y, x = np.where(R)[0], np.where(C)[0]; g = -4 # a full scene: its own rectangle, cut a hair inside its edge
                else: y, x = np.where(c > 60)
                t, b, l, r = max(y.min() - g, 0), y.max() + g + 1, max(x.min() - g, 0), x.max() + g + 1
                c = c[t:b, l:r]; p = 1.3 if kind(k) == 'news' else 2; c = 255 * (1 - (1 - c / 255) ** p) # printed 190 px wide it is then about as dark as the accepted ones (mean 181 of 255; 203 without)
                Image.fromarray(np.dstack([np.full(c.shape + (3,), INK, 'u1'), c]).astype('u1'), 'RGBA').save(f'raw/ink/{k}.webp', quality=90); print('FAULT at the edge' if e else 'ok', k, c.shape[::-1], f'ink {(c > 127).mean():.0%}')
