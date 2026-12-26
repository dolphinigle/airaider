from pics import *
import base64,io,os,random,subprocess,tempfile
from PIL import Image
V={x['id']:(x['v'],x['why'],b) for b in J for x in json.load(open(f"{S}/read/p1/{b.replace(' ','-')}.json"))}
PIC='/mnt/work/airaider/airaider-events/pics/'
random.seed(7); keep=sorted(k for k,v in V.items() if v[0]=='keep' and k not in RW|SR and v[2]!='Port')
HARD=set(os.environ.get('HARD','').split(';'))
todo=[k for k,v in V.items() if k not in RW|SR and (v[0]!='keep' or v[2]=='Port' or v[2] in HARD)]+random.sample(keep,60)
SY='''You look at painted event pictures of a fantasy RPG whose buildings changed. For each picture you get the building's new idea, the story, and sometimes a doubt. Look at what is really painted. Say "wrong" only if a player would clearly notice that the painted place or action contradicts the new building or the story (for example open sea and sky for an underground dock, an outdoor field for an indoor hall, a joust at an archery range, a tall free-standing tower for a plain room). Say "fine" if it fits, plays elsewhere on purpose, or shows too little of the place to matter. How rich, simple, big or small the room looks never matters, nor small furniture. One JSON line a picture, nothing else: {"id":"..","sees":"place and action painted, at most 14 words","v":"fine|wrong"}'''
SHORT={'Port':'an underground dock on a river below the fort: a quay, a ship, water, no open sky or sea','Training Ground':'an INDOOR training hall with dummies, beams and a sparring floor','Pillory Hall':'an OPEN-AIR yard or square with a whipping post and pillories','Watchtower':'a lookout post on the fort wall, then battlements: open to the air, a low wall, not a tall separate tower','Mage Tower':"a mage's study, one room inside the fort, no tower"}
def one(ks):
    con=[]
    for k in ks:
        im=Image.open(max((p for p in (PIC+k+'.png',PIC+k+'.webp') if os.path.exists(p)),key=os.path.getmtime)).convert('RGB'); im.thumbnail((800,800)); f=io.BytesIO(); im.save(f,'JPEG',quality=85); v=V[k]; b=v[2]
        con+=[{'type':'text','text':f"{k}. Building: {V6[b][0]}, later {V6[b][1]}. New idea: {SHORT.get(b) or RD.EXTRA.get(b,'')+' '+idn.get(b,b)}\nStory: {T[k][1]['text'] if k in T else ''}\n"+(f"Doubt: {v[1]}" if v[1] else '')},{'type':'image','source':{'type':'base64','media_type':'image/jpeg','data':base64.b64encode(f.getvalue()).decode()}}]
    env={k:v for k,v in os.environ.items() if k!='ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}
    try: p=subprocess.run(['nice','-n','19','claude','-p','--model','haiku','--system-prompt',SY,'--input-format','stream-json','--output-format','stream-json','--verbose','--tools','','--no-session-persistence','--setting-sources','','--strict-mcp-config','--disable-slash-commands'],input=json.dumps({'type':'user','message':{'role':'user','content':con}})+'\n',capture_output=True,text=True,timeout=110,env=env,cwd=tempfile.gettempdir())
    except subprocess.TimeoutExpired: return []
    r=[json.loads(l) for l in p.stdout.splitlines() if l.startswith('{')]; t=[x.get('result','') for x in r if x.get('type')=='result']
    return [x for x in lines(t[-1] if t else '') if x.get('id') in ks]
f=S+'/read/look.json'; G=json.load(open(f)) if os.path.exists(f) else {}
if __name__=='__main__':
    L=[k for k in dict.fromkeys(todo) if k not in G]; print('to look at',len(L),'of',len(set(todo)))
    with ThreadPoolExecutor(8) as ex:
        for r in ex.map(one,[L[i:i+4] for i in range(0,len(L),4)]):
            for x in r: G[x['id']]=x
            json.dump(G,open(f,'w'))
    print('have',len(G))
