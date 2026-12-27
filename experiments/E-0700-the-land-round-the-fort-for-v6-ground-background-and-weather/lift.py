"""python3 lift.py <in.png> <out.png> [share .34]   the painter's edits grow darker each time: the shadows of the land are lifted (sky and cut earth untouched) until no more than this share of both sides is near black, as in the accepted picture"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
a = np.asarray(Image.open(sys.argv[1]).convert('RGB'), float); h, w = a.shape[:2]; k = w/2332; want = float(sys.argv[3]) if len(sys.argv) > 3 else .34; g = a.mean(2)
y = np.arange(h)[:, None]/k; m = np.clip((768-y)/10, 0, 1)*np.clip((y-120)/80, 0, 1)*np.ones((1, w)); s = (slice(int(480*k), int(762*k)),); share = lambda z: np.mean([(z[s[0], :int(470*k)] < 60).mean(), (z[s[0], int(1862*k):] < 60).mean()])
for e in np.arange(1, .55, -.02):
    q = 255*(g/255)**e; q = np.where(g > 150, g+(q-g)*np.clip((200-g)/50, 0, 1), q)
    if share(q) <= want: break
r = np.clip(q/np.maximum(g, 4), 1, 2.2)*m+(1-m); o = a*r[..., None]; L = o.mean(2, keepdims=True); o = L+(o-L)*(1+.12*np.clip(r[..., None]-1, 0, 1)); Image.fromarray(o.clip(0, 255).astype('uint8')).save(sys.argv[2]); print(sys.argv[2], 'near black', round(share(g)*100), 'to', round(share(o.clip(0, 255).mean(2))*100), '% power', round(e, 2))
