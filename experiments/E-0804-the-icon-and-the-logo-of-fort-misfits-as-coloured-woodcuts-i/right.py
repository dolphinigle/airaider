"""The title without the tower that floated behind the palisade (D-1103 point 4536): raw/pics/right.png laid into title-bare-3 only where the tower was -> raw/final/title-bare-4.png, title-4.png"""
from PIL import Image, ImageFilter, ImageDraw, ImageChops
import numpy as np
a=Image.open('raw/final/title-bare-3.png').convert('RGB'); n=Image.open('raw/pics/right.png').convert('RGB'); print(n.size)
n=n.resize((941,941),Image.LANCZOS); A=np.asarray(a.crop((731,0,1672,941))).astype(float)
# best small shift
best=min(((np.abs(np.roll(np.asarray(n).astype(float),(dy,dx),(0,1))[500:900,40:900]-A[500:900,40:900]).mean(),dx,dy) for dx in range(-4,5) for dy in range(-4,5))); print('shift',best)
n=ImageChops.offset(n,best[1],best[2]); N=np.asarray(n).astype(float)
d=np.abs(N-A).mean(2)
for y in range(0,941,47): print(y,' '.join(f'{d[y:y+47,x:x+47].mean():3.0f}' for x in range(0,941,47)))
n.save('raw/final/right-fit.png')
m=Image.new('L',(941,941),0); ImageDraw.Draw(m).rounded_rectangle((418,36,742,572),40,fill=255); m=m.filter(ImageFilter.GaussianBlur(11))
o=a.copy(); o.paste(n,(731,0),m); o.save('raw/final/title-bare-4.png')
g=np.asarray(o.crop((731,0,1672,941))).astype(float); 
