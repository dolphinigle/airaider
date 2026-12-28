"""The new bodies and the 20 mature women into the tables (the designer, 2026-12-29: "yup looks excellent now."). ROUND=body python3 -B apply_bodies.py dry | go
rows E-0564 / E-0707, splash lines E-0614/0619/0620 / E-0707, sprite lines E-0646 mended.json (then merge46.py) / E-0707 sprites/mend.json; new people appended; art-concepts.json for the gate."""
import os,sys; ARG0=sys.argv[1:]; os.environ['ROUND']='body'; sys.argv=['x','none']
from body_rows import *
GO=ARG0[:1]==['go']; EX=os.path.dirname(ROOT); g1=lambda p:glob.glob(f'{EX}/{p}')[0]; e64,e07,e46=g1('E-0564-*'),g1('E-0707-*'),g1('E-0646-*'); FIN=J(ME+'/final.json'); F,L=FIN['change'],FIN['label']
def dump(o,f,raw): GO and open(f,'w').write(json.dumps(o,indent=1 if raw.startswith(('[\n ','{\n ')) else 0 if '\n' in raw[:3] else None,ensure_ascii=False)+('\n' if raw.endswith('\n') else ''))
TB=sorted({i.split('/')[0] for i in KEY}); rowf={t:sorted(glob.glob(f'{e64}/tables/{t}/rows/*.json')+glob.glob(f'{e07}/tables/{t}/rows/*.json')) for t in TB}
splf={t:(glob.glob(g1('E-0614-*')+'/batches/*.json')+glob.glob(g1('E-0619-*')+'/batches/*.json') if t=='wolfkin-man' else sorted(glob.glob(g1('E-0620-*')+f'/{t}-*/batches/*.json')))+glob.glob(f'{e07}/splash/tables/{t}.json') for t in TB}
def put(N,files,only=None):
    seen=collections.Counter()
    for t in TB:
        for f in files[t]:
            raw=open(f).read(); q=json.loads(raw); hit=False
            for k,x in enumerate(q):
                i=f"{t}/{x['id']}"
                if i in N: q[k]={**x,**{a:b for a,b in N[i].items() if a!='id' and (a in x or a in('body','bulge'))}}; hit=True; seen[i]+=1
            if hit: dump(q,f,raw)
    return seen
NR={i:{k:v for k,v in x['row'].items() if k not in('group','poses','id','kind','job')} for i,x in F.items()}; NR.update({i:{'body':b} for i,b in L.items()})
a=put(NR,rowf); print('rows',len(NR),'found',len(a),'twice',[i for i,n in a.items() if n>1][:5],'missing',sorted(set(NR)-set(a))[:5])
NS={i:{k:x['splash'][k] for k in set(x['changed']['splash'])|{'faces','res'} if k in x['splash']} for i,x in F.items() if x['splash']}; b=put(NS,splf); print('splash lines',len(NS),'found',len(b),'missing',sorted(set(NS)-set(b))[:5])
Z=J(e46+'/mended.json'); mf=e07+'/sprites/mend.json'; m=J(mf); c=collections.Counter()
for i,x in F.items():
    v={k:x['sprites'][k] for k in x['changed']['sprites']}
    if not v: c['no lines']+=1; continue
    if ('O',i) in A: Z['art'][i]={**Z['art'].get(i,{}),**v}; c['O']+=1
    elif ('N',i) in A: m.setdefault(i,{}).update(v); c['N']+=1
    else: j=i.replace('melee-natural-or-beast','natural-weapons'); assert ('N',j) in A,i; m.setdefault(j,{}).update(v); c['N renamed']+=1
print('sprite lines',dict(c))
# the 20 new women
PL=J(ROOT+'/mature20/plan.json'); RW=J(ROOT+'/mature20/rows/new.json'); SP={i:x for f in glob.glob(ROOT+'/mature20/splash/*.json') for i,x in J(f).items()}; LN={x['id']:x for f in glob.glob(ROOT+'/mature20/lines/*.json') for x in J(f)}; CN={x['id']:x for f in glob.glob(ROOT+'/mature20/concept/*.json') for x in J(f)}; new07=[]
for p in PL:
    i=p['id']; t,r=i.split('/'); n=int(r.rsplit('-',1)[1]); pre=r.rsplit('-',1)[0]; f=next((f for f in rowf[t] if any(x['id'].rsplit('-',1)[0]==pre for x in J(f)))); raw=open(f).read(); q=json.loads(raw); old=next(x for x in q if x['id'].rsplit('-',1)[0]==pre); is07='/E-0707-' in f; assert r not in {x['id'] for x in q} and max(int(x['id'].rsplit('-',1)[1]) for x in q if x['id'].rsplit('-',1)[0]==pre)==n-1,(i,f)
    y={k:RW[i].get(k,'none' if k=='bulge' else '') for k in old if k not in('lowerGarment','poses')}; y['id']=r; lost=set(RW[i])-set(y)-{'group','poses'}; assert not lost,(i,lost); q.append(y); dump(q,f,raw)
    for f in splf[t]:
        raw=open(f).read(); q=json.loads(raw); o=next((x for x in q if x['id'].split('/')[-1].rsplit('-',1)[0]==pre),None)
        if o: q.append({**{k:SP[i].get(k,'') for k in o},'id':r}); dump(q,f,raw); break
    else: raise SystemExit('no splash file '+i)
    if is07: new07.append(i)
    else:
        f=f'{e46}/table/{t}.json'; raw=open(f).read(); q=json.loads(raw); k=max(k for k,x in enumerate(q) if x['id'].rsplit('-',1)[0]==pre); ko,ka=q[k]['concept'],q[k]['art']; q.insert(k+1,{'id':r,'concept':{x:CN[i].get(x,'') for x in ko},'art':{x:LN[i].get(x,'') for x in ka}}); print('  empty',i,[x for x in ka if not LN[i].get(x)],[x for x in ko if not CN[i].get(x)]) if any(not LN[i].get(x) for x in ka if x not in('other','swing','grip')) else None; GO and json.dump(q,open(f,'w'),indent=1,ensure_ascii=False)
print('new combat thralls',new07)
if GO:
    json.dump({k:dict(sorted(v.items())) for k,v in Z.items()},open(e46+'/mended.json','w'),indent=0,ensure_ascii=False); json.dump(m,open(mf,'w'),indent=1,ensure_ascii=False)
    for d,X in(('art',LN),('concept',CN)): json.dump([X[i] for i in new07],open(f'{e07}/sprites/{d}/mature-0.json','w'),indent=1,ensure_ascii=False)
f=ROOT+'/art-concepts.json'; q={x['id']:x for x in J(f)}
for i in [*F,*RW]:
    w=F[i]['row'] if i in F else RW[i]; s=F[i]['splash'] if i in F else SP[i]
    if s: q[i.replace('/','~')]={'id':i.replace('/','~'),'concept':w['twist'],'artConcept':(s['pose'].rstrip('.')+'. '+s['place'].rstrip('.')+'.')}
GO and json.dump(list(q.values()),open(f,'w'),indent=1,ensure_ascii=False); print('art concepts',len(q))
