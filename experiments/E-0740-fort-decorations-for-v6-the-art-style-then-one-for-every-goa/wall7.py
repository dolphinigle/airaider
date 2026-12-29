"""The wall demo's pictures: two rooms and the wall between them, and a walker.  python3 wall7.py -> raw/page7/img  (sizes from E-0674 page4.html: room 1440x720, gap 160, storey 784)"""
import scene as Z, numpy as np, json; from PIL import Image
A=Z.A+'/fort/t3/'; O='raw/page7/img/'; F=752; VW=1600; X0=800; H=850   # the floor line, the view, the wall's middle
o=lambda n:Image.open(A+n+'.webp').convert('RGBA')
b=Image.new('RGBA',(VW,H),'#2b2320')
for s,x in (('library-t3',X0-80-1440),('smithy-t3',X0+80)):
    back,top,_=Z.scene(s); back.alpha_composite(top); L=max(0,-x); r=back.crop((L,0,min(1440,VW-x),720)); b.alpha_composite(r,(max(0,x),F-720)); c=back.crop((L,0,min(1440,VW-x),1))
b.convert('RGB').save(O+'wall-rooms.webp',quality=88)
WS=160/220*1.03; w,h=round(276*WS),round(941*WS*1.12); y=round(F-852*WS*1.12); J={'wall':[X0-w/2,y,w,h],'F':F,'view':[VW,H]}
for k,n in (('plain','wall-u0'),('shield','wall-u11'),('ivy','wall-u9'),('torch','wall-u8'),('window','wall-u10')): o(n).resize((w,h),Image.LANCZOS).save(O+f'wall-{k}.webp',quality=90)
d=o('deck-a').resize((1600,111),Image.LANCZOS); t=Image.new('RGBA',(VW,H)); t.alpha_composite(d.crop((0,0,VW,min(111,H-F+37))),(0,F-37)); t.save(O+'wall-deck.webp',quality=90)
r=o('rail-r0').resize((1600,98),Image.LANCZOS); t=Image.new('RGBA',(VW,H)); t.alpha_composite(r,(0,F+8-96)); t.save(O+'wall-rail.webp',quality=90)
P=[]; u='elf-man--mining-4'
for f in ('walk','walk-b'):
    q,px=Z.C.sprite(u,f); z=.9*78*7.2/(190*px); P.append(q.resize((round(q.width*z),round(q.height*z)),Image.LANCZOS))
up=[np.asarray(p)[...,3][:p.height*45//100]>128 for p in P]; W=700; h_=min(x.shape[0] for x in up)
def put(m,x): c=np.zeros((h_,W),bool); c[:,x:x+m.shape[1]]=m[:h_]; return c
a=put(up[0],200); s=max(range(120,300),key=lambda x:(a&put(up[1],x)).sum()); hh=max(p.height for p in P)
for i,(p,x) in enumerate(zip(P,(200,s))): c=Image.new('RGBA',(W,hh)); c.alpha_composite(p,(x,hh-p.height)); c.save(O+f'walker-{i}.webp',quality=90)
J['walker']=[W,hh,200+P[0].width/2]; json.dump(J,open('raw/page7/wall.json','w')); print(J)
