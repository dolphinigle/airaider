"""cloths.py: the three difficulty cloths without the painted laurel (the words need its room): raw/cut/cloth*.webp -> raw/cut/cloth*-plain.webp"""
from PIL import Image; import numpy as np; from scipy import ndimage as nd
for n in ('cloth','cloth-hover','cloth-picked'):
    A=np.asarray(Image.open(f'raw/cut/{n}.webp').convert('RGBA')).copy(); h,w=A.shape[:2]; rgb=A[...,:3].astype(float); f=rgb[205:365,int(.28*w):int(.72*w)]; med=np.median(f.reshape(-1,3),0); d=np.abs(rgb-med).max(2)>26; d[:375]=False; d[A[...,3]<200]=False
    l,k=nd.label(nd.binary_dilation(d,iterations=2)); m=np.zeros((h,w),bool)
    for i,b in enumerate(nd.find_objects(l),1):
        y,x=b; edge=x.start<.17*w or x.stop>.83*w or y.stop>.93*h
        if not edge: m|=l==i
    if n=='cloth-picked': yy,xx=np.mgrid[:h,:w]; m|=d&(xx>.2*w)&(xx<.8*w)&(yy<565-170*np.abs(xx/w-.5))
    print(n,w,h,'laurel',[int(v) for v in (np.where(m.any(0))[0][[0,-1]].tolist()+np.where(m.any(1))[0][[0,-1]].tolist())] if m.any() else None)
    m=nd.binary_dilation(m,iterations=3); src=np.concatenate([rgb[205:365],rgb[205:365][::-1]]*3)[:h-375]; full=rgb.copy(); full[375:]=src; a=nd.gaussian_filter(m.astype(float),1.5)[...,None]; A[...,:3]=(rgb*(1-a)+full*a).clip(0,255); im=Image.fromarray(A); im.save(f'raw/cut/{n}-plain.webp',lossless=True,exact=True); im.save(f'/mnt/work/airaider/airaider-data/start-screens-page/p/{n}.webp',quality=92)
