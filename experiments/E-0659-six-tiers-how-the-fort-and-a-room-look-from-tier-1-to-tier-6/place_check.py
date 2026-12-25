"""Farm floor and basement daylight.  python3 place_check.py <final id>=<ground line share> ...  -> E-0651 raw/six/ floor#.jpg (grid), under#.jpg (only what is under the ground line)"""
import sys,pathlib; from PIL import Image, ImageDraw, ImageFont
H=pathlib.Path(__file__).resolve().parent; O=next(H.parent.glob('E-0651-*'))/'raw/six'; f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26)
for a in sys.argv[1:]:
    i,g=a.split('='); n=i[6]; F=Image.open(H/f'raw/pics/final/{i}.png').convert('RGB'); W,Q=F.size
    B=F.crop((round(W*.05),round(Q*float(g)),W,Q)); 
    for k in (0,1): x=round(B.width*.48*k); c=B.crop((x,0,x+round(B.width*.52),B.height)); c.thumbnail((1500,1500)); c.save(O/f'under{n}{k}.jpg',quality=92)
    G=F.resize((1500,1160),Image.LANCZOS); d=ImageDraw.Draw(G)
    for k in range(5,100,5):
        y=round(11.6*k); x=15*k; d.line((0,y,1500,y),fill=(255,0,0)); d.text((4,y-30),str(k),fill=(255,0,0),font=f,stroke_width=3,stroke_fill='white'); d.line((x,0,x,1160),fill=(0,90,255)); d.text((x-34,2),str(k),fill=(0,90,255),font=f,stroke_width=3,stroke_fill='white')
    G.save(O/f'floor{n}.jpg',quality=93)
