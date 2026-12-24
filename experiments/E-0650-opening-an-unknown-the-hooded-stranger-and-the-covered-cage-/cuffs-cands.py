import sys, json, os
sys.path.insert(0, os.getcwd())
from cuffs import *
from PIL import ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',34)
Y={'1-5':(0,-15),'1-0':(0,-10),'3-5':(0,-60),'4-5':(0,-30),'4-0':(50,0),'5-5':(0,-40),'5-0':(0,-40),'6-5':(-150,-100),'6-0':(0,-70),'8-5':(0,-50),'8-0':(0,-10)}
O=D+'cands/'; os.makedirs(O,exist_ok=True); rec={}
for k,(dx,dy) in Y.items():
    i,f=map(int,k.split('-')); W,H,y0,z=G[k]; _,(cx,cy,cw)=put(i,f,M[k]); im=[]
    for j,(t,snap) in enumerate([(0,0),(.5,1),(1,1),(1.5,1),(1,0),(2,1)]):
        ddy=dy*t if abs(dy)>=30 or not t else dy*t-10*t
        m=dict(x=(cx+dx/4*t)*z,y=(cy+ddy/4-y0)*z,w=min(cw,34)*z,a=M[k].get('a',0)); B,p=put(i,f,m,bool(snap)); rec[f'{k}{"ABCDEF"[j]}']=dict(x=round(p[0]*z),y=round((p[1]-y0)*z),w=round(p[2]*z),a=m['a'])
        e=low(B,3); ImageDraw.Draw(e).text((8,4),"ABCDEF"[j],font=F,fill=(200,0,0)); im.append(e)
    w,h=im[0].size; S2=Image.new('RGB',(w*3+20,h*2+10),(255,255,255)); [S2.paste(e,((j%3)*(w+10),(j//3)*(h+10))) for j,e in enumerate(im)]; S2.save(O+k+'.png')
json.dump(rec,open(O+'rec.json','w')); print(len(rec))
