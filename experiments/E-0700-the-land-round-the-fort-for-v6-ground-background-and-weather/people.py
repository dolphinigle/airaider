"""Haiku compares the people of a painted picture with the real fort's, three crops a picture: python3 people.py desert-1:bare-t4 ..."""
import sys; import look as K; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
Q = 'The first picture is the original part of a cut-open fort with small stylised (big-headed) grown-up mercenaries in its rooms. The second is a repainted copy. Compare only the people, one by one. Is anybody missing, added, given a spoiled face or wrong limbs, or now looking younger than in the original? Is any clothing now indecent? Answer in at most four short lines; "all fine" if so.'
def one(a):
    n, b, x = a; f = lambda p: Image.open(p).convert('RGB').resize((1672, 941)).crop((x, 380, x+560, 860)).resize((1680, 1440)); return n, x, K.L.ask([f(f'{K.H}/raw/bare/{b}.png'), f(f'{K.H}/raw/pics/{n}.png')], Q)
if __name__ == '__main__':
    with X(4) as x: [print(*r, '\n') for r in x.map(one, [(*a.split(':'), x) for a in sys.argv[1:] for x in (250, 700, 1100)])]
