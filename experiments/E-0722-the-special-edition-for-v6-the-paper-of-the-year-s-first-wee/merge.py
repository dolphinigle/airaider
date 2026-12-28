"""merge.py <id>: only the changed places of an edit go back onto the base -> raw/pics/<id>m.png (and enlarged parts for the reader)"""
import sys; from PIL import Image, ImageFilter, ImageDraw
n=sys.argv[1]; a=Image.open('raw/pics/base.png').convert('RGB'); b=Image.open(f'raw/pics/{n}.png').convert('RGB').resize(a.size,Image.LANCZOS)
m=Image.new('L',a.size,0); d=ImageDraw.Draw(m)
for box in ((424,287,1224,941),(1395,14,1660,136),(1262,326,1655,398)): d.rectangle(box,fill=255)
a.paste(b,(0,0),m.filter(ImageFilter.GaussianBlur(2))); a.save(f'raw/pics/{n}m.png')
a.crop((400,270,1240,941)).resize((1680,1342)).save(f'raw/pics/{n}m-mid.png'); a.crop((1230,0,1672,570)).resize((884,1140)).save(f'raw/pics/{n}m-right.png')
