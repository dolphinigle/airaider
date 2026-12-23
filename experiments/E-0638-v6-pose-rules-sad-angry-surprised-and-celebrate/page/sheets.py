import json,glob
from PIL import Image,ImageDraw
L=json.load(open(glob.glob('/home/irvan/airaider/4/experiments/E-0638-*/poses.json')[0]))
for p in range(3):
    S=Image.new('RGB',(1600,4*470),'#d9d7e2'); d=ImageDraw.Draw(S)
    for i,x in enumerate(L[p*4:p*4+4]):
        for c in range(4):
            m=Image.open(f"pub/s/{x['id'].replace('/','--')}-{c}.webp"); k=min(440/m.height,375/m.width); m=m.resize((int(m.width*k),int(m.height*k))); S.paste(m,(30+c*390,i*470+462-m.height),m)
        d.text((4,i*470+4),str(p*4+i+1),fill='black',font_size=30)
    S.save(f'check-{p+1}.png')
S=Image.new('RGB',(1680,3*600),'#d9d7e2'); d=ImageDraw.Draw(S)
for i,x in enumerate(L):
    m=Image.open(f"pub/s/{x['id'].replace('/','--')}-2.webp"); S.paste(m,(i%4*420+20,i//4*600+590-m.height),m); d.text((i%4*420+4,i//4*600+4),str(i+1),fill='black',font_size=34)
S.save('hit.png')
