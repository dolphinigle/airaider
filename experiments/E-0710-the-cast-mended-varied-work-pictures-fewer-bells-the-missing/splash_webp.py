"""The final unit splashes to one WebP each, in airaider-splash-v6 (the designer: 31 December 2026, 05:00).  python3 -B splash_webp.py gather | convert | keyed | check | all
gather   the 1,657 redrawn and new splashes (this folder's raw/pics, then E-0707's) get a second name (hard link) in pics/, their prompts in prompts/; an older splash of the same name goes to replaced/E-0710-redrawn first
convert  tools/art-archive/to_webp.py over pics/ (quality 95, same size; the PNG stays until cold.py free)
keyed    the four faces of the redrawn cut from the magenta (E-0619 facekey.py) -> keyed/, WebP with the PNG's time, like the others
check    one picture a person: count, size, sources -> check.json
Every step can be stopped and started again. V6, PEOPLE, SRC7, SRC10, SET (lists, with a colon between): other places, for a test on a copy."""
import filecmp,glob,hashlib,json,os,shutil,subprocess,sys,tempfile,time
from concurrent.futures import ProcessPoolExecutor
D='/mnt/work/airaider/airaider-data/'; X=D+'experiments/'; E=os.environ.get; one=lambda p:glob.glob(p)[0]; HERE=os.path.dirname(os.path.abspath(__file__)); REPO=HERE+'/../../'; OUT=E('OUT',D+'splash-webp')
V=E('V6','/mnt/work/airaider/airaider-splash-v6'); P=list(json.load(open(E('PEOPLE',one(X+'E-0737-*')+'/raw/people.json')))); SRC=(('E-0710',E('SRC10',one(X+'E-0710-*')+'/raw/pics')),('E-0707',E('SRC7',one(X+'E-0707-*')+'/raw/pics')))
SETS=E('SET',':'.join(os.path.expanduser(f'~/airaider-data/art-archive/cold/sets/{s}.json') for s in ('v6-splash-redrawn-png-2026-12','v6-splash-redrawn-ten-mercs-png-2026-12'))).split(':'); OLD=V+'/replaced/E-0710-redrawn'; nm=lambda i:i.replace('/','~')
def say(*a): print(time.strftime('%d %H:%M:%S'),*a,flush=True)
def new():
    """id -> (experiment, PNG): kept in new.json, so a later start still knows it when the PNGs are gone"""
    f=OUT+'/new.json'
    if os.path.exists(f): return json.load(open(f))
    o={i:s for i in P for s in [next(((e,f'{d}/{nm(i)}.png') for e,d in SRC if os.path.exists(f'{d}/{nm(i)}.png')),None)] if s}; json.dump(o,open(f,'w'),indent=0); return o
def words(i,e,f):
    """The prompt the placed picture was drawn from: a round's own (late-, body-, name-..) when its picture is this very one."""
    a,b=os.path.dirname(f),one(REPO+f'experiments/{e}-*')+'/prompts'; n=nm(i); k=[os.path.basename(p)[:-4] for p in glob.glob(f'{a}/*-{glob.escape(n)}.png') if not os.path.basename(p).startswith('sheet-')]
    if os.path.exists(f):
        for p in k:
            if os.path.getsize(f'{a}/{p}.png')==os.path.getsize(f) and filecmp.cmp(f'{a}/{p}.png',f,shallow=False) and os.path.exists(f'{b}/{p}.txt'): return f'{b}/{p}.txt'
    return f'{b}/{n}.txt'
def aside(d,i,e):
    a,b=f'{V}/{d}/{i}.{e}',f'{OLD}/{d}/{i}.{e}'
    if not os.path.exists(a): return 0
    assert not os.path.exists(b),('already there',b); os.makedirs(os.path.dirname(b),exist_ok=True); os.rename(a,b); assert not os.path.exists(a) and os.path.exists(b),a; return 1
def gather():
    N=new(); S={f[0][:-4]:f[1] for s in SETS for f in json.load(open(s))['files']}; assert not (m:=[i for i in N if i not in S]),('not in Drive',m[:3]); n=dict(linked=0,aside=0,before=0)
    M=json.load(open(V+'/merged.json'))
    for i,(e,f) in N.items():
        p=f'{V}/pics/{i}.png'
        if os.path.exists(p[:-3]+'webp') or os.path.exists(p) and os.path.samefile(p,f): n['before']+=1
        else:
            assert hashlib.sha256(open(f,'rb').read()).hexdigest()==S[i],('changed since it was stored',f)
            n['aside']+=aside('pics',i,'png'); os.makedirs(os.path.dirname(p),exist_ok=True); os.link(f,p); assert os.path.samefile(p,f); n['linked']+=1
        t=words(i,e,f); q=f'{V}/prompts/{i}.txt'
        if not os.path.exists(t): n['no prompt']=n.get('no prompt',0)+1
        elif not os.path.exists(q) or open(q).read()!=open(t).read(): os.path.exists(f'{OLD}/prompts/{i}.txt') or aside('prompts',i,'txt'); os.makedirs(os.path.dirname(q),exist_ok=True); shutil.copyfile(t,q)
        M[i]=e
    json.dump(dict(sorted(M.items())),open(V+'/merged.json.new','w'),indent=0); os.replace(V+'/merged.json.new',V+'/merged.json'); say('gather',n,'of',len(N),'; merged.json',len(M))
def convert():
    r=subprocess.run(['python3','-B',REPO+'tools/art-archive/to_webp.py','convert',V+'/pics','--jobs','4'],stdout=sys.stdout,stderr=sys.stderr); say('convert ended',r.returncode); return r.returncode
def key1(j):
    i,f=j; o=f'{V}/keyed/{i}.webp'; f=f if os.path.exists(f) else f'{V}/pics/{i}.png'
    if not os.path.exists(f): return i,'no PNG'
    if os.path.exists(o) and os.stat(o).st_mtime_ns==os.stat(f).st_mtime_ns: return i,'before'
    from PIL import Image
    w=tempfile.mkdtemp(); r=subprocess.run(['nice','python3','-B',one(REPO+'experiments/E-0619-*/facekey.py'),f,w+'/k.png'],capture_output=True,text=True)
    if not os.path.exists(w+'/k.png'): shutil.rmtree(w); return i,'FAILED '+r.stderr[-160:]
    if os.path.exists(o): aside('keyed',i,'webp')
    os.makedirs(os.path.dirname(o),exist_ok=True); im=Image.open(w+'/k.png'); im.save(o+'.part','WEBP',quality=95,method=4,exact=True); s=os.stat(f); os.utime(o+'.part',ns=(s.st_atime_ns,s.st_mtime_ns)); os.replace(o+'.part',o); shutil.rmtree(w); return i,'ok'
def keyed():
    with ProcessPoolExecutor(4) as x: R=list(x.map(key1,[(i,f) for i,(e,f) in new().items()]))
    bad=[r for r in R if r[1] not in('ok','before')]; json.dump(bad,open(OUT+'/keyed-failed.json','w'),indent=0); say('keyed',sum(r[1]=='ok' for r in R),'made',sum(r[1]=='before' for r in R),'before; failed',len(bad),bad[:2]); return bool(bad)
def check():
    from PIL import Image
    N=new(); bad=[]; a=b=0; have=lambda d,e:{os.path.relpath(f,f'{V}/{d}')[:-len(e)-1] for f in glob.glob(f'{V}/{d}/*/*.{e}')}
    W=have('pics','webp')
    for i in P:
        p=f'{V}/pics/{i}'
        if i not in W: bad.append((i,'no WebP')); continue
        b+=os.path.getsize(p+'.webp'); w=Image.open(p+'.webp').size
        if not os.path.exists(p+'.png'): continue
        a+=os.path.getsize(p+'.png')
        if Image.open(p+'.png').size!=w: bad.append((i,'size'))
        if os.stat(p+'.png').st_mtime_ns!=os.stat(p+'.webp').st_mtime_ns: bad.append((i,'not made from this PNG'))
        if i in N and os.path.exists(N[i][1]) and not os.path.samefile(N[i][1],p+'.png'): bad.append((i,'not the newest drawing'))
    o=dict(people=len(P),webp=len(W),strangers=sorted(W-set(P))[:9],keyed=len(have('keyed','webp')),noKeyed=len(set(P)-have('keyed','webp')),noPrompt=len(set(P)-have('prompts','txt')),pngGB=a/1e9,webpGB=b/1e9,bad=len(bad),first=bad[:9],at=time.strftime('%F %T')); json.dump(o,open(OUT+'/check.json','w'),indent=1); say('check',o); return bool(bad) or len(W)!=len(P)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); os.nice(10); A=sys.argv[1]; r=0
    if shutil.disk_usage(V).free<12<<30: sys.exit('under 12 GB free')
    for s in ('gather','convert','keyed','check') if A=='all' else (A,): r=globals()[s]() or 0; (r and s=='convert') and sys.exit(r)
    sys.exit(int(r))
