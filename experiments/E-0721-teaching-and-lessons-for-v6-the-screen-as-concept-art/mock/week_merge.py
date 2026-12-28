"""week_merge.py <id> [plan] [bottom]: only the lessons' row of the painting goes into the plan (all else is the accepted report, pixel for pixel) -> raw/pics/<id>-m.png, raw/ref/<id>-crop.jpg"""
import sys; from PIL import Image,ImageDraw,ImageFilter
i,pl,bt=(sys.argv[1:]+['week-plan','647'][len(sys.argv)-2:])[:3]; p=Image.open(f'raw/ref/{pl}.png').convert('RGB'); n=Image.open(f'raw/pics/{i}.png').convert('RGB').resize(p.size,Image.LANCZOS)
m=Image.new('L',p.size,0); ImageDraw.Draw(m).rectangle((1120,521,1644,int(bt)),fill=255); m=m.filter(ImageFilter.GaussianBlur(2))
o=Image.composite(n,p,m); o.save(f'raw/pics/{i}-m.png'); o.crop((1100,380,1672,941)).resize((1716,1683),Image.LANCZOS).save(f'raw/ref/{i}-crop.jpg',quality=93)
o.crop((1110,515,1660,int(bt)+6)).resize((1650,3*(int(bt)-509)),Image.LANCZOS).save(f'raw/ref/{i}-row.jpg',quality=94)
