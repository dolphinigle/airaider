"""python3 scale.py OUT.txt PICTURE...: a person at true scale drawn on a near piece (4.9 m wide), and Haiku measures the plants against it; and how busy the piece is (fine contrast, 0 to 255)"""
import sys,os,subprocess as P,numpy as np,concurrent.futures as F; from PIL import Image,ImageDraw; from scipy.ndimage import gaussian_filter as G
U=784/91; out,*L=sys.argv[1:]; K='/mnt/work/airaider/airaider-data/panorama-page/work/see.py'
Q='A piece of a painted game background. The red figure is a grown person, 1.75 m tall, at true scale. Measure against the person, in cm: grass tufts (height), leaves (length), flowers (width), pebbles. Then: is any PLANT or FLOWER clearly larger than in nature, yes or no, and which? Three short lines.'
def one(f):
    im=Image.open(f).convert('RGB').resize((1774,887)); a=np.asarray(im,np.float32); m=np.minimum(a[...,0],a[...,2])-a[...,1]<60; g=a.mean(2); b=float(np.abs(g-G(g,3))[m].mean())
    w,h=im.size; H=int(55*U/1536*w); d=ImageDraw.Draw(im); x=w//2; y1=int(h*.66); y0=y1-H; r=H//14; c=(200,30,30)
    d.ellipse((x-r,y0,x+r,y0+2*r),fill=c); d.rectangle((x-int(r*1.6),y0+2*r,x+int(r*1.6),y0+H//2),fill=c); d.rectangle((x-int(r*1.3),y0+H//2,x-r//4,y1),fill=c); d.rectangle((x+r//4,y0+H//2,x+int(r*1.3),y1),fill=c)
    t=f'/tmp/claude-1000/s/101720178145/scratchpad/sc_{os.getpid()}_{L.index(f)}.jpg'; im.save(t,quality=92); r=P.run([sys.executable,K,Q,t],capture_output=True,text=True,timeout=110).stdout.strip(); return f'== {f.split("/")[-4]} {os.path.basename(f)}  busy {b:.1f}\n{r}'
with F.ThreadPoolExecutor(6) as e: s='\n'.join(e.map(one,L))
open(out,'w').write(s); print(s)
