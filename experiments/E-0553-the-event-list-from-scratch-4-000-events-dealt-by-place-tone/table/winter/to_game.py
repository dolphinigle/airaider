"""to_game.py: the first winter's and the first spring's 14 events each in the game's form -> rows.jsonl, texts.json; their 112 pictures -> airaider-events/pics (never over a file that is there)"""
import json,os,re,sys
from concurrent.futures import ThreadPoolExecutor as TP
from PIL import Image
X=os.path.dirname(os.path.abspath(__file__)); W='/mnt/work/airaider/airaider-data/first-winter/'; sys.path.insert(0,W); sys.dont_write_bytecode=True
src=open(W+'page.py').read(); ns={}; i=src.index('T=['); exec(src[i:src.index('\n]',i)+2],ns); T=ns['T']
from more import M,FIRST
E='/mnt/work/airaider/airaider-data/event-mend/raw/pics/'; P='/mnt/work/airaider/airaider-events/pics/'; ref=Image.open(P+'e8455-1.webp').size
crowd={1:'men',2:'women',3:'both',4:'both'}; rows=[]; texts={}; jobs=[]
from spring import SP
from spring_more import SM,SFIRST
tok=lambda s:re.sub(r'\b([Tt]he|[Yy]our|[Oo]ur) Market\b',r'\1 {building/market}',re.sub(r'\b([Tt]he|[Yy]our|[Oo]ur) Farm\b',r'\1 {building/farm}',re.sub(r'\b([Tt]he) Work Yard\b',r'\1 {building/work-yard}',s)))
WHAT={'The Farm':({'MovesOutput':{'of':'farm','way':'up'}},'paper/building-does-well'),'The Work':({'MovesOutput':{'of':'work-yard','way':'up'}},'paper/building-does-well'),'Morale u':({'MovesMorale':{'of':'everybody','way':'up'}},'paper/everybody-is-in-a-good-mood'),'Everybod':({'MovesWork':{'of':'everybody','way':'up'}},'paper/whole-group-works-better'),'This wee':({'MovesQuestPay':{'way':'up'}},'paper/quests-pay-better')}
def season(name,first,T,M,FIRST,year,does):
    for n,t in enumerate(T):
        k=t[0].lower(); key=f'e{first+n}'; do,says=does(k,t[4])
        V=sorted([(FIRST[k],f'{name}-{k}' if name=='winter' else f'{name}-{k}-{FIRST[k]}',t[2],t[3])]+[(m[1],f'{name}-{k}-{m[1]}',m[2],m[3]) for m in M if m[0]==k]); assert [v[0] for v in V]==[1,2,3,4]
        rows.append({'key':key,'comes':'queued','star':2,'side':'good','when':[{'LandIs':{'kind':k}}]+([{'BuildingStands':{'building':do['MovesOutput']['of']}}] if 'MovesOutput' in do else []),'after':[{'Told':{'fact':'SeasonTurned','season':name,'year':year}}],'does':[do],'stories':[{'crowd':crowd[v[0]],'poses':{'all':'surprised' if name=='winter' and v[0]%2 else 'celebrate'}} for v in V],'remark':{'moment':says}})
        texts[key]=[[v[2],tok(v[3])] for v in V]
        for v in V: assert name=='spring' or '{building/farm}' in tok(v[3]) and '{building/market}' in tok(v[3]),v; jobs.append((E+v[1]+'.png',P+f'{key}-{v[0]}.webp'))
def gift(k,g): return ({'MovesGold':{'way':'up'}},'paper/gold-came-in') if k=='wasteland' else ({'Gain':{'what':{g.split()[-1]:1000}}},'paper/goods-came-in')
season('winter',8456,T,M,FIRST,1,gift); season('spring',8470,SP,SM,SFIRST,2,lambda k,g:WHAT[g[:8]])
def one(j):
    if os.path.exists(j[1]): return
    i=Image.open(j[0]).convert('RGB'); (i if i.size==ref else i.resize(ref,Image.LANCZOS)).save(j[1],quality=95)
with TP(3) as p: list(p.map(one,jobs))
open(X+'/rows.jsonl','w').write('\n'.join(json.dumps(r,ensure_ascii=False) for r in rows)+'\n'); json.dump(texts,open(X+'/texts.json','w'),ensure_ascii=False,indent=1)
t=[s[0] for v in texts.values() for s in v]; print(len(rows),len(jobs),ref,'same titles:',len(t)-len(set(t))); print(json.dumps(rows[0])); print([r['does'][0] for r in rows[14:]])
