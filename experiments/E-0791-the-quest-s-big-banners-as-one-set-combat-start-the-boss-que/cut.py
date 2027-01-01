#!/usr/bin/env python3
"""E-0791: cuts the two sheets into cut/<name>.webp"""
import os; import numpy as np; from PIL import Image; from scipy import ndimage
S={'ribbons':['ribbon-lost','ribbon-boss'],'emblems':['wreath','boss-skull','shield-split','rays']}; os.makedirs('cut',exist_ok=True)
for sheet,N in S.items():
    p=Image.open(f'raw/pics/{sheet}.png').convert('RGBA'); P=np.asarray(p); a=P[...,3]>40
    m,_=ndimage.label(ndimage.binary_dilation(a,iterations=7)); B=[(i,b) for i,b in enumerate(ndimage.find_objects(m),1) if (a[b]&(m[b]==i)).sum()>9000]
    print(sheet,p.size,len(B)); assert len(B)==len(N),[b for _,b in B]
    B=sorted(B,key=lambda t:((t[1][0].start+t[1][0].stop)/2>512,t[1][1].start))
    for n,(i,b) in zip(N,B):
        q=P[b].copy(); q[m[b]!=i]=0; im=Image.fromarray(q); im=im.crop(im.getchannel('A').getbbox()); im.save(f'cut/{n}.webp',lossless=True,exact=True)
        A=np.asarray(im)[...,3]; rows=np.where((A[:,A.shape[1]//2]>200))[0]; print(n,im.size,'solid rows in the middle',rows.min() if len(rows) else None,rows.max() if len(rows) else None)
