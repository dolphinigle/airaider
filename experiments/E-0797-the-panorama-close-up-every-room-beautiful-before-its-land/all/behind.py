"""python3 behind.py LAND-SEASON GOOD-SEASON...: patches gone red or turquoise in the far layer behind the nearer hills (Hills in winter and spring, seen only from high up, 2 January 2027) are filled with the good season's far layer at the same place, in this season's own light and colour there"""
import sys,json,os,shutil,numpy as np; from PIL import Image; from scipy.ndimage import binary_dilation as B,gaussian_filter as G,binary_opening as Op
D='/mnt/work/airaider/airaider-data/panorama-all/'
BY_EYE={'hills-winter':[[(0,125),(130,125),(168,160),(215,182),(395,182),(505,212),(520,250),(500,335),(0,345)]],'hills-spring':[[(0,596),(112,596),(112,662),(0,662)],[(1375,668),(1473,668),(1473,686),(1375,686)]]}   # what the colour test leaves, in 620 points a 2048-point piece; spring's as laid 420 points lower
OFF={'hills-spring':420}
def whole(O,K=None): J=json.load(open(O+'near.json')); P=[p for l in J['layers'] if l['name']=='far' for p in l['pieces']]; assert len({p['at'][1] for p in P})==1; I=[np.asarray(Image.open((K if K and os.path.exists(K+p['f']) else O)+p['f']).convert('RGBA')) for p in P]; return P,I,np.concatenate(I,1).copy()
def go(n,good):
    O=D+n+'/out/'; K=D+'kept/'+n+'-far/'; P,I,a=whole(O,K); os.makedirs(K,exist_ok=True)
    for p in P: os.path.exists(K+p['f']) or shutil.copy2(O+p['f'],K+p['f'])
    b=whole(D+n.split('-')[0]+'-'+good+'/out/')[2]; assert a.shape==b.shape,(a.shape,b.shape); c=a[...,:3].astype(np.int16); R,Gr,Bl=c[...,0],c[...,1],c[...,2]; solid=a[...,3]>200; H=a.shape[0]; top=int(H*.14)
    red=solid&(R-Gr>34)&(Gr<110); red[:top]=0; red=Op(red,iterations=4); core=Op(red,iterations=12); core=B(core,iterations=14,mask=B(red,iterations=3)); rows=np.flatnonzero(core.sum(1)>40); 
    if not len(rows): print(n,'nothing'); return
    y0,y1=rows[0],rows[-1]; band=np.zeros_like(red); band[y0:y1+1]=1; cyan=band&solid&(Gr-R>28)&(Bl-R>28)&(Gr>120)&B(core,iterations=90); soft=G((R-(Gr+Bl)/2).astype(np.float32),14); tint=band&solid&(soft>-5)&B(core,iterations=260); bad=core|Op(cyan,iterations=5)|Op(tint,iterations=3); near=B(bad,iterations=30)
    from PIL import ImageDraw
    e=Image.new('L',(a.shape[1],H)); d=ImageDraw.Draw(e); [d.polygon([(x*2048/620,(y-OFF.get(n,0))*2048/620) for x,y in q],fill=255) for q in BY_EYE.get(n,[])]; eye=(np.asarray(e)>0)&solid; bad|=eye; near|=B(eye,iterations=10); near[:0]=0
    hole=band&(a[...,3]<250)&B(core,iterations=120); hole[:y0+int((y1-y0)*.22)]&=False; near|=B(hole,iterations=6)
    w=np.clip(G(near.astype(np.float32),9)*1.5-.25,0,1); w[bad&~eye]=1; w=np.maximum(w*~B(eye,iterations=40)+w*B(bad&~eye,iterations=12)*B(eye,iterations=40),np.clip(G(eye.astype(np.float32),42)*1.35-.1,0,1)*(eye|(soft>-9)|(np.arange(H)[:,None]>int(H*.38)))).clip(0,1); ok=solid&~near; ok[:int(H*.16)]=0; ok[int(H*.5):]=0; L=lambda z:z[...,:3].astype(np.float32).mean(2); lb=L(b); m=ok&(b[...,3]>200); rat=(a[...,:3][ok].astype(np.float32).mean(0)); sa,sb=L(a)[ok].std(),lb[m].std(); new=np.clip((lb-lb[m].mean())*min(.9,sa/sb*.8),-70,70)[...,None]+rat*1.06
    w=w[...,None]*(b[...,3:]>200); out=a.astype(np.float32); out[...,:3]=out[...,:3]*(1-w)+new*w; out[...,3]=np.maximum(out[...,3],255*w[...,0]*(w[...,0]>.5)); out=out.clip(0,255).round().astype('uint8'); x=0
    for p,i in zip(P,I): Image.fromarray(out[:,x:x+i.shape[1]]).save(O+p['f'],quality=95,method=4,exact=True); x+=i.shape[1]
    print(n,'filled',round(float((w>.5).mean())*100,1),'% of the far layer, rows',y0,y1)
if __name__=='__main__': go(*sys.argv[1:3])
