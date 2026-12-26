"""Haiku on the tier 2 sheets of tier2b.py: python3 askt2b.py <id> ..."""
import look as L, numpy as np, sys; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
P=lambda i:Image.open(f'{L.H}/raw/{i}.png').convert('RGB'); W='First, the finished wall of a small stone castle. Second, new drawings for it. '
Q={'t2-out':('look-t2-u',W+'Five times its far left outer wall. 1) Same stone, colour, light? 2) Is each ONE wall with a strong corner, or a wall and something added beside it? 3) Handsome 1-10, faults? Brief.'),'t2-foot':('look-t2-u',W+'Five times the foot of its outer wall. 1) Same stone? 2) Does the foot grow out of the wall? 3) Handsome 1-10, faults? Brief.'),'t2-rock':('look-t2-d',W+'Four times the far left end of the cellar: rock held by one prop. 1) One prop only, same timber? 2) Does the rock meet it naturally? 3) Four different rocks? 4) Handsome 1-10, faults? Brief.'),'t2-short':('look2-down','First, the castle. Second, five low railings for it. 1) Same railing in all five? one rail only? 2) Even all along? 3) Handsome 1-10, faults? Brief.')}
for k in 'abc': Q['t2-wd-'+k]=('look-t2-d',W+'Six strips of its cellar wall. 1) Same stone, timber, light? 2) Six strips, clearly different stones? 3) Handsome 1-10, faults? Brief.')
Q['t2-wu-a']=('look-t2-u',W+'Six strips of its wall. 1) Same stone, colour, light? 2) Six strips, clearly different blocks? 3) Handsome 1-10, faults? Brief.')
ids=sys.argv[1:]
for i in ids:
    im=P('pics/'+i); a=np.asarray(im).astype(int); m=~((a[...,0]>170)&(a[...,2]>170)&(a[...,1]<110)); v=(m[200:600].mean(0)>.5) if i!='t2-short' else (m[:,60:180].mean(1)>.3); e=np.flatnonzero(np.diff(np.r_[0,v,0].astype(int))); print(i,im.size,[(int(p),int(q)) for p,q in zip(e[::2],e[1::2]) if q-p>8])
with T(4) as x: [print('==',n,a[:900]) for n,a in x.map(lambda n:(n,L.ask([P('plan/'+Q[n][0]),P('pics/'+n)],Q[n][1])),ids)]
