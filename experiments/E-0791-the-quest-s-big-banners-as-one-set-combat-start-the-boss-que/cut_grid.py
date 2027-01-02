"""E-0791 cut_grid.py <sheet> <rows> <columns> <out folder> <name...>: cuts raw/pics/<sheet>.png on flat magenta by its grid: all loose pieces in one place (a tree and its cloud) stay one picture, 512 at most."""
import sys, numpy as np; from PIL import Image; from scipy import ndimage
sheet,R,C,out,*names=sys.argv[1:]; R,C=int(R),int(C); P=np.asarray(Image.open(f'raw/pics/{sheet}.png').convert('RGB')).astype(float); H,W=P.shape[:2]
pink=np.minimum(P[...,0],P[...,2])-P[...,1]; back=pink>150; l,_=ndimage.label(back); z=np.bincount(l.ravel()); back&=z[l]>25
rim=ndimage.binary_dilation(back,iterations=3)&~back; a=np.ones(back.shape); a[back]=0; a[rim]=np.clip(1-pink[rim]/200,0,1); a[a<.15]=0
near=ndimage.binary_dilation(back,iterations=7)&~back&(pink>45); g=(P[...,0]+P[...,2])/2; P[near]=(236,215,190)
m,n=ndimage.label(ndimage.binary_dilation(a>.5,iterations=3)); c=np.bincount(m.ravel()); mid=ndimage.center_of_mass(m>0,m,range(1,n+1)); cell={}
for k,(y,x) in enumerate(mid,1):
    if c[k]>60: cell.setdefault((int(y*R/H),int(x*C/W)),[]).append(k)
for i,name in enumerate(names):
    ks=cell.get((i//C,i%C),[]); q=np.dstack([P,a*255]).astype('u1'); q[~np.isin(m,ks)]=0; im=Image.fromarray(q); im=im.crop(im.getchannel('A').getbbox()); im.thumbnail((512,512)); im.save(f'{out}/{name}.webp',quality=94); print(name,im.size,len(ks))
