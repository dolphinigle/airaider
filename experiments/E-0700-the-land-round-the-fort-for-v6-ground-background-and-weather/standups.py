"""python3 standups.py <page folder>   the Waterside's upright things (islands, rocks, sails, palms, green slopes), each cut out of the paid picture, on one sheet; and where each stands (its waterline or foot decides how fast it moves). -> sky/tg-WAstand.webp and the list for taiga.js (point 3264)"""
import sys,json; O=sys.argv[1]; sys.argv=['x']; import numpy as np; from PIL import Image; from scipy import ndimage as N; from isles import labels
W,H=3840,1600; q=W/2332; full=np.asarray(Image.open('raw/earth/sea-full.png').convert('RGB')).astype(int); sky=(full[...,0]>200)&(full[...,1]<70)&(full[...,2]>200); T=[]
def pieces(i,dx,least,kind):
    L=np.roll(labels(i),dx,1)
    for v in range(1,11):
        l,n=N.label(N.binary_opening(L==v,iterations=1))
        for k,s in enumerate(N.find_objects(l)):
            m=l==k+1; A=m[s].sum()
            if A<least: continue
            M=np.asarray(Image.fromarray((m*255).astype('uint8')).resize((W,H),Image.BICUBIC)).astype(float); M=N.gaussian_filter(M,1.6)>105; M&=~sky; y,x=np.where(M)
            if not len(y): continue
            foot=np.percentile(y,99)/q; T.append((kind,foot,M,x.min(),y.min(),x.max()+1,y.max()+1))
pieces('WA-isles2',1,45,'isle'); pieces('WA-beach1',0,60,'beach')
R=[]; sheet=np.zeros((0,W,4),'uint8'); x0=y0=row=0; cv=np.zeros((6000,W,4),'uint8')
for kind,foot,M,a,b,c,d in sorted(T,key=lambda t:-(t[6]-t[4])):
    w,h=c-a+4,d-b+4
    if x0+w>W: x0=0; y0+=row; row=0
    al=N.gaussian_filter(M[b:d,a:c].astype(float),.7)*255; cv[y0+2:y0+2+d-b,x0+2:x0+2+c-a,:3]=full[b:d,a:c]; cv[y0+2:y0+2+d-b,x0+2:x0+2+c-a,3]=al
    slope=kind=='beach' and (c-a)/q>600; R.append([int(v) for v in (x0+2,y0+2,c-a,d-b)]+[float(round(a/q,2)),float(round(b/q,2)),float(round(700 if slope else foot,1)),1 if slope else 0]); x0+=w; row=max(row,h)
cv=cv[:y0+row]; Image.fromarray(cv).save(f'{O}/sky/tg-WAstand.webp',quality=94,method=4); R.sort(key=lambda r:(r[7],r[6])); json.dump(R,open('raw/earth/standups.json','w')); print(len(R),'things; sheet',cv.shape,'feet from',R[0][6],'to',max(r[6] for r in R))
