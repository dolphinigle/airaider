"""The large picture of a week with no events (FT-147, woodcuts.md section 4). Run from this folder. Four to a sheet of 1536 x 1024, so that each is drawn at the size of the accepted mill (780 px wide on the page): one that fills the whole sheet comes out half as fine again.
large.py sample          style-large-sheet.png: the accepted mill from raw/large/accepted-page.png (E-0615 FPEn2.png, from Google Drive: docs/archive.md), black on white, at that size
large.py prompts         prompts/large-<sheet>.txt and large/table.json for the art gate
large.py finish [key ..] raw/large/<key>.webp, 1536 x 1024: the drawing cut from the sheet named in PICK (the mill: from the accepted page itself), made twice as big, brown on a clear ground, a thin frame round it"""
import json, sys
import numpy as np
from PIL import Image, ImageOps
import large_measure as M
T = {r[0]: r[1:] for r in ([c.strip() for c in l.split('|')] for l in open('large.txt') if l.strip() and l[0] != '#')}
SHEETS = dict(sheet1=['lighthouse', 'mules', 'oasis', 'giant'], sheet2=['cabin', 'lighthouse', 'oasis', 'giant'], sheet3=['cabin', 'giant', 'lighthouse', 'mules'])
PICK = dict(mules='sheet1', giant='sheet3', cabin='sheet3', lighthouse='sheet3', oasis='sheet2')
n = None
for l in open('large.txt'): # the sheets after the third stand in large.txt itself: ## sheet4
    if l.startswith('## '): n = l[3:].strip(); SHEETS[n] = []
    elif n and l.strip() and l[0] != '#': SHEETS[n].append(l.split('|')[0].strip()); PICK[SHEETS[n][-1]] = n
INK, SIZE = (0x3c, 0x1e, 0x08), (1536, 1024) # make.py's brown, measured on the accepted pages
# the words the accepted mill was painted with (E-0615 prompts/FPE.txt, FPEx.txt)
def prompt(ks): return f'''A sheet of {len(ks)} engraving-style pictures from an old printed newspaper, 1536 x 1024 pixels, landscape 3:2: two across and two down, all the same size, each 740 x 490 pixels, with plain white gutters between them. The main thing in each is whole, with sky above it.

{chr(10).join(f'{i + 1}. {T[k][1][0].upper()}{T[k][1][1:]}.' for i, k in enumerate(ks))}

Each picture is a whole calm scene that fills its rectangle edge to edge, out to four straight sides, the sky too.

Style: drawn by hand like an old newspaper illustration, in black ink on plain white, shaded with parallel lines only and no cross-hatching. Every surface is shaded, the whole sky too: lines close together in the shadows and open in the light. Leaves and bushes are soft stipple dots. A little under half of each picture stays white paper. All are drawn by one hand. Everybody drawn is a grown person.

The attached picture shows this hand, at the size and with the pen each of the four is drawn with. Take only that from it, not its mill or its ducks.

No words, letters or numbers anywhere.'''
def mill(): return Image.open('raw/large/accepted-page.png').convert('L').crop((437, 288, 1217, 808))
def cell(k):
    if k == 'mill': return mill()
    im = Image.open(f'raw/pics/large-{PICK[k]}.png').convert('L'); d = 255 - np.asarray(im).astype(int); H, W = d.shape; i = SHEETS[PICK[k]].index(k)
    y0, x0 = i // 2 * H // 2, i % 2 * W // 2; c = d[y0:y0 + H // 2, x0:x0 + W // 2] > 60; y, x = np.where(c.mean(1) > .1)[0], np.where(c.mean(0) > .1)[0]
    return im.crop((x0 + x[0] + 4, y0 + y[0] + 4, x0 + x[-1] - 3, y0 + y[-1] - 3)) # a hair inside its edge
def finish(k):
    c = cell(k); d = 255 - np.asarray(ImageOps.fit(c, SIZE, Image.LANCZOS)).astype('f4'); lo, hi = np.percentile(d, 8), np.percentile(d, 99)
    a = np.clip((d - max(lo, 14)) / (hi - max(lo, 14)), 0, 1); on = lambda p: M.numbers(M.grey(Image.fromarray((255 - 210 * (1 - (1 - a) ** p)).astype('u1'))))['strong']
    p = 1 if k == 'mill' else min((x / 10 for x in range(6, 17)), key=lambda p: abs(on(p) - 16)); a = 255 * (1 - (1 - a) ** p) # as much dark line as the accepted mill (15%)
    for i in range(3): a[i], a[-1 - i], a[:, i], a[:, -1 - i] = 255, 255, 255, 255 # the thin frame
    Image.fromarray(np.dstack([np.full(a.shape + (3,), INK, 'u1'), a]).astype('u1'), 'RGBA').save(f'raw/large/{k}.webp', quality=90); print('ok', k, 'drawn', c.size, 'ink', p)
if __name__ == '__main__':
    what, rest = sys.argv[1], sys.argv[2:]
    if what == 'sample':
        a = np.asarray(mill().resize((768, 512), Image.LANCZOS)).astype(float); p, i = np.percentile(a, 90), np.percentile(a, 2); Image.fromarray((np.clip((a - i) / (p - i), 0, 1) * 255).astype('u1')).save('style-large-sheet.png')
    if what == 'prompts':
        for s, ks in SHEETS.items(): None if __import__('os').path.exists(f'prompts/large-{s}.txt') else open(f'prompts/large-{s}.txt', 'w').write(prompt(ks)) # a sheet that has its words keeps them
        json.dump([dict(id=f'large-{k}', concept=T[k][0], artConcept=T[k][1]) for k in T], open('large/table.json', 'w'), indent=1)
    if what == 'finish':
        for k in rest or T: finish(k)
