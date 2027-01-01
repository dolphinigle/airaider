"""python3 like.py LAND-SEASON [move]: how like its old piece each new one is (coarse shapes and colours, 0 to 1); with move, those under .8 go to raw/bad and are drawn once more"""
import sys,os,glob,numpy as np; from PIL import Image
D=f'/mnt/work/airaider/airaider-data/panorama-all/{sys.argv[1]}/'; r=lambda p:np.asarray(Image.open(p).convert('RGB').resize((64,32),Image.BOX),np.float32).reshape(-1,3); L=[]
for p in glob.glob(D+'raw/pics/*.*'):
    n=os.path.basename(p).rsplit('.',1)[0]; a,b=r(glob.glob(D+f'ask/{n}.*')[0]),r(p); a0,b0=a-a.mean(0),b-b.mean(0); c=float((a0*b0).sum()/np.sqrt((a0**2).sum()*(b0**2).sum()+1e-6)); d=float(np.abs(a-b).mean()); L.append((c,round(d,1),float(a0.std()),n))
L.sort(); bad=[t for t in L if (t[0]<.8 and t[2]>6) or t[1]>28]
print(sys.argv[1],len(L),'least like:',' '.join(f'{n} {c:.2f}/{d}' for c,d,_,n in L[:6]),'| bad:',[t[3] for t in bad])
if 'move' in sys.argv:
    os.makedirs(D+'raw/bad',exist_ok=True)
    for *_,n in bad:
        if not os.path.exists(D+f'raw/bad/{n}.png'): os.rename(D+f'raw/pics/{n}.png',D+f'raw/bad/{n}.png')
if 'move' in sys.argv: import subprocess; subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'sizes.py'),*sys.argv[1:]])
