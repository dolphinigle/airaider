#!/usr/bin/env python3
"""E-0676: Haiku looks at the pictures of skills.py. look_skills.py [n ..]"""
import sys, os
from concurrent.futures import ThreadPoolExecutor
from look import ask
import skills as K, stills as S
from PIL import Image
R = K.rows()
def one(i):
    _, s, id, _ = R[i]; q = S.CUR[id][0]; f = f'raw/play/d3/sk-{i}.jpg'; Image.open(f'raw/round3/pilot/sk-{i}.webp').convert('RGB').resize((1936, 540)).save(f)
    r = ask(f"""Two pictures of one scene from a side-view fantasy game: left before, right after. Three heroes at the left deal with the thing at the right: {q['name']}. {q['concept']} The front hero (the right-most of the three) uses {s}. Afterwards: {q['after']}
Answer in short lines. 1) Left: are all three heroes whole, inside the picture and on the ground, and does none hide or stand inside the thing? 2) Is the thing's size believable beside them? 3) Is any flat black shadow figure without a face in the picture? 4) Right: does it show the afterwards? 5) Anything clearly broken, cut off or floating? Small quirks do not matter. Last line: OK, or FIX: and the one thing that is really wrong.""", f)
    return f"{i} {s}, {q['name']}: {[l for l in r.splitlines() if l.strip()][-1][:260]}"
if __name__ == '__main__':
    os.makedirs('raw/play/d3', exist_ok=True)
    with ThreadPoolExecutor(14) as ex:
        for l in ex.map(one, map(int, sys.argv[1:]) if sys.argv[1:] else range(len(R))): print(l, flush=True)
