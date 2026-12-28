"""week_merge.py <id>: only the lessons' row of the painting goes into the plan (all else is the accepted report, pixel for pixel) -> raw/pics/<id>-m.png, raw/ref/<id>-crop.jpg"""
import sys; from PIL import Image,ImageDraw,ImageFilter
i=sys.argv[1]; p=Image.open('raw/ref/week-plan.png').convert('RGB'); n=Image.open(f'raw/pics/{i}.png').convert('RGB').resize(p.size,Image.LANCZOS)
m=Image.new('L',p.size,0); ImageDraw.Draw(m).rectangle((1120,521,1644,647),fill=255); m=m.filter(ImageFilter.GaussianBlur(2))
o=Image.composite(n,p,m); o.save(f'raw/pics/{i}-m.png'); o.crop((1100,380,1672,941)).resize((1716,1683),Image.LANCZOS).save(f'raw/ref/{i}-crop.jpg',quality=93)
