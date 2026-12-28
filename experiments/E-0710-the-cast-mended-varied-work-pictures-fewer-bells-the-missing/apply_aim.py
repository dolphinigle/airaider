"""The new pictures without a target (aim/work) into the tables: E-0646 table + mended.json, E-0707 sprites/mend.json; sheets already drawn go to raw/old and are listed in raw/again2.json. Run again without harm."""
import json,glob,os,shutil
H=os.path.dirname(os.path.abspath(__file__)); EX=os.path.dirname(H); g1=lambda p:glob.glob(f'{EX}/{p}')[0]; D={}
for f in sorted(glob.glob(H+'/aim/work/*.json')):
    raw=open(f).read(); s=raw.replace('tired pupil','tired trainee').replace("the pupil's","the trainee's").replace('the pupil ','the trainee ').replace('"pupil"','"trainee"').replace('wide trumpet bell','wide trumpet mouth')
    if s!=raw: open(f,'w').write(s)
    for x in json.loads(s): D[x['id']]=x
n=0; M=json.load(open(g1('E-0646-*')+'/mended.json')); seen=set()
for f in glob.glob(g1('E-0646-*')+'/table/*.json'):
    t=os.path.basename(f)[:-5]; q=json.load(open(f)); hit=False
    for x in q:
        i=t+'/'+x['id']
        if i in D: v={k:D[i].get(k) or '' for k in('a','b','other')}; x['art'].update(v); x['concept']['work']=D[i]['work']; M['art'][i]={**M['art'].get(i,{}),**v}; M['concept'][i]={**M['concept'].get(i,{}),'work':D[i]['work']}; hit=True; seen.add(i)
    if hit: json.dump(q,open(f,'w'),indent=1,ensure_ascii=False)
json.dump({k:dict(sorted(v.items())) for k,v in M.items()},open(g1('E-0646-*')+'/mended.json','w'),indent=0,ensure_ascii=False)
f=g1('E-0707-*')+'/sprites/mend.json'; m=json.load(open(f)); N=[i for i in D if i not in seen]
for i in N: m.setdefault(i,{}).update({k:D[i].get(k) or '' for k in('a','b','other')})
json.dump(m,open(f,'w'),indent=1,ensure_ascii=False)
ag=set(json.load(open(H+'/raw/again2.json'))) if os.path.exists(H+'/raw/again2.json') else set()
if not ag:
    for i in D:
        p=f"{H}/raw/pics/sheet-{i.replace('/','~')}.png"
        if os.path.exists(p): shutil.move(p,f"{H}/raw/old/sheet-{i.replace('/','~')}-target.png"); n+=1
    json.dump(sorted(D),open(H+'/raw/again2.json','w'))
print('merc and thrall rows',len(seen),'combat thralls',len(N),'sheets set aside',n)
