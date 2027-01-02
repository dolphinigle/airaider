"""python3 mendfront.py LAND-SEASON...: the near ground's faults, each by eye (units of near.json). Always starts from the kept originals, so it can run again."""
import sys,glob,os,shutil,numpy as np; from front import *; from scipy.ndimage import gaussian_filter as G, gaussian_filter1d as G1, maximum_filter as MX; from scipy.interpolate import PchipInterpolator as PC
GREEN,DRY,SNOW,STRAW=(.95,1.12,.5),(1.25,.98,.5),(.97,1,1.07),(1.12,1,.72)
magenta=lambda a,t=8:np.clip((np.minimum(a[...,0],a[...,2])-a[...,1]-t)/24,0,1)
def calm(f,tint,t=8): a=f.c; w=magenta(a,t)[...,None]; l=a[...,:3]@np.array([.35,.4,.25],np.float32); a[...,:3]=a[...,:3]*(1-w)+np.stack([l*c for c in tint],-1)*w
def slope(n,P,M,tint,pad=6,t=4):   # one smooth ground line through P; above it nothing, below it the ground itself (from below M, turned over) wherever it was magenta or missing
    x0,x1=P[0][0],P[-1][0]; f=Front(n,(x0-pad,411.5,x1+pad,734)); c=f.c; H,W=c.shape[:2]; X=lambda u:(u-f.b[0])*U; Yy=lambda u:(u-f.b[1])*U; p=np.array([(X(a),Yy(b)) for a,b in P]); x=np.arange(W); Y=np.arange(H)[:,None]
    for e,s in((0,-1),(-1,1)):
        xe=int(p[e,0]+s*6); y0=int(p[e,1]); col=(c[y0-70:y0+70,max(0,xe-4):xe+5,3]>128).mean(1)>.5; q=np.flatnonzero(~col); p[e,1]=y0-70+(q.max()+1 if len(q) else 70)
    r=np.random.default_rng(3); cur=PC(p[:,0],p[:,1])(x.clip(p[0,0],p[-1,0])); ease=np.clip(np.minimum(x-p[0,0],p[-1,0]-x)/80,0,1); cur=cur+(G1(r.normal(0,1,W),3)*4+G1(r.normal(0,1,W),25)*9)*ease; zone=((x>=p[0,0])&(x<=p[-1,0]))[None,:]; m=int(Yy(M)); src=c[(2*m-Y).clip(0,H-1),x[None,:]]
    bad=((magenta(c,t)>.25)|(c[...,3]<250))&zone&(Y<m)&(Y>cur[None,:]-6); w=np.clip(G(MX(bad.astype(np.float32),25),10)*1.6,0,1)*np.clip((m-Y)/45,0,1)*(Y>cur[None,:]-8); w=w*np.clip(np.minimum(x-p[0,0],p[-1,0]-x)/70,0,1)[None,:]; w=np.where(bad&(c[...,3]<250),1,w)[...,None]*zone[...,None]; c[...,:3]=c[...,:3]*(1-w)+src[...,:3]*w; al=np.clip((Y-cur[None,:])/2.2+.5,0,1)*255; c[...,3]=np.where(zone&(Y<m),al,c[...,3]); calm(f,tint); f.save()
def lowest(n,x0,x1,y0=411.5):   # only the ground stays in these columns: lines and crumbs that float over it go
    f=Front(n,(x0,y0,x1,734)); a=f.c[...,3]; s=a>60; H=len(s); up=s[::-1]; first=np.argmax(up,0); gap=np.where(np.arange(H)[:,None]>first[None,:],~up,False); g=np.argmax(gap,0); g=np.where(gap.any(0),g,H); keep=(np.arange(H)[:,None]<g[None,:]+2)[::-1]; a[~keep]=0; f.save()
def clear(n,*b): f=Front(n,b); f.c[...,3]=0; f.save()
def tint(n,b,t,k=8): f=Front(n,b); calm(f,t,k); f.save()
def pinkline(n,b,t): f=Front(n,b); a=f.c; w=np.clip((np.minimum(a[...,0],a[...,2])-a[...,1]+2)/14,0,1)*np.clip((a[...,2]/np.maximum(a[...,0],1)-.52)/.12,0,1)*np.clip((a[...,0]-120)/30,0,1); l=a[...,:3]@np.array([.35,.4,.25],np.float32); w=w[...,None]; a[...,:3]=a[...,:3]*(1-w)+np.stack([l*c for c in t],-1)*w; f.save()
def fern(n,x,half,y1):   # a plant cut straight on its right side gets its free left side turned over
    f=Front(n,(x-half,600,x+half,y1)); c=f.c; h,w=c.shape[:2]; m=w//2; l=c[:,:m][:,::-1]; fade=np.clip((h-np.arange(h))/40,0,1)[:,None,None]; r=c[:,m:m+m].copy(); A=l[...,3:]/255*fade; B=r[...,3:]/255*np.where(np.arange(h)[:,None,None]<(y1-600-9)*U,0,1); o=A+B*(1-A); c[:,m:m+m]=np.concatenate([(l[...,:3]*A+r[...,:3]*B*(1-A))/np.maximum(o,1e-4),o*255],-1); f.save()
def clone(n,b,dx,dy=0,soft=4):   # the box takes the picture dx,dy beside it
    x0,y0,x1,y1=b; X0,X1,Y0,Y1=min(x0,x0+dx),max(x1,x1+dx),min(y0,y0+dy),max(y1,y1+dy); f=Front(n,(X0,Y0,X1,Y1)); u=lambda v:round(v*U); q=(slice(u(y0-Y0),u(y1-Y0)),slice(u(x0-X0),u(x1-X0))); h,w=f.c[q].shape[:2]; r=(slice(u(y0+dy-Y0),u(y0+dy-Y0)+h),slice(u(x0+dx-X0),u(x0+dx-X0)+w)); s=f.was[r]; h,w=min(h,s.shape[0]),min(w,s.shape[1]); q=(slice(q[0].start,q[0].start+h),slice(q[1].start,q[1].start+w)); e=u(soft); yy,xx=np.arange(h)[:,None],np.arange(w)[None,:]; k=np.clip(np.minimum(np.minimum(xx,w-1-xx),np.minimum(yy,h-1-yy))/e,0,1)[...,None]; f.c[q]=f.c[q]*(1-k)+s[:h,:w]*k; f.save()
def jungle(n,t):
    q=n[7:]; clear(n,371,618,396,657.2); clear(n,1285,618,1293.5,657.2); clear(n,1285,652,1301,657.2)
    slope(n,[(394,675),(410,670),(440,659),(466,656)] if q=='spring' else [(394,675),(408,671),(424,664),(442,660)],686,t); slope(n,[(1212,661),(1250,665),(1275,671),(1288,673)] if q=='winter' else [(1254,663),(1264,667),(1275,671),(1288,673)],688,t); lowest(n,436,500); (clear(n,443,636,462,654.6),clear(n,1293,655,1300,661)) if q=='winter' else (fern(n,1238,24,668),slope(n,[(1257,656),(1263,662),(1272,669),(1288,673)],688,t)); q=='spring' and clear(n,467,640,489,656.5); tint(n,(300,560,1420,734),t)
def snow(n,b,src):   # Volcanic in winter: the lower ground takes the snow of its own hill: soft patches of clean snow laid over one another
    x0,y0,x1,y1=b; f=Front(n,(x0,590,x1,734)); g=Front(n,src).c[...,:3]; u=lambda v:round(v*U); H,W=f.c.shape[:2]; r=np.random.default_rng(5); pw,ph=u(46),u(24); e=np.minimum(np.minimum.outer(np.arange(ph),np.full(pw,9999)),(ph-1-np.arange(ph))[:,None]); ex=np.minimum(np.arange(pw),pw-1-np.arange(pw))[None,:]; soft=(np.clip(e/u(8),0,1)*np.clip(ex/u(13),0,1)); soft=(soft*soft*(3-2*soft))[...,None]; lay=np.zeros((H,W,3),np.float32); cov=np.zeros((H,W,1),np.float32); P=[(px+r.integers(-60,60),py+r.integers(-30,30)) for py in range(u(y0-590)-ph//2,u(y1-590),ph//3) for px in range(-pw//2,W,pw//3)]; r.shuffle(P)
    for px,py in P:
        sx,sy=r.integers(0,g.shape[1]-pw),r.integers(0,g.shape[0]-ph); t=g[sy:sy+ph,sx:sx+pw]; X0,X1,Y0,Y1=max(0,px),min(W,px+pw),max(0,py),min(H,py+ph)
        if X1<=X0 or Y1<=Y0: continue
        q=(slice(Y0,Y1),slice(X0,X1)); z=(slice(Y0-py,Y1-py),slice(X0-px,X1-px)); k=soft[z]; lay[q]=lay[q]*(1-k)+t[z]*k; cov[q]=cov[q]*(1-k)+k
    lay/=np.maximum(cov,1e-3); Y=np.arange(H)[:,None]; X=np.arange(W)[None,:]; m=np.clip((Y-u(y0-590))/60,0,1)*np.clip((u(y1-590)-Y)/25,0,1)*(np.clip((W-X)/260,0,1) if x0<400 else np.clip(X/260,0,1))*np.clip(cov[...,0]*4,0,1); m=m[...,None]; f.c[...,:3]=f.c[...,:3]*(1-m)+lay*m; f.save()
TODO={'volcanic-winter':lambda n:(snow(n,(-88,622,450,708),(126,612,212,645)),snow(n,(1070,638,1758,708),(1536,616,1690,646)),slope(n,[(352,647),(380,652),(405,657),(428,661.5)],690,SNOW)),
'jungle-summer':lambda n:jungle(n,GREEN),'jungle-autumn':lambda n:jungle(n,DRY),'jungle-winter':lambda n:jungle(n,(1,1.02,.8)),'jungle-spring':lambda n:jungle(n,GREEN),
'hills-autumn':lambda n:(slope(n,[(385,668),(405,666),(430,663),(450,664)],690,DRY,t=-14),slope(n,[(1243,652.5),(1265,650),(1285,646),(1303,641)],676,DRY,t=-14)),
'hills-winter':lambda n:(slope(n,[(392,670),(430,673),(486,675)],694,SNOW,t=-5),slope(n,[(1188,657),(1230,650.5),(1265,647),(1303,641)],672,SNOW,t=-5),clone(n,(1146,680,1192,702),48)),
'savanna-summer':lambda n:(lowest(n,1084,1425),lowest(n,300,800)),'savanna-autumn':lambda n:(slope(n,[(398,648),(412,652.5),(425,655),(440,657.5)],676,DRY),lowest(n,421,800)),'savanna-spring':lambda n:lowest(n,390,800),
'riverlands-summer':lambda n:(lowest(n,380,418),lowest(n,1256,1302)),
'riverlands-autumn':lambda n:(tint(n,(360,670,440,734),DRY,2),tint(n,(1240,670,1330,734),DRY,2)),'riverlands-winter':lambda n:(tint(n,(360,670,440,734),STRAW,2),tint(n,(1240,670,1330,734),STRAW,2)),'riverlands-spring':lambda n:(tint(n,(360,680,440,734),GREEN,2),tint(n,(1240,680,1330,734),GREEN,2)),
'desert-autumn':lambda n:pinkline(n,(1040,411.5,1680,700),DRY),'forest-spring':lambda n:lowest(n,372,400)}
if __name__=='__main__':
    for n in sys.argv[1:] or TODO:
        for f in glob.glob(D+'kept/'+n+'-front/*.webp'): shutil.copy2(f,D+n+'/out/'+os.path.basename(f))
        TODO[n](n)
