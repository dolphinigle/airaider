"""python3 cutedge.py <whole.png> ...   where the cut-open earth begins, in units, at six places (cheap looks at ruled columns); works on any ground, where edge2.py wants grass"""
import sys,re; sys.path.insert(0,'.'); import look as K, numpy as np; from PIL import Image, ImageDraw; from concurrent.futures import ThreadPoolExecutor as T
X=(250,650,950,1380,1700,2100); F=sys.argv[1:]
def go(j):
    a=Image.open(j[0]).convert('RGB'); s=a.width/2332; c=a.crop((int((j[1]-120)*s),int(640*s),int((j[1]+120)*s),int(880*s))).resize((960,960),Image.LANCZOS); d=ImageDraw.Draw(c)
    for k in range(660,880,20): y=(k-640)*4; d.line((0,y,40,y),fill=(255,0,0),width=4); d.text((44,y-15),str(k),fill=(255,0,0),font_size=30,stroke_width=3,stroke_fill=(255,255,255))
    t=K.L.ask([c],'A column of a painted game landscape; red numbers are heights. The ground is cut open like a cake: on top the surface (grass, sand, moss, gravel), under it the cut-open earth. At which number does the surface end and the cut-open earth begin? Answer: edge=<number>'); return int((re.search(r'edge\s*=\s*\**(\d+)',t) or [0,0])[1])
J=[(f,x,i) for f in F for x in X for i in range(2)]
with T(8) as e: R=list(e.map(go,J))
for f in F: v=[r for j,r in zip(J,R) if j[0]==f]; print(f.split('/')[-1],'edge',round(np.median(v)),[tuple(v[i:i+2]) for i in range(0,12,2)])
