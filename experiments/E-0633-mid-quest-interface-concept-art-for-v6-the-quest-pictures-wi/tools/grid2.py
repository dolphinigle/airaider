import sys, os
from PIL import Image, ImageDraw, ImageFont
src,out=sys.argv[1],sys.argv[2]
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20)
for q in sys.argv[3:]:
    im=Image.open(f'{src}/{q}.png').convert('RGB'); W,H=im.size; d=ImageDraw.Draw(im)
    for p in range(0,101,5):
        c=(255,0,255) if p%10==0 else (0,200,255)
        y=round(H*p/100); d.line([(0,y),(W,y)],fill=c,width=1)
        x=round(W*p/100); d.line([(x,0),(x,H)],fill=c,width=1)
        d.text((x+2,2),str(p),fill=(255,255,0),font=f,stroke_width=2,stroke_fill=(0,0,0))
        d.text((2,y+2),str(p),fill=(255,255,0),font=f,stroke_width=2,stroke_fill=(0,0,0))
    im.save(f'{out}/{q}-grid.jpg',quality=92)
    # halves enlarged
    for i,(x0,x1) in enumerate([(0,0.52),(0.48,1)]):
        im.crop((int(W*x0),0,int(W*x1),H)).resize((int(W*(x1-x0)*1.8),int(H*1.8))).save(f'{out}/{q}-grid-h{i}.jpg',quality=92)
