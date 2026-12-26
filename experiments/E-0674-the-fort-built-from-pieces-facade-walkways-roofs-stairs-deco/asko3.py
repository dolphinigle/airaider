import look as L, numpy as np, sys; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
P=lambda i:Image.open(f'{L.H}/raw/{i}.png').convert('RGB')
Q={'o-up3':(['plan/look-wall-u','pics/o-up3'],'First, finished walls between the rooms of a log fort. Second, five drawings of its far left OUTER wall. 1) Is the outer wall built the same way (squared posts, round log ends stacked between), same wood and light? 2) One single wall with a mighty outer post? 3) Handsome 1-10, any fault? Brief.'),'q-rope':(['plan/q-rope','pics/q-rope'],'A plan and the low rope railing drawn from it, five rows. 1) Posts and height kept? 2) Only one rope between posts, does it look like thick twisted rope? 3) Same railing in all five? 4) Handsome 1-10, any fault? Brief.'),'o-foot':(['pics/o-up3','pics/o-foot'],'First, the outer wall of a log fort, five times. Second, the same wall at ground level, on a footing of stone blocks. 1) Same wood, build and light? 2) Is the stone footing handsome and does it carry the whole wall? 3) Any fault? 1-10. Brief.')}
if __name__=='__main__':
    ids=sys.argv[1:]
    for i in ids:
        im=P('pics/'+i); a=np.asarray(im).astype(int); m=~((a[...,0]>170)&(a[...,2]>170)&(a[...,1]<110)); v=(m[200:650].mean(0)>.5) if i[0]=='o' else (m[:,60:180].mean(1)>.3); e=np.flatnonzero(np.diff(np.r_[0,v,0].astype(int))); print(i,im.size,[(int(p),int(q)) for p,q in zip(e[::2],e[1::2]) if q-p>8])
    with T(3) as x: [print('==',n,a[:1100]) for n,a in x.map(lambda n:(n,L.ask([P(i) for i in Q[n][0]],Q[n][1])),ids)]
