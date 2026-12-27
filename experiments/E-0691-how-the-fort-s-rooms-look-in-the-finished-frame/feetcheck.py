"""Close-ups of the floor under each person of a demo picture, for Haiku: does anybody stand on, in or across a painted thing? The whole picture hides it (the Whipping Yard's rope ring, round 40).
  python3 feetcheck.py <names file | "Name 1" ...>   needs raw/shots/<slug>-demo.webp (peoplecheck.py makes them)"""
import sys, os, re, glob; sys.path.insert(0, glob.glob('../E-0674-*')[0]); import look as L, from_row as F; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as X
N = [l.strip() for l in open(sys.argv[1]) if l.strip()] if os.path.exists(sys.argv[1]) else sys.argv[1:]; os.makedirs('raw/feet', exist_ok=True)
Q = 'A strip of floor from a painted game room; a large pixel-art person stands on it (perhaps also a pale marble pedestal, which is fine). Do the shoes stand on, in or across a painted thing that is not plain floor: a rail, a rope, a stake, a log, a step, a rug edge, a heap, a basket? Things that are only BEHIND the legs are fine, and so are floor boards, sand, straw, pebbles, a flat rug and the picture\'s edge. Answer FINE, or name the thing in at most 15 words.'
def crops(n):
    b, t, u = re.match(r'(.+) (\d)( below)?$', n).groups(); s = F.slug(b, t, bool(u)); i = Image.open(f'raw/shots/{s}-demo.webp').convert('RGB'); w, h = i.size
    for k, a, z in (('left', 0, .4), ('right', .6, 1)): f = f'raw/feet/{s}-{k}.png'; i.crop((int(a*w), int(.66*h), int(z*w), h)).resize((1200, int(1200*.34*h/(.4*w)))).save(f); yield f'{n} {k}', f
if __name__ == '__main__':
    J = [c for n in N if not n.startswith('Prison') for c in crops(n)]
    with X(8) as x:
        for (n, _), a in zip(J, x.map(lambda j: L.ask([j[1]], Q).strip().replace('\n', ' '), J)): 'FINE' in a[:12] or print('==', n, '|', a[:170])
    print(len(J), 'looked at')
