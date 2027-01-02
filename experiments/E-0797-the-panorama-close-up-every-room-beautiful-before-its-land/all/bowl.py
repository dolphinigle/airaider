"""python3 bowl.py LAND [cut]: the Forest and the Jungle in summer. The Forest is a hilltop over one broad wooded bowl (the designer, 2 January 2027). Few layers, each painted as one picture from the chosen concept (panorama-all/forest-bowl): back (mountains), bowl (the valley), woods (the near belt), front (the fort's ground with small woods at both sides). The mist between them is the game's, not painted.
Each far layer: which of its rows lies at which height of the screen in the Gate view, its size and its factor; its place follows from the one formula."""
import json,sys,os,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import see,join,cut as C; from PIL import Image
G=(4000,-392,1.2); P,sc=see.place(*G)[:2]
#       SET: row of the picture (0: its middle crest; below 1: that part of its height), its height on the screen at the Gate, size, factor, mirrored copies at the sides; MIST: row, height, thickness; SMALL: the side woods' size
LANDS={'forest':{'SET':{'back':(150,145,1.45,.04,0),'bowl':(0,262,1.5,.09,0),'r3':(0,310,1.35,.16,1),'r2':(0,362,1.15,.25,1),'r1':(0,425,1.0,.36,1),'woods':(0,480,.78,.5,1)},
'MIST':{'back':(330,150,.5),'bowl':(420,170,.4),'r3':(480,120,.35),'r2':(560,110,.3),'r1':(640,100,.3),'woods':(760,90,.3)},'SMALL':.58},
'jungle':{'SET':{'back':(150,120,1.45,.04,0),'bowl':(0,330,1.5,.11,1),'r2':(0,372,1.15,.23,1),'r1':(0,430,1.0,.36,1),'woods':(0,480,.78,.5,1)},
'MIST':{'back':(420,150,.5),'bowl':(480,150,.4),'r2':(560,110,.35),'r1':(640,100,.3),'woods':(760,90,.3)},'SMALL':.45},
'riverlands':{'SET':{'back':(0,150,1.5,.04,0),'river':(0,235,1.5,.09,0),'isles':(.62,505,.6,.2,1),'bank':(.65,625,.5,.45,1)},
'MIST':{'back':(260,120,.45),'river':(420,130,.3),'isles':(640,90,.3),'bank':(700,70,.25)},'SMALL':.45}}
AIR=[[0,.26],[.04,.20],[.09,.13],[.16,.10],[.25,.07],[.36,.05],[.5,.03],[.62,.02]]   # lighter than elsewhere: the far forest must not go faint (the designer)
def use(l):
    global LAND,B,O,HD,SET,MIST,SMALL; LAND=l; B=C.DATA+l+'-bowl/raw/pics/'; O=C.DATA+l+'-summer/out/'; HD=C.DATA+l+'-hi/'; SET,MIST,SMALL=(LANDS[l][k] for k in('SET','MIST','SMALL'))
def rim(c,a,z=1.):   # the painter's light edge goes. Two points off, then every ring of the next twelve gets the colour balance of the leaves farther in; z: so many times larger than the concept
    from scipy import ndimage as N
    a=N.gaussian_filter(N.grey_erosion(a,size=(round(4*z)|1,)*2),.7); d=N.distance_transform_edt(a>.5); m=(d>12*z)&(d<=22*z)
    if m.sum()<500 or not (a<.5).any(): return c,a
    t=c[m].mean(0); q=np.clip(np.ceil(d/z),0,13).astype(int); n=np.bincount(q.ravel(),minlength=14); g=np.ones((14,3),np.float32)
    for i in range(3): v=np.bincount(q.ravel(),c[...,i].ravel(),minlength=14)/np.maximum(n,1); g[:13,i]=np.minimum(1,t[i]/np.maximum(v[:13],.01))
    g[0]=g[1]; return c*g[q],a
GREEN={'bowl':np.array([1.3,1,.74],np.float32)}   # it was painted too blue; the air is the game's
def load(k): c,a=join.split(B+k+'.png',*Image.open(B+k+'.png').size); c,a=rim(c,a); return (np.dstack([c*(GREEN.get(k,1) if LAND=='forest' else 1),a]).clip(0,1)*255).round().astype('uint8')
# ---- full size: each layer's part that can ever be seen (measured over all places of the camera) painted again in pieces, panorama-all/forest-hi
#         rows of the picture, width of a piece, columns, rows of pieces, the size of things
HI={'back':(40,443,806,3,1,"The mountains are many kilometres away, and the woods at their feet are a soft fleece of tiny crowns."),
'bowl':(105,425,640,3,1,"The valley is kilometres away: each tree's crown is a small soft dot of leaves, and thousands of them lie side by side like a fleece."),
'r3':(205,561,640,3,2,"The ridge is far away: each tree's crown is a small round tuft, about a twentieth of this picture's height."),
'r2':(210,604,560,4,2,"Each tree's crown is a round tuft, about an eighth of this picture's height, made of soft small clumps of leaves."),
'r1':(295,741,540,4,2,"Each tree's crown is about a quarter of this picture's height, made of soft clumps of small leaves; no single leaf can be told apart."),
'woods':(435,941,560,4,2,"A whole tree is about two thirds of this picture's height; a grown person beside it would be a tenth of the picture's height (there is none; paint none). Leaves are far too small to be told apart: crowns are masses of soft small clumps, ferns and bushes at the trunks are fine and low.")}
def tiles(k): r0,r1,cw,nx,ny,_=HI[k]; w=1671; ch=cw//2; return [(f'{k}-{i}-{j}',round(i*(w-cw)/max(1,nx-1)),r0+round(j*(r1-r0-ch)/max(1,ny-1)),cw) for i in range(nx) for j in range(ny)]
def cut():
    for d in('ask','prompts','raw/pics','raw/logs','out'): os.makedirs(HD+d,exist_ok=True)
    todo=[]
    for k in HI:
        im=Image.fromarray(load(k),'RGBA')
        for n,x,y,cw in tiles(k):
            c=im.crop((x,y,x+cw,y+cw//2)); 
            if (np.asarray(c)[...,3]>60).mean()<.02: continue
            q=Image.new('RGBA',c.size,(255,0,255,255)); q.alpha_composite(c); q.convert('RGB').resize((1774,887),Image.BICUBIC).save(HD+f'ask/{n}.png'); todo.append(n)
            open(HD+f'prompts/{n}.txt','w').write(f"""The attached picture is a piece of our own painting, one layer of the wide forest land of our own side-on fantasy game, in summer, enlarged so much that it is blurred.

Paint the same piece again as a sharp full-size final. Keep the layout exactly: every crown, trunk, fold, slope and peak in the same place, at the same size, in the same colours, in the same even daylight. What is cut off by the picture's edge stays cut off there. The flat magenta, where there is some, stays flat magenta.

It lies behind brightly painted rooms, so it must be calm: clear simple shapes, soft contrast, clear air. {HI[k][5]} The crowns along the upper line are as deep and green as those below them, with natural leafy edges against the magenta: no light rim, no white edge, no outline, no fringe of another colour. No mist, no path, no clearing. Add nothing else.""")
    open(HD+'todo.txt','w').write('\n'.join(todo)+'\n'); print(len(todo),'pictures')
def hi(k,x,y,u,f):   # a layer from its large pieces: [{f,at,size,share}], below them the small picture; None while pieces are missing
    T=[t for t in tiles(k) if os.path.exists(HD+f'ask/{t[0]}.png')]
    if not T or not all(join.pic(HD+'raw/pics/'+t[0]) for t in T): return None
    import functools; r0,r1,cw=HI[k][:3]; z=1774/cw; s=join.Job.__new__(join.Job); s.D=HD; s.notes=[]; s.piece=functools.lru_cache(maxsize=10)(s._piece); w=round(1671*z); h=round((r1-r0)*z); o=np.zeros((h,w,4),np.float32)
    for g,tx,ty,tw,th in s.block([{'id':n,'x':a,'y':b} for n,a,b,_ in T],w,h,lambda p:(p['x']*z,(p['y']-r0)*z),None,k): o[ty:ty+th,tx:tx+tw]=np.asarray(Image.open(HD+'out/'+g).convert('RGBA'),np.float32)/255
    c,a=rim(o[...,:3],o[...,3],z); o=(np.dstack([c,a]).clip(0,1)*255).round().astype('uint8'); L=[]
    low=load(k)[r1-3:]
    if len(low)>8: Image.fromarray(low,'RGBA').save(O+f'n-{k}-low.webp',quality=90); L.append({'f':f'n-{k}-low.webp','at':[x,y+(r1-3)*u],'size':[low.shape[1]*u,low.shape[0]*u],'share':f})
    for i,tx in enumerate(range(0,w,2048)):
        t=o[:,tx:tx+2048]; Image.fromarray(t,'RGBA').save(O+f'n-{k}-{i}.webp',quality=90,method=4); L.append({'f':f'n-{k}-{i}.webp','at':[x+tx/z*u,y+r0*u],'size':[t.shape[1]/z*u,h/z*u],'share':f})
    return L
def top(a): return np.array([(a[:,x,3]>128).argmax() if (a[:,x,3]>128).any() else a.shape[0] for x in range(0,a.shape[1],8)])
def go(keep=False):   # keep: the near ground as join.py has just joined it from its large pieces
    R=json.load(open(O+'near.json')); L=[]
    for k,(r,px,b,f,m) in SET.items():
        a=load(k); t=top(a); r=int(r*a.shape[0]) if 0<r<1 else int(np.median(t[len(t)//4:-len(t)//4])) if k!='back' else int(np.percentile(t,10)); h,w=a.shape[:2]; j=b*1672/w; y=(px-P(0,0,f)[1])/sc(f)-r*j; Image.fromarray(a,'RGBA').save(O+f'n-{k}.webp',quality=92,method=4); x=836-w*j/2
        print(k,a.shape,'upper edge rows',t.min(),int(np.median(t)),t.max(),'solid at the bottom',round(float((a[-3:,:,3]>200).mean()),2),'at',round(x),round(y),'size',round(w*j),round(h*j)); W=[{'f':f'n-{k}.webp','at':[round(x,2),round(y,2)],'size':[round(w*j,2),round(h*j,2)],'share':f}]
        W=hi(k,x,y,j,f) or W
        if m:
            for p in W[:]:
                g=p['f'].replace('.webp','-m.webp'); Image.open(O+p['f']).transpose(Image.FLIP_LEFT_RIGHT).save(O+g,quality=90,method=4); q=p['at'][0]+p['size'][0]
                W+=[{**p,'f':g,'at':[2*e-q,p['at'][1]]} for e in(x+.25,x+w*j-.25)]   # mirrored about the layer's left and right end
        for p in W: p['at']=[round(v,3) for v in p['at']]; p['size']=[round(v,3) for v in p['size']]
        n,e,o=MIST[k]; L+=[{'name':'close' if k in('woods','bank') else 'far' if k=='back' else 'middle','share':f,'under':None,'pieces':W},{'name':'mist','share':f,'foot':round(y+n*j),'high':e,'thick':o}]
    if keep: L.append(next(l for l in R['layers'] if l['name']=='front'))
    else: f=C.front(LAND,'summer',C.table()['lands'][LAND]); q=1440; f.crop((0,0,3840,q)).save(O+'front-bowl.webp',quality=92,method=4); L.append({'name':'front','share':1,'pieces':[{'f':'front-bowl.webp','at':[-325,-47],'size':[2332,round(q/C.K,3)],'share':1}]})
    L.append(next(l for l in R['layers'] if l['name']=='deep')); R['layers']=L
    R['look']['air']=AIR; json.dump(R,open(O+'near.json','w')); return 'the bowl: '+', '.join(k for k in SET if not os.path.exists(O+f'n-{k}-0.webp'))+' still small'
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
    o[...,:3]/=np.maximum(o[...,3:]/255,1/255); return Image.fromarray(o.clip(0,255).round().astype('uint8'),'RGBA')
if __name__=='__main__': use(sys.argv[1]); cut() if sys.argv[2:]==['cut'] else print(go())
