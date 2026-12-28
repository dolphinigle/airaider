"""The accepted report (week 57) with room for the lessons that ended: goods move down a group, the forest leaves -> raw/ref/week-plan.png"""
import json,base64,io
from PIL import Image,ImageDraw,ImageFont
D='../../docs/img/concept-art/screens/week-2-thrall-company.jpg'; a=Image.open(D).convert('RGB'); o=a.copy(); G=130; X0,X1=1116,1648
A=json.loads(open('raw/play/art.js').read()[9:]); im=lambda k:Image.open(io.BytesIO(base64.b64decode(A[k].split(',')[1]))).convert('RGBA')
paper=a.crop((X0,664,X1,690)); band=a.crop((X0,519,X1,664))
for y in range(519,812,26): o.paste(paper.crop((0,0,X1-X0,min(26,812-y))),(X0,y))
o.paste(band,(X0,519+G)); d=ImageDraw.Draw(o); INK=(70,44,24)
v=Image.open('../E-0669-the-paper-theme-for-v6-who-stays-the-end-of-the-week-the-goo/raw/pics/thin-v.png').convert('RGBA'); v=v.crop(v.getbbox()); v=v.resize((508,round(v.height*508/v.width)),Image.LANCZOS); print(v.size)
if v.height<60: o.paste(v,(1128,534-v.height//2),v)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',30)
def pic(k,x,y,s): m=im(k).resize((s,s),Image.LANCZOS); o.paste(m,(x,y),m)
def les(x,p,t,sk,f,g):
    d.rectangle((x,556,x+84,640),fill=(214,226,190),outline=(74,120,52),width=4); pic(f'f{p}',x+5,561,75)
    d.ellipse((x-14,606,x+30,650),fill=(236,220,184),outline=(150,104,40),width=3); pic(f'f{t}',x-10,610,36)
    pic(sk,x+94,574,48); d.text((x+148,580),f'{f}',INK,F); d.polygon([(x+174,590),(x+174,606),(x+186,598)],fill=(60,120,50)); d.text((x+192,580),f'{g}',(48,110,40),F)
les(1148,17,10,'sk-athletics',6,11); les(1400,42,23,'sk-nature',6,11)
o.save('raw/ref/week-plan.png'); o.crop((1100,380,1672,941)).resize((1144,1122),Image.LANCZOS).save('raw/ref/wp-crop.jpg',quality=93)
