import json,glob,re,sys; import numpy as np; from PIL import Image, ImageDraw, ImageFont; from scipy import ndimage as N; from concurrent.futures import ThreadPoolExecutor as X
S=glob.glob('/mnt/work/airaider/4/experiments/E-0744-*')[0]; sys.path.insert(0,'/mnt/work/airaider/4/tools'); from art_vision import read_haiku
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20); B={o['id']:o['marks']['effects'] for o in json.load(open(S+'/raw/back-ok.json'))}; J=[]
for t in range(1,7):
    im=Image.open(f'foyer-T{t}.jpg').convert('RGB'); w,h=im.size
    for e in B[f'foyer-T{t}']:
        if e['kind'] in('rays','dust','stars') or 'window' in e['on'] or 'rune' in e['on']: continue
        x0,x1=max(0,(e['x']-e['w']*.75)*w-15),min(w,(e['x']+e['w']*.75)*w+15); y0,y1=max(0,(e['y']-e['h']*.7)*h-15),min(h,(e['y']+e['h']*.7)*h+15); J.append((t,e['on'],tuple(map(int,(x0,y0,x1,y1))),im))
def go(j):
    t,on,b,im=j; c=im.crop(b); k=min(1500/c.width,1300/c.height); c=c.resize((round(c.width*k),round(c.height*k)),Image.LANCZOS); g=Image.new('RGB',(c.width+60,c.height+40),'#777'); g.paste(c,(50,30)); d=ImageDraw.Draw(g)
    for q in range(11):
        x,y=50+c.width*q/10,30+c.height*q/10; d.line([(x,20),(x,30)],fill='#fff',width=2); d.line([(40,y),(50,y)],fill='#fff',width=2); d.text((x-12,0),str(q*10),fill='white',font=F); d.text((4,y-12),str(q*10),fill='white',font=F)
    n=re.sub(r'\W+','-',f'fl-{t}-{on}'); g.save(n+'.jpg',quality=92)
    P=f'An enlarged piece of a painted hall: {on}. The ticks along the top (0 to 100, left to right) and the left side (0 to 100, top to bottom) are percent of the piece. Say what gives light here, then list EVERY single flame you see, one by one, from left to right: each candle has its own, also small ones at the back and those inside a lantern. For each the middle of the flame itself (not of the candle). Answer with only JSON: {{"thing": "chandelier with eight candles", "burns": "candles|oil lamp|torch|magic light", "flames": [{{"x": 0, "y": 0, "size": height of the flame in percent}}]}}'
    R=[]
    for _ in range(2):
        try: R.append(json.loads(re.search(r'\{.*\}',read_haiku([n+'.jpg'],P,'You read places on a scale exactly.'),re.S)[0]))
        except Exception as e: R.append({'err':repr(e)[:80]})
    return dict(t=t,on=on,b=b,R=R)
if __name__=='__main__':
    with X(6) as ex: O=list(ex.map(go,J))
    json.dump(O,open('fl.json','w'))
    for o in O:
        b=o['b']; print('T',o['t'],o['on'],b)
        for r in o['R']: print('    ',r.get('thing'),r.get('burns'),len(r.get('flames',[])),[(round(b[0]+f['x']/100*(b[2]-b[0])),round(b[1]+f['y']/100*(b[3]-b[1]))) for f in r.get('flames',[])],r.get('err',''))
