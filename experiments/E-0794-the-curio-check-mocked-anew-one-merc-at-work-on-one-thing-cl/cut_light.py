"""E-0794: light painted on black becomes its own alpha; every piece goes whole to the cell its middle is in: cut_light.py"""
from PIL import Image
from scipy import ndimage
import numpy as np, glob
P='/mnt/work/airaider/airaider-data/curio-check-page/'
for n,cols,rows,t in (('flames',4,2,300),('burst',2,2,620)):
    i=Image.open(f'raw/pics/{n}.png').convert('RGB'); b=np.asarray(i).astype(float); lum=b.max(2); w,h=i.width/cols,i.height/rows
    l,m=ndimage.label(ndimage.binary_dilation(lum>30,iterations=3)); mid=ndimage.center_of_mass(lum>30,l,range(1,m+1)); cell=np.array([-1]+[int(y//h)*cols+int(x//w) for y,x in mid]); own=cell[l]; al=np.clip((lum-14)/120,0,1)
    for k in range(cols*rows):
        mine=ndimage.binary_dilation(own==k,iterations=6)&((own==k)|(own==-1)); s=Image.fromarray(np.dstack([b,al*255*mine]).astype('u1'),'RGBA'); x0,y0,x1,y1=Image.fromarray(((lum>50)&mine).astype('u1')*255).getbbox()
        s=s.crop((x0,y0,x1,y1)); s.thumbnail((t,t)); s.save(f'{P}{n}-{k+1}.webp',quality=92); print(n,k+1,s.size,end='  ')
for f in sorted(glob.glob('raw/cut/bit-*.webp')): i=Image.open(f); i.thumbnail((150,150)); i.save(P+f.split('/')[-1],quality=92)
