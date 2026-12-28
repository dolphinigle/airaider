"""The accepted report (week 57) with all four lessons in one row, finished or still going; the captive in training moves into it -> raw/ref/week-plan2.png, week-cells.jpg"""
import json,base64,io
from PIL import Image,ImageDraw,ImageFont
a=Image.open('../../docs/img/concept-art/screens/week-2-thrall-company.jpg').convert('RGB'); o=a.copy(); G=140; X0,X1=1116,1648
A=json.loads(open('raw/play/art.js').read()[9:]); im=lambda k:Image.open(io.BytesIO(base64.b64decode(A[k].split(',')[1]))).convert('RGBA')
paper=a.crop((X0,664,X1,690)); band=a.crop((X0,519,X1,664)); her=a.crop((1397,432,1481,517))
def blank(x0,y0,x1,y1):
    for y in range(y0,y1,26): o.paste(paper.crop((x0-X0,0,x1-X0,min(26,y1-y))),(x0,y))
blank(X0,519,X1,814); blank(1388,424,X1,519); o.paste(band,(X0,519+G)); d=ImageDraw.Draw(o); INK,GR=(70,44,24),(48,110,40)
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',s)
def pic(k,x,y,s): m=im(k).resize((s,s),Image.LANCZOS); o.paste(m,(x,y),m)
def les(j,p,t,sk,f,g,now=None,wk=0,part=0):
    x,y=1134+j*128,548
    if p is None: o.paste(her.resize((78,78),Image.LANCZOS),(x,y))
    else: d.rectangle((x,y,x+77,y+77),fill=(214,226,190),outline=(74,120,52),width=4); pic(f'f{p}',x+4,y+4,70)
    d.ellipse((x-10,y+46,x+28,y+84),fill=(236,220,184),outline=(150,104,40),width=3); pic(f'f{t}',x-7,y+49,32); pic(sk,x+82,y,36)
    if wk: # still going: hourglass and weeks, a bar part filled
        pic('weeks',x+79,y+42,28); d.text((x+106,y+44),str(wk),INK,F(20)); d.rounded_rectangle((x,y+88,x+112,y+106),6,fill=(225,205,165),outline=INK,width=2); d.rounded_rectangle((x+2,y+90,x+2+int(108*part),y+104),5,fill=(214,150,50))
        if now: d.text((x+56,y+97),f'{now}/{g}',INK,F(15),'mm')
    else: # finished: a green seal with a tick, from and to
        d.ellipse((x+82,y+42,x+116,y+76),fill=GR); d.line((x+90,y+59,x+97,y+67,x+109,y+51),fill='white',width=5)
        d.text((x+14,y+84),str(f),INK,F(22)); d.polygon([(x+36,y+90),(x+36,y+104),(x+47,y+97)],fill=GR); d.text((x+53,y+84),str(g),GR,F(22))
les(0,17,10,'sk-athletics',6,11); les(1,3,11,'sk-doctor',6,11,9,1,.6); les(2,42,23,'sk-nature',6,11); les(3,None,1,'win',0,0,None,2,.5)
o.save('raw/ref/week-plan2.png'); o.crop((1110,520,1660,670)).resize((1650,450),Image.LANCZOS).save('raw/ref/wp2-row.jpg',quality=94); o.crop((1100,380,1672,941)).resize((1144,1122),Image.LANCZOS).save('raw/ref/wp2-crop.jpg',quality=94)
