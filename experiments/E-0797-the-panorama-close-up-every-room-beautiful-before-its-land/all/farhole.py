"""python3 farhole.py LAND-SEASON...: half-transparent holes in the Hills' far layer, seen from high up (3 January 2027): filled from summer's far layer at the same place, or from the season's own hills, in the season's tone. Originals: kept/<n>-farhole/. Can be run again."""
import sys,json,os,shutil,numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as G,binary_dilation as B
D='/mnt/work/airaider/airaider-data/panorama-all/'
# in 1000 points of the whole layer's width; 'own' = taken from the season's own left side, mirrored, this far lower; 'lake' = a box where summer's softer shore is laid over
HOW={'hills-autumn':{'own':56},'hills-spring':{'lake':(285,150,705,236)},'hills-winter':{}}
def load(n,K=None):
    O=D+n+'/out/'; P=[p for l in json.load(open(O+'near.json'))['layers'] if l['name']=='far' for p in l['pieces']]
    I=[np.asarray(Image.open((K if K and os.path.exists(K+p['f']) else O)+p['f']).convert('RGBA')) for p in P]; return P,I,np.concatenate(I,1)
def go(n):
    O=D+n+'/out/'; K=D+f'kept/{n}-farhole/'; P,I,a=load(n,K); os.makedirs(K,exist_ok=True); [os.path.exists(K+p['f']) or shutil.copy2(O+p['f'],K+p['f']) for p in P]
    how=HOW[n]; H,W=a.shape[:2]; k=W/1000; s=load('hills-summer')[2].astype(np.float32); a=a.astype(np.float32); y=np.arange(H)[:,None]; x=np.arange(W)[None]
    hole=(a[...,3]<250)&(y>105*k)&(y<200*k); print(n,'hole',round(hole.mean()*100,2),'%')
    if 'own' in how: d=int(how['own']*k); src=np.roll(a[:,::-1],-d,0)
    else: src=s.copy()
    ring=B(hole,iterations=60)&~B(hole,iterations=12)&(a[...,3]>250)&(src[...,3]>250)&(y>95*k)
    for c in range(3): u,v=src[...,c][ring],a[...,c][ring]; src[...,c]=(src[...,c]-u.mean())*min(1.25,max(.7,v.std()/max(1,u.std())))+v.mean()
    w=np.clip(G(B(hole,iterations=10).astype(np.float32),7),0,1); w[hole]=1
    out=a.copy(); w=w[...,None]; out[...,:3]=a[...,:3]*(1-w)+src[...,:3]*w; out[...,3]=np.where(hole|(w[...,0]>.02),255,a[...,3])*1.
    if 'lake' in how:
        x0,y0,x1,y1=[v*k for v in how['lake']]; m=((x>x0)&(x<x1)&(y>y0)&(y<y1)).astype(np.float32); m=G(m,16)[...,None]; t=s[...,:3].copy(); r=(m[...,0]>.01)&(m[...,0]<.6)
        for c in range(3): t[...,c]+=a[...,c][r].mean()-t[...,c][r].mean()
        out[...,:3]=out[...,:3]*(1-m)+t*m
    out=out.clip(0,255).round().astype('uint8'); X=0
    for p,i in zip(P,I): Image.fromarray(out[:,X:X+i.shape[1]]).save(O+p['f'],quality=95,method=4,exact=True); X+=i.shape[1]
if __name__=='__main__': [go(n) for n in sys.argv[1:]]
