"""E-0799 tavern_page.py: the page of the starting place (D-1103 points 4649, 4654) out of two paintings, the empty tavern (home-wall) and the people (home-people), round the real map at its exact place.
Writes start/home.webp (clear where the game lays map and frame, HomeMap.Sheet grown by 14) and a picture of the whole for looking at. All in the painting's points, 1672 x 941; the page is 1920 x 1080."""
import sys, numpy as np; from PIL import Image; from scipy import ndimage
U=1672/1920; W,H=1672,941; wall=Image.open('raw/pics/home-wall.png').convert('RGB').resize((W,H),Image.LANCZOS)
HIGH=1308*960/1600; FRAME=[v*U for v in (60,12,1396,26+HIGH+14)]; MAP=[v*U for v in (74,26,1382,26+HIGH)]  # the tall map (4673), same scale
P=np.asarray(Image.open('raw/pics/home-people-2.png').convert('RGB')).astype(float); pink=np.minimum(P[...,0],P[...,2])-P[...,1]; back=pink>150; l,_=ndimage.label(back); z=np.bincount(l.ravel()); back&=z[l]>25
rim=ndimage.binary_dilation(back,iterations=3)&~back; a=np.ones(back.shape); a[back]=0; a[rim]=np.clip(1-pink[rim]/200,0,1); a[a<.15]=0; near=ndimage.binary_dilation(back,iterations=6)&~back&(pink>40); P[near]=P[near]*[.45,1,.45]
q=Image.fromarray(np.dstack([np.clip(P,0,255),a*255]).astype('u1')); q=q.crop(q.getchannel('A').getbbox())
high=float(sys.argv[1]) if len(sys.argv)>1 else 300; k=high/q.height; q=q.resize((round(q.width*k),round(high)),Image.LANCZOS); at=(6,H-q.height+4); print('people',q.size,at,'heads above the map s lower edge by',round(MAP[3]-at[1]))
hole=np.full((H,W),255,'u1'); x0,y0,x1,y1=[round(v) for v in FRAME]; hole[y0+2:y1-2,x0+2:x1-2]=0
page=wall.convert('RGBA'); page.putalpha(Image.fromarray(hole)); page.alpha_composite(q,at); page.save('raw/pics/home-page.png')
m=Image.new('RGBA',(W,H),(15,10,20,255)); w=Image.open('/mnt/work/airaider/4/docs/img/concept-art/world/world-map-tall.webp').convert('RGBA').resize((round(MAP[2]-MAP[0]),round(MAP[3]-MAP[1])),Image.LANCZOS); m.paste(w,(round(MAP[0]),round(MAP[1])))
f=Image.open('/mnt/work/airaider/assets/v6/quest-ui/map-frame.webp').convert('RGBA'); f=f.crop(f.getbbox()).resize((x1-x0,y1-y0),Image.LANCZOS); m.alpha_composite(f,(x0,y0)); m.alpha_composite(page); m.convert('RGB').save('raw/pics/home-whole.png')
import json,re; from PIL import ImageDraw  # no head over a land where a fort can stand, only over sea
L=json.load(open('/mnt/work/airaider/4/docs/design/world-map.json')); g=Image.new('L',(W,H)); d=ImageDraw.Draw(g); G=1308/1600*U
for v in L['lands'].values():
    for z in v['outline'].split('Z'):
        p=[tuple(map(float,t.split())) for t in re.split('[ML]',z) if t.strip()]
        if p: d.polygon([(MAP[0]+x*G,MAP[1]+y*G) for x,y in p],fill=255)
ov=(np.asarray(page)[...,3]>100)&(np.asarray(g)>0); ov&=np.arange(H)[:,None]<y1-35; ys,xs=np.nonzero(ov[:, :700]); print('people over land, points:',len(ys),(xs.min(),ys.min(),xs.max(),ys.max()) if len(ys) else '')
old=np.asarray(wall).astype(int); c=(old.min(2)>165)&(old[...,0]>215); cols=np.nonzero(c[350:600].mean(0)>.7)[0]; rows=np.nonzero(c[:,1300:1540].mean(1)>.7)[0]; print('card',cols.min(),cols.max(),rows.min(),rows.max(),'| the game writes',round(1452*U),round(1848*U),round(232*U),round(960*U))
