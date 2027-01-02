"""tree_ground.py map: where signs, names and lines stand on the building tree's page (read from the game's TreePlan.cs) -> raw/ref/tree-map.png (orange: fill with woodcut; cream: stays clean), raw/tree-mask.png; and the concept's tree part -> raw/ref/tree-concept.png"""
import re; from PIL import Image, ImageDraw
K=2; W,H=1458,1034; s=open('/mnt/work/airaider/1/v6/apps/game/Fort/Page/Tree/TreePlan.cs').read(); f=lambda t:float(t.rstrip('f'))
P={m[0]:(64+f(m[1])*120.3,60+f(m[2])*108) for m in re.findall(r'\["([a-z-]+)"\] = new\(([\d.]+f?), ([\d.]+f?)\)',s)}
L=[]
for m in re.findall(r'new\(\) \{ (.*?) \},\n',s):
    fr=re.search(r'From = new\((\d+), (\d+)\)',m); b=re.search(r'Before = \[(.*?)\]',m); to=re.search(r'To = \[(.*?)\]',m)
    if not to: continue
    N=lambda t:[P[x] for x in re.findall(r'"([a-z-]+)"',t)]; a=[(float(fr[1]),float(fr[2]))] if fr else N(b[1]); t=N(to[1]); d=re.search(r'RailDown = ([\d.]+)',m); c=re.search(r'RailAcross = ([\d.]+)',m)
    if d: x=64+float(d[1])*120.3; L+=[(p,(x,p[1])) for p in a+t]; ys=[p[1] for p in a+t]; L.append(((x,min(ys)),(x,max(ys))))
    elif c: y=60+float(c[1])*108; L+=[(p,(p[0],y)) for p in a+t]; xs=[p[0] for p in a+t]; L.append(((min(xs),y),(max(xs),y)))
    else: L+=[(a[0],p) for p in t]
NAMES=[tuple(map(int,m)) for m in re.findall(r'BuildFamily\.\w+\] = new\((\d+), (\d+), (\d+), (\d+)\)',s)]
if __name__=='__main__':
    m=Image.new('L',(W*K,H*K),0); d=ImageDraw.Draw(m); R=lambda x0,y0,x1,y1,r=14:d.rounded_rectangle((x0*K,y0*K,x1*K,y1*K),r*K,fill=255)
    for x,y in P.values(): R(x-66,y-54,x+66,y+80)
    for x,y,w,h in NAMES: R(x-6,y-6,x+w+4,y+h+6)
    for a,b in L: R(min(a[0],b[0])-15,min(a[1],b[1])-15,max(a[0],b[0])+15,max(a[1],b[1])+15,10)
    R(726-96,500-80,726+96,500+80,40)
    m.save('raw/tree-mask.png'); o=Image.new('RGB',m.size,(214,120,50)); o.paste((244,232,206),(0,0,*m.size),m); o.resize((1458,1034)).save('raw/ref/tree-map.png')
    c=Image.open('/mnt/work/airaider/4/docs/img/concept-art/screens/build-2-building-tree.jpg').convert('RGB'); c.crop((0,int(c.height*.055),int(c.width*.745),c.height)).resize((1458,1034),Image.LANCZOS).save('raw/ref/tree-concept.png'); import numpy as np; print(len(P),'signs',len(L),'lines',len(NAMES),'names; free',round(1-np.asarray(m).mean()/255,2))
