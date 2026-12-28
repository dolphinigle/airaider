"""python3 lippaste.py <in.png> <lip.png> <out.png>   the finished front laid back by code after an edit (the painter lets its plants grow again at every edit)"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
W,H=1944,810; k=W/2332; X=np.arange(W)/k; Y=np.arange(H)[:,None]/k; d=np.abs(X-1167); w=N.gaussian_filter1d(np.random.default_rng(8).normal(size=W),30*k); w=w/np.abs(w).max()*7; c=733-(np.clip((d-30)/900,0,1)**1.55)*150+w; op=lambda f: np.asarray(Image.open(f).convert('RGB').resize((W,H),Image.LANCZOS)).astype(float)
a,b=op(sys.argv[1]),op(sys.argv[2]); m=N.gaussian_filter(np.broadcast_to(Y>c+4,(H,W)).astype(float),1.2)[...,None]; Image.fromarray((a*(1-m)+b*m).astype('uint8')).save(sys.argv[3])
