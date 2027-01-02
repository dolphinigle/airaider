"""python3 under.py LAND-SEASON...: Plains and Riverlands in autumn, winter and spring: the old painting's lowest rows are filler (a mosaic of stretched pixels the near ground used to hide), and the artist painted it again. Since the near ground lies lower (4443) it showed behind it. From row FROM down the new painting above goes on there, mirrored, so the joint is seamless. join.py calls it."""
import sys,json,os,numpy as np; from PIL import Image
FROM={(l,s):662 for l in('plains','riverlands') for s in('autumn','winter','spring')}
def go(l,s,D):
    r=FROM.get((l,s))
    if not r: return ''
    P=[p for p in next(x for x in json.load(open(D+'near.json'))['layers'] if x['name']=='ground')['pieces']]; cols=sorted({p['at'][0] for p in P})
    for x in cols:
        T=sorted((p for p in P if p['at'][0]==x),key=lambda p:p['at'][1]); I=[Image.open(D+p['f']).convert('RGBA') for p in T]; a=np.concatenate([np.asarray(i) for i in I]).astype(np.float32); k=I[0].height/T[0]['size'][1]; R=round(r*k); n=a.shape[0]-R; m=a[R-n:R][::-1].copy(); q=round(7*k); t=np.clip(np.arange(-q,n)/q+1,0,1)[:,None,None]
        src=np.concatenate([a[R-q:R],m]); b=np.concatenate([a[R-q:R],a[R:]]); a[R-q:]=np.where(np.arange(-q,n)[:,None,None]<0,b,src); y=0
        for p,i in zip(T,I): Image.fromarray(a[y:y+i.height].clip(0,255).round().astype('uint8'),'RGBA').save(D+p['f'],quality=92,method=4); y+=i.height
    return f'filler rows painted over from {r}'
if __name__=='__main__':
    for n in sys.argv[1:]: print(n,go(*n.split('-'),f'/mnt/work/airaider/airaider-data/panorama-all/{n}/out/'),flush=True)
