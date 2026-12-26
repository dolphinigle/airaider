"""Haiku on near6.mjs's views: python3 asknear6.py [view ...]"""
import sys, look as L; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
def one(n):
    return f'===== {n}: ' + L.ask([Image.open(f'{L.H}/raw/near6/{n}.png').convert('RGB')], 'A wooden fort in a side-view game, put together by code from separately drawn pieces. 1) Between every two rooms stands a narrow strip of wall: is it the same material everywhere above the ground (stacked round logs) and everywhere below it (dug earth), and what decorates each strip you can make out? 2) Do the rooms read as separate rooms? 3) Real faults only: something floating, people not standing on a floor or hidden behind a wall or stair, a piece stretched, cut or doubled, a gap showing sky. Each with left %, top %, how bad 1-5; "nothing" if nothing. 4) Handsome 1-10, and the one change that would help most. Brief.')
if __name__ == '__main__':
    with T(6) as x: [print(r) for r in x.map(one, sys.argv[1:] or [a+b for a in ('w-', 't-') for b in ('fort', 'up', 'down')])]
