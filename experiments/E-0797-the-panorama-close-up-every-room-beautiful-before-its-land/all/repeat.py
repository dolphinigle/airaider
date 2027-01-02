# how strongly a layer's fine texture repeats: the highest peak of its autocorrelation away from the middle (a living texture: under about .1)
import sys,numpy as np; from PIL import Image; from scipy import ndimage as N
for p in sys.argv[1:]:
    a=np.asarray(Image.open(p).convert('RGB'),float).mean(2); H,W=a.shape; q=a[int(H*.55):int(H*.97)]; q=q-N.gaussian_filter(q,8); F=np.fft.rfft2(q); c=np.fft.irfft2(F*np.conj(F),q.shape); c/=c[0,0]; c=np.fft.fftshift(c); y,x=q.shape[0]//2,W//2; c[y-25:y+26,x-25:x+26]=0; i=np.unravel_index(c.argmax(),c.shape); print(p.split('/')[-3:][0],p.split('/')[-1],'repeat %.2f at'%c.max(),(i[1]-x,i[0]-y))
