"""python3 seam.py: Hills in winter: the far layer's right half was greyer than its left, with a straight seam down the lake (3 January 2027). Starts from kept/hills-winter-farhole/ (so after farhole.py). Can be run again."""
import numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as G
from farhole import load,D
n='hills-winter'; O=D+n+'/out/'; P,I,a=load(n,D+f'kept/{n}-farhole/'); a=a.astype(np.float32); H,W=a.shape[:2]; k=W/1000; X=np.arange(W)[None]/k; Y=np.arange(H)[:,None]/k; ss=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
sx=659.5; L=a[...,:3].mean(2)
ref=(X>480)&(X<655)&(Y>100)&(Y<232); reg=(X>700)&(X<1000)&(Y>112)&(Y<232)
out=a.copy(); new=np.empty_like(a[...,:3])
for c in range(3):
    lo,hi=np.percentile(a[...,c][reg],[4,92]); l2,h2=np.percentile(a[...,c][ref],[6,90]); new[...,c]=(a[...,c]-lo)/(hi-lo)*(h2-l2)*.94+l2+4
up=ss((Y-96)/18)*ss((246-Y)/12); m=(ss((X-sx+1)/3)*(Y>160)+ss((X-700+(Y-96)*.5)/45)*(Y<=160))*up; m=G(m.astype(np.float32),(6,3)); out[...,:3]=a[...,:3]*(1-m[...,None])+new*m[...,None]
M=int(sx*k); w=int(95*k); src=out[:,M-w:M,:3][:,::-1]; f=(1-ss((np.arange(w)[None]/k-14)/78))*ss((Y-160)/12)*ss((246-Y)/10); out[:,M:M+w,:3]=out[:,M:M+w,:3]*(1-f[...,None])+src*f[...,None]
out=out.clip(0,255).round().astype('uint8'); x=0
for p,i in zip(P,I): Image.fromarray(out[:,x:x+i.shape[1]]).save(O+p['f'],quality=95,method=4,exact=True); x+=i.shape[1]
Image.fromarray(out[int(90*k):int(260*k),int(400*k):,:3]).resize((1800,510)).save('/tmp/claude-1000/s/101720178145/scratchpad/sea/hw.jpg',quality=92)
