"""Takes the earring off a kept catfolk picture (point 3652): only the ear's patch of the edited crop goes back on the original. -> raw/pics/<new>.png"""
import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw
from scipy.ndimage import binary_dilation
S=sys.argv[1]+'/'   # a scratch folder for the close-ups
for src,box,new in(('bazaar-h1',(258,44,326,118),'envoy-bazaar-h2'),('bazaar-man1',(164,62,242,132),'envoy-bazaar-man1b')):
    o=Image.open(f"raw/pics/envoy-{src}.png").convert('RGBA'); a=np.asarray(Image.open(f'raw/ref/ear-{src}.png').convert('RGB')).astype(float)
    E=Image.open(f'raw/pics/ear-{src}.png').convert('RGB'); best=None; x0,y0,x1,y1=box; m=60
    ys,xs=slice(max(0,y0-m),y1+m),slice(max(0,x0-m),x1+m); w=np.ones(a.shape[:2],bool); w[y0:y1,x0:x1]=0   # aligned on what lies round the ear
    for z in np.arange(.985,1.0151,.0025):
        n=round(600*z); e=np.asarray(E.resize((n,n),Image.LANCZOS)).astype(float)
        for dy in range(-10,11,2 if best is None else 1):
            for dx in range(-10,11):
                b=np.zeros_like(a)
                c=(n-600)//2; Y=np.clip(np.arange(ys.start,min(600,ys.stop))+c+dy,0,n-1); X=np.clip(np.arange(xs.start,min(600,xs.stop))+c+dx,0,n-1)
                d=np.abs(e[np.ix_(Y,X)]-a[ys,xs]).mean(2)[w[ys,xs]].mean()
                if best is None or d<best[0]: best=(d,n,dy,dx)
    d,n,dy,dx=best; c=(n-600)//2; e=np.asarray(E.resize((n,n),Image.LANCZOS)); I=np.clip(np.arange(600)+c+dy,0,n-1); J=np.clip(np.arange(600)+c+dx,0,n-1); e=Image.fromarray(e[np.ix_(I,J)])
    print(src,'difference round the ear',round(d,2),best[1:])
    M=Image.new('L',(600,600),0); ImageDraw.Draw(M).rounded_rectangle(box,14,fill=255); M=M.filter(ImageFilter.GaussianBlur(4))
    r=np.asarray(o).copy().astype(float); P=np.asarray(e).astype(float); k=np.asarray(M)[...,None]/255.
    grey=np.abs(P-138).max(2); al=np.clip((grey-14)/30,0,1)*255   # the grey behind him is see-through again
    al=np.where(np.asarray(Image.fromarray((al>0).astype('uint8')*255).filter(ImageFilter.MaxFilter(3)))>0,al,0)
    t=r[0:600,212:812]; t[...,:3]=t[...,:3]*(1-k)+P*k; t[...,3]=t[...,3]*(1-k[...,0])+al*k[...,0]; r[0:600,212:812]=t
    f=Image.fromarray(r.round().astype('uint8')); f.save(f'raw/pics/{new}.png')
    g=Image.new('RGBA',f.size,'#5a4a63'); g.alpha_composite(f); v=(212+x0-110,max(0,y0-90),212+x1+130,y1+130); g=g.crop(v).convert('RGB'); g.resize((g.width*3,g.height*3),Image.LANCZOS).save(S+f'fix-{src}.png')
