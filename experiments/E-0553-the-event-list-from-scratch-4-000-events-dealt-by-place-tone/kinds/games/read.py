import json,os,re,subprocess,csv,glob
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
S=os.path.dirname(os.path.abspath(__file__)); C=glob.glob('/home/irvan/airaider/4/experiments/E-0611*')[0]
R=[r for r in csv.DictReader(open(C+'/samples/pose-census.csv')) if r['game']=='Live A Hero' and r['kind'] in('LAH, hero','LAH, sidekick')]
N={r['name']:r['id'] for r in reversed(R)}
import urllib.parse
for n,i in N.items():
    p=f'ls/{re.sub("[^A-Za-z0-9]","_",n)}.jpg'
    if not os.path.exists(p):
        f=glob.glob(f'{C}/raw/img/{i}.*')
        if f: im=Image.open(f[0]).convert('RGB'); im.thumbnail((640,640)); im.save(p,quality=88)
J=sorted(glob.glob('hs/*.jpg'))+sorted(glob.glob('ls/*.jpg')); B=[J[i:i+4] for i in range(0,len(J),4)]
P='''Read these pictures of game characters one by one:
%s
For each write one JSON line, nothing else: {"file":"file name","body":"beast" (a furry or scaled whole-animal head with a snout) or "ears" (a human face with animal ears, horns or a tail) or "human" (no animal part) or "other" (robot, monster, slime),"animal":"wolf, dog, fox, tiger, lion, leopard, snow leopard, black panther, house cat, other cat, bear, dragon, lizard, bull, bird, shark, rabbit, boar, horse, ... or none","colour":"main fur or scale colour in one or two words","sex":"man or woman"}. White fur with black stripes is a tiger, colour white.'''
def job(b):
    o='rd/'+re.sub(r'\W','_',b[0])+'.txt'
    if not os.path.exists(o):
        t=subprocess.run(['claude','-p',P%'\n'.join(f'{S}/{x}' for x in b),'--model','haiku','--allowedTools','Read'],capture_output=True,text=True,stdin=subprocess.DEVNULL,cwd=S,timeout=300).stdout
        if t.count('{')<len(b): return []
        open(o,'w').write(t)
    out=[]
    for l in re.findall(r'\{[^{}]*\}',open(o).read()):
        try: j=json.loads(l)
        except Exception: continue
        g=[x for x in b if os.path.basename(x)==os.path.basename(j['file'])]
        if g: j['file']=g[0]; out.append(j)
    return out
with ThreadPoolExecutor(6) as ex: O=[j for r in ex.map(job,B) for j in r]
json.dump(O,open('read.json','w'),ensure_ascii=False); print(len(J),'pictures',len(O),'read')
