"""Haiku on near8.mjs's views: python3 asknear8.py [shape ...]; the word concept = the whole fort beside the concept picture"""
import sys, look as L; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
Q = 'The roofs of a wooden fort in a side-view game; every roof is one drawn picture placed by code on the rooms below, and a lower roof runs up to the wall of the taller part beside it. For each roof, left to right: 1) does it sit level and snug on the walls below, its eave past the corner? 2) where it meets a taller part, is the join clean, or does it cut something, leave a gap, or cover people or a room? 3) is any roof piece hiding a walkway, stairs or a banner oddly? 4) handsome 1-10. Then only real faults, each with left %, top %, how bad 1-5. Is the smoke from the chimneys and the petals in the air natural? Brief.'
C = 'The first picture is a painted wooden fort, the target. The second is a game screenshot of a fort meant to be as handsome. List the 6 biggest reasons the second looks less beautiful, most visible first, each with WHERE and one concrete fix. Then: what does the second do as well or better? Brief.'
def one(n):
    if n == 'concept': return '===== concept: ' + L.ask([L.C.convert('RGB'), Image.open(f'{L.H}/raw/near8/s1.png').convert('RGB')], C)
    return f'===== {n}: ' + L.ask([Image.open(f'{L.H}/raw/near8/s{n}-roof.png').convert('RGB')], Q)
if __name__ == '__main__':
    with T(9) as x: [print(r) for r in x.map(one, sys.argv[1:] or [*'01234567', 'concept'])]
