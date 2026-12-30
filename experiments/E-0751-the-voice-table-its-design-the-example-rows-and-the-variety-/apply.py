"""python3 apply.py FILE: rows name|m or w|text -> E-0749 voices.txt; the four accepted ones are never touched"""
import sys, glob
f = glob.glob('../E-0749*/voices.txt')[0]; L = open(f).read().splitlines(); R = {l.split(' | ')[0]: i for i, l in enumerate(L) if l[0] != '#'}; n = 0
for l in open(sys.argv[1]).read().splitlines():
    k, g, t = l.split('|'); assert (k, g) not in {('grump', 'm'), ('tsundere', 'w'), ('thrall: Still in charge', 'm'), ('thrall: Defiant', 'w')}
    p = [x.strip() for x in L[R[k]].split('|')]; p[1 if g == 'm' else 2] = t; L[R[k]] = ' | '.join(p); n += 1
open(f, 'w').write('\n'.join(L)+'\n'); print(n, 'voices changed')
