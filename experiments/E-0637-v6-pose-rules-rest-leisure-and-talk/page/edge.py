# how much dark outline/figure stands right against each side of each raw cell (before trimming)
import json,glob,numpy as np
from PIL import Image
for x in json.load(open(glob.glob('/home/irvan/airaider/4/experiments/E-0637-*/poses.json')[0])):
    r=[]
    for c in range(3):
        a=np.asarray(Image.open(f"cells/{x['id'].replace('/','--')}-{c}.png").convert('RGB')).astype(int); R,G,B=a[...,0],a[...,1],a[...,2]
        bg=((R>150)&(G<120)&(B>150)&(abs(R-B)<90))|((G>140)&(B>140)&(R<150))
        f=~bg; w=a.shape[1]; L=[int(f[20:-20,i].sum()) for i in (5,8,12,16)]; Rr=[int(f[20:-20,w-1-i].sum()) for i in (5,8,12,16)]; r.append((L,Rr))
    print(x['id'].ljust(32),*[f'{L}{R}' for L,R in r])
