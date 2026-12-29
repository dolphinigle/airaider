"""The faulty old pictures out of the cast (the designer: "no faulty pictures no"): the eight men whose picture had a fault; their mended selves came in with late_add.py. Rows leave E-0564, E-0620 and E-0646 (kept whole in body/late-out.json), pictures and sheets move to raw/out. northerner-man/weapon-and-shield-2 stays: his faulty file was never put in place. Runs once: python3 -B late_out.py"""
import json,glob,os,re,shutil
g=lambda p:glob.glob('../'+p)[0]; M=json.load(open('body/late-add.json')); OUT=[o for o in M.values() if o!='northerner-man/weapon-and-shield-2']; K={}; os.makedirs('raw/out',exist_ok=True); assert not os.path.exists('body/late-out.json'),'done already'
def dump(o,f,raw): open(f,'w').write(json.dumps(o,indent=1 if raw.startswith(('[\n ','{\n ')) else 0 if '\n' in raw[:3] else None,ensure_ascii=False)+('\n' if raw.endswith('\n') else ''))
def cut(f,k):
    raw=open(f).read(); q=json.loads(raw); x=[y for y in q if y.get('id')==k]; assert len(x)==1,(f,k,len(x)); q.remove(x[0]); dump(q,f,raw); return x[0]
for i in OUT:
    t,k=i.split('/'); grp=re.sub(r'-\d+$','',k); f2=next(f for f in glob.glob(g('E-0620-*')+f"/{t}-{'thrall' if grp.startswith('thrall-') else 'merc'}/batches/*.json") if any(y.get('id')==k for y in json.load(open(f))))
    K[i]={'person':cut(g('E-0564-*')+f'/tables/{t}/rows/{grp}.json',k),'splash':cut(f2,k),'sprites':cut(g('E-0646-*')+f'/table/{t}.json',k),'now':next(n for n,o in M.items() if o==i)}
    n=i.replace('/','~')
    for p in (f'{n}.png',f'sheet-{n}.png'):
        if os.path.exists('raw/pics/'+p): os.rename('raw/pics/'+p,'raw/out/'+p)
json.dump(K,open('body/late-out.json','w'),indent=1,ensure_ascii=False)
f=g('E-0564-*')+'/unit_table.py'; t=open(f).read(); m=re.search(r'^ADDED = (\{.*?\})(  # .*?)$',t,re.M); d=eval(m[1])
for i in OUT: d.pop((i.split('/')[0],re.sub(r'-\d+$','',i.split('/')[1])),None)
open(f,'w').write(t[:m.start()]+'ADDED = '+repr(d)+m[2].replace('nine heavy men, E-0710 late_add.py','one heavy man, E-0710 late_add.py; eight more took the place of faulty ones, late_out.py')+t[m.end():]); print(len(OUT),'out',list(K))
