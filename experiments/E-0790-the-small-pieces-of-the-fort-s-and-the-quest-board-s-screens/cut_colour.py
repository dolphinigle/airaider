#!/usr/bin/env python3
"""E-0790: cuts the coloured sheet into raw/colour, for v6/apps/game/Kit/printed"""
import os; import numpy as np; from PIL import Image; from scipy import ndimage
S={'colour':['pin','wax-red','wax-pale','nail','gauge','needle','map-fort','map-pin'],'colour2':['flagpole','link-front','link-side']}
os.makedirs('raw/colour',exist_ok=True)
for sheet,N in S.items():
 p=Image.open('raw/pics/'+sheet+'.png').convert('RGBA'); a=np.asarray(p)[...,3]>40
 m,_=ndimage.label(ndimage.binary_dilation(a,iterations=5)); B=[(i,b) for i,b in enumerate(ndimage.find_objects(m),1) if (a[b]&(m[b]==i)).sum()>800]
 assert len(B)==len(N),[b for _,b in B]
 B=sorted(B,key=lambda t:(sheet=='colour' and (t[1][0].start+t[1][0].stop)/2>512,t[1][1].start))
 for n,(i,b) in zip(N,B):
     q=np.asarray(p)[b].copy(); q[m[b]!=i]=0; im=Image.fromarray(q); im=im.crop(im.getchannel('A').getbbox()); im.save(f'raw/colour/{n}.webp',lossless=True,exact=True)
     al=np.asarray(im)[...,3]; print(n,im.size,'half-clear inside',round(float(((al>20)&(al<235)).mean()),3))
