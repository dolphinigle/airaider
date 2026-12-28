"""What hangs from nothing in a work picture, and so needs a small stand: ROUND=aim python3 -B hang.py -> hang.json (id -> the thing). Read by a fresh reader; a word match gave a stand to everybody who dangles something from their hand (48 sheets redrawn, 2026-12-28)."""
from work_all import *
import glob,re,concurrent.futures as cf
H=os.path.dirname(os.path.abspath(__file__)); L={}
for f in glob.glob(H+'/../E-0646-*/table/*.json'):
    for x in json.load(open(f)): L[os.path.basename(f)[:-5]+'/'+x['id']]=(x['art'].get('a') or '',x['art'].get('b') or '')
for i,v in json.load(open(glob.glob(H+'/../E-0707-*/sprites/mend.json')[0])).items():
    if v.get('a'): L[i]=(v['a'],v.get('b') or '')
I=sorted(i for i,(a,b) in L.items() if re.search(r'\b(hang\w*|hung|dangl\w*|suspended|swinging)\b',a+' '+b)); B=[I[k::6] for k in range(6)]
def one(b):
    msg='''Each row is one small picture in two key frames, a and b, of a person at work. Name only the rows where a heavy thing hangs or swings in the air on a rope or chain and NOTHING named in the row holds it up, so that a painter would have to leave its rope ending in empty air: a hanging sandbag that is punched, a hanging ring, a hanging butter churn. Do NOT name a row where it hangs from the person's or somebody else's hand, arm, belt, neck, tail, tool or weapon, from a branch, vine, post, hook, wall, frame, hoist, pulley, tree or anything else the row names; where a person or animal hangs or jumps; where magic or light floats; or where only hair, sleeves, arms or a tassel hang.\n\n'''+'\n'.join(json.dumps({'id':i,'a':L[i][0],'b':L[i][1]},ensure_ascii=False) for i in b)+'\n\nReply with one JSON object a line, {"id","thing"}, thing = its name in two to four words as in the row ("the hanging sandbag" -> "sandbag"). NONE if there are none.'
    def go():
        t=P.ask('You check the pictures of a game before they are painted.',msg,effort='low',writes=False)[0]; q=[json.loads(l) for l in t.split('\n') if l.strip().startswith('{')]; assert q or 'NONE' in t,t[:150]; return {x['id']:x['thing'] for x in q if x['id'] in L}
    return P.tries(go,'hang')
with cf.ThreadPoolExecutor(6) as e: R={k:v for r in e.map(one,B) for k,v in (r or {}).items()}
json.dump(dict(sorted(R.items())),open(H+'/hang.json','w'),indent=0,ensure_ascii=False); print(len(I),'rows read,',len(R),'need a stand')
for i,t in sorted(R.items()): print(i,'|',t,'|',' / '.join(L[i])[:210])
