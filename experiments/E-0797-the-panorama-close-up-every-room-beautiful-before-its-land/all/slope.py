"""python3 slope.py SEASON: the Forest's near wood comes down to the meadow in one smooth slope. Between them the sheet's magenta had been painted on as rocks, heather and snow (2 January 2027).
Works on beside-2/ground-near-2 (left) and beside-6/ground-near-6 (right) as one picture; magenta left in the near trees takes the season's own colour; winter: the brown holes along the snow's upper edge are snow. Originals: kept/forest-<season>-slope/"""
import sys,os,shutil,glob,numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as G, gaussian_filter1d as G1, minimum_filter1d as MF; from scipy.interpolate import PchipInterpolator as PC
q=sys.argv[1]; D='/mnt/work/airaider/airaider-data/panorama-all/'; O=D+f'forest-{q}/out/'; K=D+f'kept/forest-{q}-slope/'; os.makedirs(K,exist_ok=True); k=2.048; T=1552
# the slope by eye on a 1000 wide view whose top is row 900: hill .. meadow
L={'summer':[(300,297),(400,345),(520,385),(680,406)],'winter':[(330,305),(420,352),(540,388),(680,406)],'autumn':[(350,325),(430,358),(540,388),(680,406)],'spring':[(335,308),(420,352),(540,388),(680,406)]}[q]
R=[(330,400),(450,385),(570,360),(700,{'summer':315,'winter':322,'autumn':326,'spring':320}[q])]
def get(n): f=O+n; os.path.exists(K+n) or shutil.copy2(f,K+n); return np.asarray(Image.open(K+n).convert('RGBA')).astype(np.float32)
TINT={'summer':(.95,1.12,.5),'autumn':(1.45,.86,.42),'spring':(1.02,1.1,.6),'winter':(.97,1,1.07)}[q]
def calm(a):   # magenta and purple -> the season's own colour, light and dark kept; blue flowers stay
    w=np.clip((np.minimum(a[...,0],a[...,2])-a[...,1]-8)/26,0,1)[...,None]; l=a[...,:3]@np.array([.35,.4,.25],np.float32); a[...,:3]=a[...,:3]*(1-w)+np.stack([l*c for c in TINT],-1)*w; return a
def save(a,n): Image.fromarray(a.clip(0,255).round().astype('uint8')).save(O+n,quality=95,method=4,exact=True); print(q,n)
for i,P in((2,L),(6,R)):
    b,g=get(f'beside-{i}-0.webp'),get(f'ground-near-{i}-0.webp'); H=T+g.shape[0]; W=b.shape[1]; c=np.zeros((H,W,4),np.float32); c[:b.shape[0]]=b; ga=g[...,3:]/255; und=c[T:].copy(); ua=und[...,3:]/255; oa=ga+ua*(1-ga); c[T:,:,:3]=(g[...,:3]*ga+und[...,:3]*ua*(1-ga))/np.maximum(oa,1e-4); c[T:,:,3:]=oa*255
    x=np.arange(W); p=np.array(P,float)*k; 
    for e,xe in((0,int(p[0,0])-3),(-1,int(p[-1,0])+3)):   # begin and end on the real ground
        y0=int(p[e,1]+900); col=(c[y0-90:y0+90,xe-4:xe+5,3]>128).mean(1)>.5; p[e,1]=y0-90+(np.argmin(col[::-1]) and len(col)-np.argmin(col[::-1]))-900 if not col.all() else p[e,1]
    if i==6: xs=np.arange(int(p[-1,0]),int(760*k)); c[:int(p[-1,1]+900-40),xs[0]:xs[-1]+1,3]=0   # crumbs beside the right hill
    cur=PC(p[:,0],p[:,1]+900)(x.clip(p[0,0],p[-1,0])); rng=np.random.default_rng(i); ease=np.clip(np.minimum(x-p[0,0],p[-1,0]-x)/80,0,1); cur=cur+(G1(rng.normal(0,1,W),3)*5+G1(rng.normal(0,1,W),25)*12)*ease
    side=np.clip(np.minimum(x-p[0,0],p[-1,0]-x)/50,0,1)[None,:]; Y=np.arange(H)[:,None]; M=int(900+445*k); src=c[(2*M-Y).clip(0,H-1),x[None,:]]; down=np.clip((M-Y)/60,0,1); new=c.copy(); w=(down*side)[...,None]; new[...,:3]=c[...,:3]*(1-w)+src[...,:3]*w
    al=np.clip((Y-cur[None,:])/2.2+.5,0,1)*255; zone=(side>0); hard=np.where(zone,1,0); new[...,3]=np.where(hard&(Y<M),al,c[...,3]); full=np.where((Y<M)&zone&(c[...,3]<250),1,0)[...,None]; new[...,:3]=np.where(full&(Y>=cur[None,:]-4)[...,None],src[...,:3],new[...,:3]); new=calm(new)
    save(new[:b.shape[0]],f'beside-{i}-0.webp'); bot=new[T:].copy(); bot[...,3]=np.where(zone&(Y[T:]<M),bot[...,3],g[...,3]); save(bot,f'ground-near-{i}-0.webp')
for i in(0,1,7,8): n=f'beside-{i}-0.webp'; save(calm(get(n)),n)
if q=='winter':
    for i in(3,4,5):
        n=f'ground-near-{i}-0.webp'; a=get(n); top=np.argmax(a[...,3]>128,0); Y=np.arange(a.shape[0])[:,None]; d=Y-G1(top.astype(float),6)[None,:]; lum=a[...,:3].mean(2); z=(d<75)&(a[...,3]>0); bad=G(((lum<185)&z).astype(np.float32),5)*4; w=(np.clip(bad,0,1)*np.clip((75-d)/25,0,1))[...,None]; ref=np.median(a[(d>80)&(d<200)&(a[...,3]>250)][:,:3],0); s=np.roll(a,-110,0)[...,:3]; s=np.where(s.mean(2,keepdims=True)<185,ref,s); a[...,:3]=a[...,:3]*(1-w)+s*w; save(a,n)
