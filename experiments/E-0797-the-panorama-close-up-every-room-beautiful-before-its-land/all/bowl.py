"""python3 bowl.py [woods tree size]: the Forest in summer as a hilltop over one broad wooded bowl (the designer, 2 January 2027). Few layers, each painted as one picture from the chosen concept (panorama-all/forest-bowl): back (mountains), bowl (the valley), woods (the near belt), front (the fort's ground with small woods at both sides). The mist between them is the game's, not painted.
Each far layer: which of its rows lies at which height of the screen in the Gate view, its size and its factor; its place follows from the one formula."""
import json,sys,os,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import see,join,cut as C; from PIL import Image
B=C.DATA+'forest-bowl/raw/pics/'; O=C.DATA+'forest-summer/out/'; G=(4000,-392,1.2); P,sc=see.place(*G)[:2]
#       row of the picture, its height on the screen at the Gate, size, factor, mirrored copies at the sides
SET={'back':(150,145,1.45,.04,0),'bowl':(0,262,1.5,.09,0),'r3':(0,310,1.35,.16,1),'r2':(0,362,1.15,.25,1),'r1':(0,425,1.0,.36,1),'woods':(0,480,.78,.5,1)}
AIR=[[0,.26],[.04,.20],[.09,.13],[.16,.10],[.25,.07],[.36,.05],[.5,.03],[.62,.02]]   # lighter than elsewhere: the far forest must not go faint (the designer)
MIST={'back':(330,150,.5),'bowl':(420,170,.4),'r3':(480,120,.35),'r2':(560,110,.3),'r1':(640,100,.3),'woods':(760,90,.3)}   # row of the picture, height, thickness
def load(k):   # and the rim: the painter's light edge goes. Two points off, then every ring of the next twelve gets the colour balance of the leaves farther in
    from scipy import ndimage as N
    c,a=join.split(B+k+'.png',*Image.open(B+k+'.png').size); a=N.gaussian_filter(N.grey_erosion(a,size=(5,5)),.7); d=N.distance_transform_edt(a>.5); m=(d>12)&(d<=22); t=c[m].mean(0)
    for q in range(0,13):
        r=(d>q-1)&(d<=q) if q else (d==0)&(a>0)
        if r.any(): c[r]*=np.minimum(1,t/np.maximum(c[r].mean(0),.01))
    if k=='bowl': c=c*np.array([1.3,1,.74],np.float32)   # it was painted too blue; the air is the game's
    return (np.dstack([c,a]).clip(0,1)*255).round().astype('uint8')
def top(a): return np.array([(a[:,x,3]>128).argmax() if (a[:,x,3]>128).any() else a.shape[0] for x in range(0,a.shape[1],8)])
def go():
    R=json.load(open(O+'near.json')); L=[]
    for k,(r,px,b,f,m) in SET.items():
        a=load(k); t=top(a); r=int(np.median(t[len(t)//4:-len(t)//4])) if k!='back' else int(np.percentile(t,10)); h,w=a.shape[:2]; j=b*1672/w; y=(px-P(0,0,f)[1])/sc(f)-r*j; Image.fromarray(a,'RGBA').save(O+f'n-{k}.webp',quality=92,method=4); x=836-w*j/2
        print(k,a.shape,'upper edge rows',t.min(),int(np.median(t)),t.max(),'solid at the bottom',round(float((a[-3:,:,3]>200).mean()),2),'at',round(x),round(y),'size',round(w*j),round(h*j)); W=[{'f':f'n-{k}.webp','at':[round(x,2),round(y,2)],'size':[round(w*j,2),round(h*j,2)],'share':f}]
        if m:
            Image.fromarray(a[:,::-1].copy(),'RGBA').save(O+f'n-{k}-m.webp',quality=92,method=4)
            for d in(-1,1): W.append({**W[0],'f':f'n-{k}-m.webp','at':[round(x+d*(w*j-.5),2),round(y,2)]})
        n,e,o=MIST[k]; L+=[{'name':'close' if k=='woods' else 'far' if k=='back' else 'middle','share':f,'under':None,'pieces':W},{'name':'mist','share':f,'foot':round(y+n*j),'high':e,'thick':o}]
    keep=C.sides; f=C.front('forest','summer',C.table()['lands']['forest']); f=wood(f); q=min(f.height,int((1005+757.3)*C.K)); q=min(f.height,1440); f.crop((0,0,3840,q)).save(O+'front-bowl.webp',quality=92,method=4)
    L.append({'name':'front','share':1,'pieces':[{'f':'front-bowl.webp','at':[-325,-47],'size':[2332,round(q/C.K,3)],'share':1}]}); L.append(next(l for l in R['layers'] if l['name']=='deep')); R['layers']=L
    R['look']['air']=AIR; json.dump(R,open(O+'near.json','w'))
SMALL=.58   # the side woods came out twice as tall as the concept's trees: so much smaller on the same ground line
def wood(f):   # the two side pictures in place of the old tall trees, on the same ground: smaller, and a mirrored copy of the dense half fills the outer side
    o=np.asarray(f,np.float32).copy(); o[...,:3]*=o[...,3:]/255; w=o.shape[1]; n=round(1254*SMALL); line=1187
    for k,x0 in(('Ls',0),('Rs',w-1254)):
        c,a=join.split(B+k+'.png',1254,1254); q=Image.fromarray((np.dstack([c*a[...,None],a]).clip(0,1)*255).round().astype('uint8'),'RGBA').resize((n,n),Image.LANCZOS); q=np.asarray(q,np.float32)
        if k=='Rs': q=q[:,::-1]
        q=np.concatenate([q[:,1:1254-n+1][:,::-1],q],1)   # dense at the seam, thin towards the fort
        if k=='Rs': q=q[:,::-1]
        t=o[:1330,x0:x0+1254]; i=np.arange(1254); v=np.clip((1244-i)/90,0,1) if k=='Ls' else np.clip((i-10)/90,0,1); m=(v*v*(3-2*v))[None,:,None]
        y0=60+line-round(line*SMALL); z=np.zeros_like(t); e=min(1330,y0+n); z[y0:e]=q[:e-y0]; y=np.clip((e-4-np.arange(1330))/24,0,1)[:,None,None]; z=z*y+t*(1-y); o[:1330,x0:x0+1254]=t*(1-m)+z*m
    o[...,:3]/=np.maximum(o[...,3:]/255,1/255); return Image.fromarray(o.clip(0,255).round().astype('uint8'),'RGBA')
if __name__=='__main__': go()
