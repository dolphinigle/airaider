"""clap_cut.py: the title people's applause from two edited pictures (raw/pics/title-clap-1.png hands apart, title-clap-2.png hands together): each pair of hands that differs becomes a patch of its own, so that each claps in its own time -> airaider-data/applause/"""
import json, numpy as np; from PIL import Image; from scipy import ndimage as nd
O='/mnt/work/airaider/airaider-data/applause/'; L=lambda n: np.asarray(Image.open(f'raw/pics/{n}.png').convert('RGB')).astype(float); a,b,s=L('title-clap-1'),L('title-clap-2'),L('title-bare-src'); H,W=a.shape[:2]
d=nd.gaussian_filter(np.abs(a-b).max(2),2.5); hot=d>26; hot=nd.binary_closing(hot,iterations=5); l,n=nd.label(hot); z=np.bincount(l.ravel()); keep=[i for i in range(1,n+1) if z[i]>900]
# people who stand close touch: their hands are split at the narrow places
for i in [k for k in keep if z[k]>20000]:
    m=l==i; seeds,c=nd.label(nd.binary_erosion(m,iterations=17)); q=np.bincount(seeds.ravel()); good=[k for k in range(1,c+1) if q[k]>60]; near=nd.distance_transform_edt(~np.isin(seeds,good),return_distances=False,return_indices=True); own=seeds[near[0],near[1]]; print('split',len(good)); keep.remove(i)
    for g in good: l[m&(own==g)]=l.max()+1; keep.append(int(l.max()))
z=np.bincount(l.ravel())
out=[]; total=np.zeros((H,W))
for i in keep:
    m=nd.gaussian_filter(nd.binary_dilation(l==i,iterations=6).astype(float),2.5); ys,xs=np.where(m>.01); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    Image.fromarray(np.dstack([b[y0:y1,x0:x1],m[y0:y1,x0:x1]*255]).round().astype('u1')).save(f'{O}hand-{len(out)}.webp',quality=90); out.append([int(x0),int(y0),int(x1-x0),int(y1-y0)]); total=np.maximum(total,m)
json.dump(out,open(O+'hands.json','w')); print(len(out),[(o,int(z[k])) for o,k in zip(out,keep)]); print('share moving',round(float((total>.5).mean()),3))
Image.fromarray(a.astype('u1')).save(O+'clap.webp',quality=90); Image.fromarray(s.astype('u1')).save(O+'still.webp',quality=90)
v=a.copy(); v[...,0]=np.where(total>.3,255,v[...,0]); Image.fromarray(v.astype('u1')).save('/tmp/claude-1000/s/747436405137/scratchpad/clapmask.png')
