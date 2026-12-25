"""Ruler lines for Haiku to read the ground line of a fort: python3 ruler.py <id>=<tag> ..."""
import sys, pathlib; from PIL import Image, ImageDraw, ImageFont
H=pathlib.Path(__file__).resolve().parent; R=next(H.parent.glob('E-0651-*'))/'raw/six'; F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26)
for a in sys.argv[1:]:
    f,t=a.split('='); im=Image.open(H/f'raw/pics/{f}.png').convert('RGB'); W,Q=im.size; d=ImageDraw.Draw(im)
    for p in range(44,74,2): y=Q*p//100; d.line([0,y,W,y],fill=(255,0,0),width=2); d.rectangle([0,y-13,44,y+13],fill='white'); d.text((3,y-14),str(p),fill='red',font=F)
    im.crop((0,int(Q*.4),W,int(Q*.76))).save(R/f'{t}.png')
