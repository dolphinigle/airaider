"""to_game.py: the first winter's 14 events in the game's form -> rows.jsonl, texts.json; its 56 pictures -> airaider-events/pics (never over a file that is there)"""
import json,os,re,sys
from concurrent.futures import ThreadPoolExecutor as TP
from PIL import Image
X=os.path.dirname(os.path.abspath(__file__)); W='/mnt/work/airaider/airaider-data/first-winter/'; sys.path.insert(0,W); sys.dont_write_bytecode=True
src=open(W+'page.py').read(); ns={}; i=src.index('T=['); exec(src[i:src.index('\n]',i)+2],ns); T=ns['T']
from more import M,FIRST
E='/mnt/work/airaider/airaider-data/event-mend/raw/pics/'; P='/mnt/work/airaider/airaider-events/pics/'; ref=Image.open(P+'e8455-1.webp').size
crowd={1:'men',2:'women',3:'both',4:'both'}; rows=[]; texts={}; jobs=[]
tok=lambda s:re.sub(r'\b([Tt]he|[Yy]our|[Oo]ur) Market\b',r'\1 {building/market}',re.sub(r'\b([Tt]he|[Yy]our|[Oo]ur) Farm\b',r'\1 {building/farm}',s))
for n,t in enumerate(T):
    k=t[0].lower(); key=f'e{8456+n}'; g=t[4].split()[-1]; gold=k=='wasteland'
    V=sorted([(FIRST[k],t[1],t[2],t[3])]+[(m[1],f'winter-{k}-{m[1]}',m[2],m[3]) for m in M if m[0]==k]); assert [v[0] for v in V]==[1,2,3,4]
    rows.append({'key':key,'comes':'queued','star':2,'side':'good','when':[{'LandIs':{'kind':k}}],'after':[{'Told':{'fact':'SeasonTurned','season':'winter','year':1}}],'does':[{'MovesGold':{'way':'up'}}] if gold else [{'Gain':{'what':{g:1000}}}],'stories':[{'crowd':crowd[v[0]],'poses':{'all':'surprised' if v[0]%2 else 'celebrate'}} for v in V],'remark':{'moment':'paper/gold-came-in' if gold else 'paper/goods-came-in'}})
    texts[key]=[[v[2],tok(v[3])] for v in V]
    for v in V: assert '{building/farm}' in tok(v[3]) and '{building/market}' in tok(v[3]),v; jobs.append((E+v[1]+'.png',P+f'{key}-{v[0]}.webp'))
def one(j):
    if os.path.exists(j[1]): return
    i=Image.open(j[0]).convert('RGB'); (i if i.size==ref else i.resize(ref,Image.LANCZOS)).save(j[1],quality=95)
with TP(3) as p: list(p.map(one,jobs))
open(X+'/rows.jsonl','w').write('\n'.join(json.dumps(r,ensure_ascii=False) for r in rows)+'\n'); json.dump(texts,open(X+'/texts.json','w'),ensure_ascii=False,indent=1)
t=[s[0] for v in texts.values() for s in v]; print(len(rows),len(jobs),ref,'same titles:',len(t)-len(set(t))); print(json.dumps(rows[0])); print([list(r['does'][0].values())[0] for r in rows])
