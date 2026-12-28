import sys,json,re,os
from PIL import Image,ImageDraw,ImageFont
sys.path.insert(0,os.path.dirname(__file__)); from ask import ask
ART='/mnt/work/airaider/4/docs/img/concept-art/'
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
def grid(im):
    im=im.copy(); d=ImageDraw.Draw(im); W,H=im.size
    for i in range(0,100,5):
        x=W*i//100; y=H*i//100; c=(255,0,255) if i%10==0 else (0,220,255)
        d.line([(x,0),(x,H)],fill=c); d.line([(0,y),(W,y)],fill=c)
        for yy in (1,H//2,H-16): d.text((x+2,yy),str(i),fill=(255,255,0),font=F,stroke_width=2,stroke_fill=(0,0,0))
        for xx in (1,W//2,W-20): d.text((xx,y+1),str(i),fill=(255,255,0),font=F,stroke_width=2,stroke_fill=(0,0,0))
    return im
Q='''The first picture is a screen of a computer game. The second is the same screen with a grid over it: lines every 5 percent of the width and of the height, numbered 0 to 95.
List everything on the screen that a player would click: close crosses, buttons, tabs, menu icons, plates, cards of people, rows of lists. When there are many things of one kind in a row or list, give the first two of them and then the whole list as one entry of kind "list".
Answer with JSON only, an array: [{"label":"the words on it, or what the icon shows","kind":"button|tab|menu|close|card|row|list|other","box":[left,top,right,bottom]}]. The box is in percent of the width and height, with one decimal, read off the grid, tight round the thing.'''
def read(f):
    im=Image.open(ART+f).convert('RGB'); im.thumbnail((1568,1568),Image.LANCZOS)
    for k in range(3):
        try:
            r=ask([im,grid(im)],Q,t=170); return json.loads(re.search(r'\[.*\]',r,re.S).group(0))
        except Exception as e: err=e
    return {'error':str(err)[:200]}
if __name__=='__main__':
    from concurrent.futures import ThreadPoolExecutor
    out=os.path.dirname(os.path.abspath(__file__))+'/read'; os.makedirs(out,exist_ok=True)
    def one(f):
        p=out+'/'+f.replace('/','~')+'.json'
        if os.path.exists(p): return
        r=read(f); json.dump(r,open(p,'w'),indent=0,ensure_ascii=False); print(f,len(r),'ERR' if isinstance(r,dict) else '',flush=True)
    with ThreadPoolExecutor(4) as x: list(x.map(one,sys.argv[1:]))
