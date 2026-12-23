"""E-0626: every splash prompt (the dragonkin joined on 2026-12-23), from the finished tables, into /mnt/work/airaider-splash/prompts/TABLE/ID.txt (the ids are not large-bulge; those men are held: HELD.json). python3 build.py"""
import json,glob,os,re,subprocess,shutil,sys,collections
from concurrent.futures import ThreadPoolExecutor as TP
H=os.path.dirname(os.path.abspath(__file__)); X=H+'/..'; D='/mnt/work/airaider-splash'; g=lambda p: glob.glob(f'{X}/{p}')[0]
T=[os.path.basename(d) for d in sorted(glob.glob(g('E-0564-*')+'/tables/*')) if os.path.isdir(d+'/rows') ]; assert len(T)==18,T
held=[]; want={}
def one(t):
    R=[x for f in sorted(glob.glob(g('E-0564-*')+f'/tables/{t}/rows/*.json')) for x in json.load(open(f))]; out=f'{D}/prompts/{t}'; os.makedirs(out,exist_ok=True); n=0
    for k in ('merc','thrall'):
        ids=[x['id'] for x in R if x['kind']==k and x.get('bulge')!='large']; held.extend([t,x['id']] for x in R if x['kind']==k and x.get('bulge')=='large')
        if t=='wolfkin-man': d=g('E-0614-*' if k=='merc' else 'E-0619-*'); cmd=['python3','-B',d+'/write.py','prompts']; src=d+'/prompts'
        else: d=g('E-0620-*'); cmd=['python3','-B',d+'/write.py',t,k,'prompts']; src=f'{d}/{t}-{k}/prompts'
        p=subprocess.run(cmd+ids,capture_output=True,text=True,stdin=subprocess.DEVNULL); assert p.returncode==0,(t,k,p.stderr[-600:])
        for i in ids: shutil.copyfile(f'{src}/{i}.txt',f'{out}/{i}.txt')
        new=subprocess.run(['git','ls-files','-o','--exclude-standard','--','.'],cwd=src,capture_output=True,text=True).stdout.split()   # the experiment's folder keeps only the prompts it was committed with
        for f in new:
            if f[:-4] in ids: os.remove(f'{src}/{f}')
        subprocess.run(['git','checkout','-q','--','.'],cwd=src)
        n+=len(ids)
    want[t]=n; print(t,n,flush=True)
if __name__=='__main__':
    if sys.argv[1:]: T=[t for t in T if t in sys.argv[1:]]
    with TP(3) as e: list(e.map(one,T))
    old=json.load(open(H+'/held.json')); json.dump(sorted([h for h in old if h[0] not in T]+held),open(H+'/held.json','w')); print('to draw',sum(want.values()),'held',len(held))
    bad=collections.defaultdict(list); seen={}
    for t in T:
        F=glob.glob(f'{D}/prompts/{t}/*.txt'); assert len(F)==want[t]
        for f in F:
            s=open(f).read(); n=t+'/'+os.path.basename(f)[:-4]
            for k,ok in {'magenta':'#FF00FF' in s,'cyan':'#00FFFF' in s,'four':'serious and angry:' in s and 'shocked:' in s and 'happy:' in s,'adult':'grown adult' in s,'splash':'Left: a full painted scene' in s,'no holes':not re.search(r'\{|\}|None|undefined|\x01|\x02',s),'no transparent':'ransparent' not in s,'race':(t.split('-')[0] in s.lower() or bool(re.search('human',s))),'length':1500<len(s)<5200,'new':s not in seen}.items():
                if not ok: bad[k].append(n)
            seen[s]=n
    print({k:(len(v),v[:5]) for k,v in bad.items()} or 'every prompt passes'); 
