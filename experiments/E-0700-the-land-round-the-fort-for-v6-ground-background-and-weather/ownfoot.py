"""python3 ownfoot.py <P> <left>,<top>=<foot> ...   after plane.py lay: a cut-out gets its own distance (the row its foot stands on, units), found by its left and top edge (raw/earth/stand-<P>.json). For a far mesa that lay or block.py had tied to the cliff before it (point 3347): a haze as pale as the farthest ones means it stands there. Then standjs.py"""
import sys, json; P = sys.argv[1]; n = f'raw/earth/stand-{P}.json'; S = json.load(open(n))
for a in sys.argv[2:]:
    p, f = a.split('='); x, y = map(float, p.split(',')); r = min(S, key=lambda r: abs(r[4]-x)+abs(r[5]-y)); assert abs(r[4]-x)+abs(r[5]-y) < 6, a; print(a, 'was', r[6]); r[6] = float(f)
json.dump(S, open(n, 'w'))
