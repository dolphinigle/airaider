#!/usr/bin/env python3
"""E-0676: cut a location's drawn sheets and let Haiku look at every picture beside its row. check_pics.py [picture id ..] (none: all). Answers in raw/play/check/<id>.txt; prints one line each."""
from pic import PIC
import sys, os, glob, re, collections, numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
import final as F, stage
from look import ask
def grey(im): b = Image.new('RGBA', im.size, (120, 130, 140, 255)); b.alpha_composite(im); return b.convert('RGB')
def wide(s):   # one curio, before and after side by side
    im = Image.open(PIC(f'raw/pics/{s}.png')).convert('RGBA'); a = np.asarray(im.split()[3]) > 60; W, H = im.size; c = a.sum(0); x = min(range(int(W * .3), int(W * .7)), key=lambda i: (c[i], abs(i - W / 2)))
    for k, (p, q) in zip('ab', ((0, x), (x, W))): z = im.crop((p, 0, q, H)); z.crop(z.split()[3].point(lambda v: 255 * (v > 60)).getbbox()).save(f'raw/cuts/{s}-1{k}.png')
    return int(c[x])
def look(id, d):
    f = f'raw/play/check/{id}.jpg'; im = Image.open(PIC(f'raw/pics/{id}.png')).convert('RGBA'); a = np.asarray(im.split()[3]); note = ''
    if '-r' in id:
        r = next(r for r in d['rooms'] if r['picture'] == id); sky = r['cover'] != 'indoors'; note = f"{im.size} clear {(a < 10).mean():.2f} ground solid {a[int(im.height * .78):].min()}"
        b = stage.sky(*im.size).convert('RGBA'); b.alpha_composite(im); b.convert('RGB').save(f, quality=88)
        q = f'''This is an empty background for a side-on fantasy game; small characters will stand on the ground in front. It should show: {r['concept']} {r.get('words', '')} The ground: {r['ground']}. Light: {r.get('light', 'natural')}.
Answer in short lines. 1) Does it show that? What is missing or wrong? 2) Is the ground open and flat along the whole bottom, from the left edge to the right edge, with nothing standing on it? 3) Any people, living animals, letters, crosses, or broken things? 4) Is the light natural, neither too bright nor too dark? 5) Beauty, 0 to 10. Last line: OK, or REDRAW and why in one sentence.'''
    else:
        Q = [q for q in d['curios'] if re.sub(r'(-c\d+)-\d$', r'\1', q['picture']) == id]; os.makedirs('raw/cuts', exist_ok=True); note = f'cut {wide(id)}' if '-w' in id else ''; stage.cut(id) if '-c' in id else None; grey(im).save(f, quality=90)
        q = 'This sheet shows ' + ('two things, one in the top row and one in the bottom row' if len(Q) == 2 else 'one thing') + ', each twice: on the left as it is found, on the right after a hero has dealt with it.\n' + '\n'.join(f"{'Top' if i == 0 else 'Bottom'}: {q['concept']} Right: {q['after']}" for i, q in enumerate(Q)) + '''
Answer in short lines. 1) Is each picture right? What is missing or wrong? 2) Is it the same thing or person, the same size, in both? 3) Does it stand by itself, without a plinth, a patch of ground or a shadow? 4) Is any person a clearly grown adult, with two good hands? (Bare chests, cleavage, bare midriffs and short clothes are this game's style and fine; only bare breasts or crotch are wrong.) 5) Anything cut off by the edge, broken, extra legs or arms, letters? 6) Beauty, 0 to 10. Last line: OK, or REDRAW and why in one sentence.'''
    o = ask(q, f); open(f'raw/play/check/{id}.txt', 'w').write(o); return f"{id} [{note}] {[l for l in o.splitlines() if l.strip()][-1][:260]}"
if __name__ == '__main__':
    os.makedirs('raw/play/check', exist_ok=True); D = [d for d in map(F.load, sorted(glob.glob('final/*.yaml'))) if 'code' in d]; jobs = [(k, d) for d in D for k in sorted({r['picture'] for r in d['rooms']} | {re.sub(r'(-c\d+)-\d$', r'\1', q['picture']) for q in d['curios']}) if k.startswith(d['code']) and (k in sys.argv[1:] or not sys.argv[1:]) and os.path.exists(PIC(f'raw/pics/{k}.png'))]
    with ThreadPoolExecutor(5) as ex: print(*ex.map(lambda j: look(*j), jobs), sep='\n')
