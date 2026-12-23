import glob,json,os,random,sys,numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0,'/home/irvan/airaider/4/v5/server/unitart'); import magenta_key as K
W='/mnt/work/airaider-splash/pages/walktest/'; os.makedirs(W+'cells',exist_ok=True); items=[]
for f in sorted(glob.glob(W+'out/*.png')):
    n=os.path.basename(f)[:-4]; im=np.array(Image.open(f).convert('RGB')); H,Wd=im.shape[:2]; a,_=K.key_sheet(im); a=a.copy()
    if n.startswith('full'): B=[(i*Wd//5,2*H//3,(i+1)*Wd//5,H) for i in (0,1)]
    else: B=[(0,0,Wd//2,H//2),(0,H//2,Wd//2,H)]
    st=[]
    for k,(x0,y0,x1,y1) in zip('AB',B):
        c=a[y0+6:y1-5,x0+6:x1-5].copy(); rgb=c[...,:3].astype(int); cy=(rgb[...,1]>150)&(rgb[...,2]>150)&(rgb[...,0]<130); e=np.zeros_like(cy); e[:12]=e[-12:]=True; e[:,:12]=e[:,-12:]=True; c[cy&e]=0
        lab,m=ndimage.label(c[...,3]>40); sz=ndimage.sum(c[...,3]>40,lab,range(1,m+1)); c[~np.isin(lab,1+np.where(sz>sz.max()*.02)[0])]=0
        ys,xs=np.where(c[...,3]>40); p=Image.fromarray(c).crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1)); s=460/p.height; p=p.resize((round(p.width*s),460),Image.LANCZOS); p.save(f'{W}cells/{n}-{k}.png'); st.append(p)
        a3=np.array(p)[...,3]>40; b=a3[425:].any(0); l,q=ndimage.label(b); r=[(int(np.where(l==i)[0].min()),int(np.where(l==i)[0].max())) for i in range(1,q+1) if (l==i).sum()>20]
        bx0,bx1=(r[0][0],r[-1][1]) if r else (0,p.width); g=Image.new('RGB',p.size,'#dfe6d8'); g.paste(p,(0,0),p); m0=max(0,bx0-15); m1=min(p.width,bx1+15); q2=g.crop((m0,300,m1,460)); q2=q2.resize((round(q2.width*850/160*.85),round(850*.85)),Image.LANCZOS); items.append((n+'-'+k,q2)); print(n,k,'contacts',r)
    s=Image.new('RGB',(sum(p.width for p in st)+60,480),'#dfe6d8'); x=20
    for p in st: s.paste(p,(x,10),p); x+=p.width+20
    s.save(f'{W}cells/{n}-pair.png')
T=Image.open('/mnt/work/airaider-splash/pages/anim/in/template.png').convert('L').convert('RGB')
for k,(x,y) in (('A',(0,0)),('B',(0,512))):
  for j in (1,2): items.append((f'guide{j}-{k}',T.crop((x+90,y+310,x+430,y+490)).resize((1400,740))))
random.seed(11); random.shuffle(items); os.makedirs(W+'legs',exist_ok=True); [os.remove(q) for q in glob.glob(W+'legs/L*.png')]; key={}
for i,(n,x) in enumerate(items): x.save(f'{W}legs/L{i:02}.png'); key[f'L{i:02}']=n
json.dump(key,open(W+'legs-key.json','w'),indent=0); print(len(items))
s=open('/mnt/work/airaider-splash/pages/anim/LEGS.md').read().replace('/anim/legs2/','/walktest/legs/').replace('L17',f'L{len(items)-1:02}').replace('18 lines',f'{len(items)} lines'); open(W+'LEGS.md','w').write(s); print(s)
