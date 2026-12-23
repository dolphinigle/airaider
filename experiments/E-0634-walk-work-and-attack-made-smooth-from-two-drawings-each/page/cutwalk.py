import sys,glob,numpy as np
sys.path.insert(0,'/home/irvan/airaider/4/v5/server/unitart'); sys.path.insert(0,'/mnt/work/airaider-splash/pages/anim')
import magenta_key as K
from grid import grid
from PIL import Image
from scipy import ndimage
W='/mnt/work/airaider-splash/pages/anim'
for f in sorted(glob.glob(W+'/out/walk-*.png')):
    n=f.split('walk-')[1][:-4]; im=np.array(Image.open(f).convert('RGB')); H,Wd=im.shape[:2]; a,_=K.key_sheet(im); a=a.copy()
    ref=Image.open(f'{W}/grid/{n.split("-")[0]}-walk-b.png').getbbox(); rh=ref[3]-ref[1]; cells=[]
    for i in range(4):
        x,y=(i%2)*Wd//2,(i//2)*H//2; c=a[y+7:y+H//2-7,x+7:x+Wd//2-7].copy(); rgb=c[...,:3].astype(int)
        cy=(rgb[...,1]>170)&(rgb[...,2]>170)&(rgb[...,0]<120); edge=np.zeros_like(cy); edge[:8]=edge[-8:]=True; edge[:,:8]=edge[:,-8:]=True; c[cy&edge]=0
        lab,k=ndimage.label(c[...,3]>40); sz=ndimage.sum(c[...,3]>40,lab,range(1,k+1)); c[~np.isin(lab,1+np.where(sz>sz.max()*.01)[0])]=0
        ys,xs=np.where(c[...,3]>40); cells.append((c,xs.min(),ys.min(),xs.max()+1,ys.max()+1,c[...,3]>40))
    hs=[c[4]-c[2] for c in cells]; s=rh/hs[1]
    touch=[c[1]<=1 or c[2]<=1 or c[3]>=c[0].shape[1]-1 or c[4]>=c[0].shape[0]-1 for c in cells]
    sheet=Image.new('RGB',(4*420,480),'#b9c4b0')
    for i,(c,x0,y0,x1,y1,m) in enumerate(cells):
        top=m[y0:y0+int((y1-y0)*.42)]; hx=np.median(np.where(top)[1])
        p=Image.fromarray(c); p=p.resize((round(p.width*s),round(p.height*s)),Image.LANCZOS); o=Image.new('RGBA',(640,512)); o.paste(p,(round(330-hx*s),round(505-y1*s))); o.save(f'{W}/grid/{n}-w{i+1}.png'); grid(o,f'{W}/grid/{n}-w{i+1}-grid.jpg',2)
        q=o.crop((120,40,540,512)); sheet.paste(q,(i*420,0),q)
    sheet.save(f'{W}/grid/strip-{n}.jpg',quality=90); print(n,im.shape,'heights',hs,'scale',round(s,3),'touch',touch)
