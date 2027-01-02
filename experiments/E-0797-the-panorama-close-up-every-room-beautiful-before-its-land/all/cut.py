"""python3 cut.py LAND SEASON: a land's old pictures in pieces, enlarged, each with its prompt -> airaider-data/panorama-all/<land>-<season>/{ask,prompts}/<id>.*, pieces.json (where each lies), todo.txt"""
import sys,os,json,numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as G; import words,layer,foot,rim
A='/mnt/work/airaider/assets/v6/land/'; DATA='/mnt/work/airaider/airaider-data/panorama-all/'; W,H=1774,887; U=784/91; K=3840/2332; Q=W/1100; MAG=(255,0,255,255)
px=lambda x:((x-4000)/U+1161)*K; py=lambda y:(y/U+757.3)*K   # fort units to points of the front with its deep ground below
XS=[-3968+1440*i for i in range(11)]; ROWS=[-1232-672*j for j in range(9)]
def table(): return json.load(open(A+'lands.json'))
def front(l,s,v):   # the old front, mended
    f=Image.open(A+v['seasons'][s]['front']).convert('RGBA')
    if l=='hills' and s in('spring','summer'):   # the road that stood up over the grass (point 4426)
        a=np.asarray(f).copy(); y=np.arange(1100,1200)[:,None]; x=np.arange(1915,2065)[None]; k=np.clip((y-(1176+3*np.sin(x/7.)+2*np.sin(x/3.1)))/3.,0,1); a[1100:1200,1915:2065,3]=(a[1100:1200,1915:2065,3]*k).astype('uint8'); f=Image.fromarray(a)
    if l=='desert' and s!='summer': f=clear(f,Image.open(A+v['seasons']['summer']['front']).convert('RGBA'))
    if s in LOW.get(l,{}): f=lower(f,LOW[l][s])
    if l=='hills' and os.path.exists(DATA+f'hills-front/raw/pics/R2{"" if s=="summer" else "-"+s}.png'): f=sides(f,s)
    if l in('forest','jungle','riverlands') and os.path.exists(DATA+l+'-bowl'+('' if s=='summer' else '-'+s)+'/raw/pics/Rs.png'): import bowl; bowl.use(l,s); f=bowl.wood(f)   # small woods beside the fort, after the chosen concept
    if (l,s) in rim.LANDS: f=rim.clean(f,py)
    return f
# the near ground behind the Gate: how high it stands there, in storeys; it is laid down to .42 (the designer: a fifth to a half of the opening, point 4443)
ALL=lambda m:{s:m for s in('spring','summer','autumn','winter')}
LOW={'taiga':{'summer':.54,'winter':.53,'spring':.51},'hills':{'summer':.48},'plains':ALL(.80),'riverlands':ALL(.89),'forest':ALL(.68),'mountains':ALL(.58),'tundra':{'winter':.71}}
def sides(f,s='summer'):   # the Hills: the near hill with the big tree at each side of the fort was cut out badly (a straight, ragged edge). Both painted whole after the concept picture ("we still want the hill to right and left, just make them proper, not cut"), panorama-all/hills-front (ask, prompts, raw/pics: L2, R2)
    import join; o=np.asarray(f,np.float32).copy(); o[...,:3]*=o[...,3:]/255; h,w=o.shape[:2]
    for k,x0 in(('L2',0),('R2',w-1254)):
        c,al=join.split(DATA+f'hills-front/raw/pics/{k}{"" if s=="summer" else "-"+s}.png',1254,1254); q=np.dstack([c*al[...,None],al])*255; t=o[:1330,x0:x0+1254]; i=np.arange(1254); v=np.clip((1244-i)/90,0,1) if k=='L2' else np.clip((i-10)/90,0,1); m=(v*v*(3-2*v))[None,:,None]
        n=t.copy(); n[:60]=0; n[60:1314]=q; y=np.clip((1314-np.arange(1330))/40,0,1)[:,None,None]; n=n*y+t*(1-y); o[:1330,x0:x0+1254]=t*(1-m)+n*m
    o[...,:3]/=np.maximum(o[...,3:]/255,1/255); return Image.fromarray(o.clip(0,255).round().astype('uint8'),'RGBA')
def clear(f,g):   # the Desert's palms stood before the whole Gate but in summer: the summer's sand there, in this season's colours; the grove begins right of the Gate
    a,b=np.asarray(f).astype(np.float32),np.asarray(g).astype(np.float32); n=int(py(-10)); r=slice(int(py(-230)),int(py(-20))),slice(int(px(1700)),int(px(3100))); m=lambda q:q[r][q[r][...,3]>200][:,:3]; A_,B_=m(a),m(b); b[...,:3]=(b[...,:3]-B_.mean(0))*np.clip(A_.std(0)/B_.std(0),.6,1.5)+A_.mean(0)
    X=(np.arange(f.width)/K-1161)*U+4000; h=np.clip((py(0)-np.arange(n))/K*U/784,0,3)[:,None]; e=5250+330*h**1.3+70*np.sin(h*9)+40*np.sin(h*23); w=(np.clip((X[None]-2900)/350,0,1)*np.clip((e-X[None])/60,0,1))[...,None]; w=w*w*(3-2*w); low=np.clip((h-.03)/.1,0,1)[...,None]; w=w*low
    p,q=a[:n].copy(),b[:n].copy(); p[...,:3]*=p[...,3:]/255; q[...,:3]*=q[...,3:]/255; o=p*(1-w)+q*w; o[...,:3]/=np.maximum(o[...,3:]/255,1/255); a[:n]=o; return Image.fromarray(np.clip(a,0,255).round().astype('uint8'),'RGBA')
def lower(f,m,over=.07):   # what lies above the floor's line is pressed down, all of it up to the fort's sides; what stands higher than the ground ends low above it
    a=np.asarray(f).astype(np.float32); h0=py(0); n=int(h0); P=a.copy(); P[...,:3]*=a[...,3:]/255; X=(np.arange(f.width)/K-1161)*U+4000; w=np.clip(np.minimum(X+500,8500-X)/1300,0,1); w=w*w*(3-2*w); q_=np.clip(abs(X-4000)/2600,0,1); to=.36+.11*q_**1.5+.014*np.sin(X/210)+.009*np.sin(X/83)   # a shallow bowl, lowest at the Gate
    H_=np.linspace(0,1,2000)*(h0/K*U/784); rows=np.arange(n); hd=(h0-rows)/K*U/784
    key=np.round(w,2)*100000+np.round(to/.004)   # one key a width and a height (at 1000 they met, and a step stood at both sides of the fort)
    for z in np.unique(key):
        c=np.where(key==z)[0]; w_,t_=w[c].mean(),to[c].mean(); k=t_/m
        if w_<.005: continue
        F=np.where(H_<=m,k*H_,t_+over*(1-np.exp(-(H_-m)*k/over))); G_=(1-w_)*H_+w_*F; src=np.interp(hd,G_,H_,right=99); y=h0-src*784/U*K; ok=y>=0; y=np.clip(y,0,n-1); i=np.floor(y).astype(int); t=(y-i)[:,None,None]; q=P[:,c]; r=q[i]*(1-t)+q[np.minimum(i+1,f.height-1)]*t
        # where much is pressed into one row, the mean of it
        st=np.maximum(1,np.abs(np.gradient(y))); 
        if st.max()>1.5:
            acc=np.concatenate([np.zeros((1,len(c),4)),np.cumsum(q[:n+2].astype(np.float64),0)]); lo=np.clip(np.floor(y-st/2),0,n).astype(int); hi=np.maximum(lo+1,np.clip(np.ceil(y+st/2),0,n+1).astype(int)); m_=(acc[hi]-acc[lo])/(hi-lo)[:,None,None]; r=np.where((st>1.5)[:,None,None],m_,r)
        r[~ok]=0; a[:n,c]=r
    b=a[:n]; b[...,:3]=b[...,:3]/np.maximum(b[...,3:]/255,1/255); a[:n]=b; return Image.fromarray(np.clip(a,0,255).round().astype('uint8'),'RGBA')
def unblack(im):   # the old far pictures are black where the next layer hid them; from high up it showed as a dark wedge (4387): soft colour from above there, for the artist to paint on
    from scipy.ndimage import binary_opening,binary_dilation,distance_transform_edt
    t=np.asarray(im.resize((960,400),Image.BOX),np.float32)/255; m=binary_opening((t[...,:3].max(2)<.055)&(t[...,3]>.8),np.ones((5,5)))
    if m.sum()<150: return im,False
    m=binary_dilation(m,np.ones((3,3)),6); ok=~m&(t[...,3]>.9); i=distance_transform_edt(~ok,return_indices=True)[1]; c=t[...,:3][i[0],i[1]]; c=np.stack([np.where(ok,c[...,q],G(c[...,q],9)) for q in range(3)],2)
    o=Image.fromarray((np.dstack([c,G(m.astype(np.float32),1.5)]).clip(0,1)*255).astype('uint8'),'RGBA').resize(im.size,Image.BICUBIC); r=im.copy(); a=r.getchannel('A'); r.alpha_composite(o); r.putalpha(a); return r,True
def cliff(t,on):   # the Tundra's cliff range, painted whole in two pictures first so that no waterfall is cut (panorama-all/tundra-cliff)
    if not on: return t
    import join; o=np.asarray(t,np.float32).copy(); o[...,:3]*=o[...,3:]/255; h,w=o.shape[:2]; n=min(h,727)
    for k,x0 in(('L',0),('R',w-1774)):
        c,al=join.split(DATA+f'tundra-cliff/raw/pics/{k}.png',1774,887); q=(np.dstack([c*al[...,None],al])*255)[160:160+n]; m=np.clip((1774-np.arange(1774))/90,0,1) if k=='L' else np.clip((np.arange(1774)+1)/90,0,1); m=(m*m*(3-2*m))[None,:,None]; o[:n,x0:x0+1774]=o[:n,x0:x0+1774]*(1-m)+q*m
    o[...,:3]/=np.maximum(o[...,3:]/255,1/255); return Image.fromarray(o.clip(0,255).round().astype('uint8'),'RGBA')
def deep(l,s,v): d=v['deep']; return Image.open(A+(d[s] if isinstance(d,dict) else d)).convert('RGBA')
def main(l,s):
    v=table()['lands'][l]; F=v['seasons'][s]; D=f'{DATA}{l}-{s}/'; [os.makedirs(D+d,exist_ok=True) for d in('ask','prompts','raw/pics','raw/logs','out')]; J=[]; todo=[]
    def save(n,c,kind,text,low=.02,**w):
        m=(np.asarray(c.getchannel('A'))>60).mean()
        if m==0: return
        q=Image.new('RGBA',c.size,MAG); q.alpha_composite(c); q.convert('RGB').resize((W,H),Image.BICUBIC).save(f'{D}ask/{n}.png'); J.append({'id':n,'kind':kind,**w})
        if m>low: open(f'{D}prompts/{n}.txt','w').write(text); todo.append(n)
    f=front(l,s,v); dp=deep(l,s,v); B=Image.new('RGBA',(3840,3001)); B.paste(dp,(0,1403)); g=f.crop((0,0,3840,1480)); B.paste(g,(0,0))
    T_=words.NOFALLS if (l,s)==('tundra','summer') else ''
    def box(x,y): return [round(t) for t in(px(x),py(y),px(x+1536),py(y+768))]
    for i,x in enumerate(XS):
        save(f'm-{i}',B.crop(box(x,-560)),'m',words.meadow(l,s),x=x,y=-560)
        for j,y in enumerate(ROWS): save(f'f-{i}-{j}',B.crop(box(x,y)),'f',words.front(l,s)+(words.GROVE if l=='desert' and s!='summer' and x<6000<x+1900 else ''),x=x,y=y)
    def grid(im,kind,text,cw,cols=None,extra=None,**w):
        iw,ih=im.size; ch=cw//2; lap=.16; n=lambda a,c:1 if a<=c else int(np.ceil((a-c)/(c*(1-lap)))+1); nx,ny=cols or n(iw,cw),n(ih,ch); q=im
        if iw<cw or ih<ch: q=Image.new('RGBA',(max(iw,cw),max(ih,ch))); q.paste(im,(0,0)); 
        for i in range(nx):
            for j in range(ny):
                x=round(i*(q.width-cw)/max(1,nx-1)); y=round(j*(q.height-ch)/max(1,ny-1)); t=text+(extra if extra and x<2200 and x+cw>1700 and y+ch>850 else ''); save(f'{kind}-{i}-{j}',q.crop((x,y,x+cw,y+ch)),kind,t,x=x,y=y,cw=cw,iw=q.width,ih=q.height,**w)
    for name,kind,cw,cols in(('ground','g',1100,4),('close','c',1100,4),('middle','d',1100,4),('far','a',1400,3)):
        if F.get(name):
            im,mended=layer.get(A,l,s,F,name,unblack) if name!='ground' else (Image.open(A+F[name]).convert('RGBA'),False); grid(im,kind,words.far(l,s,name)+T_+(words.FOOT if mended else '')+(words.ON if name in layer.EXTEND.get((l,s),()) else ''),cw,cols,(words.WOOD if s=='summer' else words.NOPATH) if l=='forest' and name=='close' else None)
    if F.get('cutouts'):
        c,S=foot.cuts(sys.modules[__name__],l,s,v); cell=[]
        for i,a in enumerate(c):
            if a[2]<=20 and a[3]<100 and a[3]>2.4*a[2]: continue   # a bare piece of trunk, left over from a group
            w,h=a[2]*Q,a[3]*Q; t=S.crop([round(z) for z in(a[0],a[1],a[0]+a[2],a[1]+a[3])])
            if w+52>W or h+40>H:
                g=(l,s) in foot.LANDS and not a[7]; grid(cliff(foot.fill(t,a,Image.open(A+F['ground'])),T_ and a[2]>2000) if g else t,f'b{i}',words.big(l,s)+((words.BANK if l=='taiga' else words.LANDON) if g else '')+(words.KEEPFALLS if T_ and a[2]>2000 else T_),1100,cut=i); continue
            m=min(max(20,w*.2),(W-w)/2); cell.append((i,round(m),22,round(w+2*m),round(h+36),t.resize((max(1,round(w)),max(1,round(h))),Image.BICUBIC)))
        cell.sort(key=lambda z:-z[4]); sh=[]; M=[]
        for z in cell:
            for r in sh:
                if r['x']+z[3]<=W: break
            else:
                n=sh[-1]['n'] if sh else 0; y=max([r['y']+r['h'] for r in sh if r['n']==n],default=0)
                if y+z[4]>H: n,y=n+1,0
                r={'n':n,'x':0,'y':y,'h':z[4]}; sh.append(r)
            M.append({'cut':z[0],'sheet':r['n'],'x':r['x'],'y':r['y'],'mx':z[1],'my':z[2],'w':z[3],'h':z[4],'im':z[5]}); r['x']+=z[3]
        for n in sorted({m['sheet'] for m in M}):
            b=Image.new('RGBA',(W,H),MAG); [b.alpha_composite(m['im'],(m['x']+m['mx'],m['y']+m['my'])) for m in M if m['sheet']==n]; b.convert('RGB').save(f'{D}ask/w-{n}.png'); open(f'{D}prompts/w-{n}.txt','w').write(words.whole(l,s)+T_); todo.append(f'w-{n}')
        for m in M: del m['im']; J.append({'id':f'w-{m["sheet"]}','kind':'w',**m})
    json.dump(J,open(D+'pieces.json','w')); open(D+'todo.txt','w').write('\n'.join(todo)+'\n'); print(l,s,len(todo),'pictures',flush=True); return len(todo)
if __name__=='__main__': main(*sys.argv[1:3])
