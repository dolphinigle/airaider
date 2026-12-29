"""The ninth old man out too (the designer, 30 December 2026: "yes old picture go"), and the first drawings of all nine out of the final splash folder, to replaced/E-0710-out. Rows kept in body/late-out.json. Runs once, after late_out.py: python3 -B late_out2.py"""
import json,glob,os,re
g=lambda p:glob.glob('../'+p)[0]; i='northerner-man/weapon-and-shield-2'; t,k=i.split('/'); K=json.load(open('body/late-out.json')); assert i not in K and len(K)==8,'done already'
def cut(f):
    raw=open(f).read(); q=json.loads(raw); x=[y for y in q if y.get('id')==k]; assert len(x)==1,(f,len(x)); q.remove(x[0])
    open(f,'w').write(json.dumps(q,indent=1 if raw.startswith(('[\n ','{\n ')) else 0 if '\n' in raw[:3] else None,ensure_ascii=False)+('\n' if raw.endswith('\n') else '')); return x[0]
f2=next(f for f in glob.glob(g('E-0620-*')+f'/{t}-merc/batches/*.json') if any(y.get('id')==k for y in json.load(open(f))))
K[i]={'person':cut(g('E-0564-*')+f'/tables/{t}/rows/weapon-and-shield.json'),'splash':cut(f2),'sprites':cut(g('E-0646-*')+f'/table/{t}.json'),'now':'northerner-man/weapon-and-shield-5'}
n=i.replace('/','~')
for p in (f'late-{n}.png',f'sheet-{n}.png'):
    if os.path.exists('raw/pics/'+p): os.rename('raw/pics/'+p,'raw/out/'+p)
V='/mnt/work/airaider/airaider-splash-v6/'; M=json.load(open(V+'merged.json')); c=0
for o in K:
    for d,e in (('pics','png'),('keyed','webp'),('prompts','txt')):
        a=f'{V}{d}/{o}.{e}'; b=f'{V}replaced/E-0710-out/{d}/{o}.{e}'; assert os.path.exists(a) and not os.path.exists(b),a
        os.makedirs(os.path.dirname(b),exist_ok=True); os.rename(a,b); c+=1
    K[o]['merged']=M.pop(o,None)
raw=open(V+'merged.json').read(); open(V+'merged.json','w').write(json.dumps(M,indent=1 if raw[1]=='\n' else None,ensure_ascii=False))
json.dump(K,open('body/late-out.json','w'),indent=1,ensure_ascii=False)
f=g('E-0564-*')+'/unit_table.py'; s=open(f).read(); a=", ('northerner-man', 'weapon-and-shield'): 1}"; assert s.count(a)==1; s=s.replace(a,'}')
b='one heavy man, E-0710 late_add.py; eight more took the place of faulty ones, late_out.py'; assert s.count(b)==1; open(f,'w').write(s.replace(b,'nine heavy men took the place of faulty ones, E-0710 late_add.py, late_out.py, late_out2.py')); print('moved',c,'merged.json',len(M),'out',len(K))
