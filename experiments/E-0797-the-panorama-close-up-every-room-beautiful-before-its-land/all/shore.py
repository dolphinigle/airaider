"""python3 shore.py LAND-SEASON straw|frost: a strip of summer-green grass left in the water's layer (Riverlands in autumn and winter, 2 January 2027) turned to the season's dry grass"""
import sys,os,glob,json,shutil,numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as G
D='/mnt/work/airaider/airaider-data/panorama-all/'; n,how=sys.argv[1:3]; K=D+'kept/'+n+'-shore/'; os.makedirs(K,exist_ok=True); J=json.load(open(D+n+'/out/near.json')); N={p['f']:l['name'] for l in J['layers'] for p in l.get('pieces',[])}
to={'straw':(1.18,.93,.62),'frost':(1.02,.97,.86)}[how]; sat={'straw':1,'frost':.9}[how]
for f in sorted(glob.glob(D+n+'/out/*.webp')):
    b=os.path.basename(f); q=np.asarray(Image.open(f).convert('RGBA').reduce(4)).astype(int); z=int(((q[...,3]>200)&(q[...,1]>q[...,0]+14)&(q[...,1]>q[...,2]+55)&(q[...,1]>110)).sum())
    if z<1500 or not b.startswith('river'): continue
    os.path.exists(K+b) or shutil.copy2(f,K+b); a=np.asarray(Image.open(K+b).convert('RGBA')).astype(np.float32).copy(); seed=((a[...,1]>a[...,0]+14)&(a[...,1]>a[...,2]+70)&(a[...,1]>100)&(a[...,3]>0)).astype(np.float32); strip=np.clip(G(seed,12)*5-.9,0,1); g=np.clip((a[...,1]-a[...,2]-12)/24,0,1)*np.clip((a[...,1]*1.16-a[...,0])/16,0,1); w=np.clip(np.maximum(g,seed)*strip,0,1)[...,None]; l=a[...,:3]@np.array([.3,.5,.2],np.float32); new=np.stack([l*c for c in to],-1)*(.9 if how=='straw' else .88); a[...,:3]=a[...,:3]*(1-w)+new*w; Image.fromarray(a.clip(0,255).round().astype('uint8')).save(f,quality=95,method=4,exact=True); print(n,b,N.get(b),z,'green points turned')
