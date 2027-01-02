"""python3 recut.py LAND-SEASON...: a land cut again after cut.py or words.py changed; only pieces whose old picture changed are drawn again (their drawings go to raw/old)"""
import sys,os,glob,numpy as np; from PIL import Image; import cut as C
r=lambda p:np.asarray(Image.open(p).convert('RGB').resize((222,111),Image.BOX),np.float32)
FORCE=set(filter(None,os.environ.get('FORCE','').split())) # pieces to draw again in any case: FORCE='m-3 m-4'
import fcntl; lock=open(C.DATA+'heavy.lock','w'); fcntl.flock(lock,fcntl.LOCK_EX); os.nice(10)
for n in sys.argv[1:]:
    l,s=n.split('-'); o=C.DATA+n+'/'; was={os.path.basename(p).rsplit('.',1)[0]:r(p) for p in glob.glob(o+'ask/*.*')}
    for p in glob.glob(o+'ask/*.*')+glob.glob(o+'prompts/*'): os.remove(p)
    C.main(l,s); k=0; os.makedirs(o+'raw/old',exist_ok=True); now=set(open(o+'todo.txt').read().split())
    for g in glob.glob(o+'raw/pics/*.*'):
        i=os.path.basename(g).rsplit('.',1)[0]
        if i in FORCE or i not in now or i not in was or np.abs(r(o+f'ask/{i}.png')-was[i]).mean()>.8: os.replace(g,o+'raw/old/'+os.path.basename(g)); k+=1
    if k: [os.path.exists(o+x) and os.remove(o+x) for x in('drawn','joined','looked')]
    print(n,len(now),'pieces,',k,'drawings set aside',flush=True)
