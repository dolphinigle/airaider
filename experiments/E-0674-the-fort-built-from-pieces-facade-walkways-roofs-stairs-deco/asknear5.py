"""Haiku on near5.mjs's views: python3 asknear5.py"""
import look as L; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
Q = {'w-up': 'walls between rooms above the ground', 'w-end': 'the left end of the fort at ground level, with its corner posts and the walls between rooms', 'w-down': 'cellars, with earth walls between them', 'w-roof': 'the left end of the big roof, its overhang and the corner under it'}
def one(n):
    return f'===== {n}: ' + L.ask([Image.open(f'{L.H}/raw/near5/{n}.png').convert('RGB')], f'A close view of a wooden fort in a side-view game, built from separately drawn pieces. In view: {Q[n]}. 1) Name what is on each strip of wall between two rooms, left to right, storey by storey. 2) Does each room read as its own room, set apart by wall? 3) Anything floating, doubled, cut hard, overlapping wrongly, stretched, or showing a gap? Give left %, top %, how bad 1-5; "nothing" if nothing. 4) Handsome 1-10 and the one change that would help most. Brief.')
if __name__ == '__main__':
    with T(4) as x: [print(r) for r in x.map(one, Q)]
