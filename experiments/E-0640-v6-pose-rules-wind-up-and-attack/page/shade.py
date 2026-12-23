"""Shin brightness, right contact over left contact (lower quarter of the figure). A should be above 1, B below."""
import sys,glob,os,numpy as np
from PIL import Image
def r(f):
    m=Image.open(f).convert('RGBA'); m=m.crop(m.getbbox()); a=np.asarray(m).astype(float); h=a.shape[0]; z=a[int(h*.78):]; al=z[...,3]>150; lum=z[...,:3].mean(2); ok=al&(lum>38); xs=np.where(al[-int(h*.08):].any(0))[0]
    if len(xs)<5: return 0
    mid=(xs.min()+xs.max())/2; X=np.arange(a.shape[1])[None].repeat(z.shape[0],0); w=(xs.max()-xs.min())*.12; R=lum[ok&(X>mid+w)&(X<=xs.max())]; L=lum[ok&(X<mid-w)&(X>=xs.min())]
    return np.median(R)/np.median(L) if len(R)>30 and len(L)>30 else 0
W='pub/s/'; import json
for x in json.load(open(glob.glob('/home/irvan/airaider/4/experiments/E-0640-*/poses.json')[0])):
    u=x['id'].replace('/','--'); o=[u.ljust(32)]
    for n,(a,b) in {'first':(f'{W}{u}-10',f'{W}{u}-11'),'pair':(f'{W}pair-{u}-A',f'{W}pair-{u}-B'),'flip':(f'{W}pair-{u}-A',f'{W}flip-{u}-B'),'full':(f'{W}full-{u}-10',f'{W}full-{u}-11')}.items():
        if os.path.exists(a+'.webp') and os.path.exists(b+'.webp'): p,q=r(a+'.webp'),r(b+'.webp'); o.append(f'{n} {p:.2f}>{q:.2f} {"SWAP" if p>1.05 and 0<q<.95 else "-"}')
    print('  '.join(o))
