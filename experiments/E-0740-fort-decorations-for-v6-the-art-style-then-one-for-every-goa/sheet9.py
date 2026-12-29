import sys; from PIL import Image, ImageDraw
n=sys.argv[1]; b=Image.new('RGBA',(1500,1500),'#8c8c8c'); d=ImageDraw.Draw(b)
for t in range(9): a=Image.open(f'raw/page/img/{n}-{t+1}.webp').convert('RGBA'); b.alpha_composite(a,(t%3*500+(500-a.width)//2,t//3*500+40)); d.text((t%3*500+10,t//3*500+6),str(t+1),fill='black',font_size=34)
b.convert('RGB').save(sys.argv[2])
