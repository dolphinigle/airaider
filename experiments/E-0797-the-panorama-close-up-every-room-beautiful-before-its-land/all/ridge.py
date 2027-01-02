"""python3 ridge.py LAND-SEASON...: the upper edge of the far land against the sky (mountains, far woods) without the magenta that shone through it as a thin purple line (the designer on Taiga, 2 January 2027).
Points near the edge that are pinker than the land just inside take that land's colour; purple hills stay purple, since their inside is as purple. Run after join.py (it calls it); running it again changes nothing."""
import sys,json,numpy as np; from PIL import Image; from scipy.ndimage import distance_transform_edt as E,gaussian_filter as G
D='/mnt/work/airaider/airaider-data/panorama-all/'; PX=14
def clean(a):   # a: float 0..1, RGBA
    al=a[...,3]; off=al<.08
    if not off.any() or off.all(): return a,0
    d=E(np.pad(~off,((1,0),(0,0)),constant_values=False)[1:] if off[0].any() else ~off); near=(d<=PX)&~off; ins=(al>.97)&(d>PX*.8)&(d<PX*3)
    if not near.any() or not ins.any(): return a,0
    c=a[...,:3]; w=G(ins.astype(np.float32),8)+1e-5; q=np.stack([G(c[...,i]*ins,8)/w for i in range(3)],2); p=lambda v:np.minimum(v[...,0],v[...,2])-v[...,1]; x=np.clip((p(c)-np.maximum(p(q),-.06)-.004)/.03,0,1)*near*np.clip(w*50,0,1)
    l=np.array([.3,.59,.11],np.float32); t=q*((c@l)/np.maximum(q@l,.05))[...,None].clip(.6,1.5); o=a.copy(); o[...,:3]=c*(1-x[...,None])+t*x[...,None]; return o.clip(0,1),int((x>.3).sum())
def go(n):
    O=D+n+'/out/'; J=json.load(open(O+'near.json')); k=0
    for f in sorted({p['f'] for l in J['layers'] if l['name'] in('ground','far','middle') for p in l['pieces'] if not p['f'].startswith('land/')}):
        a=np.asarray(Image.open(O+f).convert('RGBA'),np.float32)/255; h=a.shape[0]; top=(a[...,3]<.08).any(1); n_=min(h,int(np.nonzero(top)[0].max())+4*PX) if top.any() else 0
        if not n_: continue
        b,c=clean(a[:n_])
        if c>30: o=a.copy(); o[:n_]=b; Image.fromarray((o*255).round().astype('uint8'),'RGBA').save(O+f,quality=92,method=4); k+=c
    return f'{n}: {k} purple points taken off the far edge'
if __name__=='__main__':
    for n in sys.argv[1:]: print(go(n),flush=True)
