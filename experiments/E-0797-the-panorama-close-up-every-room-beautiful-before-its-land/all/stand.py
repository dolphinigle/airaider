"""python3 stand.py LAND-SEASON: a land painted the Plains way (the designer: "it doesn't squish, yet it spans infinite"): an empty floor with a low horizon, and every wood on it a picture of its own, upright, at its own row. Rough version from panorama-all/<land>-floor/raw/pics: floor.png, belts.png, clumps.png -> <land>-<season>/out (the backdrop, the near ground and the deep stay as joined)."""
import sys,os,json,numpy as np; from PIL import Image; from scipy.ndimage import label,gaussian_filter as G,binary_dilation
import join,floor
DATA=floor.DATA; k=1774/2332; HOR=345; FRONT=690
def sprites(f,least):
    c,a=join.split(f,1774,887); L,n=label(binary_dilation(a>.3,np.ones((3,3)),2)); o=[]
    for g in range(1,n+1):
        m=(L==g)&(a>.05); 
        if m.sum()<least: continue
        y,x=np.where(m); b=slice(y.min(),y.max()+1),slice(x.min(),x.max()+1); t=np.dstack([c,a*m])[b]; o.append(Image.fromarray((t.clip(0,1)*255).round().astype('uint8'),'RGBA'))
    return o
def go(n):
    import glob; l,s=n.split('-'); O=f'{DATA}{n}/out/'; P=f'{DATA}{l}-floor/raw/pics/'; C_=f'{DATA}{l}-parts/raw/pics/'; U_=1166/887; R=json.load(open(O+'near.json')); rng=np.random.default_rng(11); [os.remove(f) for f in glob.glob(O+'wood-*')+glob.glob(O+'stand-*')]
    c,a=join.split(C_+'floor.png',1774,887); HOR=round(float(np.median((a>.5).argmax(0)))*U_); im=Image.fromarray((np.dstack([c,a]).clip(0,1)*255).round().astype('uint8'),'RGBA'); im.resize((3548,1774),Image.LANCZOS).save(O+'floor-0.webp',quality=90,method=4)
    c,a=join.split(C_+'back.png',1774,887); Image.fromarray((np.dstack([c,a]).clip(0,1)*255).round().astype('uint8'),'RGBA').resize((2661,1330),Image.LANCZOS).save(O+'back-0.webp',quality=90,method=4)
    w=np.asarray(im.resize((2332,1166)),np.float32); no=(w[...,2]>w[...,0]*1.18)&(w[...,2]>w[...,1]*.98); no[:HOR+10]=False; way=(w[...,0]>w[...,1]*1.02); way[:HOR+40]=False; no=binary_dilation(no,np.ones((3,3)),3)|binary_dilation(way&(G(way.astype(np.float32),3)>.35),np.ones((3,3)),4)
    B=sorted(sprites(P+'belts.png',20000),key=lambda b:b.height); U=sprites(P+'clumps.png',1500); A_=B+U; A_+=[b.transpose(Image.FLIP_LEFT_RIGHT) for b in A_]; nb=len(B); nu=len(U); F=[]
    for j,b in enumerate(A_): b.save(f'{O}wood-{j}.webp',quality=90,method=4); F.append((f'wood-{j}.webp',b))
    L=[]; H=lambda r:8+(r-HOR)*.5; belt=lambda:int(rng.integers(0,nb))+(nb+nu)*int(rng.integers(0,2)); group=lambda:nb+int(rng.integers(0,nu))+(nb+nu)*int(rng.integers(0,2))
    def put(j,x,row,h):
        f,b=F[j]; w_=h*b.width/b.height; p=no[int(row)-2:int(row)+1,int(np.clip(x-w_*.4,0,2331)):int(np.clip(x+w_*.4,1,2332))]
        if p.size and p.mean()>.03: return False
        L.append({'f':f,'s':[0,0,b.width,b.height],'at':[round(x-w_/2-325,3),round(row-h*.985-47,3)],'size':[round(w_,3),round(h,3)],'row':round(float(row),1)}); return True
    for row in(HOR+5,HOR+12,HOR+21,HOR+32,HOR+45,HOR+60,HOR+77):   # the far woods: belt before belt, hardly a gap
        x=rng.uniform(-200,0)
        while x<2400:
            j=belt(); h=H(row)*rng.uniform(.9,1.3); w_=h*F[j][1].width/F[j][1].height; r=row+rng.uniform(-3,3)
            if not put(j,x+w_/2,r,h):
                j=group(); w2=h*F[j][1].width/F[j][1].height; put(j,x+w2/2,r,h); w_=w2
            x+=w_*rng.uniform(.6,.95)
    for row in range(HOR+94,700,17):   # nearer: woods left and right, open only round the middle, where the path runs (the concept)
        x=rng.uniform(-120,0); open_=.16+.20*(row-HOR-94)/(700-HOR-94)
        while x<2420:
            j=group(); h=H(row)*rng.uniform(.8,1.2)*(.45 if F[j][1].height<150 else 1); w_=h*F[j][1].width/F[j][1].height; mid=abs(x+w_/2-1161)/1161
            if mid>open_ or rng.random()<.06: put(j,x+w_/2,row+rng.uniform(-7,7),h)
            x+=w_*rng.uniform(.65,1.25)
    L.sort(key=lambda p:p['row']); R['layers']=[{'name':'far','share':0,'pieces':[{'f':'back-0.webp','at':[-325,-47],'size':[2332,1166],'share':0}]},{'name':'ground','rows':{'sea':[HOR,FRONT],'bend':None},'pieces':[{'f':'floor-0.webp','at':[-325,-47],'size':[2332,1166]}]},{'name':'standing','pieces':L},{'name':'mist','share':.5,'foot':480,'high':190,'thick':.45}]+[q for q in R['layers'] if q['name'] in('front','deep')]; json.dump(R,open(O+'near.json','w')); print(n,len(L),'woods, horizon',HOR,len(B),'belts',nu,'groups')
if __name__=='__main__': [go(n) for n in sys.argv[1:]]
