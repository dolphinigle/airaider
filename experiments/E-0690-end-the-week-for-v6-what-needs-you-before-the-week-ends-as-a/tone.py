# tone.py: the calm week's two woodcuts brought from the painter's darker brown to the approved sepia (the plan's), measured; writes raw/pics/page-3-calm-toned.png
from PIL import Image; import numpy as np
c=np.asarray(Image.open('raw/pics/page-3-calm.png').convert('RGB')).astype(float); p=np.asarray(Image.open('raw/plan/3.png').convert('RGB').resize((1672,941),Image.LANCZOS)).astype(float)
g=(c[...,1]>c[...,0]+15)[180:460,205:1035]; r=np.where(g.sum(1)>3)[0]; top=180+r[-1]+8 if len(r) else 300; print('heading ends at',top)
def mean(x,q): d=(q-x).max(2); m=d>40; return x[m].mean(0)
for n,(x0,y0,x1,y1) in (('gate',(200,top,1040,915)),('road',(1095,672,1440,768))):
    s=c[y0:y1,x0:x1]; t=p[y0:y1,x0:x1]; q=np.percentile(s.reshape(-1,3),85,0); qt=np.percentile(t.reshape(-1,3),85,0); k=(qt-mean(t,qt))/(q-mean(s,q)); w=np.clip(((q-s).max(2)-10)/20,0,1)[...,None]; s2=s*(1-w)+(q-(q-s)*k)*w; c[y0:y1,x0:x1]=s2; print(n,'ink',mean(s2,q).round(),'plan',mean(t,qt).round())
Image.fromarray(c.clip(0,255).astype('u1')).save('raw/pics/page-3-calm-toned.png')
