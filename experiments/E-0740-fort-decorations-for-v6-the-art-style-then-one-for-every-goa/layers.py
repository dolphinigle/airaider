"""Decorations whose moving part is a drawing of its own: put together -> raw/all/<id>.webp (whole, at rest), <id>--still, --part, --front, layers.json, and their places in points-all.json.  python3 layers.py
Everything in pixels of the whole picture. part: (drawing, its middle or hanging point, scale, where that point goes); front: from this height down the still picture lies over the part again; behind: the part lies behind the still picture."""
import json; from PIL import Image
I=lambda n:Image.open(f'raw/page/img/{n}.webp').convert('RGBA')
L={'little-water-wheel':dict(still='stand1-7',scale=1,part='wheel1-4',at=(168,168),k=.57,to=(192,189),front=277,m=dict(kind='turn',amount=-360,seconds=12)),
 'golden-sunrise':dict(still='sun2-1',scale=1,part='wheel2-7',at=(180.5,181),k=None,to='disc',behind=True,m=dict(kind='turn',amount=360,seconds=40)),
 'golden-pendulum-clock':dict(still='clock1-1',scale=1,part='clock1-4',at=(64,0),k=.46,to=(106.5,216),m=dict(kind='swing',amount=5,seconds=2.4,pivot='top'))}
def disc(im):   # middle and radius of the round disc at the top of a stand
    a=im.getchannel('A').point(lambda v:255 if v>128 else 0); W=[a.crop((0,y,im.width,y+1)).getbbox() for y in range(im.height//2)]; w=[(b[2]-b[0],y,(b[0]+b[2])/2) for y,b in enumerate(W) if b]; m=max(w); r=m[0]/2; top=min(y for _,y,_ in w); return (m[2],top+r),r
def build(i,c):
    s=I(c['still']); p=I(c['part']); to,k=c['to'],c['k']
    if to=='disc': to,r=disc(s); k=r*1.92/178
    turn=c['m']['kind']=='turn'; ax,ay=c['at']
    if turn:   # square, the middle exactly in the middle
        R=int(max(ax,ay,p.width-ax,p.height-ay))+2; q=Image.new('RGBA',(2*R,2*R)); q.paste(p.transform(p.size,Image.AFFINE,(1,0,ax-round(ax),0,1,ay-round(ay)),Image.BICUBIC),(R-round(ax),R-round(ay))); p=q; ax=ay=R
    p=p.resize((round(p.width*k),round(p.height*k)),Image.LANCZOS); x,y=round(to[0]-ax*k),round(to[1]-ay*k)
    l,t=min(0,x),min(0,y); W,H=max(s.width,x+p.width)-l,max(s.height,y+p.height)-t; C=lambda:Image.new('RGBA',(W,H)); st=C(); st.paste(s,(-l,-t)); pt=C(); pt.paste(p,(x-l,y-t)); fr=None
    if c.get('front'): fr=st.copy(); fr.paste((0,0,0,0),(0,0,W,c['front']-t))
    w=C(); [w.alpha_composite(q) for q in ([pt,st] if c.get('behind') else [st,pt]+([fr] if fr else []))]
    b=w.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox(); w,st,x,y=w.crop(b),st.crop(b),x-l-b[0],y-t-b[1]; W,H=w.size
    w.save(f'raw/all/{i}.webp',quality=95); st.save(f'raw/all/{i}--still.webp',quality=95); p.save(f'raw/all/{i}--part.webp',quality=95); m={**c['m'],'x':round((x+p.width/2)/W,4),'y':round((y+p.height/2)/H,4),'w':round(p.width/W,4),'h':round(p.height/H,4),'part':f'{i}--part','still':f'{i}--still'}
    if fr: fr.crop(b).save(f'raw/all/{i}--front.webp',quality=95); m['front']=f'{i}--front'
    if c.get('behind'): m['behind']=True
    print(i,(W,H),'part',p.size,'scale',round(k,3),m); return m,(l+b[0],t+b[1]),(W,H)
def fortune():
    """The accepted drawing itself: its painted face turns inside the still gold rim; the pointer over it stays (what differs from the face beside it, turned 12 degrees)."""
    import numpy as np; i='wheel-of-fortune'; cx,cy,r=183,193.3,124; im=Image.open('raw/page/img/wof.webp').convert('RGBA'); W,H=im.size; im.save(f'raw/all/{i}.webp',quality=95); im.save(f'raw/all/{i}--still.webp',quality=95)
    a=np.asarray(im).astype(int); b=np.asarray(im.rotate(12,center=(cx,cy),resample=Image.BICUBIC)).astype(int); yy,xx=np.mgrid[:H,:W]; box=(abs(xx-185)<=17)&(yy<=103); f=a.copy(); f[box]=b[box]
    d=np.abs(a-f)[...,:3].max(2); q=a.copy(); q[...,3]=np.where(box,np.clip((d-24)*6,0,255),0)
    Image.fromarray(q.astype('uint8')).save(f'raw/all/{i}--front.webp',quality=95)
    S=4; R=r+2; n=2*R*S; g=Image.new('L',(n,n)); from PIL import ImageDraw; ImageDraw.Draw(g).ellipse([2*S,2*S,n-2*S,n-2*S],fill=255); p=Image.fromarray(f.astype('uint8')).transform((2*R,2*R),Image.AFFINE,(1,0,cx-R,0,1,cy-R),Image.BICUBIC); p.putalpha(g.resize((2*R,2*R),Image.LANCZOS)); p.save(f'raw/all/{i}--part.webp',quality=95)
    return dict(kind='turn',amount=360,seconds=14,x=round(cx/W,4),y=round(cy/H,4),w=round(2*R/W,4),h=round(2*R/H,4),part=f'{i}--part',still=f'{i}--still',front=f'{i}--front')
def main(only=None):
    J=json.load(open('layers.json')) if __import__('os').path.exists('layers.json') else {}; P=json.load(open('points-all.json'))
    def put(i,o,S,**q): P[i]=[dict(name=n.replace('_',' '),x=(x-o[0])/S[0]*100,y=(y-o[1])/S[1]*100,w=w/S[0]*100,h=h/S[1]*100) for n,(x,y,w,h) in q.items()]
    for i,c in L.items():
        if only and i not in only: continue
        J[i],o,S=build(i,c); m=J[i]; g=(m['x']*S[0]+o[0],m['y']*S[1]+o[1])
        if i=='little-water-wheel': put(i,o,S,falling_water=(131,176,30,204),water_in_the_basin=(182,277,225,24),wheel=(192,189,190,190))
        elif i=='golden-sunrise': d=m['w']*S[0]; put(i,o,S,golden_sun=(*g,d,d))
        else: put(i,o,S,clock_face=(106,126,120,122),pendulum=(106.5,310,60,60))
    if not only or 'wheel-of-fortune' in only: J['wheel-of-fortune']=fortune()
    P['spotlight']=[dict(name='lens',x=59,y=23.2,w=33,h=26)]
    json.dump(J,open('layers.json','w'),indent=0); json.dump(P,open('points-all.json','w'),indent=0)
if __name__=='__main__': import sys; main(sys.argv[1:])
