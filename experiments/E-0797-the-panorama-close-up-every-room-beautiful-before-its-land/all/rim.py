"""The edges of the trees beside the fort (the designer, 2 January: "they're rough"). clean(): on the OLD front, before the artist gets it: black outlines (Savanna) and the yellow of the grain field that hung on the crowns (Plains) take the colour of the leaves beside them; words.EDGE has them painted whole.
soft(): on the drawn piece, for every land: the last points of the edge take the colour just inside them, and the edge is a little soft."""
import numpy as np; from PIL import Image; from scipy.ndimage import binary_propagation,distance_transform_edt as E,gaussian_filter as G
LANDS={(l,s) for l in('plains','savanna') for s in('summer','autumn','spring')}   # not winter: its bare twigs are dark by nature
def spread(c,ok,s): w=G(ok.astype(np.float32),s)+1e-4; return np.stack([G(c[...,i]*ok,s)/w for i in range(3)],2),w
def clean(f,py,low=-330):
    a=np.asarray(f,np.float32)/255; n=int(py(low)); p=a[:n].copy(); al=p[...,3]; on=al>.5; c=p[...,:3]; r,g,b=[c[...,i] for i in range(3)]; d=E(on); yel=on&(r>g*.92)&(r>b*1.3)&(r>.42); black=on&(c.max(2)<.2)
    gone=binary_propagation(~on,mask=~on|(yel&(d<14)))&on; keep=on&~gone; bad=keep&(E(keep)<6)&(yel|black); q,w=spread(c,keep&~bad&~black,5); far,_=spread(c,keep&~bad&~black,30); q=np.where((w>.01)[...,None],q,far); m=G(bad.astype(np.float32),.7)[...,None].clip(0,1); p[...,:3]=c*(1-m)+q*m; p[...,3]=np.where(gone,0,al); o=a.copy(); o[:n]=p; return Image.fromarray((o.clip(0,1)*255).round().astype('uint8'),'RGBA')
def soft(o,px=7,bare=False):   # bare: winter's thin twigs keep their own colours and their frost, or they take the dark of the trunk beside them
    al=o[...,3]; on=al>.5
    if bare: o=o.copy(); o[...,3]=np.clip(G(al,1.)*1.15-.07,0,1); return o
    if not on.any() or on.all(): return o
    d=E(np.pad(on,1,mode='edge'))[1:-1,1:-1]; q,w=spread(o[...,:3],d>px,px*.9); m=(np.clip((px+1-d)/px,0,1)*np.clip(w*12,0,1)*.8)[...,None]; o=o.copy(); o[...,:3]=o[...,:3]*(1-m)+q*m; o[...,3]=np.minimum(al,1)*0+np.clip(G(al,2.2)*1.3-.18,0,1); return o
