"""python3 block.py <P> <x0> <x1> <highest foot> <foot>   after plane.py lay: every cut-out that lies between x0 and x1 with its foot above <highest foot> moves as ONE block (a cliff in steps with the ruins on it); then standjs.py. Units"""
import sys, json; P = sys.argv[1]; x0, x1, m, f = map(float, sys.argv[2:6]); n = f'raw/earth/stand-{P}.json'; S = json.load(open(n)); c = 0
for r in S:
    if r[4] >= x0 and r[4]+r[2]*2332/3840 <= x1 and r[6] < m: r[6] = f; c += 1
json.dump(S, open(n, 'w')); print(P, c, 'pieces now one block')
