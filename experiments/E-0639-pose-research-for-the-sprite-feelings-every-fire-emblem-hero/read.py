"""Haiku reads every picture: which feeling, and what the body does. python3 read.py feh-Injured|feh-Special|feh-Attack|genshin|hsr|zzz [LANES] [LIMIT]. Answers go to posestudy/read-SET.jsonl; what is there is skipped."""
import base64,json,os,random,subprocess,sys,tempfile,threading,collections,shutil,glob
from concurrent.futures import ThreadPoolExecutor as P
BIN=shutil.which('claude'); R='/mnt/work/airaider-splash/posestudy/'
F=['sad','angry','hit','surprised','celebrate','happy','attack','wind-up','rest','leisure','talk','other']
SYS='''You collect POSE IDEAS from the art of mobile games, for artists who draw small full-body game figures. You see numbered pictures. Judge each on its own, by what is drawn.
For every picture answer one JSON object on its own line, nothing else:
{"n": 1, "feeling": "", "body": "", "strong": 0, "pose": "", "idea": ""}
feeling: sad | angry | hit (hurt, struck, beaten, clothes torn) | surprised | celebrate (joy at its peak, triumph) | happy (calm, pleased, friendly) | attack (a blow or spell landing) | wind-up (about to strike) | rest (sleeping, tired, sitting quietly) | leisure (eating, playing, a hobby) | talk (explaining, asking, greeting) | other
body: full (feet seen) | half (cut at the waist or legs) | face (head only) | none (no person or creature)
strong: 1 to 5, how fast and how vividly the silhouette alone tells the feeling; 5 = a picture you would remember, 1 = a plain stand
pose: 10 to 25 plain words: what the back, head, each arm and the legs do, and any object used. No clothes, no looks, no names.
idea: 3 to 8 words, the one thing that makes this pose worth copying, e.g. "hides behind own shield", "sulks in a barrel"; "" when there is none'''
HURT='''You study the DAMAGE ART of a mobile game: every picture shows a hero who has just been hurt in battle, their clothes torn. You see numbered pictures. Judge each on its own, by what is drawn.
For every picture answer one JSON object on its own line, nothing else:
{"n": 1, "react": "", "face": "", "face2": "", "torn": "", "strong": 0, "pose": "", "idea": ""}
react: what the BODY does. knocked (thrown back or off balance, bending round a blow, in the air) | fallen (down on the seat, side, back or hands) | kneeling (one or both knees down) | guarding (an arm, shield or weapon up before the body) | clutching (a hand on the wound, belly or arm) | covering (hiding torn clothes with the arms) | leaning (held up by the weapon) | fighting on (weapon ready or in a strike, as if unhurt) | standing (upright, nothing special)
face: one eye shut | both eyes shut | wide-eyed | glare | tearful | embarrassed | calm
face2: gritted teeth | open mouth | closed mouth | hidden
torn: where the clothes are torn, 2 to 8 words
strong: 1 to 5, how vividly the silhouette alone says "hurt"; 5 = at a glance, 1 = not at all
pose: 10 to 25 plain words: what the back, head, each arm and the legs do. No clothes, no looks, no names.
idea: 3 to 8 words, the one thing that makes this pose worth copying; "" when there is none'''
BLOW='''You study the ATTACK ART of a mobile game: every picture shows a hero in battle with their weapon or magic. You see numbered pictures. Judge each on its own, by what is drawn.
For every picture answer one JSON object on its own line, nothing else:
{"n": 1, "weapon": "", "moment": "", "level": "", "strong": 0, "pose": "", "idea": ""}
weapon: sword | greatsword | axe or hammer | polearm (spear, lance, halberd) | bow | dagger or thrown | staff | book or bare-handed magic | claws or fists | gun | beast form | other
moment: ready (guard, waiting) | wind-up (drawn back, coiled, about to strike or loose) | strike (the blow, shot or spell leaving) | follow-through (the blow has passed) | casting (power gathered or held) | posing (weapon shown, no blow)
level: standing | lunging | crouching | airborne | spinning | mounted | floating | running
strong: 1 to 5, how fast and how vividly the silhouette alone tells the blow; 5 = a picture you would remember, 1 = a plain stand
pose: 10 to 25 plain words: what the back, head, each arm and the legs do, and where the weapon is. No clothes, no looks, no names.
idea: 3 to 8 words, the one thing that makes this pose worth copying; "" when there is none'''
WORK='''You study old pictures of craftsmen at work, for artists who draw small game figures at their jobs. You see numbered pictures, most of one worker. Judge each on its own, by what is drawn.
For every picture answer one JSON object on its own line, nothing else:
{"n": 1, "trade": "", "tool": "", "body": "", "strong": 0, "pose": "", "idea": ""}
trade: the job in one to three words, or "none" when nobody works
tool: the tool in hand and the thing worked on, 2 to 8 words
body: standing | bent | sitting | kneeling | crouching | climbing
strong: 1 to 5, how fast the silhouette alone tells the job; 5 = at a glance
pose: 10 to 25 plain words: what the back, each arm and the legs do, and where the tool and the work are. No clothes, no looks.
idea: 3 to 8 words, the one thing that makes this work picture worth copying; "" when there is none'''
BE=dict(moment=['ready','wind-up','strike','follow-through','casting','posing'],level=['standing','lunging','crouching','airborne','spinning','mounted','floating','running'])
RE=dict(react=['knocked','fallen','kneeling','guarding','clutching','covering','leaning','fighting on','standing'],face=['one eye shut','both eyes shut','wide-eyed','glare','tearful','embarrassed','calm'],face2=['gritted teeth','open mouth','closed mouth','hidden'])
ok=lambda s,j: bool(j.get('trade')) and j.get('body') in('standing','bent','sitting','kneeling','crouching','climbing') if s=='trades' else all(j.get(k) in v for k,v in BE.items()) and bool(j.get('weapon')) if s in('feh-Special','feh-Attack') else all(j.get(k) in v for k,v in RE.items()) if s=='feh-Injured' else j.get('feeling') in F and j.get('body') in('full','half','face','none')
def ask(s,b):
    c=[]
    for i,x in enumerate(b,1): c+=[dict(type='text',text=f'Picture {i}:'),dict(type='image',source=dict(type='base64',media_type='image/jpeg',data=base64.b64encode(open(f'{R}{s}/{x}.jpg','rb').read()).decode()))]
    c.append(dict(type='text',text=f'Answer {len(b)} lines, n 1 to {len(b)}.'))
    env={k:v for k,v in os.environ.items() if k!='ANTHROPIC_API_KEY' and not k.startswith('CLAUDE')}
    p=subprocess.run([BIN,'-p','--model','haiku','--effort','low','--system-prompt',HURT if s=='feh-Injured' else BLOW if s.startswith('feh') else WORK if s=='trades' else SYS,'--input-format','stream-json','--output-format','stream-json','--verbose','--tools','','--no-session-persistence','--setting-sources','','--strict-mcp-config','--disable-slash-commands'],input=json.dumps(dict(type='user',message=dict(role='user',content=c)))+'\n',capture_output=True,text=True,timeout=300,env=env,cwd=tempfile.gettempdir())
    r=[json.loads(l) for l in p.stdout.splitlines() if l.startswith('{')]; r=[x for x in r if x.get('type')=='result']
    if not r or r[-1].get('is_error'): return [],(str(r[-1].get('result')) if r else p.stderr)[:160]
    got={}
    for l in r[-1]['result'].splitlines():
        try: j=json.loads(l.strip().rstrip(','))
        except Exception: continue
        if isinstance(j,dict) and isinstance(j.get('n'),int) and 1<=j['n']<=len(b) and ok(s,j) and isinstance(j.get('strong'),int): got[j.pop('n')]=j
    return [dict(id=b[n-1],**j) for n,j in got.items()],''
if __name__=='__main__':
    s=sys.argv[1]; lanes=int(sys.argv[2]) if len(sys.argv)>2 else 3; O=f'{R}read-{s}.jsonl'
    have={json.loads(l)['id'] for l in open(O)} if os.path.exists(O) else set(); T=sorted(x for x in (os.path.basename(f)[:-4] for f in glob.glob(f'{R}{s}/*.jpg')) if x not in have); random.Random(1).shuffle(T); n=len(T)
    if len(sys.argv)>3: T=T[:int(sys.argv[3])]
    lock=threading.Lock(); err=collections.Counter(); done=[0]
    def go(b):
        try: r,e=ask(s,b)
        except Exception as x: r,e=[],str(x)[:120]
        with lock:
            if e: err[e]+=1
            done[0]+=len(r); open(O,'a').write(''.join(json.dumps(x,ensure_ascii=False)+'\n' for x in r))
    list(P(lanes).map(go,[T[i:i+8] for i in range(0,len(T),8)])); print(s,'to read',n,'asked',len(T),'answered',done[0],'errors',err.most_common(3))
