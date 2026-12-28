#!/usr/bin/env python3
"""Reads every new sheet of raw/queue.txt with Haiku as it comes out (askicon.py, short), into raw/logs/check/<id>.txt; ends when the queue does."""
import os, time; from concurrent.futures import ThreadPoolExecutor
import askicon as A, rooms_box as R, from_row as F; from PIL import Image
os.makedirs('raw/logs/check', exist_ok=True); N = {'room-'+R.slug(b): b for b, t in F.W.rows(False)}; Q = open('raw/queue.txt').read().split(); done = set()
def one(k):
    b = N[k]; i = Image.open(f'raw/pics/{k}.png').convert('RGB'); rows = '\n'.join(f'{p}: {R.room(b, t)}' for p, t in zip(R.POS, (1, 2, 3, 4)))
    try: a = A.L.ask([i], f'Four cut-out pictures of a {b.lower()} in a game, meant to show this:\n{rows}\nName only REAL faults, by picture: a big thing missing or plainly wrong; upper wall not brown / green / blue / purple in that order; a person or a statue of one that is not asked for; a flag or banner; real letters; something senseless, floating, blocking or cut off. Small differences are not faults. No fault: write NONE. At most 60 words.')
    except Exception as e: a = repr(e)
    open(f'raw/logs/check/{k}.txt', 'w').write(f'== {b}: {a}\n{A.blind(b)[1]}\n')
with ThreadPoolExecutor(3) as x:
    while len(done) < len(Q):
        for k in Q:
            if k not in done and os.path.exists(f'raw/pics/{k}.png') and time.time()-os.path.getmtime(f'raw/pics/{k}.png') > 5: done.add(k); x.submit(one, k)
        if 'ALL DONE' in open('raw/logs/queue.txt').read() and not [k for k in Q if k not in done and os.path.exists(f'raw/pics/{k}.png')]: break
        time.sleep(4)
print('checked', len(done), 'missing', [k for k in Q if k not in done])
