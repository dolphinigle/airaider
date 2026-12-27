"""The accepted splashes into /mnt/work/airaider/airaider-splash-v6 (pics, keyed, prompts, merged.json); the ones they replace go to its replaced/E-0705/.  python3 -B place.py"""
import glob,json,os,shutil,subprocess,sys,tempfile
from concurrent.futures import ThreadPoolExecutor as X
from PIL import Image
V='/mnt/work/airaider/airaider-splash-v6'; K=glob.glob('../E-0619-*/facekey.py')[0]; B=f'{V}/replaced/E-0705'
def go(f):
    k=os.path.basename(f)[7:-4]; th=k.startswith('thrall-'); q=k[7:] if th else k; t,n=q.rsplit('-',1); i=('thrall-' if th else '')+f'melee-natural-or-beast-{n}'
    if os.path.exists(f'{B}/done/{k}'): return k,'done before',f'{t}/{i}'
    w=tempfile.mkdtemp(); out=w+'/k.png'; r=subprocess.run(['nice','python3','-B',K,f,out],capture_output=True,text=True)
    if not os.path.exists(out): return k,'KEY FAILED',r.stderr[-200:]
    Image.open(out).save(w+'/k.webp',quality=95,method=5,exact=True)
    for d,src,e in (('pics',f,'png'),('keyed',w+'/k.webp','webp'),('prompts',f'prompts/splash-{k}.txt','txt')):
        o=f'{V}/{d}/{t}/{i}.{e}'
        if os.path.exists(o): b=f'{B}/{d}/{t}/{i}.{e}'; os.makedirs(os.path.dirname(b),exist_ok=True); os.path.exists(b) or shutil.move(o,b)   # never over the kept old one
        shutil.copyfile(src,o)
    os.makedirs(B+'/done',exist_ok=True); open(f'{B}/done/{k}','w'); shutil.rmtree(w); return k,'ok',f'{t}/{i}'
F=sorted(f for f in glob.glob('raw/pics/splash-*.png') if len(os.path.basename(f)[7:-4].replace('thrall-','').split('-'))==3)
with X(3) as ex: R=list(ex.map(go,F))
m=json.load(open(V+'/merged.json')); m.update({r[2]:'E-0705' for r in R if r[1]!='KEY FAILED'}); open(V+'/merged.json.new','w').write(json.dumps(m,indent=0)); os.replace(V+'/merged.json.new',V+'/merged.json')
print(len(F),[r for r in R if r[1]=='KEY FAILED'][:3],len(m))
