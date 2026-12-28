"""python3 checkstrip.py <taiga draft key or picture path> ...   where the near strip begins and ends at the road (units, read off a ruler), its tallest plant and the path in persons, and a look beside the Taiga's concept picture. The bar: the Mountains, 710 to about 780, path up to one person (round 75)"""
import sys; sys.path.insert(0,'.'); import look as K, numpy as np, re; from PIL import Image, ImageDraw; from concurrent.futures import ThreadPoolExecutor as T
N=sys.argv[1:]; k=1944/2332; o=lambda f:Image.open(f).convert('RGB'); P={n:o(n if '/' in n else f'raw/pics/new-taiga-{n}.png').resize((1944,810),Image.LANCZOS) for n in N}; C=o('raw/pics/t-taigaf.png').resize((1600,900),Image.LANCZOS)
def ruler(im,x0=1020,x1=1320,y0=600,y1=800,z=4):
    c=im.crop((int(x0*k),int(y0*k),int(x1*k),int(y1*k))); c=c.resize((int((x1-x0)*z),int((y1-y0)*z)),Image.LANCZOS); d=ImageDraw.Draw(c)
    for u in range(y0+10,y1,10): y=(u-y0)*z; d.line((0,y,26 if u%50 else 60,y),fill=(255,0,0),width=2); d.text((64 if u%50==0 else 30,y-6),str(u),fill=(255,0,0))
    return c
def bar(im):
    c=im.crop((int(900*k),int(560*k),int(1432*k),int(800*k))); c=c.resize((1330,600),Image.LANCZOS); d=ImageDraw.Draw(c); d.line((30,300,30,300+137),fill=(255,0,0),width=7); return c
QR='An enlarged piece of a game landscape with a red ruler at the left edge (numbers grow downward). A thin near strip of ground with a footpath ends at the bottom at the cut-open earth; at its top edge (the brink) the land drops away and a far, smaller valley begins. Read off: B = the number at the brink, just beside the footpath; E = the number where the strip ends and the earth begins; L and R = nothing. Answer only "B=..., E=...".'
QP='An enlarged piece of a game landscape. The red bar is a grown person standing on the NEAR strip of ground, the one right above the cut-open earth. Behind the strip the land drops away; what grows down there is far off and does not count. 1 The tallest flower, tuft or weed that grows ON the near strip: how high in persons (0.1 to 3)? 2 The footpath on the strip: how wide in persons? Answer only "plant=..., path=...".'
Q1='First an approved painting with a fort in it; second a new landscape, the same place painted new without the fort. 1 How alike in beauty, richness and style, 0-10, and what is poorer? 2 Faults: fort or wall left, seams, odd shapes, a peak cut by the top? 3 The lake\'s near shore: hidden by tree tops everywhere? 4 The valley path: in line with the near one, clearly smaller and farther, how many bends? 5 A path or trench in the earth below? Five short lines.'
J=[(n,'R',i) for n in N for i in (1,2,3)]+[(n,'P',i) for n in N for i in (1,2)]+[(n,'Q',0) for n in N if '/' not in n]
f=lambda j:K.L.ask([ruler(P[j[0]])],QR) if j[1]=='R' else K.L.ask([bar(P[j[0]])],QP) if j[1]=='P' else K.L.ask([C,P[j[0]]],Q1)
with T(8) as e: R=dict(zip(J,e.map(f,J)))
for n in N: print(n.split('/')[-1],[R[n,'R',i][:32] for i in (1,2,3)],[R[n,'P',i][:40] for i in (1,2)])
for n in N:
    if '/' not in n: print('##',n,R[n,'Q',0].replace('\n',' ')[:620])
