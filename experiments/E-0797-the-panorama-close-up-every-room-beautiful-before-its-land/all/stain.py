"""python3 stain.py: Plains in spring: a magenta stain on a ploughed field (3 January 2027) turned to the field's own brown. Original: kept/plains-spring-stain/. Can be run again."""
import json,os,shutil,see,numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as G,binary_opening as Op,binary_dilation as B
n='plains-spring'; D='/mnt/work/airaider/airaider-data/panorama-all/'; O=D+n+'/out/'; K=D+f'kept/{n}-stain/'; os.makedirs(K,exist_ok=True)
l=[x for x in json.load(open(O+'near.json'))['layers'] if x['name']=='ground'][0]; P,sc=see.place(1200,-1500,.8)[:2]; R=[i/2 for i in range(int(l['rows']['sea'][0]*2)+2,1554)]; Q=[]
for sx,sy in((930,690),(1330,880)):
    r=min(R,key=lambda r:abs(P(0,r-47,see.share(l['rows'],r))[1]-sy)); s=see.share(l['rows'],r); Q+=[(sx-P(0,0,s)[0])/sc(s),r-47]
x0,x1=sorted((Q[0],Q[2])); y0,y1=sorted((Q[1],Q[3])); x0-=60; print([round(v) for v in(x0,y0,x1,y1)])
for p in l['pieces']:
    ux,uy=p['at']; w,h=p['size']
    if ux>x1 or ux+w<x0 or uy>y1 or uy+h<y0: continue
    k=K+p['f']; os.path.exists(k) or shutil.copy2(O+p['f'],k); a=np.asarray(Image.open(k).convert('RGBA')).astype(np.float32).copy(); H,W=a.shape[:2]; X=ux+np.arange(W)[None]*w/W; Y=uy+np.arange(H)[:,None]*h/H
    box=(X>x0)&(X<x1)&(Y>y0)&(Y<y1); r,g,b=a[...,0],a[...,1],a[...,2]; L=a[...,:3].mean(2); field=box&(r-g>18)&(L<150); t=G(((b-g)*field).astype(np.float32),5)/np.maximum(G(field.astype(np.float32),5),.05); bad=field&(t>6); bad=Op(bad,iterations=1); good=field&(t<-4)
    print(p['f'],'stained',int(bad.sum()),'brown',int(good.sum()))
    if bad.sum()<200: continue
    m=a[...,:3][good].mean(0); m/=m.mean(); w_=np.clip(G(B(bad,iterations=3).astype(np.float32),3),0,1)*field; lum=.35*r+.5*g+.15*b; gl=.35*m[0]+.5*m[1]+.15*m[2]; lift=lum[good].mean()/max(1,lum[bad].mean()); new=(lum*lift/gl)[...,None]*m; w_=w_[...,None]; a[...,:3]=a[...,:3]*(1-w_)+new*w_
    Image.fromarray(a.clip(0,255).round().astype('uint8')).save(O+p['f'],quality=95,method=4,exact=True)
