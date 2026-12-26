"""Haiku on near6.mjs's views: python3 asknear6.py [view ...]"""
import sys, look as L; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
def one(n):
    return f'===== {n}: ' + L.ask([Image.open(f'{L.H}/raw/near6/{n}.png').convert('RGB')], 'A wooden fort in a side-view game, put together by code from separately drawn pieces. 1) The stairs: does each lead from one walkway up to the next, its foot on the lower one and its top at the upper one? Is a person hidden behind one? Do they look good, 1-10? 2) The strips of wall between rooms (stacked logs above the ground, dug earth below): about how many are plain or only cracked, how many carry a decoration? Is it calm or cluttered? 3) Real faults only: floating, cut, doubled, stretched, a gap. Each with left %, top %, how bad 1-5. 4) Handsome 1-10 and the one change that would help most. Brief.')
if __name__ == '__main__':
    with T(6) as x: [print(r) for r in x.map(one, sys.argv[1:] or [a+b for a in ('w-', 't-') for b in ('fort', 'up', 'down')])]
