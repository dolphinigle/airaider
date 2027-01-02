"""pieces2.py: after D-1103 point 4579: the drawn die (six steps, one sheet), the woodcut flag cloth, the chest at five levels -> the page's folder"""
from PIL import Image, ImageFilter, ImageDraw; import numpy as np; from scipy import ndimage as nd
P='/mnt/work/airaider/airaider-data/start-screens-page/'
im=Image.open('raw/pics/die-tumble.png').convert('RGBA'); a=np.asarray(im)[...,3]>40; l,_=nd.label(a); big=[(i+1,o) for i,o in enumerate(nd.find_objects(l)) if (o[0].stop-o[0].start)*(o[1].stop-o[1].start)>50000]
big.sort(key=lambda t:(t[1][0].start>400,t[1][1].start)); print(len(big)); C=300; o=Image.new('RGBA',(C*6,C))
for k,(i,s) in enumerate(big):
    d=np.asarray(im).copy(); d[...,3]=np.where(nd.binary_dilation(l==i,iterations=3),d[...,3],0); t=Image.fromarray(d).crop((s[1].start-3,s[0].start-3,s[1].stop+3,s[0].stop+3)); area=(l==i).sum(); z=(C*.74)/np.sqrt(area); t=t.resize((round(t.width*z),round(t.height*z)),Image.LANCZOS); print(k,t.size); o.paste(t,(k*C+(C-t.width)//2,(C-t.height)//2))
o.save(P+'die2.webp',quality=93,exact=True)
f=Image.open('raw/pics/flag-cloth.png').convert('RGBA'); a=np.asarray(f).copy(); m=a[...,3]>128; l,n=nd.label(m); m=l==np.bincount(l[l>0]).argmax(); ys,xs=np.where(m); print('cloth',xs.min(),ys.min(),xs.max(),ys.max()); a[...,3]=np.where(nd.binary_dilation(m,iterations=2),a[...,3],0); f=Image.fromarray(a).crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1)); f.thumbnail((1100,1100),Image.LANCZOS); f.save(P+'fl/cloth2.webp',quality=92,exact=True); print(f.size)
al=np.asarray(f)[...,3]>128; print('top',[int(np.argmax(al[:,x])) for x in range(0,f.width,110)],'bottom',[int(f.height-1-np.argmax(al[::-1,x])) for x in range(0,f.width,110)])
B=(500,0,980,320); base=Image.open('raw/pics/create-scene.png').convert('RGB').resize((1672,941),Image.LANCZOS).crop(B); was=np.asarray(base).astype(float); im2=Image.new('RGB',(480*4,320))
for k,n in enumerate(('empty','few','little','half')):
    t=np.asarray(Image.open(f'raw/pics/chest-{n}.png').convert('RGB').resize((480,320),Image.LANCZOS)).astype(float)
    off=min(((np.abs(nd.shift(t.mean(2),(y,x),order=1,mode='nearest')-was.mean(2))[:110].mean(),y,x) for y in range(-4,5) for x in range(-4,5))); t=nd.shift(t,(off[1],off[2],0),order=1,mode='nearest')
    m=Image.new('L',(480,320),0); ImageDraw.Draw(m).rectangle((14,14,466,306),fill=255); m=np.asarray(m.filter(ImageFilter.GaussianBlur(6)))[...,None]/255; r=Image.fromarray((was*(1-m)+t*m).clip(0,255).astype('u1')); print(n,off,'rim',round(np.abs(t-was)[:60].mean(),1)); im2.paste(r,(k*480,0))
im2.save(P+'chest.webp',quality=92); im2.save('/tmp/claude-1000/s/747436405137/scratchpad/ch.png')
