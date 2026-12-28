"""python3 same3.py <page folder> <prefix> ...   the split middle put together again (MID2 with CLOSE on it) against the layer it was cut from: 0 = the picture standing still is unchanged"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
S=sys.argv[1]+'/sky/tg-'
for p in sys.argv[2:]:
    r=lambda n:np.asarray(Image.open(S+p+n+'.webp').convert('RGBA')).astype(float); m,b,c=r('mid'),r('mid2'),r('close'); a=c[...,3:]/255; o=b.copy(); o[...,:3]=b[...,:3]*(1-a)+c[...,:3]*a; A=np.maximum(b[...,3],c[...,3]); h=round(m.shape[1]*760/2332); q=m.shape[1]/1944
    d=np.abs(N.gaussian_filter(o[:h,:,:3],(2*q,2*q,0))-N.gaussian_filter(m[:h,:,:3],(2*q,2*q,0))).mean(2)*(m[:h,:,3]>200); print(p,'mean',round(d.mean(),2),'; over 25 on',f'{(d>25).mean():.2%}','; alpha lost',f'{((m[:h,:,3]>200)&(A[:h]<120)).mean():.2%}')
