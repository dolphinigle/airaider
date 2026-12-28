"""docs/design/backgrounds.md from defs.txt and the map: python3 backgrounds/doc.py (the words above the first table are kept, only their numbers change by hand)"""
import json,collections,os
H=os.path.dirname(os.path.abspath(__file__)); p=H+'/../../../docs/design/backgrounds.md'; T=[l.strip().split('|') for l in open(H+'/defs.txt') if l.strip()]; D=json.load(open(H+'/map.json')); C=collections.Counter((b,'/thrall-' in i) for i,b in D.items()); assert set(D.values())<={t[1] for t in T}
K=collections.defaultdict(list); [K[k].append(t[1]) for t in T for k in t[4].split(', ')]; assert len(K)==21; low=min(map(len,K.values()))
s=open(p).read(); s=s[:s.index('\n## How many backgrounds suit each skill')]
s+=f'\n## How many backgrounds suit each skill\n\nAll 21 skills are covered, each by at least {low}. A background is counted under each skill it suits.\n\n| Skill | Backgrounds | Which |\n|---|---|---|\n'+''.join(f'| {k} | {len(L)} | {", ".join(L)} |\n' for k,L in sorted(K.items(),key=lambda x:(-len(x[1]),x[0])))
g0=''
for g,b,w,c,k in T:
    if g!=g0: s+=f'\n## {g}\n\n| Background | Who they are | Covers | Suits | Mercs | Thralls |\n|---|---|---|---|---|---|\n'; g0=g
    s+=f"| **{b}** | {w} | {c} | {k} | {C[b,False]} | {C[b,True]} |\n"
open(p,'w').write(s); print(len(T),low,{k:len(L) for k,L in K.items() if k in('Melee','Intimidation','Ranged','Survival')},C['Outlaw',False],C['Outlaw',True])
