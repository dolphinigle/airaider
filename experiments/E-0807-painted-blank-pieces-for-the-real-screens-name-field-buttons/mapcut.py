"""mapcut.py: the map sheet and the crown ribbon out of raw/pics/map-sheet.png -> raw/cut/map-sheet.webp, crown-ribbon.webp"""
from PIL import Image; import numpy as np; from scipy import ndimage as nd
im=Image.open('raw/pics/map-sheet.png').convert('RGBA'); a=np.asarray(im)[...,3]>40; l,n=nd.label(nd.binary_dilation(a,iterations=3)); s=nd.sum(a,l,range(1,n+1)); o=sorted(np.argsort(s)[::-1][:2],key=lambda i:nd.find_objects(l)[i][0].start)
for i,name in zip(o,('map-sheet','crown-ribbon')):
    y,x=nd.find_objects(l)[i]; c=im.crop((x.start,y.start,x.stop,y.stop)); c.save(f'raw/cut/{name}.webp',lossless=True,exact=True); c.save(f'/mnt/work/airaider/airaider-data/start-screens-page/p/{name}.webp',quality=92,exact=True); print(name,c.size)
