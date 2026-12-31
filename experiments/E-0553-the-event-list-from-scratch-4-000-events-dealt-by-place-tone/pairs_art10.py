"""Ten pictures of the small pair events, five men-only and five women-only (D-1103 point 4136): RUN=1 python3 pairs_art10.py plan | prompts "the designer's words"; set `pairs10`"""
import re, sys
import art_lean as A, gentle_art as G, pairs_in as P
PICK = '38-1 155-1 106-1 123-1 197-1 41-2 96-2 91-2 46-2 76-2'.split(); EV = P.events(); ID = [f"{e['id']}-{p[-1]}" for p in PICK for e in EV if e['src'] == 'pairs/' + p[:-2]]
def one(e): return {**e, 'row': 'Two people of our company, a small quiet moment', 'thing': '', 'needs': re.sub(r'merc or thrall|merc', 'one of our people', e['needs'])}
A.everything = lambda: [one(e) for e in EV]
if __name__ == '__main__': print(ID); G.plan('pairs10', *ID) if sys.argv[1] == 'plan' else G.prompts('pairs10', '4136', sys.argv[2])
