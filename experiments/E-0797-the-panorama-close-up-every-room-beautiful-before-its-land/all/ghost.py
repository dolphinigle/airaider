"""python3 ghost.py: Volcanic in winter: two tall cones of snow left in the ground's painting where standing things had been taken out (3 January 2027). Each row is joined from the snow left and right of them. Original: kept/volcanic-winter-ghost/"""
import os,shutil,numpy as np; from PIL import Image,ImageDraw; from scipy.ndimage import gaussian_filter as G
D='/mnt/work/airaider/airaider-data/panorama-all/'; f=D+'volcanic-winter/out/ground-1-0.webp'; K=D+'kept/volcanic-winter-ghost/'; os.makedirs(K,exist_ok=True); k=K+'ground-1-0.webp'; os.path.exists(k) or shutil.copy2(f,k)
i=Image.open(k).convert('RGBA'); a=np.asarray(i).astype(np.float32).copy(); ox,oy=-8,1431
A=[(228,-24),(256,-24),(285,40),(318,82),(345,98),(300,97),(262,90),(215,90),(175,100),(146,112),(165,92),(200,45)]; B=[(216,154),(232,151),(300,153),(372,142),(432,206),(440,214),(428,296),(385,292),(345,288),(300,292),(270,299),(225,300),(135,301),(124,298),(166,262),(206,205)]
M=Image.new('L',i.size,0); d=ImageDraw.Draw(M); [d.polygon([(x+ox,y+oy) for x,y in P],fill=255) for P in(A,B)]; m=np.asarray(M)>0; r=np.random.default_rng(4); new=a.copy()
for y in np.flatnonzero(m.any(1)):
    xs=np.flatnonzero(m[y]); l,h=xs[0],xs[-1]; lo=a[y,max(0,l-26):max(1,l-6),:3]; ro=a[y,h+6:h+26,:3]; br=lambda q:np.median(q[q.mean(1)>=np.median(q.mean(1))],0); L=br(lo) if lo.size else br(ro); Rr=br(ro)
    for s in(L,Rr): pass
    dark=lambda c:c.mean()<172
    if dark(L): L=Rr
    if dark(Rr): Rr=L
    t=((np.arange(l,h+1)-l)/max(1,h-l)); t=t*t*(3-2*t); new[y,l:h+1,:3]=L*(1-t[:,None])+Rr*t[:,None]
w=G(m.astype(np.float32),1.6)[...,None]; s=G(new[...,:3],(1.5,6,0)); a[...,:3]=a[...,:3]*(1-w)+s*w
o=Image.fromarray(a.clip(0,255).round().astype('uint8')); d=ImageDraw.Draw(o); d.line([(x+ox,y+oy) for x,y in[(148,113),(175,101),(215,91),(262,91),(300,98),(330,101)]],fill=(92,92,128,255),width=1,joint='curve'); o.save(f,quality=95,method=4,exact=True); o.convert('RGB').crop((0,1300,700,1800)).resize((1400,1000)).save('/tmp/claude-1000/s/101720178145/scratchpad/sea/vg.jpg',quality=92)
