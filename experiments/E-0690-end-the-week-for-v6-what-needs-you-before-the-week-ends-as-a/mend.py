# mend.py: two spots the painter got wrong twice, mended in the pixels: "Batlhouse" -> "Bathhouse" (its own h set a second time in place of the l) and the fourth star on the calm week's cloak (the busy week's own row of stars)
from PIL import Image; import numpy as np
F=np.asarray(Image.open('raw/pics/page-1-busy-fix.png').convert('RGB')).copy(); C=np.asarray(Image.open('raw/pics/page-3-calm-toned.png').convert('RGB')).copy()
Y0,Y1=758,789; ink=(255-F[764:781,:,:].min(2).astype(int)).clip(0)*(F[764:781].min(2)<130); col=ink.sum(0); seg=[]; on=False
for x in range(278,440):
    if (col[x]>0)!=on: on=not on; seg.append(x)
runs=list(zip(seg[::2],seg[1::2])); print('letters',runs)
a=315; b=runs[3][0]-1; c=runs[4][0]-1; end=runs[-1][1]+4; d=(c-b)-(b-a); print('shift',d) # the l stands at 315, joined to the t
S=F[Y0:Y1].copy(); F[Y0:Y1,a:a+(c-b)]=S[:,b:c]; F[Y0:Y1,a+(c-b):a+(c-b)+(end-b)]=S[:,b:end]
st=np.asarray(Image.open('raw/pics/page-1-busy-fix.png').convert('RGB')).astype(float)[609:629,1403:1463]; pb=np.percentile(st.reshape(-1,3),80,0); cut=C[596:616,1400:1460].astype(float); pc=np.percentile(cut.reshape(-1,3),80,0); print('paper',pb,pc)
C[596:616,1400:1460]=(pc*np.clip(st/pb,0,1.05)).clip(0,255)
Image.fromarray(F).save('raw/pics/page-1-busy-final.png'); Image.fromarray(C).save('raw/pics/page-3-calm-final.png')
f=Image.fromarray(F); f.crop((190,745,620,835)).resize((1720,360),Image.LANCZOS).save('raw/crop/bath2.png'); Image.fromarray(C).crop((1340,520,1500,640)).resize((1280,960),Image.LANCZOS).save('raw/crop/cloak2.png'); m=F[758:792,262:480].min(2)<100
for y in range(4,30,2): print(''.join('#' if v else '.' for v in m[y,::2]))
