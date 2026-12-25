"""key the bars layer, shift it onto the room, report the match"""
import sys,numpy as np; from PIL import Image; from scipy import ndimage as N
sys.path.insert(0,'/mnt/work/airaider/3/v5/server/unitart'); import magenta_key as K
crop=lambda f: Image.open(f).convert('RGB').crop((0,320,3072,2048)).resize((1672,941),Image.LANCZOS)
def grad(a): g=N.gaussian_filter(np.asarray(a).astype(float)@[.299,.587,.114],1.2); return np.hypot(N.sobel(g,0),N.sobel(g,1))
for v in sys.argv[1:]:
    w=crop(f'raw/pics/tall/mercs-prison-T4-out-{v}.png'); k=K.key(np.asarray(crop(f'raw/pics/tall/mercs-prison-T4-bars-{v}.png'))); k=np.asarray(k[0] if isinstance(k,tuple) else k).astype('uint8')
    m=k[...,3]>128; ga=grad(w); gb=grad(k[...,:3]*(k[...,3:]>128)); y,x=np.nonzero(N.binary_dilation(m,iterations=2)); best=max((np.corrcoef(ga[y,x],gb[np.clip(y+dy,0,940),np.clip(x+dx,0,1671)])[0,1],dy,dx) for dy in range(-6,7) for dx in range(-6,7))
    a=N.shift(k,(-best[1],-best[2],0),order=0); al=a[...,3:]/255.
    # the bars' own pixels come from the room itself, so nothing doubles
    out=np.dstack([np.asarray(w),a[...,3]]).astype('uint8'); Image.fromarray(out,'RGBA').save(f'raw/mercs/mercs-prison-T4-out-{v}-bars.png'); print(v,'covers',round(m.mean(),3),'shift',best[1:],'match',round(best[0],2))
