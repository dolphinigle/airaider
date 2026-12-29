"""Outer outline thickness (px at the 1440x720 room size): walk inward from the silhouette edge, count until the pixel is no longer dark."""
import sys; sys.path.insert(0,'.'); import numpy as np, scene as Z, epic
from PIL import Image; from scipy import ndimage as N
def thick(im):
    a=np.asarray(im.convert('RGBA')).astype(float); m=N.binary_fill_holes(a[...,3]>128); L=a[...,:3]@[.299,.587,.114]; d=N.distance_transform_edt(m)
    gy,gx=np.gradient(N.gaussian_filter(m.astype(float),2)); e=np.argwhere(m&(d<=1.01)); T=[]; dark=0
    for y,x in e[::3]:
        g=np.hypot(gx[y,x],gy[y,x])
        if g<1e-3: continue
        ux,uy=gx[y,x]/g,gy[y,x]/g; v=[L[min(max(round(y+uy*t),0),L.shape[0]-1),min(max(round(x+ux*t),0),L.shape[1]-1)] for t in np.arange(0,14,.5)]
        v=np.array(v); k=np.argmin(v[:8])
        if v[k]>70: continue
        dark+=1; j=k
        while j<len(v) and v[j]<v[k]+45: j+=1
        if j<len(v): T.append(j*.5)
    return round(np.median(T),1), round(np.percentile(T,75),1), round(dark/max(1,len(e[::3])),2)
if __name__=="__main__": pass
seen=set(); P=[]
for s in Z.ROOMS:
    r=Z.R[s]
    for u,p in zip(Z.F.own(r['building'])[:3], r['people']):
        if u in seen: continue
        seen.add(u); q,px=Z.C.sprite(*u); z=.9*p[1]*7.2/(190*px); P.append(thick(q.resize((round(q.width*z),round(q.height*z)),Image.LANCZOS))+(round(z,2),))
D=[]
for k in ['globe']+list(epic.L):
    q=Image.open(f'raw/page5/img/{k}.webp').convert('RGBA'); h=.9*78*7.2; z=h/q.height; t=thick(q.resize((round(q.width*z),round(h)),Image.LANCZOS)); D.append(t+(round(z,2),)); print(k,t,round(z,2))
for n,X in (('people',P),('decorations',D)): print(n,len(X),'median thickness, upper quarter, share of edge that is dark, scale:',np.median(np.array(X),0).round(2))
