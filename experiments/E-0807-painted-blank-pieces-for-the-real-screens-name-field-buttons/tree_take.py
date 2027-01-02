"""tree_take.py <take>: the ground of the building tree out of a page painted whole by Codex (raw/pics/tree-whole-<take>.png): only the painted copies of signs, names and lines are wiped back to paper, by the layout they were drawn from -> raw/pics/tree-ground-w<take>.png. Then: tree_mock.py w<take> --whole"""
import sys; from PIL import Image; import numpy as np; from scipy import ndimage as nd
k=sys.argv[1]; P=np.array((244,234,212)); L=Image.open('raw/ref/tree-layout.png').convert('RGB'); g=Image.open(f'raw/pics/tree-whole-{k}.png').convert('RGB').resize(L.size,Image.LANCZOS); l=np.asarray(L).astype(float); a=np.asarray(g).astype(float)
ink=lambda q,p:np.abs(q-p).max(2)
pap=np.median(a[(a.min(2)>190)],axis=0); a=(a*(P/pap)).clip(0,255); m=ink(l,P)>18
# how far the painter moved the layout: whole pixels, by the signs
best=min(((np.abs(np.roll(a,(y,x),(0,1)).mean(2)-l.mean(2))[m].mean(),y,x) for y in range(-6,7) for x in range(-6,7))); a=np.roll(a,best[1:],(0,1)); print(k,'paper',pap,'moved',best)
m=nd.binary_dilation(nd.binary_closing(m,iterations=3),iterations=6); i=ink(a,P)>30
w=i&nd.binary_dilation(m,iterations=14)&~m; print('woodcut on the page',round(float((i&~m).mean()),3),'ink touching the signs margin',round(float(w.sum()/max(1,(nd.binary_dilation(m,iterations=14)&~m).sum())),3))
# ends of lines or letters left over just outside: small crumbs touching the wiped place go too
lab,n=nd.label(i&~m); sz=np.bincount(lab.ravel()); t=np.unique(lab[nd.binary_dilation(m,iterations=3)&~m]); crumbs=np.isin(lab,[x for x in t if x and sz[x]<400]); al=nd.gaussian_filter((m|nd.binary_dilation(crumbs,iterations=2)).astype(float),1)[...,None]
Image.fromarray((a*(1-al)+P*al).clip(0,255).astype('u1')).save(f'raw/pics/tree-ground-w{k}.png')
