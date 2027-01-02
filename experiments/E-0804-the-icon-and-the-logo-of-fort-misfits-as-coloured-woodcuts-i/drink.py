"""drink.py: the new man at the tavern table (raw/pics/drink-a|b.png, D-1103 point 4545) laid into title-bare-4 only where he changed it -> raw/final/title-bare-5<k>.png; and every painting with the sign and the board -> raw/final/show-*.png"""
from PIL import Image, ImageFilter; import numpy as np; from scipy import ndimage as nd
B=(300,440,780,800); base=Image.open('raw/final/title-bare-4.png').convert('RGB'); was=np.asarray(base.crop(B)).astype(float)
def dress(im,name):
    t=im.convert('RGBA'); t.alpha_composite(Image.open('raw/final/board.png').convert('RGBA')); s=Image.open('raw/final/logo-bare.png').convert('RGBA'); s=s.crop(s.getbbox()); s=s.resize((770,round(s.height*770/s.width)),Image.LANCZOS); t.alpha_composite(s,(307,8)); t.convert('RGB').save(f'raw/final/show-{name}.png')
for k in 'ab':
    n=Image.open(f'raw/pics/drink-{k}.png').convert('RGB').resize((480,360),Image.LANCZOS); N=np.asarray(n).astype(float)
    off=min(((np.abs(nd.shift(N.mean(2),(y,x),order=1,mode='nearest')-was.mean(2))[220:,:].mean(),y,x) for y in np.arange(-4,4.1,.5) for x in np.arange(-4,4.1,.5))); N=nd.shift(N,(off[1],off[2],0),order=1,mode='nearest')
    d=nd.gaussian_filter(np.abs(N-was).max(2),2.5); m=d>42; l,c=nd.label(nd.binary_closing(m,iterations=4)); m=l==np.bincount(l[l>0]).argmax(); m=nd.binary_fill_holes(nd.binary_dilation(m,iterations=4)); ys,xs=np.where(m); print(k,'off',off,'changed',xs.min()+300,ys.min()+440,xs.max()+300,ys.max()+440,'rest',round(d[~m].mean(),1))
    al=nd.gaussian_filter(m.astype(float),2)[...,None]; o=base.copy(); o.paste(Image.fromarray((was*(1-al)+N*al).clip(0,255).astype('u1')),B[:2]); o.save(f'raw/final/title-bare-5{k}.png'); dress(o,f'5{k}')
for k in 'ab': im=Image.open(f'raw/pics/fresh-{k}.png').convert('RGB'); print(im.size); im=im.resize((1672,941),Image.LANCZOS) if im.size!=(1672,941) else im; im.save(f'raw/final/fresh-{k}.png'); dress(im,f'fresh-{k}')
