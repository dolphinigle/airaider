"""merge.py <id> [<on>]: only the changed places of an edit go back onto the picture it was made from -> raw/pics/<id>m.png (and enlarged parts for the reader)"""
import sys; from PIL import Image, ImageFilter, ImageDraw
n=sys.argv[1]; on=sys.argv[2] if len(sys.argv)>2 else 'base'; a=Image.open(f'raw/pics/{on}.png').convert('RGB'); b=Image.open(f'raw/pics/{n}.png').convert('RGB').resize(a.size,Image.LANCZOS)
m=Image.new('L',a.size,0); d=ImageDraw.Draw(m)
for box in ((424,287,1224,941),) + (((1395,14,1660,136),(1262,326,1655,398)) if on=='base' else ((1395,14,1660,136),(1246,830,1672,941)) if n.startswith('front') else ()): d.rectangle(box,fill=255)
a.paste(b,(0,0),m.filter(ImageFilter.GaussianBlur(2))); a.save(f'raw/pics/{n}m.png')
a.crop((400,270,1240,941)).resize((1680,1342)).save(f'raw/pics/{n}m-mid.png'); a.crop((1230,0,1672,941)).resize((884,1882)).save(f'raw/pics/{n}m-right.png')
