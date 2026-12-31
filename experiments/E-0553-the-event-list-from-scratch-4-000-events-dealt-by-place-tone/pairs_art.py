"""One mixed picture for each of the five pilot events (pairs of personalities, D-1103 point 4136): RUN=1 python3 pairs_art.py plan | prompts "the designer's words"; set `pairs`, ids q001..q005 (not in the final list yet)"""
import sys
import art_lean as A, gentle_art as G
ID = ['q001-3', 'q002-4', 'q003-4', 'q004-3', 'q005-3']; L = [[x.strip() for x in l.rstrip('\n').split('|')] for l in open('table/pairs/pilot.txt') if not l.startswith('#')]; EV = []
for r in L:
    if len(r) == 7:
        k = lambda p, q: f'a {p} one of our people'; EV.append(dict(id=f'q{len(EV) + 1:03}', row='Two people of our company, a small quiet moment', thing='', needs='{A} is ' + k(r[0], r[1]) + '; {B} is ' + k(r[2], r[3]), cards=[]))
    else: v = len(EV[-1]['cards']) + 1; EV[-1]['cards'].append(dict(v=v, who=['{A} a man, {B} a man', '{A} a woman, {B} a woman', '{A} a man, {B} a woman', '{A} a woman, {B} a man'][v - 1], title=r[0], text=r[1]))
A.everything = lambda: EV
if __name__ == '__main__': G.plan('pairs', *ID) if sys.argv[1] == 'plan' else G.prompts('pairs', '4136', sys.argv[2])
