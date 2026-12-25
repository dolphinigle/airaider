from merge import *
import glob,sys,time
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,'.'); from llm import ask,lines
import read as RD
both={i for i in R if not step(T[i][0]) and pair(i)==('rewrite','rewrite')}
RW=both-{'e3890-1','e2615-1','e2615-2','e5288-1'}|{'e0853-2','e1636-2','e2355-2','e4701-4'}
SR={i for i in R if step(T[i][0]) and 'rewrite' in pair(i) and 'ok' not in pair(i)}
cy={f"{e['id']}-{i}" for e in F+O if 'Captive Yard' in link(e) and not step(e) for i in range(1,len(e['cards'])+1)}
RW=RW-cy|{'e0364-2','e4679-3'}
W={i for i in R if not step(T[i][0]) and i not in RW and 'oonshine is no longer' not in str(R[i])}-cy|{'e2247-2','n0130-1'}
A={}
for f in sorted(glob.glob('table/art/**/*.jsonl',recursive=True)):
    for l in open(f):
        try:r=json.loads(l)
        except: continue
        if isinstance(r,dict) and 'place' in r and 'id' in r: A[r['id']]=r
D=json.load(open('table/art/drawn.json')); idn={l.split(' | ')[0]:l.strip() for l in open(glob.glob('../E-0648*/identity.txt')[0]) if ' | ' in l and l[0]!='#'}
J=C.defaultdict(list); EV={}
for e in F+O+P:
    L=link(e);cs=cards(e);N=set()
    for c in cs: N|=named(c['text'])|(named(c['title'])&L)
    if not (L or N): continue
    b=sorted(L or N,key=len)[-1]
    for i,c in enumerate(cs,1):
        k=f"{e['id']}-{i}"
        if k in D: J[b].append((k,e,c)); EV[k]=e
SYS='''A fantasy RPG has one painted picture for each event. Its buildings were renamed and some changed. You decide from each picture's plan whether the picture can still be used with the event. No building name is written in any picture, so a new name alone never matters, nor does how rich or simple the room looks, nor small furniture.
- "keep": the scene still fits the story and the building's new idea at a glance (also when it plays somewhere else than in the building).
- "redraw": the picture clearly shows something the building no longer is or that the story will no longer tell: another kind of place (a tower top for a study, a courtyard for an indoor hall), an action that is gone.
- "look": it depends on what was really painted.
A story marked NEW STORY gets a new moment, so its picture is "redraw", unless the scene is so general that a new story at this building could easily be written to it (say so in why). A story marked FEW WORDS keeps its moment.
One JSON line for EVERY picture, nothing else: {"id":"e0001-2","v":"keep|redraw|look","why":"at most 14 words, empty for keep"}'''
def job(b):
    f=f"{os.environ['OUT']}/{b.replace(' ','-')}.json"
    if os.path.exists(f): return b,'kept'
    q=f"Building: before {b}; now {V6[b][0]} (small, levels 1 to 3), then {V6[b][1]} (level 4 up).\n{RD.EXTRA.get(b,'')}\nIts new idea (life | what people do | - | the one thing only it has | shape | not to be confused with): {idn.get(b,'')}\nIts rooms:\n"+'\n'.join(RD.rooms[V6[b][0]])+'\n\nThe pictures:\n'
    for k,e,c in J[b]:
        m='NEW STORY ('+list(R[k].values())[0][0][3]+')' if k in RW|SR and k in R else 'FEW WORDS ('+list(R[k].values())[0][0][3]+')' if k in W and k in R else 'story stays'
        a=A[k]; q+=f"{k} [{m}] Story: {c['text']} || Picture: place: {a['place']}; people: {', '.join(p[0] for p in a['people'])}; hour: {a['hour']}; view: {a['view']}\n"
    r,_=ask(SYS,q,'medium',100,writes=False); L=[x for x in lines(r) if 'id' in x]; json.dump(L,open(f,'w'),ensure_ascii=False,indent=0); return b,len(J[b]),len(L)
if __name__=='__main__':
    os.makedirs(os.environ['OUT'],exist_ok=True)
    with ThreadPoolExecutor(8) as ex:
        for r in ex.map(job,sorted(J,key=lambda b:-len(J[b]))):
            if r[1]!='kept' and r[1]!=r[2]: print('SHORT',r,flush=True)
    print('done',len(J),sum(map(len,J.values())))
