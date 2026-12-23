import json,os,re,subprocess,glob,io,csv
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import tally as T
V=T.V; both=json.load(open('both.json')); C=glob.glob('/home/irvan/airaider/4/experiments/E-0611*')[0]; H=json.load(open('hgot.json'))
R=[r for r in csv.DictReader(open(C+'/samples/pose-census.csv')) if r['game']=='Live A Hero' and r['kind']!='LAH, dialogue']
D=[(a,b) for a,b in both if b and 'beast' in (a['body'],b['body']) and (T.an(a)!=T.an(b) or a['body']!=b['body']) and V[a['file']][1]>=50]
def other(n,f):  # another picture of the same character
    p='third/'+T.key(n)+'.jpg'
    if os.path.exists(p): return p
    if f[0]=='l':
        L=[r['id'] for r in R if r['name']==n or r['name'].endswith(' '+n)]; L=[x for x in L if '_h02' in x or 'skin' not in x][1:2] or L[1:2]
        g=glob.glob(f'{C}/raw/img/{L[0]}.*') if L else []
        if not g: return None
        im=Image.open(g[0]).convert('RGB')
    else:
        x=H.get(n); 
        if not x: return None
        b=subprocess.run(['curl','-sfL','-m','40','-A','Mozilla/5.0',f'https://cdn.housamo.xyz/housamo/unity/Android/fg/fg_{x[:-2]}02.png'],capture_output=True).stdout
        if len(b)<5000: return None
        a=Image.open(io.BytesIO(b)).convert('RGBA'); a=a.crop(a.getbbox()); im=Image.new('RGB',a.size,'#999'); im.paste(a,mask=a.split()[3])
    im.thumbnail((700,700)); im.save(p,quality=90); return p
def one(d):
    a,b=d; n=V[a['file']][0]; o='rd3/'+T.key(n)+'.txt'; q=other(n,a['file']); fs=[os.path.abspath(x) for x in (a['file'],q) if x]
    if not os.path.exists(o):
        t=subprocess.run(['claude','-p',f"Look at the picture{'s' if len(fs)>1 else ''} {' and '.join(fs)}: one game character, {n}. One reader said {T.an(a)}, another {T.an(b)}. Look at the ears, snout, stripes, horns and tail and decide. One JSON line, nothing else: "+'{"body":"beast (whole animal head with a snout) or ears (human face) or human","animal":"one animal","colour":"white, grey, black, brown, red, orange, gold, blue, green, purple or pink","why":"short"}','--model','haiku','--allowedTools','Read'],capture_output=True,text=True,stdin=subprocess.DEVNULL,timeout=200).stdout
        if '{' in t: open(o,'w').write(t)
    try: return a,b,json.loads(re.search(r'\{[^{}]*\}',open(o).read())[0])
    except Exception: return a,b,None
with ThreadPoolExecutor(7) as ex: L=list(ex.map(one,D))
json.dump(L,open('third.json','w'),ensure_ascii=False)
for a,b,c in sorted(L,key=lambda x:-V[x[0]['file']][1]): print(V[a['file']],T.an(a),'/',T.an(b),'->',c and (c['body'][:5],c['animal'],c['colour'],c['why'][:90]))
