"""tree_mock.py <take>: the building tree as the game would show it on the painted ground: clearings forced clean, carved lines, the game's signs, names, seals -> raw/final/tree-ground-<take>.webp, tree-mock-<take>.png (1920x1080, top bar and panel from a picture of the game)"""
import sys,json,re; from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops; import numpy as np; from scipy import ndimage as nd
import tree_ground as T; k=sys.argv[1]; K=2; W,H=1458*K,1034*K; G='/mnt/work/airaider/1/v6/'; S='/tmp/claude-1000/s/747436405137/scratchpad/'; PAPER=(244,234,212)
import os; os.makedirs('raw/final',exist_ok=True)
g=Image.open(f'raw/pics/tree-ground-{k}.png').convert('RGB').resize((W,H),Image.LANCZOS); m=Image.open('raw/tree-mask.png')
a=np.asarray(g).astype(float); M=np.asarray(m)>128; pap=np.median(a[M],axis=0); print('its paper',pap,'clean share of the clearings',round(float((np.abs(a[M]-pap).max(1)<22).mean()),3)); a=(a*(np.array(PAPER)/pap)).clip(0,255)
# only what really touches a sign, a name or a line goes; whole painted leaves beside them stay. Where something must be cut, its new edge gets the woodcut's own dark line
st=Image.new('L',(W,H),0); ds=ImageDraw.Draw(st); N0=json.load(open(G+'content/text/en/fort/buildings.json'))
for x,y in T.P.values(): ds.ellipse(((x-51)*K,(y-53)*K,(x+51)*K,(y+47)*K),fill=255); ds.rounded_rectangle(((x-59)*K,(y+42)*K,(x+59)*K,(y+75)*K),12*K,fill=255)
for x,y,w,h in T.NAMES: ds.rounded_rectangle(((x-2)*K,(y-2)*K,(x+w*.82)*K,(y+h+2)*K),14*K,fill=255)
for p,q in T.L: ds.rounded_rectangle(((min(p[0],q[0])-9)*K,(min(p[1],q[1])-9)*K,(max(p[0],q[0])+9)*K,(max(p[1],q[1])+9)*K),8*K,fill=255)
ds.ellipse(((726-108)*K,(500-80)*K,(726+108)*K,(500+80)*K),fill=255)
rng=np.random.default_rng(7); n=nd.gaussian_filter(rng.standard_normal((H//4,W//4)),2.2); n=nd.zoom(n/np.abs(n).max(),4,order=1)[:H,:W]; n=np.pad(n,((0,H-n.shape[0]),(0,W-n.shape[1])),mode='edge')
sm=np.asarray(st)>128; dist=nd.distance_transform_edt(~sm)-nd.distance_transform_edt(sm); cut=dist+n*9*K<3*K
ink=np.abs(a-np.array(PAPER)).max(2)>34; l,c_=nd.label(ink&~cut); sz=np.bincount(l.ravel()); small=sz<260*K; small[0]=False; crumbs=small[l]
gone=cut|crumbs; print('cut away of the ink',round(float((ink&cut).sum()/ink.sum()),3)); fill=nd.binary_opening(ink,iterations=3)
edge=nd.binary_dilation(cut,iterations=round(1.6*K))&~cut&nd.binary_closing(fill,iterations=3)&~crumbs
al=nd.gaussian_filter(gone.astype(float),.7)[...,None]; a=a*(1-al)+np.array(PAPER)*al; e=nd.gaussian_filter(edge.astype(float),.6)[...,None]; a=a*(1-e)+np.array([43,23,18])*e; g=Image.fromarray(a.clip(0,255).astype('u1')); g.save(f'raw/final/tree-ground-{k}.webp',quality=92)
if '--ground' in sys.argv: sys.exit()
src=open(G+'apps/game/Fort/Page/Tree/TreePlan.cs').read(); FAM=dict(Morale='8a5a00',Farmland='3f6b26',Industry='8a4320',Prestige='6d3c86',Quests='2c568a',Thralls='7a2620',Others='3f3d42')
of={}; 
for f,names in dict(Morale='dormitory mess-hall infirmary tavern common-room bathhouse laundry',Prestige='library garden museum tournament-grounds guild-hall salon armory port zoo colosseum',Farmland='kitchen brewery pasture farm tailor apothecary scriptorium alchemy-lab',Industry='work-yard mine smithy hunter-s-lodge workshop shrine mage-tower atelier',Quests='war-room contracts-office arsenal',Others='gate market embassy reliquary warehouse inn training-ground mail-room holiday-room',Thralls='prison captive-market broker-s-hall training-pit pillory-hall watchtower torture-chamber captive-yard thrall-mess discipline-yard').items():
    for n in names.split(): of[n]=f
BUILT={'mess-hall':2,'dormitory':2,'tavern':1,'gate':2,'library':3,'farm':3,'work-yard':2,'mine':1,'hunter-s-lodge':1,'war-room':1,'prison':1,'kitchen':1,'market':1,'inn':1}; SHUT=set('apothecary embassy training-ground warehouse training-pit watchtower pillory-hall torture-chamber captive-yard thrall-mess discipline-yard mail-room holiday-room tournament-grounds port colosseum zoo'.split())
if k+'1' in sys.argv: pass
c=g.convert('RGBA'); d=ImageDraw.Draw(c); rgb=lambda h:tuple(int(h[i:i+2],16) for i in (0,2,4))
# lines: a carved branch: ink edge, the family's colour, a light side, short carved strokes
segs=[]
for q in re.findall(r'new\(\) \{ (.*?) \},\n',src):
    to=re.search(r'To = \[(.*?)\]',q)
    if not to: continue
    to=re.findall(r'"([a-z-]+)"',to[1]); fr=re.search(r'From = new\((\d+), (\d+)\)',q); b=re.search(r'Before = \[(.*?)\]',q); st=[(float(fr[1]),float(fr[2]))] if fr else [T.P[x] for x in re.findall(r'"([a-z-]+)"',b[1])]; dn=re.search(r'RailDown = ([\d.]+)',q); ac=re.search(r'RailAcross = ([\d.]+)',q); col=FAM[of[to[0]]]; any_=any(t not in SHUT for t in to)
    r=(lambda p:(64+float(dn[1])*120.3,p[1])) if dn else (lambda p:(p[0],60+float(ac[1])*108)) if ac else (lambda p:st[0])
    for t in to: segs.append((r(T.P[t]),T.P[t],col,t not in SHUT))
    if dn or ac:
        for p in st: segs.append((p,r(p),col,any_))
        R=[r(p) for p in st+[T.P[t] for t in to]]; segs.append((min(R),max(R),col,any_))
segs.append(((726,386),(726,500),FAM['Prestige'],True)); z=lambda p:(p[0]*K,p[1]*K)
def dash(a,b,w,f):
    L=np.hypot(b[0]-a[0],b[1]-a[1]); n=int(L//(15*K))
    for i in range(n+1):
        s,e=i*15*K/L if L else 0,min(1,(i*15*K+8*K)/L) if L else 0
        if s<1: d.line([(a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s),(a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e)],fill=f,width=w)
BR={n:Image.open(f'raw/final/branch-{n}.png').convert('RGBA') for n in ('bare','broken')}; SC=12.5*K/52
def strip(n,L,col,off):
    im=BR[n]; im=im.resize((round(im.width*SC),round(im.height*SC)),Image.LANCZOS); o=Image.new('RGBA',(max(2,int(L)),im.height)); x=-int(off%im.width)
    while x<L: o.paste(im,(x,0)); x+=im.width-2
    q=np.asarray(o).astype(float).copy(); lum=(q[...,:3].mean(2)/255)[...,None]; c0=np.array(rgb(col)); mid=c0*1.15+18; q[...,:3]=np.where(lum>.5,mid+(np.minimum(mid*1.35+45,255)-mid)*(lum-.5)*2,np.array([43,23,18])+(mid-np.array([43,23,18]))*lum*2).clip(0,255); return Image.fromarray(q.astype('u1'))
for i,(a_,b_,col,op) in enumerate(sorted(segs,key=lambda s:s[3])):
    (x0,y0),(x1,y1)=z(a_),z(b_); L=abs(x1-x0)+abs(y1-y0)
    if L<4: continue
    t=strip('bare' if op else 'broken',L+(10*K if op else 0),col,i*317); h=t.height
    if abs(y1-y0)<2: c.alpha_composite(t,(int(min(x0,x1)-(5*K if op else 0)),int(y0-h/2)))
    else: t=t.rotate(90,expand=True); c.alpha_composite(t,(int(x0-h/2),int(min(y0,y1)-(5*K if op else 0))))
F=G+'apps/game/fonts/merriweather/Merriweather[opsz,wdth,wght].ttf'
def font(s,w):
    f=ImageFont.truetype(F,s*K)
    try: f.set_variation_by_axes([18,87,w])
    except Exception as e: pass
    return f
N=json.load(open(G+'content/text/en/fort/buildings.json')); I=json.load(open(G+'tools/media/names/icons.json')); CUT='/mnt/work/airaider/4/experiments/E-0670-v6-icons-drawn-on-paper-goods-skills-traits-buildings-and-ti/raw/cut/'
TIER=['7a6a55','3f6b26','2c568a','6d3c86','b0731a','9a2a20']; wax=Image.open(G+'apps/game/Kit/printed/seal.webp').convert('RGBA') if 0 else None
for n,(x,y) in T.P.items():
    im=Image.open(CUT+I['buildings/'+n]+'.webp').convert('RGBA'); im.thumbnail((92*K,92*K),Image.LANCZOS)
    if n in SHUT: q=np.asarray(im).astype(float).copy(); gr=(q[...,:3]@[.3,.59,.11])/255; t=np.clip((gr-.04)/.76,0,1); t=(t*t*(3-2*t))[...,None]; q[...,:3]=(np.array([.71,.6,.46])*(1-t)+np.array([.96,.91,.81])*t)*255; im=Image.fromarray(q.astype('u1'))
    c.alpha_composite(im,(int(x*K-im.width/2),int((y-48+2)*K)))
    txt=N[n]['tier-%d'%BUILT.get(n,1)]; s=18; fo=font(s,800 if n in BUILT else 700)
    while d.textlength(txt,font=fo)>120*K and s>12: s-=1; fo=font(s,800 if n in BUILT else 700)
    wd=d.textlength(txt,font=fo); d.rectangle((x*K-wd/2-4*K,(y+46)*K,x*K+wd/2+4*K,(y+72)*K),fill=PAPER); d.text((x*K,(y+59)*K),txt,font=fo,fill=(47,29,19),anchor='mm')
    if n in BUILT:
        t=BUILT[n]; cx,cy=(x+61-25)*K,(y-48-4+23)*K; r=20*K; d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=(43,23,18)); d.ellipse((cx-r+2*K,cy-r+2*K,cx+r-2*K,cy+r-2*K),fill=rgb(TIER[t-1])); d.ellipse((cx-r+5*K,cy-r+5*K,cx+r-5*K,cy+r-5*K),outline=(245,225,170),width=K); d.text((cx,cy),['I','II','III','IV'][t-1],font=font(18,800),fill=(253,240,210),anchor='mm')
for f,x,y,w,h in re.findall(r'BuildFamily\.(\w+)\] = new\((\d+), (\d+), (\d+), (\d+)\)',src): d.text(((int(x)+6)*K,(int(y)+28)*K),f,font=font(36,800),fill=rgb(FAM[f]),anchor='lm')
shot=Image.open(S+'tree/fort-build-tree.png').convert('RGB'); fl=shot.crop((726-106,46+500-78,726+106,46+500+78)).resize((212*K,156*K),Image.LANCZOS); q=np.asarray(fl).astype(float); mk=nd.binary_fill_holes(nd.binary_opening(np.abs(q-q[2,2]).max(2)>46,iterations=2)); l,_=nd.label(mk); mk=l==np.bincount(l[l>0]).argmax(); fl.putalpha(Image.fromarray((mk*255).astype('u1')).filter(ImageFilter.GaussianBlur(1))); c.alpha_composite(fl,((726-106)*K,(500-78)*K))
page=c.convert('RGB').resize((1458,1034),Image.LANCZOS); shot.paste(page,(0,46)); shot.save(f'raw/final/tree-mock-{k}.png'); print('ok')
