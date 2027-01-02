"""The layers of a land built in layers (far, middle, close), before they are cut: painted on below where a nearer layer now lies lower (extend), and what stands wrong in them (clearing)."""
import numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as G,gaussian_filter1d as G1,maximum_filter1d
K=3840/2332; ss=lambda t:(lambda v:v*v*(3-2*v))(np.clip(t,0,1))
# which layers go on below their painted edge (the designer: "if you need them to be larger just draw them")
EXTEND={**{(l,'summer'):('far',) for l in('forest','jungle')},**{(l,s):('far',) for l in('hills','wasteland') for s in('summer','autumn','winter','spring')}}
def extend(im,mid,dry=False):   # soft colour for the artist (words.ON): first what the edge ends in, then the colours of the layer before it
    a=np.asarray(im,np.float32)/255; h,w=a.shape[:2]; rows=np.arange(h); dark=G(((a[...,:3].max(2)<(.07 if dry else .33))&(a[...,3]>.5)).astype(np.float32),6)>.25; lowest=int(np.median(h-1-(a[...,3]>.5)[::-1].argmax(0))); dark[:int(lowest*(.55 if dry else .74))]=False; on=(a[...,3]>.5)&~dark; b=h-1-on[::-1].argmax(0); b=np.minimum(b,int(np.median(b))); b=np.minimum(b,-maximum_filter1d(-b,61)); b=G1(b.astype(np.float32),25).astype(int); m=np.asarray(mid,np.float32)/255; mo=m[...,3]>.5; t=mo.argmax(0)
    edge=np.stack([a[np.clip(b-d,0,h-1),np.arange(w),:3] for d in range(6,60,6)]).mean(0); land=np.stack([m[np.clip(t+d,0,h-1),np.arange(w),:3] for d in range(90,330,24)]).mean(0); edge,land=[np.stack([G1(q[:,c],s,mode='nearest') for c in range(3)],1) for q,s in((edge,40),(land,70))]
    land=land*.45+.55*G1(edge,120,axis=0) if dry else land*.75+.25*a[on][:,:3].mean(0); y=(rows[:,None]-b[None])/K; wave=(9*np.sin(np.arange(w)/190.)+6*np.sin(np.arange(w)/71.))[None]; k=ss((y-22-wave)/26)[...,None]; c=edge[None]*(1-k)+land[None]*k; f=ss(y/6+1)[...,None]; o=a.copy(); o[...,:3]=a[...,:3]*(1-f)+c*f; o[...,3]=np.where(y>-6,1,a[...,3]); return Image.fromarray((o.clip(0,1)*255).round().astype('uint8'),'RGBA')
def clearing(im):   # the Forest in summer: a bare meadow with a piece of path in the wood right behind the Gate; the wood beside it stands there now, for the artist to grow together (words.WOOD)
    a=np.asarray(im,np.float32).copy(); x0,x1,y0,y1=1680,2150,840,1390; X,Y=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1)); w=(ss((X-x0)/50)*ss((x1-X)/50)*ss((Y-y0)/40)*ss((y1-Y)/40))[...,None]; d=a[y0+130:y1+130,x0-520:x1-520]; q=a[y0:y1,x0:x1]; q[...,:3]=q[...,:3]*(1-w)+d[...,:3]*w; a[y0:y1,x0:x1]=q; return Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA')
def whole(f,w,h):   # a layer the artist painted new in one picture first (panorama-all/<name>), cut free of its magenta and as large as the old one
    import join; D='/mnt/work/airaider/airaider-data/panorama-all/'; c,a=join.split(D+f,1774,887); return Image.fromarray((np.dstack([c,a]).clip(0,1)*255).round().astype('uint8'),'RGBA').resize((w,h),Image.LANCZOS)
NEW={('mountains',s,'far'):f'mountains-far/raw/pics/F{"" if s=="summer" else "-"+s}.png' for s in('summer','autumn','winter','spring')}   # real country under the peaks, where there was only water and a smear (the designer saw it as a gap from high up)
def get(A,l,s,F,n,unblack):
    if (l,s,n) in NEW: return whole(NEW[l,s,n],3840,1920),False
    im=Image.open(A+F[n]).convert('RGBA'); bad=False
    if n=='far': im,bad=unblack(im)
    if (l,s,n)==('forest','summer','close'): im=clearing(im)
    if n in EXTEND.get((l,s),()): im=extend(im,Image.open(A+F['middle']).convert('RGBA'),l=='wasteland')
    return im,bad
