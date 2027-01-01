"""E-0790: the pieces at the size of the screen (1920 page), in the game's colours -> raw/show.png, twice as large"""
import json; import numpy as np; from PIL import Image, ImageDraw, ImageFont
Z=2; J=json.load(open('raw/cut/pieces.json')); O=Image.new('RGBA',(900*Z,620*Z),'#c9b48a'); D=ImageDraw.Draw(O)
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',int(s*Z))
def tint(im,ground,line):
    a=np.asarray(im.convert('RGBA')).astype(float)/255; k=(1-a[...,:1]); g=np.array([int(ground[i:i+2],16) for i in(1,3,5)]); l=np.array([int(line[i:i+2],16) for i in(1,3,5)])
    return Image.fromarray(np.dstack([(g*(1-k)+l*k),a[...,3:]*255]).round().astype('uint8'),'RGBA')
def put(n,x,y,w,h,ground,line,high=None,text=None,ts=16,ink=None,dx=0):
    im=tint(Image.open(f'raw/cut/{n}.webp'),ground,line); W,H=im.size; w*=Z;h*=Z;x*=Z;y*=Z; s=(high*Z if high else h)/H; out=Image.new('RGBA',(int(w),int(h)))
    if 'cornerX' in J[n]:
        cx,cy=J[n]['cornerX'],J[n]['cornerY']; tx,ty=int(min(cx*s,w/2)),int(min(cy*s,h/2)); fx,fy=[0,cx,W-cx,W],[0,cy,H-cy,H]; X,Y=[0,tx,int(w)-tx,int(w)],[0,ty,int(h)-ty,int(h)]
        for i in range(3):
            for j in range(3):
                if X[i+1]>X[i] and Y[j+1]>Y[j] and fx[i+1]>fx[i] and fy[j+1]>fy[j]: out.paste(im.crop((fx[i],fy[j],fx[i+1],fy[j+1])).resize((X[i+1]-X[i],Y[j+1]-Y[j]),Image.LANCZOS),(X[i],Y[j]))
    else: out=im.resize((int(w),int(h)),Image.LANCZOS)
    O.alpha_composite(out,(int(x),int(y)))
    if text: D.text((x+w/2+dx*Z,y+h/2),text,fill=ink or line,font=F(ts),anchor='mm')
def col(n,x,y,h):
    im=Image.open(f'raw/colour/{n}.webp'); im=im.resize((round(im.width*h*Z/im.height),h*Z),Image.LANCZOS); O.alpha_composite(im,(int(x*Z),int(y*Z))); return im.width/Z
P,G,K,C,L='#2a1c17','#c99a4a','#3a2418','#f6ead0','#ffd97a'
put('plate',20,20,200,40,P,G,text='Lumber Camp',ts=15,ink=C); put('plate',20,70,110,30,P,G,text='Kitchen',ts=13,ink=C); put('plate',20,110,300,190,P,G,high=60); put('plate',240,20,80,80,P,L,high=50)
put('plate-nailed',350,20,150,34,'#4f7a3a',C,text='Lv 6',ts=15); put('plate-nailed',350,64,190,34,'#8a3a8f',C,text='Lv 52',ts=15); put('plate-nailed',350,108,46,46,'#a8452f',C)
for i,s in enumerate((40,46,56)): put('round',350+i*62,170,s,s,P,G if i<2 else L)
for i,s in enumerate((32,37,62)): put('disc',350+i*50,240,s,s,P,G,text='37',ts=s*.38,ink=C)
put('disc-toothed',500,240,28,28,'#b3261e',C,text='3',ts=14); put('disc-toothed',540,240,46,46,'#b3261e',C,text='12',ts=17)
for i,(w,c) in enumerate(((23,'#6b7d8f'),(30,'#3f7d4f'),(44,'#7a4fa0'))): put('tier-banner',350+i*50,310,w,w*1.14,c,G,text=['I','IV','VI'][i],ts=w*.34,ink=C)
put('hourglass-plate',500,310,44,23,'#e8b04a',K,text='2',ts=14,dx=9)
for i,(n,w,h,c) in enumerate((('out',22,22,'#b3261e'),('short',26,23,'#d98a1c'),('up',13,15,'#3f7d2f'),('down',12,15,'#b3261e'),('up',26,30,'#3f7d2f'),('then',28,18,K),('then',50,32,K),('done',30,30,'#3f7d2f'),('chevron-up',22,15,K),('chevron-down',22,15,K))): put(n,350+i*42,370,w,h,'#ffffff',c)
put('card',350,420,160,70,C,'#3f6fb0',text='Bread',ts=15,ink=K); put('card',520,420,120,36,C,'#8a8f98',text='Flour',ts=12,ink=K); put('card-stitched',350,500,160,70,C,'#8a7350',high=70,text='Cake',ts=15,ink='#8a7350'); put('card-stitched',520,500,50,50,C,'#8a7350'); put('card-stitched',520,560,300,46,C,'#8a7350',high=60)
# the notice
D.rounded_rectangle((20*Z,315*Z,0,0) if 0 else (560*Z,14*Z,(560+300)*Z-1,(14+364)*Z-1),16,fill=C); put('notice',560,14,300,364,'#7d3b6b',K,high=390); put('plate-nailed',625,18,170,32,'#7d3b6b',C,text='The Abbey',ts=14)
D.rectangle((577*Z,56*Z,843*Z,176*Z),fill='#6f8f6a'); put('plate-nailed',584,62,96,28,'#4f7a3a',C,text='Lv 6',ts=13); w=col('pin',700,4,20); col('wax-red',780,140,76); D.text((780*Z+39*Z,178*Z),'85%',fill=C,font=F(17),anchor='mm')
for i,c in enumerate(('#8a8f98','#3f7d4f','#7a4fa0')): put('card-cord',640+i*68,285,62,76,C,c,text='20',ts=12,ink=K)
col('wax-pale',20,320,46); col('nail',80,325,22); col('gauge',20,385,80); col('needle',180,385,62); col('map-fort',230,385,52); col('map-pin',300,390,34)
O.convert('RGB').save('raw/show.png')
