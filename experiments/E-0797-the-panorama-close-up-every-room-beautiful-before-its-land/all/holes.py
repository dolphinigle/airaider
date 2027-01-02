"""python3 holes.py [-n] LAND-SEASON...: holes inside a hillside, where magenta left in a season's first draft was cut out as if it were sky (Hills in spring and winter, 2 January 2027). Each is closed with a piece of the same slope from close by, the one whose rim fits best. Only for lands whose layers have nothing to see through (LANDS). -n: count only. join.py calls it before ridge.py."""
import sys,json,numpy as np; from PIL import Image; from scipy.ndimage import label,find_objects,binary_dilation as B,gaussian_filter as G
D='/mnt/work/airaider/airaider-data/panorama-all/'; LANDS=('hills','mountains','plains','taiga')
def close(a,write=True):   # a: uint8 RGBA, a whole layer
    al=a[...,3]; R,k=label(al<128); edge=set(np.unique(R[0]))|set(np.unique(R[-1])); n=0; big=[]; rng=np.random.default_rng(5); H,W=al.shape; solid=al>250
    for g,b in enumerate(find_objects(R),1):
        if b is None or g in edge: continue
        z=int((R[b]==g).sum())
        if z<12: continue
        if z>90000: big.append((z,b[1].start,b[0].start)); continue
        n+=1
        if not write: continue
        m=26; y0,y1,x0,x1=max(0,b[0].start-m),min(H,b[0].stop+m),max(0,b[1].start-m),min(W,b[1].stop+m); h=R[y0:y1,x0:x1]==g; fill=B(h,iterations=10); ring=B(fill,iterations=8)&~fill&solid[y0:y1,x0:x1]; here=a[y0:y1,x0:x1].astype(np.float32); best=None
        for t in range(700):
            r=60+t*.8; dx,dy=int(rng.integers(-r-(x1-x0),r+(x1-x0))),int(rng.integers(-r*.5-(y1-y0)*.5,r+(y1-y0)))
            if y0+dy<0 or y1+dy>H or x0+dx<0 or x1+dx>W or not solid[y0+dy:y1+dy,x0+dx:x1+dx][fill].all(): continue
            if (R[y0+dy:y1+dy,x0+dx:x1+dx][fill]>0).any(): continue
            e=float(((a[y0+dy:y1+dy,x0+dx:x1+dx,:3].astype(np.float32)-here[...,:3])[ring]**2).mean()) if ring.any() else t
            if best is None or e<best[0]: best=(e,dx,dy)
        if best is None: big.append((z,b[1].start,b[0].start)); continue
        _,dx,dy=best; w=np.clip(G(fill.astype(np.float32),3)*1.6,0,1); w[h]=1; w=np.maximum(w,B(h,iterations=5))[...,None]; src=a[y0+dy:y1+dy,x0+dx:x1+dx].astype(np.float32); ok=solid[y0+dy:y1+dy,x0+dx:x1+dx][...,None]; w=w*ok*~((R[y0:y1,x0:x1]>0)&~h)[...,None]   # never out into the open sky
        out=here*(1-w)+src*w; out[...,3]=np.maximum(here[...,3],out[...,3]); a[y0:y1,x0:x1]=out.round().astype('uint8')
    return n,big
def go(n,write=True):
    if n.split('-')[0] not in LANDS: return None
    O=D+n+'/out/'; J=json.load(open(O+'near.json')); t=[]
    for l in J['layers']:
        if l['name'] not in('middle','close'): continue   # the far hills' ridge is sky and haze, not holes
        P=l['pieces']; I=[np.asarray(Image.open(O+p['f']).convert('RGBA')) for p in P]; xs=sorted({p['at'][0] for p in P}); ys=sorted({p['at'][1] for p in P}); ww=[max(i.shape[1] for p,i in zip(P,I) if p['at'][0]==x) for x in xs]; hh=[max(i.shape[0] for p,i in zip(P,I) if p['at'][1]==y) for y in ys]
        a=np.zeros((sum(hh),sum(ww),4),'uint8'); at=[(sum(hh[:ys.index(p['at'][1])]),sum(ww[:xs.index(p['at'][0])])) for p in P]
        for (y,x),i in zip(at,I): a[y:y+i.shape[0],x:x+i.shape[1]]=i
        k,big=close(a,write); t.append(f"{l['name']} {k}"+(f' (left open: {big[:4]})' if big else ''))
        if write and k:
            for (y,x),i,p in zip(at,I,P):
                q=a[y:y+i.shape[0],x:x+i.shape[1]]
                if (q!=i).any(): Image.fromarray(q,'RGBA').save(O+p['f'],quality=92,method=4)
    return 'holes closed: '+', '.join(t) if write else f'{n} holes: '+', '.join(t)
if __name__=='__main__':
    A=sys.argv[1:]; w='-n' not in A
    for n in A:
        if n!='-n': print(n,go(n,w),flush=True)
