"""The newspaper's adverts (FT-147, woodcuts.md section 4). Run from this folder.
make.py table        table.json for the art gate, and the counts
make.py prompts      prompts/<key>.txt
make.py check [key]  FAULT for a wrong shape, a colour or a picture that is not black on white
make.py ink [key]    raw/ink/<key>.webp: the drawing in the paper's brown on a clear ground"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
T = {r[0]: r[1:] for r in ([c.strip() for c in l.split('|')] for l in open('adverts.txt') if l.strip() and l[0] != '#')}
def size(k): return (1536, 768) if kind(k) == 'news' else (1536, 1024)
def kind(k): return T[k][2] if len(T[k]) > 2 else 'advert'
INK = (0x3c, 0x1e, 0x08) # the brown of the accepted pages, measured on paper-1 and paper-3
STYLE = "Style: a newspaper engraving in black ink on plain white. Thin, even pen lines, the outlines as thin as the rest; shade made only of fine parallel lines, never crossed. The attached picture shows this hand: take its lines and shading from it, nothing else."
WHAT = dict(advert='A small picture for an advertisement', news='A small picture for a news item', big='A large picture')
def prompt(k):
    n, (w, h) = kind(k), size(k)
    small = '' if n == 'big' else ' Simple enough to know at once when printed as small as a playing card.'
    ground = 'The subject is large and fills most of the picture. It stands free on the white paper, with clear space on every side: no frame and no sky. No people.' if n == 'advert' else 'The scene fills the picture to every edge, its sky too drawn in fine parallel lines. No frame.' + ('' if n == 'big' else ' No people.')
    return f"""{WHAT[n]} in an old printed newspaper, {w} x {h} pixels, landscape {'2:1' if n == 'news' else '3:2'}.

{T[k][1]}

{STYLE}{small}

{ground} No words, letters or numbers anywhere."""
if __name__ == '__main__':
    what, keys = sys.argv[1], sys.argv[2:] or list(T)
    if what == 'table':
        json.dump([dict(id=k, concept=T[k][0] or 'The large picture of a week with no events', artConcept=T[k][1], kind=kind(k)) for k in T], open('table.json', 'w'), indent=1); print(len(T), 'rows', {k: len(T[k][1].split()) for k in T})
    for k in keys:
        f = f'raw/pics/{k}.png'
        if what == 'prompts': open(f'prompts/{k}.txt', 'w').write(prompt(k))
        elif what in ('check', 'ink') and not os.path.exists(f): print('not drawn yet', k)
        elif what == 'check':
            im = Image.open(f).convert('RGB'); a = np.asarray(im).astype(int); g = a.mean(2); m = int(min(im.size) * .01)
            edge = np.concatenate([g[:m].ravel(), g[-m:].ravel(), g[:, :m].ravel(), g[:, -m:].ravel()]); bad = []
            if abs(im.width / im.height - size(k)[0] / size(k)[1]) > .02: bad.append('shape')
            if (a.max(2) - a.min(2)).mean() > 4: bad.append('colour')
            if kind(k) == 'advert' and (edge < 200).mean() > .01: bad.append('ink at the edge')
            if not .04 < (g < 128).mean() < (.4 if kind(k) == 'advert' else .6): bad.append('too empty or too dark')
            print('FAULT' if bad else 'ok', k, im.size, f'ink {(g < 128).mean():.0%}', *bad)
        elif what == 'ink':
            d = Image.open(f).convert('L') # printed as small as 230 px wide, thin lines go pale: an advert's are made one step thicker, a full scene's stronger (measured beside the accepted page's own drawings)
            if kind(k) == 'advert': d = d.filter(ImageFilter.MinFilter(3))
            a = 1 - np.asarray(d.resize((1024, round(1024 * d.height / d.width)), Image.BOX)) / 255; a = a if kind(k) == 'advert' else 1 - (1 - a) ** 1.6
            Image.fromarray(np.dstack([np.full(a.shape + (3,), INK, 'u1'), a * 255]).astype('u1'), 'RGBA').save(f'raw/ink/{k}.webp', quality=86)
