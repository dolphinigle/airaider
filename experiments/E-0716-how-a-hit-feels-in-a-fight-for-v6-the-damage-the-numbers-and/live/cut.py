import sys,glob; sys.path.insert(0,'/mnt/work/airaider/3/v5/server/unitart')
import numpy as np; from PIL import Image,ImageDraw; import magenta_key as mk
S='/tmp/claude-1000/s/986768924743/scratchpad/hit/'; D='/mnt/work/airaider/airaider-data/experiments/'; g=lambda p:glob.glob(D+p)[0]
runs=lambda m:[(a,b) for a,b in zip(np.flatnonzero(np.diff(np.r_[0,m.astype(int),0])==1),np.flatnonzero(np.diff(np.r_[0,m.astype(int),0])==-1))]
im=np.asarray(Image.open(g('E-0710*/raw/pics/sheet-northerner-man~polearm-3.png')).convert('RGB')); cy=mk.cyan_of(im); H,W=cy.shape; A=np.array(mk.key_sheet(im)[0]); A[cy]=0
cells=lambda R,n:[q for q in zip([0]+[r[1] for r in R],[r[0] for r in R]+[n]) if q[1]-q[0]>60]
rows=cells(runs(cy.mean(1)>.5),H)
for r,c,n in ((0,0,'idle'),(2,2,'windup'),(2,3,'attack')):
    a,b=rows[r]; x0,x1=cells(runs(cy[a+6:b-6].mean(0)>.6),W)[c]; q=A[a+3:b-3,x0+3:x1-3]; m=q[...,3]>60; y=np.flatnonzero(m.any(1)); x=np.flatnonzero(m.any(0)); q=q[y[0]:y[-1]+1,x[0]:x[-1]+1]; m=q[...,3]>60; Image.fromarray(q).save(S+f'sp/atk-{n}.png')
    fx=[(int(u),int(v)) for u,v in runs(m[-16:].any(0)) if v-u>8]; print(n,q.shape,'feet runs',fx)
s=Image.open(glob.glob('/mnt/work/airaider/airaider-splash-v6/pics/northerner-man/polearm-3.[wp]*')[-1]).convert('RGB'); print(s.size); s.save(S+'atk2.png'); f=s.crop((930,630,1254,940)).resize((1296,1240),3); d=ImageDraw.Draw(f)
for i in range(0,1300,100): d.line((i,0,i,1240),fill='red'); d.text((i+3,3),str(i),fill='red'); d.line((0,i,1296,i),fill='red'); d.text((3,i+3),str(i),fill='red')
f.save(S+'face3.png')
