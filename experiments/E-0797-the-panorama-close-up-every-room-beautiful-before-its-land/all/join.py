"""python3 join.py LAND SEASON: the drawn pieces joined -> <land>-<season>/out/*.webp and near.json, the one list the game and the page draw from.
Everything in near.json is in the land's own page units (1672 x 941 at rest), so every piece goes through the same formula, LandPlace.Put(at, share): nothing else moves it."""
import sys,os,json,glob,functools,numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as G,label,maximum_filter1d
import cut as C,rim,layer,foot as FT; from cut import W,H,U,K,Q,A,DATA
S=W/1536; X=lambda x:836+(x-4000)/U; Y=lambda y:710.3+y/U   # fort units to the page's
ss=lambda t:(lambda v:v*v*(3-2*v))(np.clip(t,0,1)).astype(np.float32)
def split(path,W=W,H=H):   # colour and how solid: magenta out, but only near real magenta, so that blossom and dusk stay
    a=np.asarray(Image.open(path).convert('RGB').resize((W,H)),np.float32)/255; m=np.clip(np.minimum(a[...,0],a[...,2])-a[...,1],0,1); p=m>.5; near=maximum_filter1d(maximum_filter1d(p.astype('uint8'),15,0),15,1)>0; k=np.clip((m-.12)/.55,0,1)*near; al=1-k
    c=np.clip((a-k[...,None]*np.array([1,0,1],np.float32))/np.maximum(al[...,None],.08),0,1); e=near&((al<.995)|(G(k,2)>.02)); g=c[...,1]
    c[...,2]=np.where(e,np.minimum(c[...,2],np.maximum(g*1.15+.06,c[...,2]*(1-np.clip(m*4,0,1)))),c[...,2]); c[...,0]=np.where(e,np.minimum(c[...,0],g*1.35+.1),c[...,0]); return c,al.astype(np.float32)
def low(c,al):
    s=8; h,w=H//s*s,W//s*s; q=lambda v:v[:h,:w].reshape(h//s,s,w//s,s).mean((1,3)); a=G(q(al),9)+1e-4; L=[G(q(c[...,i]*al),9)/a for i in range(3)]; return np.stack([np.asarray(Image.fromarray(v.astype(np.float32)).resize((W,H),Image.BICUBIC)) for v in L],2)
pic=lambda p:next((p+e for e in('.png','.webp') if os.path.exists(p+e)),None)
Y4=('summer','autumn','winter','spring'); each=lambda d:dict.fromkeys(Y4,d)   # what the designer accepted in summer holds for the whole year
_all=lambda d:dict.fromkeys(('autumn','winter','spring'),(d,None))
# how each layer of a land in layers lies: so many units lower than painted, and its share (None: .12, .3, .5). Measured against Plains, the designer's model ("you can see the entire region if you go up, but if you zoom down it flattens"): in the Gate the near ground to about .35, the layer before the mountains to about .75, their tops to about .93, sky above. try.py measures it
SET={('forest','far'):{'summer':(155,.12)},('forest','middle'):{'summer':(300,.38)},('forest','close'):{'summer':(115,.55),'autumn':(45,None),'winter':(45,None),'spring':(45,None)},
('jungle','far'):{'summer':(150,.12)},('jungle','middle'):{'summer':(200,.38)},('jungle','close'):{'summer':(60,.56),**_all(50)},
('hills','far'):each((185,.12)),('hills','middle'):each((230,.38)),('hills','close'):each((110,.55)),
('mountains','far'):each((-157,.04)),('mountains','middle'):each((-83,.08)),
('wasteland','far'):each((30,.12)),('wasteland','middle'):each((200,.38)),('wasteland','close'):each((60,.55))}
SINK={(l,s):v for l,v in {'waterside':(185,320),'desert':(240,345),'marsh':(190,345),'riverlands':(240,345)}.items() for s in Y4}   # a land of one ground whose horizon lies high in the picture: this row goes down to that one, what is nearer is pressed together up to the front
EVEN={(l,s) for l in('desert','tundra') for s in Y4}   # and these move by Plains' even curve, from the horizon to the front, no longer by a flatter one of their own
NEARER={('taiga',s):(530,30) for s in('summer','autumn','winter','spring')}   # the loose trees before this row stand so many rows nearer, so lower (the designer: "a bit lowered on second layer")
BIG={('mountains',s,n):v for s in Y4 for n,v in(('far',(2.17,836,0)),('middle',(1.557,836,0)))}   # so many times larger about this point, then lie(). The Mountains: the Gate shows huge peaks over the valley, and a low share keeps more of the valley in view the higher one goes (the designer: "if you go up it should show more of the second layer")
DROP={('savanna',s):lambda p:p['row']<376 and abs(p['at'][0]-737)<4 for s in Y4}   # one little bush that stood behind the farthest rocks and looked out over them (the designer); the cliffs stay
OWN={('marsh','spring'):'w',('marsh','autumn'):'w',**{('waterside',q):'wb' for q in('autumn','winter','spring')},**{('savanna',q):'wb' for q in('autumn','winter')},('hills','winter'):'c',('wasteland','spring'):'cd'}   # their standing things (kinds w, b) are the summer's sheets painted again in the season (reseason.py): they keep the colours they were given
class Job:
    l=s=''   # bowl.py makes one without a land, only to lay pieces together
    def __init__(s,l,season):
        s.l,s.s=l,season; s.D=f'{DATA}{l}-{season}/'; s.v=C.table()['lands'][l]; s.F=s.v['seasons'][season]; s.J=json.load(open(s.D+'pieces.json')); s.notes=[]; s.glow=l=='volcanic'; os.makedirs(s.D+'out',exist_ok=True); [os.remove(f) for f in glob.glob(s.D+'out/*')]
        s.piece=functools.lru_cache(maxsize=14)(s._piece)
    def has(s,n): return bool(pic(f'{s.D}raw/pics/{n}'))
    def _piece(s,n):   # the repaint in the old picture's broad colours; not drawn: the old one, enlarged
        q,qa=split(pic(f'{s.D}ask/{n}'))
        if not s.has(n): return q,qa
        c,al=split(pic(f'{s.D}raw/pics/{n}'))
        if (getattr(s,'l',''),n[0]) in(('riverlands','f'),('riverlands','m'),('jungle','f'),('jungle','m')): import bowl; c=bowl.unpink(c,al,90 if s.l=='jungle' else 16)   # the background's pink that hung in the leaves
        d=.12
        if (s.l,s.s)==('waterside','winter') and n[0] in 'wb':   # its bare twigs took the magenta's colour: grey-brown
            m=np.clip((np.minimum(c[...,0],c[...,2])-c[...,1]-.012)/.04,0,1)[...,None]; c=c*(1-m)+((c@np.array([.3,.59,.11],np.float32))[...,None]*np.array([1.06,1.,.92],np.float32)).clip(0,1)*m
        if n[0] in OWN.get((s.l,s.s),''): return c,al
        if n[0] in 'mf' and s.s!='summer' and s.l in('savanna','waterside','wasteland'):   # the background's purple in the thin grass along the edge: no purple there (the designer on the Savanna)
            m=np.clip((c[...,2]-c[...,1]*1.02)/.08,0,1)*np.clip((c[...,0]-c[...,1]*.98)/.06,0,1)*(maximum_filter1d(maximum_filter1d((al<.5).astype('uint8'),91,0),91,1)>0); l_=c@np.array([.3,.59,.11],np.float32); w_=np.array([1.06,1.,.9],np.float32) if s.s!='winter' or s.l=='savanna' else np.array([1.0,1.,1.02],np.float32);
            if s.l=='wasteland': q_=(al>.97)&(maximum_filter1d((al<.5).astype('uint8'),401,0)==0); w_=np.median(c[q_][::97],0) if q_.sum()>9999 else np.array([.5,.5,.52]); w_=(w_/max(float(w_@np.array([.3,.59,.11])),.05)).astype('float32')   # the grey of the stone further down
            c=c*(1-m[...,None])+(l_[...,None]*w_).clip(0,1)*m[...,None]
        if n[0]=='f' and s.s=='winter':   # bare trees: no loose flakes in the air, and no darker than they were drawn (the old ones were black)
            R,k=label(al>.25); z=np.bincount(R.ravel()); edge=set(np.concatenate([R[0],R[-1],R[:,0],R[:,-1]])); al=al*~np.isin(R,[g for g in range(1,k+1) if z[g]<2500 and g not in edge]); al=np.where((al<=.25)&(G((R>0).astype(np.float32),2)<.05),0,al).astype(np.float32); d=.03 if s.l=='marsh' else d
        return np.clip(c+np.clip(low(q,qa)-low(c,al),-d,.12),0,1),al
    def save(s,a,n): Image.fromarray((np.clip(a,0,1)*255).round().astype('uint8'),'RGBA').save(f'{s.D}out/{n}.webp',quality=90,method=4,exact=False); return n+'.webp'
    def block(s,ps,w,h,pos,after=None,name='',tile=2048):   # ps laid at pos(p) in a canvas of w x h, faded where they overlap, in tiles
        P=[(p,*[round(t) for t in pos(p)]) for p in ps]; xs=sorted({x for _,x,_ in P}); ys=sorted({y for *_,y in P}); out=[]
        def ramp(v,all,n):
            i=all.index(v); a=all[i-1]+n-v if i else 0; b=v+n-all[i+1] if i+1<len(all) else 0; t=np.arange(n); r=np.ones(n,np.float32); 
            if a>0: r=r*ss((t+1)/a)
            if b>0: r=r*ss((n-t)/b)
            return r+1e-5
        for ty in range(0,h,tile):
            for tx in range(0,w,tile):
                th,tw=min(tile,h-ty),min(tile,w-tx); o=np.zeros((th,tw,4),np.float32); T=np.zeros((th,tw,1),np.float32)
                for p,x,y in P:
                    l,t,r,b=max(tx,x),max(ty,y),min(tx+tw,x+W),min(ty+th,y+H)
                    if r<=l or b<=t: continue
                    c,al=s.piece(p['id']); i=slice(t-y,b-y),slice(l-x,r-x); R=(ramp(y,ys,H)[i[0]][:,None]*ramp(x,xs,W)[i[1]][None])[...,None]; q=al[i][...,None]; oi=slice(t-ty,b-ty),slice(l-tx,r-tx); o[oi]+=np.concatenate([c[i]*q,q],2)*R; T[oi]+=R
                o/=np.maximum(T,1e-6); o[...,:3]/=np.maximum(o[...,3:],1e-3); o[...,3]*=(T[...,0]>0)
                if after: o=after(o,tx,ty)
                if (o[...,3]>.02).any(): out.append((s.save(o,f'{name}-{tx//tile}-{ty//tile}'),tx,ty,tw,th))
        return out
    def of(s,k): return [p for p in s.J if p['kind']==k]
    def set_down(s,ps,n):   # the wood behind the near ground closed the Gate's view: it lies this much lower (point 4443), in the list itself, so the formula stays one
        b,x,y=BIG.get((s.l,s.s,n),(1,0,0))
        for p in ps: p['at']=[x+(p['at'][0]-x)*b,y+(p['at'][1]-y)*b+s.lie(n)[0]]; p['size']=[v*b for v in p['size']]
        return ps
    def lie(s,n): return SET.get((s.l,n),{}).get(s.s,(0,None))
    def old(s,im,k):   # the old picture's tile, as large as the new one
        def f(x,y,w,h): return np.asarray(im.resize((w,h),Image.BICUBIC,box=(x/k,y/k,min(im.width,(x+w)/k),min(im.height,(y+h)/k))),np.float32)/255
        return f
    def sheet(s,name,kind,share,cw):   # a whole layer
        im=layer.get(A,s.l,s.s,s.F,name,C.unblack)[0] if name!='ground' else Image.open(A+s.F[name]).convert('RGBA'); ps=s.of(kind); k=W/cw; w,h=round(im.width*k),round(im.height*k); get=s.old(im,k); u=2332/w
        def after(o,x,y):
            if kind in OWN.get((s.l,s.s),''): return o   # painted anew from the summer: its own outline
            q=get(x,y,o.shape[1],o.shape[0]); 
            if name=='ground': o[...,3]=q[...,3]
            else: o[...,3]*=maximum_filter1d(maximum_filter1d((q[...,3]>.02).astype('uint8'),5,0),5,1)
            m=(q[...,3]>.5)&(o[...,3]<.05) if name!='ground' else (o[...,:3].max(2)<.004)&(q[...,3]>.5)&(q[...,:3].max(2)>.05); o[m]=q[m]; return o
        t=s.block(ps,w,h,lambda p:(p['x']*k,p['y']*k),after,name)
        return [{'f':f,'at':[-325+x*u,-47+y*u],'size':[tw*u,th*u],'share':share} for f,x,y,tw,th in t]
    def standing(s):
        c0=FT.cuts(C,s.l,s.s,s.v)[0]; u=2332/3840/Q; L=[]; M=s.of('w')
        for n in sorted({m['sheet'] for m in M}):
            c,al=s.piece(f'w-{n}'); a=np.dstack([c,al]).copy(); ms=[m for m in M if m['sheet']==n]; R,k=label(a[...,3]>.12); own={}
            at=[(slice(m['y'],m['y']+m['h']),slice(m['x'],m['x']+m['w'])) for m in ms]; cnt=np.zeros((len(ms),k+1),int)
            for b,i in enumerate(at): cnt[b]=np.bincount(R[i].ravel(),minlength=k+1)
            size=np.bincount(R.ravel(),minlength=k+1)
            for g in range(1,k+1):
                if size[g]<40: continue
                v=cnt[:,g]; b=int(v.argmax()); own.setdefault(b,[]).append(g)
                if len(v)>1 and np.sort(v)[-2]>.3*v.max() and np.sort(v)[-2]>900: s.notes.append(f'grown together: cut-outs {[ms[t]["cut"] for t in np.argsort(v)[-2:]]} on w-{n}')
            T=[]
            for b,m in enumerate(ms):
                if b not in own: s.notes.append(f'empty: cut-out {m["cut"]} on w-{n}'); continue
                z=np.isin(R,own[b]); z=G(z.astype(np.float32),1)>.05; ys,xs=np.where(z); y0,y1,x0,x1=int(ys.min()),int(ys.max())+1,int(xs.min()),int(xs.max())+1; t=a[y0:y1,x0:x1].copy(); t[...,3]*=z[y0:y1,x0:x1]; T.append((m,x0,y0,t))
            if s.l=='waterside':   # one palm is painted turquoise: a mirrored one of its neighbours stands there
                P_=[(b,np.median(t[3][t[3][...,3]>.8][:,:3],0)) for b,t in enumerate(T) if t[3].shape[0]>1.1*t[3].shape[1] and t[3].shape[0]*u>50]; P_=[(b,m[2]/m[1]) for b,m in P_ if m[1]>m[2]]; good=[b for b,r in P_ if r<.65]
                for b,r in P_:
                    if r<.65 or not good: continue
                    m,x0,y0,t=T[b]; h,w=t.shape[:2]; o=min(good,key=lambda g:abs(T[g][3].shape[1]/T[g][3].shape[0]-w/h)); t=np.asarray(Image.fromarray((T[o][3][:,::-1]*255).astype('uint8'),'RGBA').resize((w,h),Image.LANCZOS),np.float32)/255; T[b]=(m,x0,y0,t); s.notes.append(f'turquoise palm {m["cut"]}: another stands there')
            T.sort(key=lambda v:-v[3].shape[0]); o=np.zeros((2600,W,4),np.float32); x=y=hh=0; f=f'standing-{n}'
            for m,x0,y0,t in T:
                h,w=t.shape[:2]; c=c0[m['cut']]
                if x+w+4>W: x,y,hh=0,y+hh+4,0
                o[y:y+h,x:x+w]=t; hh=max(hh,h); foot=((y0+h)-(m['y']+m['my']+c[3]*Q))*u
                L.append({'f':f+'.webp','s':[x,y,w,h],'at':[-325+c[4]+(x0-m['x']-m['mx'])*u,-47+c[5]+(y0-m['y']-m['my'])*u],'size':[w*u,h*u],**({'share':.5} if c[7] else {}),'row':round(c[6]+max(0,foot),1)}); x+=w+4
            s.save(o[:y+hh],f)
        for k in sorted({p['kind'] for p in s.J if p['kind'][0]=='b'}):
            ps=s.of(k); c=c0[ps[0]['cut']]; w,h=round(ps[0]['iw']*Q),round(ps[0]['ih']*Q)
            for f,x,y,tw,th in s.block(ps,w,h,lambda p:(p['x']*Q,p['y']*Q),s.foot(c,w) if (s.l,s.s) in FT.LANDS and not c[7] else None,f'big{k[1:]}'): L.append({'f':f,'at':[-325+c[4]+x*u,-47+c[5]+y*u],'size':[tw*u,th*u],**({'share':.5} if c[7] else {}),'row':c[6]})
        if (s.l,s.s) in FT.LANDS:   # what stood in the bites of the filled wood now stands on it
            S_=FT.cuts(C,s.l,s.s,s.v)[1]; g_=Image.open(A+s.F['ground'])
            for _,c in FT.wide(C,s.l,s.s,s.v):
                t=S_.crop([round(z) for z in(c[0],c[1],c[0]+c[2],c[1]+c[3])]); n=np.asarray(FT.fill(t,c,g_))[...,3]>128; o_=np.zeros_like(n); q=np.asarray(t)[...,3]>128; o_[:len(q)]=q; n&=~o_; x0,y0=-325+c[4],-47+c[5]
                for p in L:
                    if p['f'].startswith('big') or p['row']>=c[6] or 'share' in p: continue
                    a=[int(round(v)) for v in((p['at'][0]-x0)*K,(p['at'][1]+p['size'][1]*.5-y0)*K,(p['at'][0]+p['size'][0]-x0)*K,(p['at'][1]+p['size'][1]-y0)*K)]; z=n[max(0,a[1]):max(0,a[3]),max(0,a[0]):max(0,a[2])]
                    if z.size and z.sum()>.35*(a[2]-a[0])*(a[3]-a[1]): p['row']=round(c[6]+.1,1)
        if (s.l,s.s) in NEARER:
            r,d=NEARER[s.l,s.s]
            for p in L:
                if p['row']>r and 'share' not in p: p['row']=round(p['row']+d,1); p['at'][1]+=d
        if (s.l,s.s) in DROP: L=[p for p in L if not DROP[s.l,s.s](p)]
        L.sort(key=lambda p:p['row']); return L
    def foot(s,c,w):   # the filled wood runs out softly in the last units above its foot's line
        e=FT.line(np.arange(w)/Q/K+c[4],c[6])
        def f(o,x,y): Yy=(np.arange(o.shape[0])+y)/Q/K+c[5]; X_=slice(x,x+o.shape[1]); body=o[...,3]; t=ss((e[X_][None]-Yy[:,None])/7); low=(Yy[:,None]>c[6]-40); o[...,3]=np.where(low,np.minimum(body,np.maximum(t,s.own(c,w,Yy,X_))),body); return o
        return f
    def own(s,c,w,Yy,X_):   # a tree of its own that stands lower than the line keeps its foot
        S_=FT.cuts(C,s.l,s.s,s.v)[1].crop([round(z) for z in(c[0],c[1],c[0]+c[2],c[1]+c[3])]); a=np.asarray(S_,np.float32)[...,3]/255; i=np.round((Yy-c[5])*K).astype(int); j=np.clip(np.round(np.arange(w)[X_]/Q).astype(int),0,a.shape[1]-1); m=a[np.clip(i,0,a.shape[0]-1)][:,j]*((i>=0)&(i<a.shape[0]))[:,None]; return G(m,2.)
    def front(s):
        f=C.front(s.l,s.s,s.v); x0=C.XS[0]; w=round((C.XS[-1]-x0+1536)*S); out=[]; fade=lambda o,x:np.minimum(ss((np.arange(o.shape[1])+x)/(300*S)),ss((w-1-np.arange(o.shape[1])-x)/(300*S)))[None]
        o=np.asarray(f,np.float32)/255; xs=(np.arange(f.width)/K-1161)*U+4000; ys=(np.arange(f.height)/K-757.3)*U; keep=np.maximum(np.maximum(xs<x0+310,xs>C.XS[-1]+1536-310)[None],(ys>90)[:,None]); o[...,3]*=keep; q=int(np.ceil(1005/U*K+757.3*K)); q=min(q,f.height); out.append({'f':s.save(o[:q],'front-rest'),'at':[-325,-47],'size':[2332,q/K],'share':1})
        ps=s.of('f')
        if ps:
            y0=min(p['y'] for p in ps); h=round((-1232+768-y0)*S)
            def after(o,x,y): o=rim.soft(o,bare=s.s=='winter'); o[...,3]*=fade(o,x); return o
            out+=[{'f':n,'at':[X(x0+x/S),Y(y0+y/S)],'size':[tw/S/U,th/S/U],'share':1} for n,x,y,tw,th in s.block(ps,w,h,lambda p:((p['x']-x0)*S,(p['y']-y0)*S),after,'beside')]
        def after(o,x,y): v=np.arange(H); o[...,3]*=fade(o,x)*np.minimum(ss(v/(90*S)),ss((H-1-v)/(80*S)))[:,None]; return s.tone(o,x0+(x+np.arange(o.shape[1]))/S,-560+v/S)
        out+=[{'f':n,'at':[X(x0+x/S),Y(-560)],'size':[tw/S/U,th/S/U],'share':1} for n,x,y,tw,th in s.block(s.of('m'),w,H,lambda p:((p['x']-x0)*S,0),after,'ground-near')]; return out
    def sink(s,R):
        if (s.l,s.s) not in SINK and (s.l,s.s) not in EVEN: return
        g,st=R['layers'][:2]
        if (s.l,s.s) in EVEN: g['rows']={'sea':g['rows']['sea'],'bend':None}; json.dump(R,open(s.D+'out/near.json','w')); s.notes.append('even depth')
        if (s.l,s.s) not in SINK: return
        a,b=SINK[s.l,s.s]; c=g['rows']['sea'][1]; M=lambda y:np.where(y<a,y+b-a,np.where(y<c,b+(y-a)*(c-b)/(c-a),y)); back=lambda y:np.where(y<b,y-b+a,np.where(y<c,a+(y-b)*(c-a)/(c-b),y))
        for x in sorted({p['at'][0] for p in g['pieces']}):
            T=sorted((p for p in g['pieces'] if p['at'][0]==x),key=lambda p:p['at'][1]); I=[Image.open(s.D+'out/'+p['f']).convert('RGBA') for p in T]; q=np.concatenate([np.asarray(i) for i in I]).astype(np.float32); k=I[0].height/T[0]['size'][1]; top=T[0]['at'][1]+47; r=(back((np.arange(len(q))+.5)/k+top)-top)*k-.5; q[...,:3]*=q[...,3:]/255; i=np.clip(np.floor(r).astype(int),0,len(q)-1); t=(r-i)[:,None,None].clip(0,1); n=q[i]*(1-t)+q[np.minimum(i+1,len(q)-1)]*t; n[r<0]=0; n[...,:3]/=np.maximum(n[...,3:]/255,1/255); y=0
            for p,m in zip(T,I): Image.fromarray(n[y:y+m.height].clip(0,255).round().astype('uint8'),'RGBA').save(s.D+'out/'+p['f'],quality=92,method=4); y+=m.height
        for p in st['pieces']: d=float(M(p['row'])-p['row']); p['row']=round(p['row']+d,1); p['at'][1]+=d
        g['rows']={'sea':[float(M(g['rows']['sea'][0])),c],'bend':g['rows'].get('bend') and [[float(M(q)),w] for q,w in g['rows']['bend']]}; json.dump(R,open(s.D+'out/near.json','w')); s.notes.append(f'horizon from row {a} to {b}')
    def tone(s,o,x,y):   # the near ground begins in the colour of the land behind it (point 4431)
        k=np.clip(np.minimum(x-100,7900-x)/1100,0,1)[None]*np.clip((-60-y)/max(120,getattr(s,'high',440)-60),0,1)[:,None]; o[...,:3]*=1+(np.array(s.back,np.float32)-1)*k[...,None]; return o
    def go(s):
        v=s.v; un=s.F.get('under') or {}; mist=v['mist']; L=[]; files=lambda n:None if (s.l,s.s,n) in layer.NEW else {'f':'land/'+un[n]['file'],'top':un[n]['top']*BIG.get((s.l,s.s,n),(1,))[0]+s.lie(n)[0]} if n in un else None
        if s.F.get('ground'):
            g=s.sheet('ground','g',0,1100); L+=[{'name':'ground','under':files('ground'),'rows':v['ground_rows'],'pieces':[{k:p[k] for k in('f','at','size')} for p in g]},{'name':'standing','pieces':s.standing()},{'name':'mist','share':.5,'foot':480,'high':190,'thick':.45}]
        else:
            for n,k,f,cw,m in(('far','a',.12,1400,(300,230,.8)),('middle','d',.3,1100,(480,190,.6)),('close','c',.5,1100,(600,150,.4))):
                f=s.lie(n)[1] or f
                if s.F.get(n): L+=[{'name':n,'share':f,'under':files(n),'pieces':s.set_down(s.sheet(n,k,f,cw),n)},{'name':'mist','share':f,'foot':round(m[0]*BIG.get((s.l,s.s,n),(1,))[0]+s.lie(n)[0]*1.35),'high':m[1],'thick':m[2]}]
        d=v['deep']; d=d[s.s] if isinstance(d,dict) else d
        R={'land':s.l,'season':s.s,'look':{'sat':.86,'air':[[0,.30],[.12,.24],[.3,.12],[.5,.06],[.62,.03]],'haze':'cfe3f2' if mist['colour']=='dcecf6' else mist['colour'],'near':[.70,.70,.76],'mist':mist},'layers':L}
        if s.l=='mountains': R['look']['air']=[[0, 0.3], [0.04, 0.233], [0.08, 0.16], [0.3, 0.12], [0.5, 0.06], [0.62, 0.03]]   # its two far layers have a very low factor; they keep the haze they had
        s.back=[1,1,1]; json.dump(R,open(s.D+'out/near.json','w')); import under; s.notes+=filter(None,[under.go(s.l,s.s,s.D+'out/')]); s.sink(R); import floor; s.notes+=filter(None,[floor.lay(R,s.D+'out/')]); L=R['layers']; json.dump(R,open(s.D+'out/near.json','w')); s.back=s.meet()
        L+=[{'name':'front','share':1,'pieces':s.front()},{'name':'deep','share':1,'pieces':[{'f':'land/'+d,'at':[-325,805],'size':[2332,v['deep_height']],'share':1}]}]
        if s.glow:   # what glows by night: the old masks lie right, the layout is the same; each belongs to its own layer, under what stands before it
            g=s.F['glow']; c0=v['cutouts']; c0=c0[s.s] if isinstance(c0,dict) else c0; im=Image.open(A+g['cutouts']).convert('RGBA'); k=im.width/Image.open(A+s.F['cutouts']).width; u=2332/3840
            for l in L:
                if l['name'] in('ground','front'): i=Image.open(A+g[l['name']]); l['glow']={'f':'land/'+g[l['name']],'at':[-325,-47],'size':[2332,2332*i.height/i.width]}
                if l['name']=='standing': l['glow']=[{'f':'land/'+g['cutouts'],'s':[q*k for q in c[:4]],'at':[-325+c[4],-47+c[5]],'size':[c[2]*u,c[3]*u],**({'share':.5} if c[7] else {}),'row':c[6]} for c in c0 if np.asarray(im.crop([round(q*k) for q in(c[0],c[1],c[0]+c[2],c[1]+c[3])]))[...,:].max()>20]
        rnd=lambda o:round(o,3) if isinstance(o,float) else [rnd(i) for i in o] if isinstance(o,list) else {k:rnd(i) for k,i in o.items()} if isinstance(o,dict) else o
        R['tone']=s.back; json.dump(rnd(R),open(s.D+'out/near.json','w')); import patch; s.notes+=filter(None,[patch.go(s.l+'-'+s.s)]); import holes; s.notes+=filter(None,[holes.go(s.l+'-'+s.s)]); import ridge; s.notes.append(ridge.go(s.l+'-'+s.s)); import feet; R=json.load(open(s.D+'out/near.json')); t=feet.go(s.D+'out/',R); json.dump(R,open(s.D+'out/near.json','w')); s.notes.append(f'on their own feet {t}');
        if s.l in('forest','jungle','riverlands') and os.path.exists(DATA+s.l+'-bowl'+('' if s.s=='summer' else '-'+s.s)+'/raw/pics/back.png'): import bowl; bowl.use(s.l,s.s); s.notes.append(bowl.go(True))   # its far layers are the wooded bowl
        mb=sum(os.path.getsize(f) for f in glob.glob(s.D+'out/*'))/1e6
        t=[q for q in open(s.D+'todo.txt').read().split() if not s.has(q)]; print(f'{s.l} {s.s}: {len(glob.glob(s.D+"out/*.webp"))} files, {mb:.0f} MB, tone {[round(b,2) for b in s.back]}, not drawn {t or 0}; '+'; '.join(s.notes),flush=True)
    def meet(s):   # the near ground's upper edge against what lies behind it, at the middle of the fort
        import see
        if len([p for p in s.of('f') if 1000<p['x']<6500]) : return [1,1,1]   # trees stand all along: nothing to soften
        f=np.asarray(C.front(s.l,s.s,s.v),np.float32)/255; X_=np.linspace(C.px(1200),C.px(6800),60).astype(int); e=[]
        for x in X_:
            k=int(C.py(40))
            while k>0 and f[k-1,x,3]>.5: k-=1
            e.append(k)
        s.high=float(np.median([-((k/C.K-757.3)*U) for k in e]))
        if s.high<130: return [1,1,1]   # next to no near ground
        d=int(100/U*C.K); q=np.concatenate([f[k+2:k+d,x] for k,x in zip(e,X_)]); q=q[q[:,3]>.5]
        if len(q)<200: return [1,1,1]
        
        if s.l=='waterside' and s.s!='summer': return [1.13,1.15,1.1]   # the sea's blue made the path lilac
        if s.l=='wasteland' and s.s in('spring','autumn'): return [1.13,1.2,1.13]   # its stone is violet enough: lighter, and no more lilac
        n=q[:,:3].mean(0)*np.array([.7,.7,.76]); im=see.render(s.D+'out/near.json',4000,-700,.5); y=int(540+(-(s.high+40)+700)*.5); b=im[y-30:y-5,300:1600].mean((0,1)); r=(b/np.maximum(n,.02))**.85; return [float(v) for v in np.clip(r,[.88,.88,.85],[1.15,1.15,1.4])]
if __name__=='__main__':
    import fcntl; lock=open(DATA+'heavy.lock','w'); fcntl.flock(lock,fcntl.LOCK_EX); os.nice(int(os.environ.get('NICE',10)))   # one land at a time on this PC (check.py and recut.py wait for the same lock)
    Job(*sys.argv[1:3]).go()
