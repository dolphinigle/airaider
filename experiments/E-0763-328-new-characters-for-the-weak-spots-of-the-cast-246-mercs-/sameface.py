"""For the designer, one picture a person of the four: python3 -B sameface.py ID TRY   splash, an accepted neighbour, the present sheet, the new one -> raw/page/again-ID.jpg"""
import sys,json; from PIL import Image,ImageDraw,ImageFont; import os,glob; H=os.path.dirname(os.path.abspath(__file__)); n,t=sys.argv[1:3]; b=json.load(open(H+'/same.json'))[n]['neighbour']; F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',30); P=H+'/raw/pics/sheet-'
S=[('The splash',f"{H}/raw/in/{n}.png"),(f'An accepted neighbour: {b}',f'{P}{b}.png'),('The present sheet',f'{P}{n}.png'),(f'NEW (try {t})',f'{P}{n}@n{t}.png')]; W,T=1280,1008; C=Image.new('RGB',(W*2+60,(T+50)*2+60),'white'); d=ImageDraw.Draw(C)
for i,(l,f) in enumerate(S):
    im=Image.open(f).convert('RGBA'); g=Image.new('RGBA',im.size,(206,200,190,255)); g.alpha_composite(im); im=g.convert('RGB'); im.thumbnail((W,T),Image.LANCZOS); x,y=20+i%2*(W+20),20+i//2*(T+70); d.text((x,y),l,font=F,fill='black'); C.paste(im,(x+(W-im.width)//2,y+44))
o=os.path.realpath(H+'/raw/page')+f'/again-{n}.jpg'; C.save(o,quality=90); print(o,C.size,os.path.getsize(o)//1024,'KB')
