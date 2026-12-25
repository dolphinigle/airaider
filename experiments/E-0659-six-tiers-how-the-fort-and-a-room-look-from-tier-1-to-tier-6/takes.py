"""Two takes of each tier beside the older version, and each take with height lines, for Haiku.  python3 takes.py r s 1 2 4 5"""
import sys,pathlib; from PIL import Image, ImageDraw, ImageFont
H=pathlib.Path(__file__).resolve().parent; O=next(H.parent.glob('E-0651-*'))/'raw/six'; f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26); u,v,*N=sys.argv[1:]
old={'1':'final/fort-T1u','2':'final/fort-T2w','3':'final/fort-T3x','4':'final/fort-T4u','5':'final/fort-T5u'}
for n in N:
    s=Image.new('RGB',(1640,1280),'white'); d=ImageDraw.Draw(s)
    for i,(t,p) in enumerate((('OLD',old[n]),('P',f'scratch/fort-T{n}{u}'),('Q',f'scratch/fort-T{n}{v}'))):
        F=Image.open(H/f'raw/pics/{p}.png').convert('RGB'); a=F.copy(); a.thumbnail((810,630)); s.paste(a,((i%2)*820,(i//2)*640)); d.text(((i%2)*820+8,(i//2)*640+4),t,fill='red',font=f,stroke_width=3,stroke_fill='white')
        if i:
            G=F.resize((1500,1141),Image.LANCZOS); e=ImageDraw.Draw(G)
            for k in range(5,100,5): y=round(11.41*k); e.line((0,y,1500,y),fill=(255,0,0)); e.text((4,y-30),str(k),fill=(255,0,0),font=f,stroke_width=3,stroke_fill='white')
            G.save(O/f'V{n}{t}.jpg',quality=93)
    s.save(O/f'V{n}all.jpg',quality=94)
