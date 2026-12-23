import numpy as np
from PIL import Image
fl=np.array([[0x7b,0x5a,0x3c],[0x5f,0x43,0x2b],[0xcf,0xd9,0xe6],[0xb9,0xc6,0xd8]])
for u in ('orc','wolf','elf','cat','dragon','sabre'):
    a=np.array(Image.open(f'/mnt/work/airaider-splash/pages/anim/s2/m-{u}-shade.png').convert('RGB')).astype(int); bg=(abs(a-fl[2]).sum(2)<12)|(abs(a-fl[3]).sum(2)<12); y0=np.where(bg[:,5:460].mean(1)>.5)[0].min(); q=[]
    for c in range(4):
        p=a[y0:y0+520,c*474:c*474+470]; band=p[395:462]; m=~((abs(band[...,None,:]-fl).sum(3)<14).any(2)); v=band.max(2); m&=(v>30)&(v<250); xs=np.where(m.sum(0)>12)[0]; mid=(xs.min()+xs.max())/2; x=np.arange(470); q.append(np.median(v[:,x>mid+14][m[:,x>mid+14]])/np.median(v[:,x<mid-14][m[:,x<mid-14]]))
    print(u,'with shadow (>1 <1 <1 >1)',' '.join(f'{z:4.2f}' for z in q))
