"""python3 unpurple.py LAND-SEASON...: bare trees and rocks that came out purple (magenta light in the drawing) turned to their own grey-brown, in the nearer layers (Hills in winter, 2 January 2027)"""
import sys,os,glob,shutil,numpy as np; from PIL import Image
D='/mnt/work/airaider/airaider-data/panorama-all/'
for n in sys.argv[1:]:
    K=D+'kept/'+n+'-purple/'; os.makedirs(K,exist_ok=True); t=0
    for f in sorted(glob.glob(D+n+'/out/*.webp')):
        b=os.path.basename(f)
        if not b.startswith(('beside','close','middle','ground')): continue
        i=Image.open(f).convert('RGBA'); a=np.asarray(i).astype(np.float32).copy(); e=np.minimum(a[...,0],a[...,2])-a[...,1]-5; m=(e>0)&(a[...,3]>0); z=int((e>7).sum())
        if z<3000: continue
        os.path.exists(K+b) or shutil.copy2(f,K+b); e=np.where(m,e,0); a[...,0]-=e*.5; a[...,2]-=e*.75; a[...,1]+=e*.3; Image.fromarray(a.clip(0,255).round().astype('uint8')).save(f,quality=95,method=4,exact=True); t+=z
    print(n,t,'purple points turned')
