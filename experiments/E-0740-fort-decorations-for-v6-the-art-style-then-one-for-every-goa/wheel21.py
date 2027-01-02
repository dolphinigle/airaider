"""wheel21.py: the Spinning Wheel turns (point 4627). Its eight spokes turn inside the still rim; the clean spokes are the middle value of the wheel turned eight times by 45 degrees, so what stands before them falls out of the part and lies over it again (front).  python3 wheel21.py measure | make"""
import sys, json, numpy as np; from PIL import Image; from scipy import ndimage as nd, optimize as op
S='/tmp/claude-1000/s/747436405137/scratchpad/'; i='spinning-wheel'; im=Image.open(f'raw/all/{i}.webp').convert('RGBA'); W,H=im.size; a=np.asarray(im).astype(float); p=a.copy(); p[...,:3]*=a[...,3:]/255; yy,xx=np.mgrid[:H,:W]
def turned(deg,cx,cy,src=p):
    t=np.radians(deg); c,s=np.cos(t),np.sin(t); X=cx+(xx-cx)*c-(yy-cy)*s; Y=cy+(xx-cx)*s+(yy-cy)*c; return np.stack([nd.map_coordinates(src[...,k],[Y,X],order=1,mode='constant') for k in range(4)],-1)
def err(c,lo=18,hi=86): R=np.hypot(xx-c[0],yy-c[1]); m=(R>lo)&(R<hi); return float(np.mean([np.abs(turned(d,*c)-p)[m].mean() for d in(45,90,180)]))
def measure():
    g=min((err((x,y)),x,y) for x in range(194,205,2) for y in range(110,121,2)); r=op.minimize(err,g[1:],method='Nelder-Mead',options=dict(xatol=.1,fatol=.02,maxiter=40)); cx,cy=r.x; print('hub',round(cx,2),round(cy,2),'error',round(r.fun,2))
    T=np.stack([turned(d,cx,cy) for d in range(0,360,45)]); med=np.median(T,0); R=np.hypot(xx-cx,yy-cy); d=np.abs(p-med).max(-1)
    for lo in range(0,124,6): m=(R>=lo)&(R<lo+6); print(lo,'alpha',int(med[m][:,3].mean()),'differs',round(float((d[m]>60).mean()),2),end=' | ')
    print(); return cx,cy,med,R,d
def make(r):
    cx,cy,med,R,d=measure(); q=med.copy(); al=np.maximum(q[...,3:],1); q[...,:3]=np.clip(q[...,:3]*255/al,0,255); edge=np.clip(r+.5-R,0,1); part=q.copy(); part[...,3]*=edge
    f=a.copy(); far=nd.binary_opening((d>70)&(R<r),iterations=1); lab,n_=nd.label(far); keep=[k for k in range(1,n_+1) if (lab==k).sum()>120 and (R[lab==k]>r-4).any()]; print('pieces',[(int((lab==k).sum()),round(float(R[lab==k].min())),round(float(R[lab==k].max()))) for k in range(1,n_+1) if (lab==k).sum()>40],'kept',len(keep)); far=nd.binary_dilation(np.isin(lab,keep),iterations=1); f[...,3]*=(far|(R>=r)); still=a.copy(); still[...,3]*=(1-edge)*1.0+edge*far
    n=int(r)+2; x0,y0=cx-n,cy-n; P=Image.fromarray(part.clip(0,255).astype('uint8')).transform((2*n,2*n),Image.AFFINE,(1,0,x0,0,1,y0),Image.BICUBIC)
    Image.fromarray(still.clip(0,255).astype('uint8')).save(f'raw/all/{i}--still.webp',quality=95); P.save(f'raw/all/{i}--part.webp',quality=95); Image.fromarray(f.clip(0,255).astype('uint8')).save(f'raw/all/{i}--front.webp',quality=95)
    m=dict(kind='turn',amount=360,seconds=14,x=round(float(cx)/W,4),y=round(float(cy)/H,4),w=round(2*n/W,4),h=round(2*n/H,4),part=f'{i}--part',still=f'{i}--still',front=f'{i}--front'); J=json.load(open('layers.json')); J[i]=m; json.dump(J,open('layers.json','w'),indent=0); print(m,'before the spokes',int(far.sum()),'pixels')
    o=Image.new('RGB',(W*4+100,H+40),'#8c8c8c'); o.paste(im,(20,20),im)
    for k,g in enumerate((0,15,30)):
        c=Image.fromarray(still.clip(0,255).astype('uint8')); t=Image.new('RGBA',(W,H)); t.paste(P.rotate(g,resample=Image.BICUBIC),(round(x0),round(y0))); c.alpha_composite(t); fr=Image.fromarray(f.clip(0,255).astype('uint8')); c.alpha_composite(fr); o.paste(c,(40+W+(W+20)*k,20),c)
    o.resize((o.width*2//1,o.height*2)).save(S+'wheel21.png')
if sys.argv[1]=='measure': measure()
else: make(float(sys.argv[2]))
