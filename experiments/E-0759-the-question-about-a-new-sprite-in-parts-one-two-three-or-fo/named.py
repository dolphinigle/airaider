from measure import *
al=lambda v: v if isinstance(v,list) else [v] if v else []
X_=json.load(open(H+'/raw/extras.json')); C=collections.Counter()
for u,c,t,k,a,o,r,w in X_:
    if t=='hit':
        s=al((fields(u)['cells'].get(c) or {}).get('struck')); C[a,'named' if s else 'not named',r]+=1
        if s and a=='bodyhands': print(u,c,s,r,w)
for q in sorted(C): print(q,C[q])
for a in ('all','life'): v=[x for x in X_ if x[2]=='fx' and x[4]==a]; print(a,len(v),sum(x[6] for x in v))
