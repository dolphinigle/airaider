"""Cuts each fourteen-picture sheet by its cyan lines, keys the magenta, saves pub/s/<unit>-<n>.webp; reports lines missed and figures at a cell's side."""
import sys,json,os,glob,numpy as np
from PIL import Image
from scipy import ndimage as N
from concurrent.futures import ProcessPoolExecutor as PP
sys.path.insert(0,'/home/irvan/airaider/4/v5/server/unitart'); import magenta_key as K
W='/mnt/work/airaider-splash/pages/'+os.environ.get('SET','pose6'); L2=os.environ.get('SET','pose6') not in('pose6','pose7'); ROWS=[[216,212,230,310,288],[216,212,244,292,292],[240,240,300,482]] if L2 else [[216,216,230,330,264],[215,225,220,298,298],[250,250,290,472]]; NM=['idle','sad','leisure','rest','surprised' if L2 else 'talk','angry','talk' if L2 else 'surprised','celebrate','a','b','walkA','walkB','windup','attack']
def grp(v):
    g=[]
    for x in v:
        if g and x-g[-1][1]<=3: g[-1][1]=x
        else: g.append([x,x])
    return g
def go(u):
    im=Image.open(f'{W}/out/{u}.png').convert('RGB');  im=(lambda i:(lambda o:(o.paste(i.crop((6,6,i.width-6,i.height-6)),(6,6)),o)[1])(Image.new("RGB",i.size,"#ff00ff")))(im); a=np.asarray(im).astype(int); H,X=a.shape[:2]; out=[f'{u} {im.size}']
    cy=(a[...,0]<130)&(a[...,1]>160)&(a[...,2]>160); rows=[z for z in grp([y for y in range(H) if cy[y].mean()>.55]) if 20<z[0] and z[1]<H-20]
    if len(rows)!=2: out.append(f'ROWS {rows}'); rows=[[round(H*k/3)-3,round(H*k/3)+3] for k in(1,2)]
    ys=[0,rows[0][0]-3,rows[0][1]+4,rows[1][0]-3,rows[1][1]+4,H]; n=0; M=[]
    for r in range(3):
        y0,y1=ys[2*r],ys[2*r+1]; want=np.cumsum([w+6 for w in ROWS[r]])[:-1]-3; g=[z for z in grp([x for x in range(X) if cy[y0:y1,x].mean()>.5]) if 20<z[0] and z[1]<X-20]
        if len(g)!=len(ROWS[r])-1: out.append(f'row {r+1} lines {g}'); g=[[round(w*X/1280)-3,round(w*X/1280)+3] for w in want]
        xs=[0]+[v for z in g for v in(z[0]-3,z[1]+4)]+[X]; T=[]
        for c in range(len(ROWS[r])):
            m=im.crop((xs[2*c],y0,xs[2*c+1],y1)); b=np.asarray(m).copy(); e=b.astype(int); q=(e[...,0]<130)&(e[...,1]>150)&(e[...,2]>150); b[:,q.mean(0)>.4]=(255,0,255); b[q.mean(1)>.4]=(255,0,255); b[:3]=b[-3:]=(255,0,255); b[:,:3]=b[:,-3:]=(255,0,255)
            k=K.key(b); k=k[0] if isinstance(k,tuple) else k; k=np.asarray(k).astype('uint8').copy(); l,z=N.label(k[...,3]>20,np.ones((3,3))); s=np.bincount(l.ravel()); s[0]=9999; k[np.isin(l,np.where(s<14)[0])]=0
            f=k[...,3]>60; L,R=int(f[:,3:7].any(1).sum()),int(f[:,-7:-3].any(1).sum()); (L>10 or R>10) and out.append(f'  {NM[n]} touches a side: left {L}, right {R}'); T.append(Image.fromarray(k,'RGBA')); n+=1
        B=[t.getbbox() for t in T]; top=min(x[1] for x in B); fl=max(x[3] for x in B)
        for t,x in zip(T,B): M.append(t.crop((max(0,x[0]-5),max(0,top-5),min(t.width,x[2]+5),min(t.height,fl+3))))
    os.makedirs(W+'/pub/s',exist_ok=True); [m.save(f'{W}/pub/s/{u}-{i}.webp',quality=90,method=5) for i,m in enumerate(M)]
    return '\n'.join(out)
if __name__=='__main__':
    U=sys.argv[1:] or [os.path.basename(f)[:-4] for f in sorted(glob.glob(W+'/out/*.png'))]
    with PP(3) as ex: [print(x) for x in ex.map(go,U)]
