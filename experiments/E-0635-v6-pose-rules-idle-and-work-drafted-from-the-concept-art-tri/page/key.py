import sys,json,glob,os,numpy as np
from PIL import Image
sys.path.insert(0,'/home/irvan/airaider/4/v5/server/unitart'); import magenta_key as K
W='/mnt/work/airaider-splash/pages/pose1'; os.makedirs(W+'/pub/s',exist_ok=True)
for u in sys.argv[1:]:
  for V in ['']:
    C=[]; q=4
    for c in range(3):
        m=Image.open(f'{W}/cells/{u}-{V}{c}.png').convert('RGB'); m=m.crop((q,q,m.width-q,m.height-5)); a=np.asarray(m).copy(); cy=(a[...,0]<130)&(a[...,1]>150)&(a[...,2]>150); a[:,cy.mean(0)>.4]=(255,0,255); a[cy.mean(1)>.4]=(255,0,255); k=K.key(a); k=k[0] if isinstance(k,tuple) else k
        C.append(k if isinstance(k,Image.Image) else Image.fromarray(np.asarray(k).astype('uint8'),'RGBA'))
    from scipy import ndimage as N
    for i,x in enumerate(C):
        a=np.asarray(x).copy(); l,n=N.label(a[...,3]>20,np.ones((3,3))); z=np.bincount(l.ravel()); z[0]=9999; bad=np.where(z<12)[0]
        if len(bad): print(u,V,i,'specks',[int(z[b]) for b in bad]); a[np.isin(l,bad)]=0; C[i]=Image.fromarray(a)
    B=[x.getbbox() for x in C]; top=min(b[1] for b in B); fl=max(b[3] for b in B); print(u,V,B)
    for c,(x,b) in enumerate(zip(C,B)): x.crop((max(0,b[0]-6),max(0,top-6),min(x.width,b[2]+6),min(x.height,fl+4))).save(f'{W}/pub/s/{u}-{V}{c}.webp',quality=90,method=6)
