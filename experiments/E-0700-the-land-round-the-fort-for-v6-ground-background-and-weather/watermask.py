"""python3 watermask.py [FO|JU|WA ...]   the water of a middle layer as a mask for ripple(): the painter paints it red on black (prompts/FO-water1.txt, attached the middle layer made small), this cuts it to the layer and asks a cheap look; colour alone cannot tell a lake from blue woods (round 43)"""
import sys; sys.path.insert(0,'.'); import numpy as np, look as K; from PIL import Image; from scipy import ndimage as N
S='/mnt/work/airaider/airaider-splash/pages/fort-land/sky/tg-'
B={'FO':(560,1000,1950),'JU':(600,1000,1750),'WA':(760,0,2332)}   # lowest row, left and right end of the water, in units
for l in sys.argv[1:] or ('FO','JU'):
    y1,x0,x1=B[l]
    A=Image.open(S+l+'mid.webp').convert('RGBA'); w=A.width; h=round(w*972/2332); q=np.asarray(Image.open(f'raw/pics/{l}-water1.png').convert('RGB').resize((w,h),Image.LANCZOS),float); m=(q[...,0]>128)&(q[...,1]<100); a=np.asarray(A,float); M=np.zeros(a.shape[:2],bool); M[:h]=m[:a.shape[0]]; M&=a[...,3]>200;
    if l=='WA': M&=(a[...,2]>a[...,0]+35)&(a[...,2]>a[...,1]-12); M=N.binary_opening(M,iterations=2)   # only blue and turquoise: no sand, no rock
    M[round(y1*w/2332):]=False; L,n=N.label(M); c=np.bincount(L.ravel()); c[0]=0; M=(c>800)[L]; M[:, :round(x0*w/2332)]=False; M[:, round(x1*w/2332):]=False
    o=np.full(a.shape,255,'uint8'); o[...,3]=N.gaussian_filter(M.astype(float),1.1)*255; Image.fromarray(o).save(S+l+'water.webp',lossless=True)
    ys,xs=np.where(M); s=2332/w; print(l,'water box in units',[round(v*s) for v in (xs.min(),ys.min(),xs.max(),ys.max())],round(M.mean()*100,1),'%'); box=(max(0,xs.min()-60),max(0,ys.min()-60),min(w,xs.max()+60),ys.max()+60); v=a[...,:3].copy(); v[M]=(255,0,0); t=lambda z:Image.fromarray(z.astype('uint8')).crop(box); W=1300; H=round(W*(box[3]-box[1])/(box[2]-box[0])); Z=Image.new('RGB',(W,2*H+10)); Z.paste(t(a[...,:3]).resize((W,H)),(0,0)); Z.paste(t(v).resize((W,H)),(0,H+10)); print(K.L.ask([Z],'Top: a piece of a landscape with water. Bottom: the same piece where everything thought to be WATER is painted red. 1. Is any tree, bank or meadow red by mistake (which, how much)? 2. Is any water not red (where, how much)? Two short lines.')[:500])
