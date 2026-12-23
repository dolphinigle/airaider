import json,sys,os,importlib.util,numpy as np
from PIL import Image
W='/mnt/work/airaider-splash/pages/pose1'; U=[x['id'].replace('/','--') for x in json.load(open(__import__('glob').glob('/home/irvan/airaider/4/experiments/E-0635-*/poses.json')[0]))]
os.makedirs(W+'/cells',exist_ok=True); rep=[]
for i,V in [(i,V) for i in range(6) for V in 'ab']:
    im=Image.open(f'{W}/out/sheet-{i+1}{V}.png').convert('RGB'); a=np.asarray(im).astype(int); H,X=a.shape[:2]
    cy=(a[...,0]<110)&(a[...,1]>170)&(a[...,2]>170)
    cols=[x for x in range(X) if cy[:,x].mean()>.55]; rows=[y for y in range(H) if cy[y].mean()>.55]
    def grp(v):
        g=[]
        for x in v:
            if g and x-g[-1][1]<=3: g[-1][1]=x
            else: g.append([x,x])
        return [z for z in g if 20<z[0] and z[1]<max(H,X)-20 ]
    gc=[z for z in grp(cols) if z[1]<X-20]; gr=[z for z in grp(rows) if z[1]<H-20]; print(i+1,V,im.size,gc,gr)
    xs=[0]+[v for z in gc for v in (z[0]-3,z[1]+4)]+[X]; ys=[0]+[v for z in gr for v in (z[0]-3,z[1]+4)]+[H]
    for r in range(2):
        for c in range(3):
            m=im.crop((xs[2*c],ys[2*r],xs[2*c+1],ys[2*r+1])); n=f'{U[2*i+r]}-{V}{c}'; m.save(f'{W}/cells/{n}.png')
            b=np.asarray(m).astype(int); f=~((b[...,0]>150)&(b[...,1]<110)&(b[...,2]>150)&(abs(b[...,0]-b[...,2])<90)); f[:4]=f[-4:]=0; f[:,:4]=f[:,-4:]=0; yy,xx=np.where(f); min(xx.min(),yy.min(),m.width-xx.max(),m.height-yy.max())<6 and print('  ',n,m.size,'box',xx.min(),yy.min(),m.width-xx.max(),m.height-yy.max())
