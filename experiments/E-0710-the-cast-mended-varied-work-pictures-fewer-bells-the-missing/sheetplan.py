"""The table as it stands: overused poses, and who has no sheet yet. ROUND=x python3 -B sheetplan.py -> raw/plan.json"""
import re,sys,json,os,glob,collections
sys.argv=['x']; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from work_all import R,A,drawn,load
from census import kind
import cast
PO=load('poses710',HERE+'/poses.py'); n=len([k for k in A])
P=PO.POSE+['a','b']
def share(p,F): x=re.compile(p,re.I); return round(100*sum(any(x.search(str(A[k].get(f) or '')) for f in F) for k in A)/n,1)
for w,(p,F,g) in {**PO.RULE,'a pillory or stocks at work':(r'\b(?:pillor\w+|stocks)\b',('a','b'),1),'a bell':(PO.RULE['a bell'][0],P+['windup','attack'],2.3)}.items(): print(f'{w:30} {share(p,F):5}%  goal {g}')
pic=lambda i:os.path.exists(f"{HERE}/raw/pics/{i.replace('/','~')}.png") or os.path.exists(f"/mnt/work/airaider-splash-v6/pics/{i}.webp")
V='/mnt/work/airaider-splash-v6/pics'; W=set(json.load(open(HERE+'/redraw.json'))['sheet_waits_for_splash']); again=set(json.load(open(HERE+'/redraw.json'))['sheet_again'])|set(json.load(open(HERE+'/raw/again2.json')))
o=collections.defaultdict(list); C=collections.Counter()
for k in R:
    i=k[1]
    if k not in A: C[kind(k),'no lines (shapeshifters)']+=1; continue
    new=os.path.exists(f"{HERE}/raw/pics/sheet-{i.replace('/','~')}.png")
    if drawn(k) and (i not in again or new): s='sheet drawn'
    elif new: s='sheet drawn'
    elif pic(i) or (k[0]=='O' and i not in W and any(os.path.exists(f'{V}/{i}.{e}') for e in('png','webp'))) or (k[0]=='N' and cast.splashed(k)): s='sheet to draw, splash ready'; o['ready'].append(i)
    else: s='splash to draw first'; o['splash'].append(i)
    C[kind(k),s]+=1
print(n); [print(k,v) for k,v in sorted(C.items())]; json.dump(o,open(HERE+'/raw/plan.json','w'))
