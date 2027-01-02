"""Riverlands with each of the waterfall backs (riverlands-falls/raw/pics/f1..f3), to choose from: python3 falls.py -> riverlands-summer/out/zz-f1.json .."""
import json,sys; sys.path.insert(0,'.'); import bowl; from PIL import Image
bowl.use('riverlands'); O=bowl.O; B=bowl.C.DATA+'riverlands-falls/raw/pics/'; J=json.load(open(O+'near.json')); f=.02
FOOT={'f1':(.325,.95),'f2':(.375,.85),'f3':(.362,.86)}
for k,(r,b) in FOOT.items():
    c,a=bowl.join.split(B+k+'.png',*Image.open(B+k+'.png').size); c,a=bowl.rim(c,a); im=Image.fromarray((bowl.np.dstack([c,a]).clip(0,1)*255).round().astype('uint8'),'RGBA'); w,h=im.size; j=b*1672/w; x=836-w*j/2; y=(240-bowl.P(0,0,f)[1])/bowl.sc(f)-r*h*j
    im.save(O+f'zz-{k}.webp',quality=92,method=4); im.transpose(Image.FLIP_LEFT_RIGHT).save(O+f'zz-{k}-m.webp',quality=92,method=4); S=[w*j,h*j]
    R=json.loads(json.dumps(J)); l=next(l for l in R['layers'] if l['name']=='far'); l['pieces']=[{'f':f'zz-{k}.webp','at':[x,y],'size':S,'share':f}]+[{'f':f'zz-{k}-m.webp','at':[x+d*(w*j-.25),y],'size':S,'share':f} for d in(-1,1)]; json.dump(R,open(O+f'zz-{k}.json','w'))
