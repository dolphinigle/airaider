"""Haiku looks at each picture as it comes in (story, enlarged quarters, ears) -> raw/epithets2/looks.jsonl. PICS=raw/epithets2/ python3 epithets2_look.py ID.."""
import os,sys,json,time
sys.path.insert(0,'.')
import tiers8_look as K
from concurrent.futures import ThreadPoolExecutor
def f(i):
    p=f'raw/epithets2/pics/{i}.png'; t=time.time()
    while not (os.path.exists(p) and time.time()-os.path.getmtime(p)>4):
        if time.time()-t>520: return i,None
        time.sleep(4)
    return i,dict(story=K.story(i),zoom=K.Z.zoom(i),ears=K.Z.ears(i))
with ThreadPoolExecutor(5) as ex:
    for i,r in ex.map(f,sys.argv[1:]):
        open('raw/epithets2/looks.jsonl','a').write(json.dumps(dict(id=i,**(r or {})),ensure_ascii=False)+'\n')
        if not r: print(i,'NO PICTURE'); continue
        s,z,e=(r[k] or {} for k in('story','zoom','ears')); print(i,s.get('serious'),s.get('faults'),'|',s.get('see'),'|',{k:v for k,v in z.items() if v},'|',[(h['who'],h.get('missing_place')) for h in e.get('heads',[]) if h.get('left')!=h.get('right')],flush=True)
