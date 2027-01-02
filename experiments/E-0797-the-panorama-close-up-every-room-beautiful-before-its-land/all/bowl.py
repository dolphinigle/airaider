"""python3 bowl.py LAND [SEASON] [cut]: the Forest and the Jungle in summer. The Forest is a hilltop over one broad wooded bowl (the designer, 2 January 2027). Few layers, each painted as one picture from the chosen concept (panorama-all/forest-bowl): back (mountains), bowl (the valley), woods (the near belt), front (the fort's ground with small woods at both sides). The mist between them is the game's, not painted.
Each far layer: which of its rows lies at which height of the screen in the Gate view, its size and its factor; its place follows from the one formula."""
import json,sys,os,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import see,join,cut as C; from PIL import Image
G=(4000,-392,1.2); P,sc=see.place(*G)[:2]
#       SET: row of the picture (0: its middle crest; below 1: that part of its height), its height on the screen at the Gate, size, factor, mirrored copies at the sides; MIST: row, height, thickness; SMALL: the side woods' size
LANDS={'forest':{'SET':{'back':(150,145,1.45,.04,0),'bowl':(0,262,1.5,.09,0),'r3':(0,310,1.35,.16,1),'r2':(0,362,1.15,.25,1),'r1':(0,425,1.0,.36,1),'woods':(0,480,.78,.5,1)},
'MIST':{'back':(330,150,.5),'bowl':(420,170,.4),'r3':(480,120,.35),'r2':(560,110,.3),'r1':(640,100,.3),'woods':(760,90,.3)},'SMALL':.58},
'jungle':{'SET':{'back':(.25,238,1.0,.04,1),'far':(.23,292,1.1,.07,1),'zig':(.38,324,1.1,.11,1),'river':(.39,362,1.05,.17,1),'ridge-b':(.46,404,.9,.25,1),'ridge':(.45,452,.62,.35,1),'near':(.56,505,.75,.5,1)},   # from the original concept picture (the designer: "original concept art is best"; the third layer "split to multiple layers"); the first number is a height in the picture
'MIST':{'back':(330,150,.35),'far':(380,110,.3),'zig':(430,110,.25),'river':(480,100,.2),'ridge-b':(560,90,.2),'ridge':(620,80,.2),'near':(740,80,.2)},'ASIDE':{'zig':-150,'river':-120,'back':-60},'SMALL':.45},   # ASIDE: a layer moved along, so that the ziggurat stands in the Gate view
'riverlands':{'SET':{'back':(.3635,190,.95,.006,1),'falls':(.43,372,.81,.016,1),'ground':(.33,366,1.45,.016,0),'slope':(.68,572,.65,.45,1)},   # one leap into the river (riverlands-concept t1, chosen 2 January; the delta before it: raw/old/delta, its numbers in git)
'MIST':{'back':(230,90,.35),'falls':(400,40,.2),'ground':(330,90,.25),'slope':(720,70,.2)},
   # the clear shallows at our bank lie IN that ground and stretch with it (the designer: "probably stretch like plains"): the water's edge in the picture, its height on the screen at the Gate, size across and down, see-through at the one height of the picture and whole at the other
'COUNTRY':('ground',377,1.45,1.0,.016,((690,.5),(777,.6))),   # its layer, the horizon's height on the screen at the Gate, its size across and down (a plain may lie flatter than painted; what stands on it keeps its shape), the horizon's factor, page rows and their factors
'SMALL':.45}}
AIR=[[0,.26],[.04,.20],[.09,.13],[.16,.10],[.25,.07],[.36,.05],[.5,.03],[.62,.02]]   # lighter than elsewhere: the far forest must not go faint (the designer)
def use(l,s='summer'):   # the other seasons: the summer's layers painted again in that season, panorama-all/<land>-bowl-<season>, -hi-<season>
    global LAND,SEASON,B,O,HD,SET,MIST,SMALL,HI; LAND=l; SEASON=s; e='' if s=='summer' else '-'+s; HI=HIS.get(l,{}); B=C.DATA+l+'-bowl'+e+'/raw/pics/'; O=C.DATA+l+'-'+s+'/out/'; HD=C.DATA+l+'-hi'+e+'/'; SET,MIST,SMALL=(LANDS[l][k] for k in('SET','MIST','SMALL'))
def rim(c,a,z=1.):   # the painter's light edge goes. Two points off, then every ring of the next twelve gets the colour balance of the leaves farther in; z: so many times larger than the concept
    from scipy import ndimage as N
    a=N.gaussian_filter(N.grey_erosion(a,size=(round(4*z)|1,)*2),.7); d=N.distance_transform_edt(a>.5); m=(d>12*z)&(d<=22*z)
    if m.sum()<500 or not (a<.5).any(): return c,a
    t=c[m].mean(0); q=np.clip(np.ceil(d/z),0,13).astype(int); n=np.bincount(q.ravel(),minlength=14); g=np.ones((14,3),np.float32)
    for i in range(3): v=np.bincount(q.ravel(),c[...,i].ravel(),minlength=14)/np.maximum(n,1); g[:13,i]=np.minimum(1,t[i]/np.maximum(v[:13],.01))
    g[0]=g[1]; return c*g[q],a
RAW=False
NOW={'summer':'in summer','autumn':'in late autumn','winter':'in winter','spring':'in early spring'}
SEEN={'forest':{'autumn':' It is late autumn: gold, amber, orange and russet crowns, some bare ones of fine twigs.','winter':' It is winter: bare crowns, each a soft round tuft of fine grey-brown twigs with snow on it, snow between them.','spring':' It is early spring: airy crowns of small fresh leaves, some still bare, a few in white blossom.'},
'jungle':{'autumn':' It is the late rainy season: green, with some thin, yellowed or rusty crowns.','winter':' It is a short cold winter: green, with a thin dusting of snow on the tops, and some bare grey-brown crowns.','spring':' It is spring: bright light green new leaves between the old dark ones, a few crowns with small white blossom.'},
'riverlands':{'autumn':' It is late autumn: golden and russet crowns, dull olive grass.','winter':' It is a cold winter without snow: bare crowns of fine grey-brown twigs, withered straw-brown grass, a little white frost on the tips, no snow.','spring':' It is early spring: fresh light green, with white and pale pink blossom.'}}
TONE={}   # red, green, blue of the leaves, contrast, light: every layer richer than the one behind it (the designer: the layer before the mountains was "more subdued than the hills itself")
GREEN={'bowl':np.array([1.3,1,.74],np.float32)}   # it was painted too blue; the air is the game's
def tone(c,a,t):
    from scipy import ndimage as N
    r,g,b,k,l=t[:5]; leaf=((c[...,1]>c[...,0]*.98)&(c[...,1]>c[...,2]*(t[5] if len(t)>5 else 1.02))).astype(np.float32); leaf=N.gaussian_filter(leaf,2)[...,None]; w=np.maximum(N.gaussian_filter(a,30),.02); m=np.dstack([N.gaussian_filter(c[...,i]*a,30)/w for i in range(3)]); q=(m+(c-m)*k)*l*np.array([r,g,b],np.float32); return (c*(1-leaf)+q*leaf).clip(0,1)
def deep(c,r):   # Riverlands' far hills behind the game's air: painted in the concept's colours they came out as pale as snow ("there shouldnt be an ICE mountain there"), so they are laid deeper, most at the top. r: each line's row in the painting
    v=np.clip((r-430)/260,0,1)[:,None,None]; q=c*(np.array([.46,.72,.84],np.float32)*(1-v)+v); return q.clip(0,1)
def load(k):
    c,a=join.split(B+k+'.png',*Image.open(B+k+'.png').size); c,a=rim(c,a)
    if (LAND,k) in TONE: c=tone(c,a,TONE[LAND,k])
    if (LAND,k)==('riverlands','back') and not RAW: c=deep(c,np.arange(len(c)))
    return (np.dstack([c*(GREEN.get(k,1) if LAND=='forest' and SEASON in('summer','spring') else 1),a]).clip(0,1)*255).round().astype('uint8')
# ---- full size: each layer's part that can ever be seen (measured over all places of the camera) painted again in pieces, panorama-all/forest-hi
#         rows of the picture, width of a piece, columns, rows of pieces, the size of things
HIS={}; HIS['forest']={'back':(40,443,806,3,1,"The mountains are many kilometres away, and the woods at their feet are a soft fleece of tiny crowns."),
'bowl':(105,425,640,3,1,"The valley is kilometres away: each tree's crown is a small soft dot of leaves, and thousands of them lie side by side like a fleece."),
'r3':(205,561,640,3,2,"The ridge is far away: each tree's crown is a small round tuft, about a twentieth of this picture's height."),
'r2':(210,604,560,4,2,"Each tree's crown is a round tuft, about an eighth of this picture's height, made of soft small clumps of leaves."),
'r1':(295,741,540,4,2,"Each tree's crown is about a quarter of this picture's height, made of soft clumps of small leaves; no single leaf can be told apart."),
'woods':(435,941,560,4,2,"A whole tree is about two thirds of this picture's height; a grown person beside it would be a tenth of the picture's height (there is none; paint none). Leaves are far too small to be told apart: crowns are masses of soft small clumps, ferns and bushes at the trunks are fine and low.")}
J_=" Nobody can tell what kind of tree it is: no palm star, no fern, no large leaf, no trunk. The canopy is uneven and alive, thousands of tiny crowns of many greens with deep green folds, and it never repeats."   # the designer: "you should NOT be able to tell its palm tree esp the ones on the hills, they are VERY FAR"
HIS['jungle']={'back':(40,546,860,3,2,"The mountains are many kilometres away: the woods on them are a soft fleece of tiny crowns, each about a ninetieth of this picture's height, the rock faces large calm planes of light and shade, the waterfall thin and white."+J_),
'far':(190,505,640,3,1,"These hills are kilometres away: each crown is a dot, about a sixtieth of this picture's height."+J_),
'zig':(195,615,640,3,2,"The hill is kilometres away: each crown is a dot, about a fiftieth of this picture's height. Old stone, where there is some, is drawn clean and clear, and is huge beside the trees."+J_),
'river':(352,722,640,3,2,"The valley is far below and far away: each crown is a small tuft, about a fortieth of this picture's height. Water, where there is some, is clear turquoise and lies flat, with pale sand at its edges."+J_),
'ridge-b':(418,725,640,3,1,"The ridge is far off: each crown is a small tuft, about a twenty-fifth of this picture's height, all of one size."+J_),
'ridge':(404,834,860,3,1,"Each plant is small, about a sixteenth of this picture's height, all of one size, in clear simple shapes; only here and there a palm top can just be told."),
'near':(456,941,640,3,2,"Ferns, fan palms, banana leaves and flowers, low and some steps away: a large leaf is about a sixth of this picture's height. Single leaves can be seen, in clear clean shapes, never as a mass of tiny strokes.")}
HIS['riverlands']={'back':(330,760,860,3,1,"These are soft, rounded, wooded hills many kilometres away, one range behind the other, each bluer and paler than the one before it: the woods on them are a faint, soft fleece, never single trees with leaves. Mild summer country: no snow, no ice, no rock, no peaks."),
'falls':(6,450,640,4,2,"It is far away, across a wide river. The waterfall, where there is some of it, is drawn with long, fine, shining threads of falling water, brighter and darker ones side by side, and soft spray at its foot, never as one flat white strip. The rock is warm and sunlit, in clear faces with ledges; trees on it are dots, about a fortieth of this picture's height, hanging green like moss."),
'slope':(560,942,764,3,1,"It is our own flowery river bank, a few steps away: grass and flowers in clear clean shapes, each flower drawn properly, never as a mass of tiny strokes.")}
WATER="It is the open surface of a wide, calm river, seen from a low hill. Far out the glints are hair-thin level lines, nearer they are wider, soft, flat ripples; each is drawn in its natural proportion, level and calm. Where sand and pebbles shine through, each pebble is a whole, flat oval. Only water: no plant, no leaf, no rock above it."
WORD={'forest':'the wide forest land','jungle':'the jungle land','riverlands':'the river land'}
def tiles(k): r0,r1,cw,nx,ny,_=HI[k]; w=1671; ch=cw//2; return [(f'{k}-{i}-{j}',round(i*(w-cw)/max(1,nx-1)),r0+round(j*(r1-r0-ch)/max(1,ny-1)),cw) for i in range(nx) for j in range(ny)]
SHOAL=(462,378.,1286/1672)   # the painting of the river (shoal.png) as seen from the Gate: its far edge's row, where that lies on the screen, points of the screen for one of its own
SHOALS=[(f'shoal-{i}',round(i*(1672-640)/3),447) for i in range(4)]
def watercut():
    im=Image.open(B+'shoal.png').convert('RGB').resize((1672,941)); out=[]
    for n,x,y in SHOALS:
        im.crop((x,y,x+640,y+320)).resize((1774,887),Image.BICUBIC).save(HD+f'ask/{n}.png'); out.append(n)
        open(HD+f'prompts/{n}.txt','w').write("""The attached picture is a piece of our own painting, the river of the river land of our own side-on fantasy game, in summer, seen from a low hill and enlarged so much that it is blurred.

Paint the same piece again as a sharp full-size final. Keep the layout exactly: the level far edge at the same height, the same bands of colour from deep blue to turquoise to golden shallows, the same net of light, every stone, the lace of foam, sand and grass in the same place, at the same size, in the same colours, in the same even daylight. What is cut off by the picture's edge stays cut off there. The flat magenta stays flat magenta.

The water is the beauty of this land: clear, deep and alive. Far out it has fine level ripples with small soft sparkles; nearer the net of light on the bottom is drawn with thin, soft, flowing lines in natural proportions, with pebbles shining through. It lies behind brightly painted rooms, so it stays calm: soft contrast, no hard stripes. No plants in the water, no reflections of hills, no people, no animals, no text. Add nothing else.""")
    return out
def river(rows,x,w):   # the painting, sharp, turned from what the Gate sees into the ground's own rows: every ripple keeps its true shape on the screen
    from scipy import ndimage as N
    r0,y0,s=SHOAL; a=np.asarray(Image.open(B+'shoal.png').convert('RGB').resize((1672,941)),np.float32)/255; z=1774/640; top_=447
    big=np.asarray(Image.fromarray((a[top_:]*255).astype('uint8')).resize((round(1672*z),round((941-top_)*z)),Image.BICUBIC),np.float32)/255
    if all(os.path.exists(HD+f'raw/pics/{n}.png') for n,_,_ in SHOALS):
        o=np.zeros((887,big.shape[1],3),np.float32); n_=np.zeros((887,big.shape[1],1),np.float32)
        for i,(n,px,py) in enumerate(SHOALS):
            c=np.asarray(Image.open(HD+f'raw/pics/{n}.png').convert('RGB').resize((1774,887)),np.float32)/255; e=round(px*z); e=min(e,big.shape[1]-1774); c=c+N.gaussian_filter(big[:887,e:e+1774]-c,(40,90,0)); lap=round((640-344)*z); v=np.ones(1774,np.float32); t=np.linspace(0,1,lap); t=t*t*(3-2*t)
            if i: v[:lap]=t
            if i<3: v[-lap:]=t[::-1]
            v=v[None,:,None]+1e-4; o[:,e:e+1774]+=c*v; n_[:,e:e+1774]+=v
        f=np.clip((887-np.arange(887))/90,0,1)[:,None,None]; big[:887]=o/n_*f+big[:887]*(1-f); print('the river: sharp')
    q=2.2; W=round(w*q); R=np.arange(rows['sea'][0],777,1/q); F=np.array([see.share(rows,r) for r in R]); Y=np.array([P(0,r-47,f)[1] for r,f in zip(R,F)]); A=np.arange(W)/q+x; out=np.zeros((len(R),W,4),np.float32)
    py=np.maximum(r0+3.5,(Y-y0)/s+r0); u=(960+np.array([sc(f) for f in F])[:,None]*(A[None]-836)-960)/s+836; u=np.abs((u+1672)%3344-1672); u=np.minimum(u,1671)   # beyond its sides the painting goes on mirrored
    for i in range(3): out[...,i]=N.map_coordinates(big[...,i],[np.broadcast_to(((py-top_)*z)[:,None],u.shape),u*z],order=1,mode='nearest')
    t=np.clip((Y-y0)/58,0,1); out[...,3]=(t*t*(3-2*t))[:,None]; L=[]   # its far edge fades in over the far shore's own painted water, so that the coast and what it mirrors are seen
    out=(out.clip(0,1)*255).round().astype('uint8')
    for i,tx in enumerate(range(0,W,2048)): t=out[:,tx:tx+2054].copy(); t[t[:,0,3]<255,2048:,3]=0; Image.fromarray(t,'RGBA').save(O+f'river-{i}.webp',quality=90,method=4); L.append({'f':f'river-{i}.webp','at':[round(x+tx/q,3),round(R[0]-47,3)],'size':[round(t.shape[1]/q,3),round(len(R)/q,3)]})
    # (the strip that overlaps the next piece only where the water is solid: two half-clear ones over each other made a dark mark)
    print('the river: rows',round(R[0]),'to 777, its far edge at',round(Y[0]),'on the screen'); return L
def cut():
    global RAW; RAW=True   # the pieces are painted from the painting as it is; deep() comes after
    for d in('ask','prompts','raw/pics','raw/logs','out'): os.makedirs(HD+d,exist_ok=True)
    todo=[]
    if LAND=='riverlands': todo+=watercut()
    for k in HI:
        im=Image.fromarray(load(k),'RGBA')
        for n,x,y,cw in tiles(k):
            c=im.crop((x,y,x+cw,y+cw//2)); 
            if (np.asarray(c)[...,3]>60).mean()<.02: continue
            q=Image.new('RGBA',c.size,(255,0,255,255)); q.alpha_composite(c); q.convert('RGB').resize((1774,887),Image.BICUBIC).save(HD+f'ask/{n}.png'); todo.append(n)
            open(HD+f'prompts/{n}.txt','w').write(f"""The attached picture is a piece of our own painting, one layer of {WORD[LAND]} of our own side-on fantasy game, {NOW[SEASON]}, enlarged so much that it is blurred.

Paint the same piece again as a sharp full-size final. Keep the layout exactly: every crown, trunk, stone, river, fold, slope and peak in the same place, at the same size, in the same colours, in the same even daylight. What is cut off by the picture's edge stays cut off there. The flat magenta, where there is some, stays flat magenta.

It lies behind brightly painted rooms, so it must be calm: clear simple shapes, soft contrast, clear air. {HI[k][5] if SEASON=='summer' else HI[k][5].replace('Mild summer country: ','')+SEEN[LAND][SEASON]} {'The crowns along the upper line are as deep and green as those below them,' if SEASON=='summer' else 'The crowns along the upper line have the same colours as those below them,'} with natural leafy edges against the magenta: no light rim, no white edge, no outline, no fringe of another colour. No mist, no path, no clearing. Add nothing else.""")
    if LAND=='riverlands' and SEASON!='summer':   # the river and the blue hills far away are the same all year
        for n in[n for n in todo if n.startswith(('shoal-','back-'))]:
            t=HD+f'raw/pics/{n}.png'; os.path.exists(t) or os.link(C.DATA+f'riverlands-hi/raw/pics/{n}.png',t)
    open(HD+'todo.txt','w').write('\n'.join(todo)+'\n'); print(len(todo),'pictures')
def whole(path,c,al):   # what was cut out INSIDE the land (purple lupins read as background) comes back as it was painted: background is only what hangs together with the picture's upper edge or is pure magenta
    from scipy import ndimage as N
    a=np.asarray(Image.open(path).convert('RGB').resize((al.shape[1],al.shape[0])),np.float32)/255; pure=(a[...,0]>.85)&(a[...,2]>.85)&(a[...,1]<.2); L,_=N.label(al<.6); up=np.unique(L[0]); size=np.bincount(L.ravel()); real=np.bincount(L.ravel(),pure.ravel())/np.maximum(size,1)
    bg=(L>0)&(np.isin(L,up[up>0])|(real[L]>.6)); m=np.clip(N.gaussian_filter(N.binary_dilation(bg,iterations=14).astype(np.float32),2),0,1); return c*m[...,None]+a*(1-m[...,None]),np.maximum(al,1-m)
def hi(k,x,y,u,f):   # a layer from its large pieces: [{f,at,size,share}], below them the small picture; None while pieces are missing
    if k not in HI: return None
    T=[t for t in tiles(k) if os.path.exists(HD+f'ask/{t[0]}.png')]
    if not T or not all(join.pic(HD+'raw/pics/'+t[0]) for t in T): return None
    import functools; r0,r1,cw=HI[k][:3]; z=1774/cw; s=join.Job.__new__(join.Job); s.D=HD; s.notes=[]; s.piece=functools.lru_cache(maxsize=10)((lambda id:whole(join.pic(HD+'raw/pics/'+id),*s._piece(id))) if LAND=='riverlands' and k=='slope' else s._piece); w=round(1671*z); h=round((r1-r0)*z); o=np.zeros((h,w,4),np.float32)
    for g,tx,ty,tw,th in s.block([{'id':n,'x':a,'y':b} for n,a,b,_ in T],w,h,lambda p:(p['x']*z,(p['y']-r0)*z),None,k): o[ty:ty+th,tx:tx+tw]=np.asarray(Image.open(HD+'out/'+g).convert('RGBA'),np.float32)/255
    c,a=rim(o[...,:3],o[...,3],z); c=deep(c,np.arange(h)/z+r0) if (LAND,k)==('riverlands','back') else c; o=(np.dstack([c,a]).clip(0,1)*255).round().astype('uint8'); L=[]
    low=load(k)[r1-3:]
    if len(low)>8: Image.fromarray(low,'RGBA').save(O+f'n-{k}-low.webp',quality=90); L.append({'f':f'n-{k}-low.webp','at':[x,y+(r1-3)*u],'size':[low.shape[1]*u,low.shape[0]*u],'share':f})
    for i,tx in enumerate(range(0,w,2048)):
        t=o[:,tx:tx+2054]; Image.fromarray(t,'RGBA').save(O+f'n-{k}-{i}.webp',quality=90,method=4); L.append({'f':f'n-{k}-{i}.webp','at':[x+tx/z*u,y+r0*u],'size':[t.shape[1]/z*u,h/z*u],'share':f})
    return L
def top(a): return np.array([(a[:,x,3]>128).argmax() if (a[:,x,3]>128).any() else a.shape[0] for x in range(0,a.shape[1],8)])
def go(keep=False):   # keep: the near ground as join.py has just joined it from its large pieces
    R=json.load(open(O+'near.json')); L=[]
    for k,(r,px,b,f,m) in SET.items():
        a=load(k); t=top(a)
        r=int(r*a.shape[0]) if 0<r<1 else int(np.median(t[len(t)//4:-len(t)//4])) if k!='back' else int(np.percentile(t,10)); h,w=a.shape[:2]; j=b*1672/w; y=(px-P(0,0,f)[1])/sc(f)-r*j; Image.fromarray(a,'RGBA').save(O+f'n-{k}.webp',quality=92,method=4); x=836-w*j/2+LANDS[LAND].get('ASIDE',{}).get(k,0)
        print(k,a.shape,'upper edge rows',t.min(),int(np.median(t)),t.max(),'solid at the bottom',round(float((a[-3:,:,3]>200).mean()),2),'at',round(x),round(y),'size',round(w*j),round(h*j)); W=[{'f':f'n-{k}.webp','at':[round(x,2),round(y,2)],'size':[round(w*j,2),round(h*j,2)],'share':f}]
        whole={'at':W[0]['at'],'size':W[0]['size'],'m':m}   # the layer's painting as one: moves.py places what moves on it
        W=hi(k,x,y,j,f) or W
        if m:
            for p in W[:]:
                g=p['f'].replace('.webp','-m.webp'); Image.open(O+p['f']).transpose(Image.FLIP_LEFT_RIGHT).save(O+g,quality=90,method=4); q=p['at'][0]+p['size'][0]
                W+=[{**p,'f':g,'at':[2*e-q,p['at'][1]]} for e in(x+1,x+w*j-1)]   # mirrored about the layer's left and right end, two units over each other: pictures that only touch leave a hairline
        for p in W: p['at']=[round(v,3) for v in p['at']]; p['size']=[round(v,3) for v in p['size']]
        n,e,o=MIST[k]; L+=[{'name':'close' if k in('woods','bank','near','slope') else 'far' if k=='back' else 'middle','share':f,'under':None,'whole':whole,'pieces':W},{'name':'mist','share':f,'foot':round(y+n*j),'high':e,'thick':o}]
    if LANDS[LAND].get('COUNTRY'): L=country(L)
    if keep: L.append(next(l for l in R['layers'] if l['name']=='front'))
    else: f=C.front(LAND,SEASON,C.table()['lands'][LAND]); q=1440; f.crop((0,0,3840,q)).save(O+'front-bowl.webp',quality=92,method=4); L.append({'name':'front','share':1,'pieces':[{'f':'front-bowl.webp','at':[-325,-47],'size':[2332,round(q/C.K,3)],'share':1}]})
    L.append(next(l for l in R['layers'] if l['name']=='deep')); R['layers']=L
    R['look']['air']=AIR; json.dump(R,open(O+'near.json','w')); return 'the bowl: '+', '.join(k for k in SET if not os.path.exists(O+f'n-{k}-0.webp'))+' still small'
def country(L):   # a layer that has no end, the Plains way (the designer: "the 2nd last should be an infinite with stand ins like in plains"): its bare country is a ground whose rows move from the horizon's factor to the front's, and what stands on it are pictures of their own, each at its foot's row
    from scipy import ndimage as N
    k,px,b,bd,f0,more=LANDS[LAND]['COUNTRY']; g=load('ground'); t=top(g); h0=float(np.median(t)); H,W=g.shape[:2]; jx=b*1672/W; j=bd*1672/W; y=(px-P(0,0,f0)[1])/sc(f0)-h0*j; x=836-W*jx/2
    print('ground horizon row',round(h0),'level within',int(np.percentile(t,95)-np.percentile(t,5)),'page row',round(y+47+h0*j)); rows={'sea':[round(y+47+h0*j,1),more[-1][0]],'bend':[[round(y+47+h0*j,1),f0],*map(list,more)]}; Image.fromarray(g,'RGBA').resize((3548,round(3548*H/W)),Image.LANCZOS).save(O+'country.webp',quality=92,method=4)
    c,a=join.split(B+'stand.png',W,H) if os.path.exists(B+'stand.png') else (g[...,:3]/255.,np.zeros((H,W),np.float32)); M,n=N.label(N.binary_dilation(a>.35,np.ones((3,3)))); S=[]; A=np.dstack([c,a]); gc=g[...,:3].astype(int); wet=(gc[...,2]>gc[...,0]+18)&(gc[...,2]>gc[...,1]-6)
    for i,sl in enumerate(N.find_objects(M),1):
        q=A[sl].copy(); q[...,3]*=M[sl]==i; m=q[...,3]>.3
        if m.sum()<40: continue
        y1=sl[0].start+int(np.where(m.any(1))[0][-1])+1; im=Image.fromarray((q.clip(0,1)*255).round().astype('uint8'),'RGBA'); im=im.resize((im.width*2,im.height*2),Image.LANCZOS); fx=sl[1].start+np.where(m[max(0,len(m)-4):].any(0))[0]; w=wet[min(H-1,y1-1),fx.clip(0,W-1)].mean(); row=max(y1,h0+2)*j+y+47
        im.save(O+f'on-{i}.webp',quality=92,method=4); S.append({'f':f'on-{i}.webp','s':[0,0,im.width,im.height],'at':[round(x+(sl[1].start+im.width/4)*jx-im.width/4*j,3),round(y+y1*j-im.height/2*j,3)],'size':[round(im.width/2*j,3),round(im.height/2*j,3)],'row':round(row,1),'wet':round(float(w),2)})
    big=''; moved=[]   # a ground painted anew has its water elsewhere: what stands in it goes to the nearest dry place, not the bridge (the one that is grey stone)
    def under_(p,dx=0,dr=0): r=int((p['row']+dr-y-47)/j); q0=(p['at'][0]+dx-x)/jx; q1=q0+p['size'][0]/jx; d=(q1-q0)*.12; q=wet[max(0,r-4):r+1,int(max(0,q0+d)):int(max(1,min(W,q1-d)))]; return float(q.mean()) if q.size else 1.
    for p in S[:]:
        im=np.asarray(Image.open(O+p['f'])).astype(int); m=im[...,3]>200; c_=im[m][:,:3].mean(0); stone=p['size'][0]>150 and c_.max()-c_.min()<45
        if 'BRIDGE' in LANDS[LAND] and p['size'][0]/j>500:   # the bridge: where the new ground lets it cross from bank to bank (searched: both ends dry, the middle wet)
            big=p['f']; z,bx,br=LANDS[LAND]['BRIDGE']; w,h=(v*z for v in p['size']); p.update(at=[round(x+bx*j,3),round(y+br*j-h,3)],size=[round(w,3),round(h,3)],row=round(br*j+y+47,1)); print('the bridge',p); continue
        if stone: continue   # rocks may lie in the water
        if under_(p)<.12: continue
        T=sorted((abs(dx)+5*abs(dr),dx,dr) for dx in range(-260,261,6) for dr in range(-24,25,4)); t=next((t for t in T if p['row']+t[2]>rows['sea'][0]+3 and under_(p,t[1],t[2])<.05),None)
        if not t: S.remove(p); moved.append('gone'); continue
        p['at']=[round(p['at'][0]+t[1],3),round(p['at'][1]+t[2],3)]; p['row']=round(p['row']+t[2],1); moved.append(abs(t[1]))
    print('moved to dry land',moved)
    N_=[]   # far things are small (the designer: "rmb they are FAR"): none higher on the screen than a third of its foot's way down from the horizon; a wood that shrinks is several small ones over the same stretch
    for p in S:
        f=see.share(rows,p['row']); yy=P(0,p['row']-47,f)[1]; z=min(1,(.33*(yy-px)+10)/(p['size'][1]*sc(f)))
        if p['size'][0]/j>220 and p['f']==big or z>=1: N_.append(p); continue
        w,h=(v*z for v in p['size']); n=max(1,min(5,round(.8/z))); x0,w0=p['at'][0],p['size'][0]; foot=p['at'][1]+p['size'][1]
        for i in range(n):
            dr=((i*7)%5-2)*1.6*j if n>1 else 0; c={**p,'at':[round(x0+(w0-w)*((i+.5)/n if n>1 else .5)+((i*5)%3-1)*w*.15,3),round(foot+dr-h,3)],'size':[round(w,3),round(h,3)],'row':round(p['row']+dr,1)}
            if c['row']>rows['sea'][0]+2 and (n==1 or under_(c)<.2): N_.append(c)
    print(len(S),'things are now',len(N_)); S=N_
    S.sort(key=lambda p:p['row']); print(len(S),'things stand on it, feet in water:',[(p['f'],round(p['at'][0]),p['row'],p['wet']) for p in S if p['wet']>.5]); [p.pop('wet') for p in S]
    water=river(rows,x,W*jx) if LAND=='riverlands' else []
    extra=[]
    if 'SHORE' in LANDS[LAND]:
        e,py,bx,by,u0,u1=LANDS[LAND]['SHORE']; q=load('shore'); h,w=q.shape[:2]; v=np.clip((np.arange(h)/h-u0)/(u1-u0),0,1); q=q.copy(); q[...,3]=(q[...,3]*(v*v*(3-2*v))[:,None]).round().astype('uint8'); g_=q[int(h*.8):]; q=np.concatenate([q,g_[::-1],g_,g_[::-1],g_],0)   # its grass goes on down under the slope
        r=np.arange(rows['sea'][0],777,.5); edge=float(r[np.argmin([abs(P(0,v_-47,see.share(rows,v_))[1]-py) for v_ in r])]); sx=bx*1672/w; sy=by*1672/w; X=836-w*sx/2; Y=edge-47-e*h*sy; im=Image.fromarray(q,'RGBA'); im.save(O+'shore.webp',quality=92,method=4); im.transpose(Image.FLIP_LEFT_RIGHT).save(O+'shore-m.webp',quality=92,method=4)
        extra=[{'f':n_,'at':[round(X+d*w*sx,3),round(Y,3)],'size':[round(w*sx,3),round(len(q)*sy,3)]} for n_,d in(('shore.webp',0),('shore-m.webp',-1),('shore-m.webp',1))]; print('the shore: page rows',round(Y+47+u0*h*sy),round(edge),round(Y+47+len(q)*sy))
    i=next(i for i,l in enumerate(L) if l.get('pieces') and l['pieces'][0]['f'].startswith(f'n-{k}')); L[i:i+1]=[{'name':'ground','rows':rows,'pieces':([] if water else [{'f':'country.webp','at':[round(x,3),round(y,3)],'size':[round(W*jx,3),round(H*j,3)]}])+[*water,*extra]},{'name':'standing','pieces':S}]
    return L
def unpink(c,a,px=12):   # the background's magenta that hung in the leaves along the edge: they take the green of the leaves beside them; blue and violet blossom stays
    from scipy import ndimage as N
    r,g,b=c[...,0],c[...,1],c[...,2]; near=N.distance_transform_edt(a>.05)<=px; near&=N.maximum_filter((a<.05).astype('uint8'),2*px+1)>0
    pink=np.clip((r-g*.98)/.10,0,1)*np.clip((b-g*.52)/.12,0,1)*(b<r*1.2)*near*np.clip((.97-c.min(2))/.2,0,1); green=(g>r*1.02)&(g>b*1.25)&(a>.6); sg=9 if px<30 else 40; w=N.gaussian_filter(green.astype(np.float32),sg)+1e-4; q=np.stack([N.gaussian_filter(c[...,i]*green,sg)/w for i in range(3)],2); l=c@np.array([.3,.59,.11],np.float32); q=q*(l/np.maximum(q@np.array([.3,.59,.11],np.float32),.05))[...,None].clip(.5,1.5); m=(N.gaussian_filter(pink.astype(np.float32),.7)*np.clip(w*20,0,1))[...,None]; return (c*(1-m)+q*m).clip(0,1).astype(np.float32)
def ease(o,z,seam=1160,far=1900,base=1236):   # the hill before the fort comes down to the low ground beside it: it was simply torn off there (the designer: "a weird cut off purple land on both left and right"). o: the front, seen from the left (a view, changed in place); z: the side picture's columns
    side=float(np.median([(z[900:base,x,3]>128).argmax()+900 for x in range(1190,1240)])); c=1440; n=c-1140; o[:base,1140:c]=o[:base,c:c+n][:,::-1]; old=o[:base].copy()
    from scipy import ndimage as N
    T=np.array([base-int((old[::-1,x,3]<128).argmax()) for x in range(1140,far)],np.float32); T=N.gaussian_filter1d(T,12)
    for x in range(1140,far):
        v=min(1,max(0,(x-seam-60)/(far-seam-60))); v=v*v*v*(v*(6*v-15)+10); top=T[x-1140]; new=side*(1-v)+top*v; y=np.arange(base); r=base-(base-y)*(base-top)/max(4,base-new); q=np.clip(r,0,base-1); a=np.floor(q).astype(int); f=(q-a)[:,None]; b=np.minimum(a+1,base-1); o[:base,x]=(old[a,x]*(1-f)+old[b,x]*f)*(r>=0)[:,None]
    print('the hill comes down from',round(float(T[40])),'to',round(side))
def wood(f):   # the two side pictures in place of the old tall trees, on the same ground: smaller, and a mirrored copy of the dense half fills the outer side
    o=np.asarray(f,np.float32).copy(); o[...,:3]*=o[...,3:]/255; w=o.shape[1]; n=round(1254*SMALL); line=1187
    for k,x0 in(('Ls',0),('Rs',w-1254)):
        c,a=join.split(B+k+'.png',1254,1254); c=unpink(c,a) if LAND=='riverlands' else c; q=Image.fromarray((np.dstack([c*a[...,None],a]).clip(0,1)*255).round().astype('uint8'),'RGBA').resize((n,n),Image.LANCZOS); q=np.asarray(q,np.float32)
        if k=='Rs': q=q[:,::-1]
        d=q[:,1:round(n*.62)]; k_=0
        while q.shape[1]<1254: q=np.concatenate([d[:,::-1] if k_%2==0 else d,q],1); k_+=1   # dense at the seam, thin towards the fort
        q=q[:,-1254:]
        if k=='Rs': q=q[:,::-1]
        t=o[:1330,x0:x0+1254]; i=np.arange(1254); v=np.clip((1244-i)/90,0,1) if k=='Ls' else np.clip((i-10)/90,0,1); m=(v*v*(3-2*v))[None,:,None]
        y0=60+line-round(line*SMALL); z=np.zeros_like(t); e=min(1330,y0+n); z[y0:e]=q[:e-y0]; y=np.clip((e-4-np.arange(1330))/24,0,1)[:,None,None]; z=z*y+t*(1-y)
        if LAND=='riverlands': ease(o if k=='Ls' else o[:,::-1],z if k=='Ls' else z[:,::-1])
        o[:1330,x0:x0+1254]=t*(1-m)+z*m
    if LAND!='forest':   # what was left of an old tall tree beyond the seam, a crown without a foot (the designer: "a ghost palm tree on the left")
        for x0,x1 in((1144,1420),(w-1420,w-1144)): o[:1120,x0:x1]=0
    if LAND=='riverlands':   # a hairline of the old, higher ground hung in the air over the lowered hill
        for x in range(1196,w-1196): n_=int((o[1236::-1,x,3]<110).argmax()); o[:max(0,1236-n_-3),x]=0
    o[...,:3]/=np.maximum(o[...,3:]/255,1/255); return Image.fromarray(o.clip(0,255).round().astype('uint8'),'RGBA')
if __name__=='__main__':
    SE=next((a for a in sys.argv[2:] if a in NOW),'summer'); use(sys.argv[1],SE)
    if 'cut' in sys.argv[2:]: cut()
    else:
        import moves; print(go(any(p['f']=='front-rest.webp' for l in json.load(open(O+'near.json'))['layers'] if l['name']=='front' for p in l['pieces'])))   # a front that join.py has made sharp stays
        print(moves.go(sys.argv[1]+'-'+SE))
