import json,glob,difflib
from collections import Counter
L=[(f.split('/')[1],x) for f in sorted(glob.glob('tables/*/final-fix.json')) for x in json.load(open(f))]
print(len(L),'asked',sum(bool(x['changed']) for _,x in L),'changed',Counter(k for _,x in L for k in x['changed']))
for t,x in L:
    for k,(a,b) in x['changed'].items():
        if k=='palette': print(t,x['id'],'PALETTE',a,b); continue
        A,B=a.split(),b.split(); d=[(' '.join(A[i:j]),' '.join(B[m:n])) for o,i,j,m,n in difflib.SequenceMatcher(None,A,B,autojunk=False).get_opcodes() if o!='equal']
        print(t,x['id'],k,'; '.join(f'[{p}] -> [{q}]' for p,q in d)[:250])
