"""gong.py: the dinner gong's gong and ropes as a part of their own, behind the frame (point 4750): it hangs still, swings when it is pressed. From the accepted drawing raw/all/dinner-gong~3.webp; only the slivers that the posts hide are added.  python3 gong.py"""
import json, numpy as np; from PIL import Image
i='dinner-gong'; im=Image.open(f'raw/all/{i}~3.webp').convert('RGBA'); a=np.asarray(im).astype(float); H,W=a.shape[:2]; yy,xx=np.mgrid[:H,:W]; L,R,TOP=67,274,71; val=a[...,:3].mean(2)
# the round edge, from the rows where nothing touches it
P=[]
for y in [*range(122,156,2),*range(262,318,2)]:
    r=np.where(a[y,L+2:R-2,3]>128)[0]+L+2; P+=[(r.min(),y),(r.max()+1,y)]
P=np.array(P,float); M=np.c_[P[:,0]**2,P[:,1]**2,P[:,0],P[:,1]]; c=np.linalg.lstsq(M,np.ones(len(P)),rcond=None)[0]; cx,cy=-c[2]/2/c[0],-c[3]/2/c[1]; k=1+c[0]*cx**2+c[1]*cy**2; rx,ry=(k/c[0])**.5,(k/c[1])**.5; print('middle',round(cx,1),round(cy,1),'half',round(rx,1),round(ry,1))
inner=(xx>=L)&(xx<R)&(yy>=TOP)&(yy<324); brace=(yy<88)&((xx<100)|(xx>246)); part=inner&~brace
d=((xx+.5-cx)/rx)**2+((yy+.5-cy)/ry)**2; edge=(d**.5-1)*min(rx,ry)   # pixels outside (+) or inside (-) the round edge
part&=(edge<1)|((edge<7)&(xx>=72)&(xx<270))|((yy<112)&(xx>100)&(xx<246))   # the posts' own edge stays with the posts
p=a.copy(); p[~part]=0; st=a.copy(); st[part]=0
for y in range(150,270):   # the frame keeps nothing of the gong's brass beside its own dark edge
    for x in range(R,R+4):
        if val[y,x]>25: st[y,x]=0
        else: break
for y in range(150,270):
    for side,x0,xs in ((-1,L+5,range(L+4,-1,-1)),(1,R-6,range(R-5,W))):
        for x in xs:
            e=edge[y,x]
            if e>=.5: p[y,x]=0; continue
            q=p[y,x0].copy(); ink=np.clip((e+4.2)/1.2,0,1); q[:3]=q[:3]*(1-ink)+np.array([12,8,6])*ink; q[3]=255*np.clip(.5-e,0,1); p[y,x]=q
p,st=[Image.fromarray(v.clip(0,255).astype('uint8')) for v in (p,st)]; b=p.getbbox(); part=p.crop(b); w=Image.new('RGBA',(W,H)); w.alpha_composite(p); w.alpha_composite(st)
w.save(f'raw/all/{i}.webp',quality=95); st.save(f'raw/all/{i}--still.webp',quality=95); part.save(f'raw/all/{i}--part.webp',quality=95)
D=np.abs(np.asarray(w).astype(float)-a); print('whole against the accepted drawing: mean',round(D.mean(),2),'pixels off by more than 40:',int((D.max(2)>40).sum()),'part',b)
J=json.load(open('layers.json')); J[i]=dict(kind='swing',amount=5,seconds=1.8,pivot='top',x=round((b[0]+b[2])/2/W,4),y=round((b[1]+b[3])/2/H,4),w=round(part.width/W,4),h=round(part.height/H,4),part=f'{i}--part',still=f'{i}--still',behind=True,when='pressed'); json.dump(J,open('layers.json','w'),indent=0); print(J[i])
S='/tmp/claude-1000/s/747436405137/scratchpad/'; o=Image.new('RGBA',(W*3+80,H+60),(190,190,190,255))   # left, at rest, right
for n,g in enumerate((-5,0,5)):
    c=Image.new('RGBA',(W,H+40)); c.alpha_composite(p); c=c.rotate(g,center=((b[0]+b[2])/2,b[1]),resample=Image.BICUBIC); c.alpha_composite(st); o.alpha_composite(c,(20+n*(W+20),20))
o.convert('RGB').resize((o.width*3//2,o.height*3//2)).save(S+'swing.png')
