# Writes docs/design/goods.md, the core goods document, from docs/design/goods.txt (the words) and v5-goods.json (the facts). Run from the experiment folder.
import json
R='../../'; G=json.load(open('mock/v5-goods.json'))['goods']; cap=lambda s:s[0].upper()+s[1:]
T={l.split(' | ')[0]:l.rstrip('\n').split(' | ')[1:] for l in open(R+'docs/design/goods.txt') if not l.startswith('#')}; assert set(T)==set(G)
RO=['','I','II','III','IV']; B={}
for g,x in G.items(): B.setdefault(x['makers'][0][0],[]).append(g)
def uses(x):
    n=[f"{u[1]} ({u[2]})" for u in x['users'] if u[0]=='need']; t=[f"{u[1]} ({u[2]})" for u in x['users'] if u[0]=='toggle']; i=[u[1] for u in x['users'] if u[0]=='item']; m=[u[1] for u in x['users'] if u[0]=='recipe']
    return '; '.join(f'**{k}:** '+', '.join(v) for k,v in (('needs',n),('toggles',t),('quest',i),('made into',m)) if v)
o=open('mock/goods-head.txt').read().rstrip()+'\n'
for b,L in B.items():
    o+=f'\n### {b}\n\n| Good | Tier | Concept | Flavor text | Made from | What it does |\n|---|---|---|---|---|---|\n'
    for g in sorted(L,key=lambda g:G[g]['tier']):
        x=G[g]; o+=f"| **{cap(g)}** | {RO[x['tier']]} | {T[g][0]} | {T[g][1]} | {' or '.join(' + '.join(r) for r in x['makers'][0][2]) or 'gathered'} | {uses(x)} |\n"
open(R+'docs/design/goods.md','w').write(o); print(len(T),'goods,',len(o.encode()),'bytes')
