# merge edit boxes (fractions) into the original; write crops for Haiku
import sys, os
from PIL import Image, ImageDraw, ImageFilter
src, ed, out = sys.argv[1:4]; boxes=[tuple(map(float,b.split(','))) for b in sys.argv[4:]]
a=Image.open(f'raw/pics/{src}.png').convert('RGB'); b=Image.open(f'raw/pics/{ed}.png').convert('RGB'); W,H=a.size; b=b.resize(a.size) if b.size!=a.size else b
m=Image.new('L',a.size,0); d=ImageDraw.Draw(m)
for x0,y0,x1,y1 in boxes: d.rectangle([int(W*x0),int(H*y0),int(W*x1),int(H*y1)],fill=255)
f=Image.composite(b,a,m.filter(ImageFilter.GaussianBlur(2))); f.save(f'raw/pics/{out}.png')
o=os.environ['CLAUDE_JOB_DIR']+'/tmp/fin/'
f.save(o+f'{out}-full.jpg',quality=92)
f.crop((0,0,W,int(H*.30))).save(o+f'{out}-top.jpg',quality=92)
f.crop((int(W*.70),int(H*.22),W,H)).resize((int(W*.30)*2,int(H*.78)*2)).save(o+f'{out}-right.jpg',quality=92)
print('ok',out)
