"""Is the background behind the four faces clear? For each picture: the outer strips of the face column (top corners and sides of each portrait), share of pixels clear (<=10), half (11-229), solid (>=230). python3 alpha.py FILE.."""
import sys
from PIL import Image
for f in sys.argv[1:]:
    a=Image.open(f).convert('RGBA').getchannel('A'); w,h=a.size; x0=int(w*.765); x1=w-6; q=h/4; W=x1-x0; out=[]
    for k in range(4):
        y=int(k*q)+10; c=[0]*256
        for b in ((x0,y,x0+int(W*.16),y+int(q*.22)),(x1-int(W*.16),y,x1,y+int(q*.22))):
            c=[m+n for m,n in zip(c,a.crop(b).histogram())]
        n=sum(c); out.append('%3d/%3d/%3d'%(100*sum(c[:11])/n,100*sum(c[11:230])/n,100*sum(c[230:])/n))
    print(f.split('/')[-3][:0]+f.split('/')[-1][:-4].ljust(28),' '.join(out))
