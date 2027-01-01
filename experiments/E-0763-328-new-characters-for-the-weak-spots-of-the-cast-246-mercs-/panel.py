"""The whole pointed look over sheets drawn again (or any): python3 -B panel.py ID..   child (1, 6, 8), women bare (5), captives res (1, 8); prints who fails: child in 2 of 3, a bare one, or no restraint in either"""
import sys,os,re; A=sys.argv[1:]; sys.argv=sys.argv[:1]; import second as Q, sprites as S; from concurrent.futures import ThreadPoolExecutor as X; import childs
J=[(n,c,k) for n in A for c,k in [(1,'child'),(6,'child'),(8,'child')]+[(5,'bare')]*('-woman~' in n)+[(1,'res'),(8,'res')]*bool('~thrall-' in n and S.T.get(n.split('@')[0].replace('~','/'))[1]['res'])]; R={}
last=lambda a:(re.findall(r'\b(FINE|FAULT|HIDDEN)\b',a) or ['?'])[-1]
with X(4) as ex, open(Q.H+'/raw/look/second.txt','a') as o:
    for n,c,k,a in ex.map(Q.go,J): o.write(f'## {n} {c} {k}\n{a}\n'); o.flush(); R.setdefault(n,{}).setdefault(k,[]).append((c,childs.child(a) if k=='child' else last(a),' '.join(a.split())[-230:]))
for n,r in R.items():
    bad=[]; c=sum(x[1] for x in r['child']); c>1 and bad.append(f'child {c} of 3')
    if r.get('bare') and r['bare'][0][1]!='FINE': bad.append('bare: '+r['bare'][0][2])
    if r.get('res') and all(x[1]=='FAULT' for x in r['res']): bad.append('no restraint: '+r['res'][0][2])
    print('FAULT' if bad else 'ok   ',n,f'child {c}','| '.join(bad))
