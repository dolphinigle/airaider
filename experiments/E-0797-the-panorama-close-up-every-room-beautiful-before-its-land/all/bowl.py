"""python3 bowl.py LAND [cut]: the Forest and the Jungle in summer. The Forest is a hilltop over one broad wooded bowl (the designer, 2 January 2027). Few layers, each painted as one picture from the chosen concept (panorama-all/forest-bowl): back (mountains), bowl (the valley), woods (the near belt), front (the fort's ground with small woods at both sides). The mist between them is the game's, not painted.
Each far layer: which of its rows lies at which height of the screen in the Gate view, its size and its factor; its place follows from the one formula."""
import json,sys,os,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import see,join,cut as C; from PIL import Image
G=(4000,-392,1.2); P,sc=see.place(*G)[:2]
#       SET: row of the picture (0: its middle crest; below 1: that part of its height), its height on the screen at the Gate, size, factor, mirrored copies at the sides; MIST: row, height, thickness; SMALL: the side woods' size
LANDS={'forest':{'SET':{'back':(150,145,1.45,.04,0),'bowl':(0,262,1.5,.09,0),'r3':(0,310,1.35,.16,1),'r2':(0,362,1.15,.25,1),'r1':(0,425,1.0,.36,1),'woods':(0,480,.78,.5,1)},
'MIST':{'back':(330,150,.5),'bowl':(420,170,.4),'r3':(480,120,.35),'r2':(560,110,.3),'r1':(640,100,.3),'woods':(760,90,.3)},'SMALL':.58},
'jungle':{'SET':{'back':(.25,238,1.0,.04,1),'far':(.23,292,1.1,.07,1),'zig':(.38,324,1.1,.11,1),'river':(.39,362,1.05,.17,1),'ridge-b':(.46,404,.9,.25,1),'ridge':(.45,452,.62,.35,1),'near':(.56,505,.75,.5,1)},   # from the original concept picture (the designer: "original concept art is best"; the third layer "split to multiple layers"); the first number is a height in the picture
'MIST':{'back':(330,150,.35),'far':(380,110,.3),'zig':(430,110,.25),'river':(480,100,.2),'ridge-b':(560,90,.2),'ridge':(620,80,.2),'near':(740,80,.2)},'ASIDE':{'zig':-150,'river':-120,'back':-60},'SMALL':.45},   # ASIDE: a layer moved along, so that the ziggurat stands in the Gate view
'riverlands':{'SET':{'back':(.105,66,.95,.006,1),'falls':(.43,372,.81,.016,1),'ground':(.33,366,1.45,.016,0),'slope':(.68,572,.65,.45,1)},   # one leap into the river (riverlands-concept t1, chosen 2 January; the delta before it: raw/old/delta, its numbers in git)
'MIST':{'back':(230,90,.35),'falls':(400,40,.2),'ground':(330,90,.25),'slope':(720,70,.2)},
'SHORE':(.69,520,.38,.13,.20,.60),'LILIES':[(-760,486,0,190,0),(-560,462,3,118,1),(-430,498,5,88,0),(-120,440,4,84,0),(40,452,2,112,1),(170,470,0,158,1),(330,488,6,76,0),(420,462,7,58,1),(820,478,3,128,0),(930,494,1,188,0),(1120,470,5,78,1),(1560,452,2,104,0),(1700,474,1,172,1),(1880,490,4,120,0),(2040,462,7,60,0),(2420,484,0,186,1),(2640,464,3,112,0),(2760,492,6,80,1)],   # the clear shallows at our bank lie IN that ground and stretch with it (the designer: "probably stretch like plains"): the water's edge in the picture, its height on the screen at the Gate, size across and down, see-through at the one height of the picture and whole at the other
'COUNTRY':('ground',366,1.45,1.0,.016,((690,.5),(777,.6))),   # its layer, the horizon's height on the screen at the Gate, its size across and down (a plain may lie flatter than painted; what stands on it keeps its shape), the horizon's factor, page rows and their factors
'SMALL':.45}}
AIR=[[0,.26],[.04,.20],[.09,.13],[.16,.10],[.25,.07],[.36,.05],[.5,.03],[.62,.02]]   # lighter than elsewhere: the far forest must not go faint (the designer)
def use(l):
    global LAND,B,O,HD,SET,MIST,SMALL,HI; LAND=l; HI=HIS.get(l,{}); B=C.DATA+l+'-bowl/raw/pics/'; O=C.DATA+l+'-summer/out/'; HD=C.DATA+l+'-hi/'; SET,MIST,SMALL=(LANDS[l][k] for k in('SET','MIST','SMALL'))
def rim(c,a,z=1.):   # the painter's light edge goes. Two points off, then every ring of the next twelve gets the colour balance of the leaves farther in; z: so many times larger than the concept
    from scipy import ndimage as N
    a=N.gaussian_filter(N.grey_erosion(a,size=(round(4*z)|1,)*2),.7); d=N.distance_transform_edt(a>.5); m=(d>12*z)&(d<=22*z)
    if m.sum()<500 or not (a<.5).any(): return c,a
    t=c[m].mean(0); q=np.clip(np.ceil(d/z),0,13).astype(int); n=np.bincount(q.ravel(),minlength=14); g=np.ones((14,3),np.float32)
    for i in range(3): v=np.bincount(q.ravel(),c[...,i].ravel(),minlength=14)/np.maximum(n,1); g[:13,i]=np.minimum(1,t[i]/np.maximum(v[:13],.01))
    g[0]=g[1]; return c*g[q],a
TONE={}   # red, green, blue of the leaves, contrast, light: every layer richer than the one behind it (the designer: the layer before the mountains was "more subdued than the hills itself")
GREEN={'bowl':np.array([1.3,1,.74],np.float32)}   # it was painted too blue; the air is the game's
def tone(c,a,t):
    from scipy import ndimage as N
    r,g,b,k,l=t[:5]; leaf=((c[...,1]>c[...,0]*.98)&(c[...,1]>c[...,2]*(t[5] if len(t)>5 else 1.02))).astype(np.float32); leaf=N.gaussian_filter(leaf,2)[...,None]; w=np.maximum(N.gaussian_filter(a,30),.02); m=np.dstack([N.gaussian_filter(c[...,i]*a,30)/w for i in range(3)]); q=(m+(c-m)*k)*l*np.array([r,g,b],np.float32); return (c*(1-leaf)+q*leaf).clip(0,1)
def load(k):
    c,a=join.split(B+k+'.png',*Image.open(B+k+'.png').size); c,a=rim(c,a)
    if (LAND,k) in TONE: c=tone(c,a,TONE[LAND,k])
    return (np.dstack([c*(GREEN.get(k,1) if LAND=='forest' else 1),a]).clip(0,1)*255).round().astype('uint8')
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
HIS['riverlands']={'back':(90,520,860,3,1,"The mountains are many kilometres away: each peak is a clear, noble shape with sunlit faces, calm blue shadows and a little snow; the woods at their feet are a soft blue-green fleece."),
'falls':(6,450,640,4,2,"It is far away, across a wide river. The waterfall, where there is some of it, is drawn with long, fine, shining threads of falling water, brighter and darker ones side by side, and soft spray at its foot, never as one flat white strip. The rock is warm and sunlit, in clear faces with ledges; trees on it are dots, about a fortieth of this picture's height, hanging green like moss."),
'slope':(560,942,764,3,1,"It is our own flowery river bank, a few steps away: grass and flowers in clear clean shapes, each flower drawn properly, never as a mass of tiny strokes.")}
WATER="It is the open surface of a wide, calm river, seen from a low hill. Far out the glints are hair-thin level lines, nearer they are wider, soft, flat ripples; each is drawn in its natural proportion, level and calm. Where sand and pebbles shine through, each pebble is a whole, flat oval. Only water: no plant, no leaf, no rock above it."
WORD={'forest':'the wide forest land','jungle':'the jungle land','riverlands':'the river land'}
def tiles(k): r0,r1,cw,nx,ny,_=HI[k]; w=1671; ch=cw//2; return [(f'{k}-{i}-{j}',round(i*(w-cw)/max(1,nx-1)),r0+round(j*(r1-r0-ch)/max(1,ny-1)),cw) for i in range(nx) for j in range(ny)]
def waterplan():   # page place of the river's four large pieces: (id, x, y, width) in page points
    k,px,b,bd,f0,_=LANDS[LAND]['COUNTRY']; g=load('ground'); h0=float(np.median(top(g))); H,W=g.shape[:2]; jx=b*1672/W; j=bd*1672/W; y=(px-P(0,0,f0)[1])/sc(f0)-h0*j; x=836-W*jx/2; w=840; y0=y+h0*j-14
    return [(f'water-{i}',x+i*(W*jx-w)/3,y0,w) for i in range(4)],(x,y,jx,j,g)
def watercut():
    T,(x,y,jx,j,g)=waterplan(); im=Image.fromarray(g,'RGBA'); out=[]
    for n,a,b,w in T:
        c=im.transform((1774,887),Image.EXTENT,((a-x)/jx,(b-y)/j,(a+w-x)/jx,(b+w/2-y)/j),Image.BICUBIC); q=Image.new('RGBA',c.size,(255,0,255,255)); q.alpha_composite(c); q.convert('RGB').save(HD+f'ask/{n}.png'); out.append(n)
        open(HD+f'prompts/{n}.txt','w').write(f"""The attached picture is a piece of our own painting, the river in {WORD[LAND]} of our own side-on fantasy game, in summer, enlarged and stretched so much that it is blurred.

Paint the same piece again as a sharp full-size final: the same colours in the same places, the same light and dark patches, the same level far edge at the same height where there is one, the same even daylight. What is stretched in it is set right: {WATER}

It lies behind brightly painted rooms, so it must be calm: clear simple shapes, soft contrast. The flat magenta, where there is some, stays flat magenta, with a clean level edge: no light rim, no outline. No people, no animals, no text.
""")
    return out
def sharp_water(O):   # the river's large pieces joined to one picture, laid over the stretched one; its own ends and lower edge fade into it
    T,(x,y,jx,j,g)=waterplan()
    if not all(os.path.exists(HD+f'raw/pics/{t[0]}.png') for t in T): return []
    z=1774/T[0][3]; X0=T[0][1]; Y0=T[0][2]; w=round((T[-1][1]+T[-1][3]-X0)*z); h=887; o=np.zeros((h,w,3),np.float32); al=np.zeros((h,w),np.float32); n=np.zeros((h,w),np.float32); lap=round((T[0][3]-(T[1][1]-T[0][1]))*z)
    G=g.astype(np.float32); want=np.asarray(Image.fromarray(g,'RGBA').transform((w,h),Image.EXTENT,((X0-x)/jx,(Y0-y)/j,(X0+w/z-x)/jx,(Y0+h/z-y)/j),Image.BICUBIC),np.float32)[...,:3]/255
    from scipy import ndimage as N
    for i,(k,a,b,_) in enumerate(T):
        c,m=join.split(HD+f'raw/pics/{k}.png',1774,887); e=round((a-X0)*z); ww=min(1774,w-e); c=c[:,:ww]; m=m[:,:ww]; t=want[:,e:e+ww]; s=(12,90,0); ok=N.gaussian_filter((m>.5).astype(np.float32),(12,90))[...,None]+1e-3; d=N.gaussian_filter((t-c)*(m>.5)[...,None],s)/ok; c=np.clip(c+d,0,1)   # every piece in the light of the painting, so that they meet
        v=np.ones(ww,np.float32); r=np.linspace(0,1,lap); r=r*r*(3-2*r)
        if i: v[:lap]=r
        if i<len(T)-1: v[-lap:]=np.minimum(v[-lap:],r[::-1])
        q=v[None]*np.ones((h,1),np.float32); o[:,e:e+ww]+=c*(q*(m>.02))[...,None]; al[:,e:e+ww]+=m*q; n[:,e:e+ww]+=q*(m>.02)
    o/=np.maximum(n,1e-3)[...,None]; f=np.minimum(1,(h-1-np.arange(h))/120)[:,None]; out=(np.dstack([o,al*f]).clip(0,1)*255).round().astype('uint8'); L=[]
    for i,tx in enumerate(range(0,w,2048)): t=out[:,tx:tx+2054]; Image.fromarray(t,'RGBA').save(O+f'river-{i}.webp',quality=90,method=4); L.append({'f':f'river-{i}.webp','at':[round(X0+tx/z,3),round(Y0,3)],'size':[round(t.shape[1]/z,3),round(h/z,3)]})
    print('the river sharp',w,h); return L
def lilies(rows):   # water lilies are pictures of their own, flat on the water, never stretched with it: (page x at the Gate's screen, screen height at the Gate, group, width on the screen, mirrored)
    from scipy import ndimage as N
    c,a=join.split(B+'lilies.png',*Image.open(B+'lilies.png').size); M,n=N.label(N.binary_dilation(a>.35,np.ones((25,25)))); q=[]
    for i,sl in enumerate(N.find_objects(M),1):
        m=(M[sl]==i)*a[sl]
        if (m>.5).sum()<800: continue
        im=Image.fromarray((np.dstack([c[sl],m]).clip(0,1)*255).round().astype('uint8'),'RGBA'); q.append((sl[0].start,sl[1].start,im.crop(im.getbbox())))
    q.sort(key=lambda t:-t[2].width); print('lily groups',[t[2].size for t in q]); used={}; S=[]; rr=np.arange(rows['sea'][0]+2,777,.5); yy=np.array([P(0,v-47,see.share(rows,v))[1] for v in rr])
    for sx,sy,g,w,m in LANDS[LAND]['LILIES']:
        r=float(rr[np.argmin(abs(yy-sy))]); f=see.share(rows,r); px=(sx-P(0,0,f)[0])/sc(f); im=q[g%len(q)][2]; n_=f"lily-{g%len(q)}{'m' if m else ''}.webp"
        if n_ not in used: used[n_]=1; (im.transpose(Image.FLIP_LEFT_RIGHT) if m else im).save(O+n_,quality=92,method=4)
        W=w/sc(f); h=W*im.height/im.width; S.append({'f':n_,'s':[0,0,im.width,im.height],'at':[round(px-W/2,3),round(r-47-h*.8,3)],'size':[round(W,3),round(h,3)],'row':round(r,1)})
    return sorted(S,key=lambda p:p['row'])
def cut():
    for d in('ask','prompts','raw/pics','raw/logs','out'): os.makedirs(HD+d,exist_ok=True)
    todo=[]
    if LAND=='riverlands': todo+=watercut()
    for k in HI:
        im=Image.fromarray(load(k),'RGBA')
        for n,x,y,cw in tiles(k):
            c=im.crop((x,y,x+cw,y+cw//2)); 
            if (np.asarray(c)[...,3]>60).mean()<.02: continue
            q=Image.new('RGBA',c.size,(255,0,255,255)); q.alpha_composite(c); q.convert('RGB').resize((1774,887),Image.BICUBIC).save(HD+f'ask/{n}.png'); todo.append(n)
            open(HD+f'prompts/{n}.txt','w').write(f"""The attached picture is a piece of our own painting, one layer of {WORD[LAND]} of our own side-on fantasy game, in summer, enlarged so much that it is blurred.

Paint the same piece again as a sharp full-size final. Keep the layout exactly: every crown, trunk, stone, river, fold, slope and peak in the same place, at the same size, in the same colours, in the same even daylight. What is cut off by the picture's edge stays cut off there. The flat magenta, where there is some, stays flat magenta.

It lies behind brightly painted rooms, so it must be calm: clear simple shapes, soft contrast, clear air. {HI[k][5]} The crowns along the upper line are as deep and green as those below them, with natural leafy edges against the magenta: no light rim, no white edge, no outline, no fringe of another colour. No mist, no path, no clearing. Add nothing else.""")
    open(HD+'todo.txt','w').write('\n'.join(todo)+'\n'); print(len(todo),'pictures')
def hi(k,x,y,u,f):   # a layer from its large pieces: [{f,at,size,share}], below them the small picture; None while pieces are missing
    if k not in HI: return None
    T=[t for t in tiles(k) if os.path.exists(HD+f'ask/{t[0]}.png')]
    if not T or not all(join.pic(HD+'raw/pics/'+t[0]) for t in T): return None
    import functools; r0,r1,cw=HI[k][:3]; z=1774/cw; s=join.Job.__new__(join.Job); s.D=HD; s.notes=[]; s.piece=functools.lru_cache(maxsize=10)(s._piece); w=round(1671*z); h=round((r1-r0)*z); o=np.zeros((h,w,4),np.float32)
    for g,tx,ty,tw,th in s.block([{'id':n,'x':a,'y':b} for n,a,b,_ in T],w,h,lambda p:(p['x']*z,(p['y']-r0)*z),None,k): o[ty:ty+th,tx:tx+tw]=np.asarray(Image.open(HD+'out/'+g).convert('RGBA'),np.float32)/255
    c,a=rim(o[...,:3],o[...,3],z); o=(np.dstack([c,a]).clip(0,1)*255).round().astype('uint8'); L=[]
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
    else: f=C.front(LAND,'summer',C.table()['lands'][LAND]); q=1440; f.crop((0,0,3840,q)).save(O+'front-bowl.webp',quality=92,method=4); L.append({'name':'front','share':1,'pieces':[{'f':'front-bowl.webp','at':[-325,-47],'size':[2332,round(q/C.K,3)],'share':1}]})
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
    water=sharp_water(O) if LAND=='riverlands' else []
    if LANDS[LAND].get('LILIES'): S=lilies(rows)
    extra=[]
    if 'SHORE' in LANDS[LAND]:
        e,py,bx,by,u0,u1=LANDS[LAND]['SHORE']; q=load('shore'); h,w=q.shape[:2]; v=np.clip((np.arange(h)/h-u0)/(u1-u0),0,1); q=q.copy(); q[...,3]=(q[...,3]*(v*v*(3-2*v))[:,None]).round().astype('uint8'); g_=q[int(h*.8):]; q=np.concatenate([q,g_[::-1],g_,g_[::-1],g_],0)   # its grass goes on down under the slope
        r=np.arange(rows['sea'][0],777,.5); edge=float(r[np.argmin([abs(P(0,v_-47,see.share(rows,v_))[1]-py) for v_ in r])]); sx=bx*1672/w; sy=by*1672/w; X=836-w*sx/2; Y=edge-47-e*h*sy; im=Image.fromarray(q,'RGBA'); im.save(O+'shore.webp',quality=92,method=4); im.transpose(Image.FLIP_LEFT_RIGHT).save(O+'shore-m.webp',quality=92,method=4)
        extra=[{'f':n_,'at':[round(X+d*w*sx,3),round(Y,3)],'size':[round(w*sx,3),round(len(q)*sy,3)]} for n_,d in(('shore.webp',0),('shore-m.webp',-1),('shore-m.webp',1))]; print('the shore: page rows',round(Y+47+u0*h*sy),round(edge),round(Y+47+len(q)*sy))
    i=next(i for i,l in enumerate(L) if l.get('pieces') and l['pieces'][0]['f'].startswith(f'n-{k}')); L[i:i+1]=[{'name':'ground','rows':rows,'pieces':[{'f':'country.webp','at':[round(x,3),round(y,3)],'size':[round(W*jx,3),round(H*j,3)]},*water,*extra]},{'name':'standing','pieces':S}]
    return L
def wood(f):   # the two side pictures in place of the old tall trees, on the same ground: smaller, and a mirrored copy of the dense half fills the outer side
    o=np.asarray(f,np.float32).copy(); o[...,:3]*=o[...,3:]/255; w=o.shape[1]; n=round(1254*SMALL); line=1187
    for k,x0 in(('Ls',0),('Rs',w-1254)):
        c,a=join.split(B+k+'.png',1254,1254); q=Image.fromarray((np.dstack([c*a[...,None],a]).clip(0,1)*255).round().astype('uint8'),'RGBA').resize((n,n),Image.LANCZOS); q=np.asarray(q,np.float32)
        if k=='Rs': q=q[:,::-1]
        d=q[:,1:round(n*.62)]; k_=0
        while q.shape[1]<1254: q=np.concatenate([d[:,::-1] if k_%2==0 else d,q],1); k_+=1   # dense at the seam, thin towards the fort
        q=q[:,-1254:]
        if k=='Rs': q=q[:,::-1]
        t=o[:1330,x0:x0+1254]; i=np.arange(1254); v=np.clip((1244-i)/90,0,1) if k=='Ls' else np.clip((i-10)/90,0,1); m=(v*v*(3-2*v))[None,:,None]
        y0=60+line-round(line*SMALL); z=np.zeros_like(t); e=min(1330,y0+n); z[y0:e]=q[:e-y0]; y=np.clip((e-4-np.arange(1330))/24,0,1)[:,None,None]; z=z*y+t*(1-y); o[:1330,x0:x0+1254]=t*(1-m)+z*m
    if LAND!='forest':   # what was left of an old tall tree beyond the seam, a crown without a foot (the designer: "a ghost palm tree on the left")
        for x0,x1 in((1144,1420),(w-1420,w-1144)): o[:1120,x0:x1]=0
    o[...,:3]/=np.maximum(o[...,3:]/255,1/255); return Image.fromarray(o.clip(0,255).round().astype('uint8'),'RGBA')
if __name__=='__main__':
    use(sys.argv[1])
    if sys.argv[2:]==['cut']: cut()
    else:
        import moves; print(go(any(p['f']=='front-rest.webp' for l in json.load(open(O+'near.json'))['layers'] if l['name']=='front' for p in l['pieces'])))   # a front that join.py has made sharp stays
        print(moves.go(sys.argv[1]+'-summer'))
