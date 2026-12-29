"""python3 compare.py blind.json see-*.txt: beside each other, what was asked for and what a blind look saw"""
import json, sys, make, large
N = json.load(open(sys.argv[1]))
for f in sys.argv[2:]:
    for l in open(f):
        p = [c.strip() for c in l.split('|')]
        if p[0].isdigit() and p[0] in N: k = N[p[0]]; print(k, '|', (make.T[k] if k in make.T else large.T[k])[1], '=>', p[1], '| !! ' + p[2] if len(p) > 2 and p[2] else '')
