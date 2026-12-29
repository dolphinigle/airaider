"""Did the cutting take anything out of a figure? python3 holes.py id ... -> pixels enclosed by the figure that are see-through although the drawing has no magenta there (pale blue eyes once, D-1103 point 3695)"""
import sys,json,numpy as np; from PIL import Image; from scipy import ndimage as nd
from concurrent.futures import ProcessPoolExecutor
def one(i):
    s=np.asarray(Image.open(f'raw/pics/sheet-{i}.png').convert('RGB')).astype(np.int16); o={}
    for p in json.load(open('raw/sprites/frames.json'))[i]:
        q=np.asarray(Image.open(f'raw/sprites/{i}-{p}.png')); a=q[...,3]; h=nd.binary_fill_holes(a>60)&(a<60)
        if h.sum()<4: continue
        L,n=nd.label(h); big=[k for k in range(1,n+1) if (L==k).sum()>=4]
        if not big: continue
        ys,xs=np.nonzero(a>250); k=len(ys)//2; t=q[ys[k]-8:ys[k]+8,xs[k]-8:xs[k]+8,:3].astype(np.int16)   # where the picture sits in the sheet: match one opaque patch
        if t.shape!=(16,16,3): continue
        c=(np.abs(s-t[8,8]).sum(2)==0); best=None
        for y,x in zip(*np.nonzero(c)):
            w=s[y-8:y+8,x-8:x+8]
            if w.shape==t.shape and (np.abs(w-t).sum()<60): best=(y-ys[k],x-xs[k]); break
        if best is None: o[p]='?'; continue
        H=np.isin(L,big); yy,xx=np.nonzero(H); v=s[yy+best[0],xx+best[1]]; bad=~((v[:,0]>150)&(v[:,2]>150)&(v[:,1]<140)); 
        if bad.sum()>3: o[p]=int(bad.sum())
    return i,o
if __name__=='__main__':
    with ProcessPoolExecutor(2) as e:
        for i,o in e.map(one,sys.argv[1:] or list(json.load(open('sheets.json')))):
            if o: print(i,o)
