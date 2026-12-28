"""python3 lip.py <whole.png> <out.png> <magenta|orange>   the thin lip at the road emptied, for a smooth short lawn: no tufts there (no plant over half a person, point 3183), and the earth under the path"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
W,H=1944,810; k=W/2332; X=np.arange(W)/k; Y=np.arange(H)[:,None]/k; d=np.abs(X-1167); a=np.asarray(Image.open(sys.argv[1]).convert('RGB').resize((W,H),Image.LANCZOS)).copy()
w=N.gaussian_filter1d(np.random.default_rng(8).normal(size=W),30*k); w=w/np.abs(w).max()*7; curve=731-(np.clip((d-30)/900,0,1)**1.55)*250+w
a[((Y>curve-26)&(Y<772)&(d<330))|((Y>=770)&(d<150)&(Y<960))]={'magenta':(255,0,255),'orange':(255,120,0)}[sys.argv[3]]; Image.fromarray(a).save(sys.argv[2])
