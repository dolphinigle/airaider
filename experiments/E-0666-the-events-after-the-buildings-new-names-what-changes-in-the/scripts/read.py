import sys,os,re,json,time
from concurrent.futures import ThreadPoolExecutor
from scan import *
sys.path.insert(0,'.'); from llm import ask,lines
OUT=os.environ['OUT']; EFF=os.environ.get('EFF','medium')
rooms={}
cur=None
for l in open('../../docs/design/place-rooms.md'):
    m=re.match(r'### (.+?) / (.+)',l)
    if m: cur=m[1].strip(); rooms[cur]=[]
    elif l.startswith('## '): cur=None
    elif cur and not re.match(r'[56]\. ',l): rooms[cur].append(l.rstrip())
SYS='''You check event cards of a fantasy RPG (a mercenary company in a fort) after its buildings were renamed and some changed what they are. Every building now has a FIRST name while small (levels 1 to 3) and a SECOND name once grand (level 4 up); the game itself puts the right one of the two in place of the old name in the text, so the changed NAME alone is never a fault. Read each card twice, once with each new name in place of the old one and with that building's new rooms in mind. Say what else must change:
- "ok": the story still makes sense with either name. Small things the room description does not mention are fine (a room holds more than its description), and so is anything that happens elsewhere.
- "word": the story holds, but a word or a short phrase must change: the old name used for a person or a trade ("our Tailor sewed"), grammar that breaks with a new name, a detail that plainly contradicts the new room or name at some level.
- "rewrite": the story rests on something the building no longer is, does or has, so a new moment is needed.
Only real contradictions a player would notice; do not be picky.
Answer with one JSON line per card that is NOT ok, nothing for the ok ones, then a last line {"done":<number of cards read>}:
{"id":"e0001-2","v":"word|rewrite","when":"first|second|both","why":"at most 18 words"}'''
STEP='''\nCards marked STEP tell of the building growing from one level to the next, under the OLD level names. For these, replace the old level names by the new ones (levels 2 to 4 as listed) and judge the moment: "ok" if it still holds with the names and the new room's sights swapped in, "word" if a named sight must change, "rewrite" if the moment itself is about something the new level does not have.'''
EXTRA={"Captive Yard":"The idea of this place: an outdoor lawn inside high walls, open to the sky, where captives AND thralls may rest and exercise for an hour while nobody gives orders. One old tree, worn grass. Captives are still captives: guards watch the walls, and the place has a gate. They are locked up at night elsewhere, in the Prison. The room texts below are being rewritten; the idea counts more than their details.","Broker's Hall":"IMPORTANT: this building changed what it is. Old: a brokers' office where buyers came, captives were sold, and buyers' requests for captives came in. New: a classroom where handlers teach captives to obey. Buyers' requests now come through the Contracts Office. A trained captive can still be sold for gold, but the room is a school, not a trading floor: buyers bargaining or doing business in it is no longer what happens there.","Contracts Office":"Its work grew: it now also gives out the buyers' requests for captives.","Guild Hall":"New idea: the company's one big open hall, a wide clear floor for whatever needs much room or the whole company.","Tournament Grounds":"It has always been an archery contest ground (marksmen work there)."}
def job(b):
    f=f'{OUT}/{b.replace(" ","-")}.json'
    if os.path.exists(f): return b,'kept'
    a,z,t=V6[b]; C_=[]
    for e in F+O:
        L=link(e); step=e.get('row')=='A building grows a step'
        for i,c in enumerate(e['cards'],1):
            if b in L or b in named(c['text']):
                C_.append(f'{e["id"]}-{i}{" STEP" if step else ""} [{e.get("needs") or e["row"]+": "+str(e.get("thing"))}] {c["title"]}: {c["text"]}')
    q=f'Old name: {b}. Old level names 2 to 4: {", ".join(TIER[b])}.\nNew FIRST name: {a}. New SECOND name: {z}. New level names 1 to 4: {", ".join(t[:4])}.\n{EXTRA.get(b,"")}\n\nThe new building, level by level (indented: an upgrade seen in the room):\n'+'\n'.join(rooms[a])+f'\n\nThe {len(C_)} cards:\n'+'\n'.join(C_)
    t0=time.time(); r,_=ask(SYS+STEP,q,EFF,100,writes=False); L=lines(r); d=[x for x in L if 'done' in x]
    json.dump(dict(n=len(C_),done=d and d[-1]['done'],bad=[x for x in L if 'id' in x]),open(f,'w'),ensure_ascii=False,indent=0)
    return b,len(C_),d,len([x for x in L if 'id' in x]),round(time.time()-t0)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); B=sys.argv[1:] or V5; assert all(V6[b][0] in rooms for b in V5),[b for b in V5 if V6[b][0] not in rooms]
    with ThreadPoolExecutor(10) as ex:
        for r in ex.map(job,sorted(B,key=lambda b:b!="Broker's Hall")): print(r,flush=True)
