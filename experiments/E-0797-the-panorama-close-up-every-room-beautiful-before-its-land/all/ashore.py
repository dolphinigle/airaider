"""python3 ashore.py LAND-SEASON OLD.png NEW.png: a ground painted anew (NEW) has its water elsewhere than the old one (OLD): every standing thing whose foot was on land and is now in water goes to the nearest dry place beside it, in its own row or a few rows off; with none near it goes away. Both pictures in the whole land's frame (1774 x 887, page x -325.., y -47..)."""
import json,sys,numpy as np; from PIL import Image
def wet(f): w=np.asarray(Image.open(f).convert('RGB').resize((2332,1166)),np.float32); return (w[...,2]>w[...,0]*1.18)&(w[...,2]>w[...,1]*.98)&(w[...,1]>60)
def at(m,p,dx=0,dr=0,a=.3,b=.7): r=int(p['row']+dr); x0=int(p['at'][0]+325+dx+p['size'][0]*a); x1=int(p['at'][0]+325+dx+p['size'][0]*b)+1; q=m[r-3:r+1,max(0,x0):max(1,x1)]; return float(q.mean()) if q.size else 1.
n,A,B=sys.argv[1:]; A,B=wet(A),wet(B); f=f'/mnt/work/airaider/airaider-data/panorama-all/{n}/out/near.json'; J=json.load(open(f)); moved=gone=0; far=[]
for l in J['layers']:
    if l['name']!='standing': continue
    keep=[]
    for p in l['pieces']:
        if at(A,p)<=.6 and at(B,p)>.6:
            T=sorted(((abs(dx)+6*abs(dr),dx,dr) for dx in range(-320,321,8) for dr in(0,-6,6,-12,12,-20,20)))
            t=next((t for t in T if -60<p['at'][0]+325+t[1]+p['size'][0]/2<2392 and at(B,p,t[1],t[2],.12,.88)<.12),None)
            if not t: gone+=1; continue
            p['at'][0]=round(p['at'][0]+t[1],3); p['at'][1]=round(p['at'][1]+t[2],3); p['row']=round(p['row']+t[2],1); moved+=1; far.append(abs(t[1]))
        keep.append(p)
    l['pieces']=sorted(keep,key=lambda p:p['row'])
json.dump(J,open(f,'w')); print(n,'moved',moved,'by',sorted(far),'taken away',gone)
