# draws the game's numbered buttons over each picture and asks Haiku which do not lie on what they say   python3 over.py ids…   -> raw/over/<id>.txt
import json,os,sys,re
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw,ImageFont
from ask import ask
H=os.path.dirname(os.path.abspath(__file__)); O=H+'/raw/over'; os.makedirs(O,exist_ok=True)
P=json.loads(open(H+'/page/data.js').read().split('const PLAY=')[1].rstrip(';\n'))['spots']; F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
Q='''The first picture is a screen of a computer game. The second is the same with numbered boxes drawn on it: each box is a place the player can press. What each box is meant to cover:
%s
For each box, look whether it really lies on that thing (or on the group of things) in the picture. A box a little too big or too small is fine; a stand-in like "a building" over a room is fine. Answer first with one line "WRONG: " and the numbers of the boxes that lie on something else or on nothing, or miss half of the thing (or "WRONG: none"), then for each wrong one a short line: number, what is really under it, and where the right thing is as left,top,right,bottom in percent of the picture. Then one line "MISSING: " with buttons of the picture (a close cross, a back arrow, a tab, a wooden or red button with words) that no box covers, or "MISSING: none".'''
def one(id):
    f=f'{O}/{id}.txt'
    if os.path.exists(f): return
    im=Image.open(f'/mnt/work/airaider/airaider-splash/pages/all-screens/full/{id}.webp').convert('RGB'); im.thumbnail((1568,1568)); b=im.copy(); d=ImageDraw.Draw(b); W,Y=b.size; L=[]
    for i,s in enumerate(P[id]):
        if s[2]>99: continue
        x,y,w,h=s[0]*W/100,s[1]*Y/100,s[2]*W/100,s[3]*Y/100; d.rectangle((x,y,x+w,y+h),outline=(255,0,255),width=3); t=str(i); q=d.textbbox((0,0),t,font=F); d.rectangle((x,y,x+q[2]+6,y+q[3]+4),fill=(255,0,255)); d.text((x+3,y+1),t,fill='white',font=F); L.append(f'{i}: {s[4]}')
    if not L: open(f,'w').write('WRONG: none\nMISSING: none'); return
    for _ in range(3):
        try: r=ask([im,b],Q%'\n'.join(L),t=170); open(f,'w').write(r); print(id,re.findall(r'WRONG:.*',r)[:1],flush=True); return
        except Exception as e: er=e
    print(id,'ERR',er,flush=True)
with ThreadPoolExecutor(5) as x: list(x.map(one,sys.argv[1:] or list(P)))
