"""Are the 24 stories of the six new events told already in the whole list? RUN=1 python3 fresh_check.py"""
import collections, json, gentle as g
from warm_twins import vectors, JUDGE
F=[(f"{x['id']}-{c['v']}",c['title'],c['text']) for x in g.rd('table/cruel/fresh.jsonl') for c in x['cards']]
L=[(i,c['title'],c['text']) for i,(e,c) in g.CL.card.items() if g.ev(i) not in g.OPEN and i not in g.T]+[(x['id'],x['title'],x['text']) for x in g.rd(g.OUTF)]+F; V=vectors(L); b=len(L)-len(F); inv=collections.defaultdict(list); [inv[w].append((j,x)) for j,v in enumerate(V) for w,x in v.items()]; P=[]
for k,(i,t,q) in enumerate(F):
    s=collections.Counter(); [s.update({j:x*y}) for w,x in V[b+k].items() for j,y in inv[w]]; P.append(f"NEW {k}. {t}: {q}\n"+'\n'.join(f'   {L[j][0]} {L[j][1]}: {L[j][2]}' for j,z in s.most_common(9) if z>.2 and L[j][0].split('-')[0]!=i.split('-')[0]))
for x in g.lines(g.ask('You are an honest reader of a fantasy game. Answer only with JSON lines.',JUDGE+'\n\n'.join(P),'medium',writes=False)[0]): print(F[x['id']],x,[q for a,t,q in L if a==x.get('as')])
