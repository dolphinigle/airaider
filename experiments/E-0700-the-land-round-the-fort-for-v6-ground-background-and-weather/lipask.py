"""python3 lipask.py <land.png> <out.png>   only a land's finished front stays (the thin curved lip and the cut earth); all above it is empty magenta: attach it for a concept from scratch (round 49)"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
W,H=1944,810; k=W/2332; a=np.asarray(Image.open(sys.argv[1]).convert('RGB').resize((W,H),Image.LANCZOS)).copy(); X=np.arange(W)/k; Y=np.arange(H)[:,None]/k; d=np.abs(X-1167); w=N.gaussian_filter1d(np.random.default_rng(8).normal(size=W),30*k); w=w/np.abs(w).max()*7; c=733-(np.clip((d-30)/900,0,1)**1.55)*150+w
a[np.broadcast_to(Y<c+1,(H,W))]=(255,0,255); Image.fromarray(a).save(sys.argv[2])
