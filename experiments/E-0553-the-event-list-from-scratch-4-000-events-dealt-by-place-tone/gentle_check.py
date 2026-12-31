"""Did the new stories change anything else in the final list? python3 gentle_check.py BACKUP_FOLDER"""
import collections, json, sys
S=sys.argv[1]+'/'; rd=lambda p:{e['id']:e for l in open(p) for e in [json.loads(l)]}
J=json.load(open('table/cruel/changes.json')); new=set(J['new']); OPEN=set('e0917 e3552 e4329 e4397 e4484 e5259'.split()); nb=set(J['anybody']); W={'n0062'}|OPEN; E6=set('e2356 e2652 e3190 e4450 e4528 e6142'.split()); live=set(); T=[]; exp=lambda i: i in new or i.rsplit('-',1)[0] in W or i in nb or i=='e2450-4'
c=lambda D:{f"{e['id']}-{x.get('v') or k}":x for e in D.values() for k,x in enumerate(e.get('cards') or [],1)}
for f in ('four','one','fame'):
    a,b=rd(S+f+'.jsonl'),rd(f'table/final/{f}.jsonl'); A,B=c(a),c(b); live|=set(B); T+=[x['title'] for x in B.values() if 'new' in x]; st=lambda x:(x['title'],x['text'],x.get('who'),x.get('sprites')); ch={i for i in A.keys()&B.keys() if st(A[i])!=st(B[i])}; add=B.keys()-A.keys()
    print(f,'events',len(a),'->',len(b),'| stories',len(A),'->',len(B),'| changed',len(ch),'added',len(add),'lost',len(A.keys()-B.keys()),'| UNEXPECTED',[i for i in ch|add|(A.keys()-B.keys()) if not exp(i)][:9],[i for i in a.keys()&b.keys() if i not in OPEN|E6 and any(a[i].get(k)!=b[i].get(k) for k in ('needs','when','effect','does','star','side','slot','kind','cat','row'))][:9],'order kept',[i for i in b if i in a]==[i for i in a if i in b], 'new events', sorted(b.keys()-a.keys()))
b=rd('table/final/four.jsonl'); print('of the 400 missing',sorted(new-live),'| events short of four',[e['id'] for e in b.values() if len(e['cards'])!=4][:9],'| titles twice',[t for t,n in collections.Counter(T).items() if n>1])
R=[e for e in b.values() if e.get('slot')=='random']; th=lambda e:any(w.get('is')=='thrall' and w['t']=='kind' or w['t'] in('disposition','have_thralls','many_thralls') for w in e['when']); print('random',len(R),'needs a thrall',sum(map(th,R)),round(100*sum(map(th,R))/len(R),1),'%')
