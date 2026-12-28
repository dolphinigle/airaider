"""Which women look mature, by the picture and blind to the table (the designer: "yes add mature women, analogous to men mature"). python3 -B mature.py plan ; python3 -B mature.py look PART OF   -> raw/mature/ID.txt"""
import json,glob,os,re,random,sys; from concurrent.futures import ThreadPoolExecutor as X
sys.path.append('/mnt/work/airaider-splash/pages/pose4'); H=os.path.dirname(os.path.abspath(__file__)); nm=lambda i:i.replace('/','~')
W7=glob.glob(H+'/../E-0707-*')[0]; V6=re.search(r"V6=['\"]([^'\"]+)|V6\s*=\s*['\"]([^'\"]+)",open(H+'/pilot.py').read()); V6=next(g for g in V6.groups() if g) if V6 else '/mnt/work/airaider/airaider-splash-v6'
def splash(i): return next((p for p in (f'{H}/raw/pics/{nm(i)}.png',f'{W7}/raw/pics/{nm(i)}.png',f'{V6}/{i}.png',f'{V6}/{i}.webp') if os.path.exists(p)),None)
R={}
for f in glob.glob(H+'/../E-0564-*/tables/*/rows/*.json'):
    t=f.split('/')[-3]
    for x in json.load(open(f)): R[t+'/'+x['id']]=x
RX=re.compile(r"\b(mature|matron\w*|middle-aged|motherly|matriarch|widow\w*|forties|thirties|laugh lines|smile lines|fine lines|faint lines|crow.s feet|greying|silver-streaked|grey-streaked|steel-streaked|threaded (with )?(grey|silver)|(grey|silver) (streaks?|temples)|streaked (with )?(grey|silver)|older|seasoned|aunt\w*|landlady)\b",re.I)
def cand(x): return sorted({m.group(0).lower() for k in('name','twist','face','bodyText','expression') for m in RX.finditer(str(x.get(k,'')))})
if sys.argv[1]=='plan':
    r=random.Random(5); w=[i for i in R if '-woman/' in i]; c=[i for i in w if cand(R[i])]; o=[i for i in w if i not in set(c) and splash(i)]; m=[i for i in R if '-man/' in i and R[i].get('body')=='mature' and splash(i)]; mo=[i for i in R if '-man/' in i and R[i].get('body') in('hunk','bara') and splash(i)]
    P=dict(cand=[i for i in c if splash(i)],nopic=[i for i in c if not splash(i)],plain=r.sample(o,60),men=r.sample(m,40),young=r.sample(mo,20)); json.dump(P,open(H+'/raw/mature-plan.json','w')); print({k:len(v) for k,v in P.items()},'merc cand',sum('/thrall-' not in i for i in c)); sys.exit()
from hk import ask
from PIL import Image
P=json.load(open(H+'/raw/mature-plan.json')); I=[i for k in('cand','plain','men','young') for i in P[k]]; a,b=int(sys.argv[2]),int(sys.argv[3])
def go(i):
    f=f'{H}/raw/mature/{nm(i)}.txt'
    if os.path.exists(f): return
    im=Image.open(splash(i)).convert('RGBA'); g=Image.new('RGBA',im.size,(225,225,225,255)); g.alpha_composite(im); g=g.convert('RGB'); g.thumbnail((900,1100)); o=f'{H}/raw/in/mat-{nm(i)}.png'; g.save(o)
    try: t=ask([o],'A painted character from a fantasy game; everybody in it is a grown adult. How old does this person look, judged by the face, the hair and the bearing? Name what you see in one short line (lines at the eyes or mouth, grey in the hair, a seasoned face, or a smooth young face). White, silver or coloured hair with a smooth young face is not a sign of age. Then a last line with one word: YOUNG (looks in the twenties), GROWN (about thirty, no signs of age) or MATURE (clearly late thirties or older).'); open(f,'w').write(t)
    except Exception as e: print('FAILED',i,repr(e)[:80])
    finally: os.path.exists(o) and os.remove(o)
with X(5) as e: list(e.map(go,I[a::b]))
print('done part',a,len(I[a::b]))
