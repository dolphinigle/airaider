"""Haiku looks for faults in round 7's shots: python3 look4.py [shot ...]"""
import sys, look as L; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
W = 'A wooden fort in a side-view game, put together by code from separately drawn pieces: roofs, posts, walkways, corner posts, rock, turf, banners. '
Q = {'shape': W+'Go round its outline: every roof (does it sit on its column, does it end cleanly at a taller wall or hang over its corner), every outer corner post, every place where the walkway ends, the grass line, the rock beside and under the basements. List every FAULT you can really see: a gap showing sky, a hard straight cut, something floating, doubled, overlapping wrongly, too big or small, a colour that does not match its neighbour. Each with left % and top %, how bad 1-5. Then one line: what looks good. Do not list faults you are unsure of. Rooms repeat on purpose.',
 'near': W+'The first picture is the painted target, the second the game. Look only at how pieces meet: roof to wall, eave to corner post, walkway end, post footing, turf to stone, rock to timber, rail end. List every FAULT you can really see in the second (gap, hard cut, floating, doubled, wrong size, colour jump), each with left % and top %, how bad 1-5. Then what the first does there that the second lacks. Short.'}
REF = {'corner': (0, 440, 420, 760), 'pit': (0, 690, 520, 1090), 'eave': (40, 180, 560, 500), 'tower': (560, 0, 1450, 520)}; F = Image.open(L.H + '/../../docs/img/concept-art/hold/tiers/fort-T1.jpg').convert('RGB')
def one(n):
    im = Image.open(f'{L.H}/raw/shots4/{n}.png').convert('RGB'); k, v = n.split('-')
    try: return f'===== {n}\n' + (L.ask([im], Q['shape']) if k == 'shape' else L.ask([F.crop(REF[v]), im], Q['near']))
    except Exception as e: return n+repr(e)
if __name__ == '__main__':
    with T(6) as x: [print(r) for r in x.map(one, sys.argv[1:] or [f'shape-{i}' for i in range(6)]+['near-'+k for k in REF])]
