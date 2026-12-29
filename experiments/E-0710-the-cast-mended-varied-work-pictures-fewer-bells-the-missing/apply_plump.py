"""Plump = the chubby innkeeper (the designer, 29 December 2026): the 33 women's body words and their splash lines in the tables. python3 -B apply_plump.py [go]"""
import os,sys,json,glob,re
GO=sys.argv[1:]==['go']; ME=os.path.dirname(os.path.abspath(__file__)); EX=os.path.dirname(ME); T=json.load(open(ME+'/body/plump.json'))
src=open(ME+'/body_prompt.py').read(); a=src.index('def soft(t)'); exec(src[a:src.index('for i in ids:')])
g1=lambda p:glob.glob(f'{EX}/{p}')[0]; e64,e07=g1('E-0564-*'),g1('E-0707-*'); n=m=0; seen=set(); TB={i.split('/')[0] for i in T}
def dump(o,f,raw): GO and open(f,'w').write(json.dumps(o,indent=1 if raw.startswith(('[\n ','{\n ')) else 0 if '\n' in raw[:3] else None,ensure_ascii=False)+('\n' if raw.endswith('\n') else ''))
for t in sorted(TB):
    for f in sorted(glob.glob(f'{e64}/tables/{t}/rows/*.json')+glob.glob(f'{e07}/tables/{t}/rows/*.json')):
        raw=open(f).read(); q=json.loads(raw); hit=0
        for x in q:
            i=f"{t}/{x['id']}"
            if i in T: assert x['body']=='plump' and i not in seen,i; x['bodyText']=T[i]; seen.add(i); hit=1
        if hit: dump(q,f,raw)
    for f in sorted(glob.glob(g1('E-0620-*')+f'/{t}-*/batches/*.json'))+glob.glob(f'{e07}/splash/tables/{t}.json'):
        raw=open(f).read(); q=json.loads(raw); hit=0
        for x in (q if isinstance(q,list) else q.values()):
            if not isinstance(x,dict) or f"{t}/{str(x.get('id')).split('/')[-1]}" not in T: continue
            for k,v in x.items():
                if isinstance(v,str):
                    w=soft(v).replace('closed over chest, belly and hips','closed from chest to hips')
                    if re.search(r'heavy-set|round belly|big belly',w): print('LOOK',f[-40:],x['id'],k,w[:160])
                    if w!=v: print(x['id'],k,'|',v[:110],'=>',w[:110]); x[k]=w; hit=1; m+=1
        if hit: dump(q,f,raw)
print('rows',len(seen),'of',len(T),'missing',set(T)-seen,'| splash words',m,'written' if GO else 'dry')
