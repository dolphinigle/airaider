import json,collections
import tally as T
V=T.V; both=json.load(open('both.json')); th={a['file']:c for a,b,c in json.load(open('third.json')) if c}
OUT={'Astar'}; FIX={'Moritaka':'dog'}   # the survey lists Astar with the humans; Moritaka is Inukawa, the dog warrior
ROW=[]
for a,b in both:
    n,v=V[a['file']]; g='Housamo' if a['file'][0]=='h' else 'Live A Hero'
    if n in OUT or a['sex'].startswith('w'): continue
    c=th.get(a['file']); r=c or b or a; body=r['body'].strip()[:5]
    if body!='beast' or (not c and b and a['body']!='beast'): continue
    an=FIX.get(n) or T.an(r); an={'coyote':'wolf','reindeer':'deer'}.get(an,an); ROW.append((g,n,v,an,r['colour'].lower()))
CAT={'tiger','lion','leopard, jaguar, cheetah','snow leopard','black panther','cat, lynx'}
def tab(name,R,k):
    n=collections.Counter(k(r) for r in R); v=collections.Counter(); T0=sum(r[2] for r in R)
    for r in R: v[k(r)]+=r[2]
    print(f'{name}: {len(R)} characters'); [print(f'   {x:26}{c:3} {100*c/len(R):4.0f}% chars {100*v[x]/T0:4.0f}% votes') for x,c in sorted(n.items(),key=lambda t:-v[t[0]])]
# votes as a share of each game's top, so both games weigh the same
M={g:sum(r[2] for r in ROW if r[0]==g) for g in ('Housamo','Live A Hero')}; ROW=[(g,n,v/M[g],a,c) for g,n,v,a,c in ROW]
if __name__=='__main__':
    for g in M: tab(g+' all furry men',[r for r in ROW if r[0]==g],lambda r:r[3])
    tab('CATS both',[r for r in ROW if r[3] in CAT],lambda r:r[3])
    for g in M: tab('CATS '+g,[r for r in ROW if r[3] in CAT and r[0]==g],lambda r:r[3])
    for x in ('tiger','wolf','dragon'): tab(x.upper()+' colours',[r for r in ROW if r[3]==x],lambda r:r[4]); print('    ',[(r[1],r[4]) for r in sorted(ROW,key=lambda r:-r[2]) if r[3]==x])
    tab('CANINES both',[r for r in ROW if r[3] in ('wolf','dog','fox')],lambda r:r[3])
    json.dump(ROW,open('rows.json','w'),ensure_ascii=False)
