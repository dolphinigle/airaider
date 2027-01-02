"""pieces-1.png -> the tree's woodcuts in Kit/printed (white = paper), and a check of TreePlan.cs's places against the plan's mask."""
from PIL import Image; import numpy as np, re, sys
from scipy import ndimage
O='/mnt/work/airaider/5/v6/apps/game/Kit/printed/'
i=Image.open('raw/pics/pieces-1.png').convert('RGB'); a=np.asarray(i).astype(float)
a=np.where((a.min(2)>238)[...,None],255,a).astype('uint8')
B={'hearth':(10,5,392,515),'castle':(400,10,634,505),'windmill':(645,5,866,510),'forge':(858,5,1152,518),'dungeon':(1160,195,1455,500),'ship':(30,530,440,765),'wagon':(465,535,1080,748),'logs':(1120,550,1405,748),'compass':(335,765,1060,952),'leaves':(240,958,1195,1020),'leaves-short':(240,958,712,1020),'leaves-tall':(1462,0,1525,1024),'leaves-tall-short':(1462,0,1525,520)}
P={}
for n,(x,y,X,Y) in B.items():
    c=a[y:Y,x:X]; ink=(c<250).any(2); 
    lab,k=ndimage.label(ndimage.binary_dilation(ink,iterations=4)); big=np.bincount(lab.ravel())
    for j in range(1,k+1):
        if big[j]<400: c[lab==j]=255
    ys,xs=np.where((c<250).any(2)); c=c[ys.min():ys.max()+1,xs.min():xs.max()+1]
    P[n]=Image.fromarray(c); P[n].save(f'{O}tree-{n}.webp',quality=93); print(n,P[n].size)
S=open('/mnt/work/airaider/5/v6/apps/game/Fort/Page/Tree/TreePlan.cs').read()
page=Image.open('plan.png').convert('RGB').resize((1458,1034)); m=np.asarray(Image.open('mask.png').convert('L').resize((1458,1034)))>128
for n,x,y,w,h in re.findall(r'\("tree-([\w-]+)", new\((\d+), (\d+), (\d+), (\d+)\)\)',S):
    x,y,w,h=map(int,(x,y,w,h)); p=P[n]; k=min(w/p.width,h/p.height); q=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS)
    at=(round(x+(w-q.width)/2),y+h-q.height); ink=(np.asarray(q)<235).any(2); sub=m[at[1]:at[1]+q.height,at[0]:at[0]+q.width]
    print(n,at,q.size,'over signs, names, lines: %.1f%%'%(100*(ink[:sub.shape[0],:sub.shape[1]]&sub).sum()/ink.sum()), '' if at[0]>=0 and at[0]+q.width<=1458 and at[1]+q.height<=1034 else 'OUTSIDE')
    page.paste(q,at)
page.save('placed.jpg',quality=88)
