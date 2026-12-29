"""Haiku's strict marks for every picture -> marks.json, the weakest first.  python3 marks.py"""
import json,re,finish as F,points as Q; from concurrent.futures import ThreadPoolExecutor as T; import os
fs=[f for n in F.SH for f in F.SH[n]]; fs=[f for f in fs if os.path.exists(f'{Q.S}lk-{f}.png')]
def one(f):
    w=F.R[F.base(f)]['paint'] if F.base(f) in F.R else 'star globe'
    return f,Q.read_haiku([f'{Q.S}lk-{f}.png'],f'A decoration players of a fantasy game win and put in their rooms: "{w}" Judge strictly. Line 1, three marks from 1 to 10 as a/b/c: a = you see at once what it is, b = beautiful, c = you would want it in your room. Line 2, at most 15 words: its worst fault (cut off, broken, unclear, ugly, dull, stands on nothing, has a painted background), or "none".','You judge game art strictly.')
with T(10) as p: R=dict(p.map(one,fs))
json.dump(R,open('marks.json','w'),indent=0)
def m(t): q=re.search(r'(\d+)\s*/\s*(\d+)\s*/\s*(\d+)',t); return tuple(map(int,q.groups())) if q else (0,0,0)
L=sorted(R,key=lambda f:sum(m(R[f]))); print(len(L)); print('\n'.join(f"{f} {m(R[f])} {R[f].strip().split(chr(10))[-1][:130]}" for f in L[:26])); print('second tries',[(f,m(R[f]),m(R[f[:-2]])) for f in R if f.endswith('~2')])
