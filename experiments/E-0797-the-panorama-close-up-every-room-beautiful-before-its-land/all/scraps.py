"""python3 scraps.py: the Volcanic's far painting behind the cliff with the statues (3 January 2027): outlines of old ruins, towers and stone crumbs that had been cut out were left in it and floated in the air. Summer: each crumb is closed from the hill at its sides; autumn and spring get that clean stretch in their own tone; winter its own hills from further left. Crumbs in the sky go. Originals: kept/volcanic-<season>-scraps/. Run before see.py; can be run again."""
import json,os,shutil,numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as G,label
D='/mnt/work/airaider/airaider-data/panorama-all/'; U=2048/771.183; K=960/383.17; ux=lambda X:1288.83+X/K; vy=lambda Y:95.79+(Y-310)/K
BITS=[(416,538,450,574),(376,612,476,724),(578,508,616,596),(572,610,608,694),(632,614,668,660),(708,592,764,694),(868,586,914,672),(84,826,118,884),(560,506,590,530)]
def load(q):
    n=f'volcanic-{q}'; O=D+n+'/out/'; Q=D+f'kept/{n}-scraps/'; os.makedirs(Q,exist_ok=True); l=[l for l in json.load(open(O+'near.json'))['layers'] if l['name']=='ground'][0]; P=sorted([p for p in l['pieces'] if p['at'][1]<0],key=lambda p:p['at'][0]); I=[]
    for p in P: os.path.exists(Q+p['f']) or shutil.copy2(O+p['f'],Q+p['f']); I.append(np.asarray(Image.open(Q+p['f']).convert('RGBA')).astype(np.float32))
    return O,P,I,np.concatenate(I,1)
ss=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
def sky(a):
    top=a[:int((400+47)*U)*1]; lab,n=label(top[...,3]>20); c=np.bincount(lab.ravel()); big=set(np.flatnonzero(c>60000)); m=~np.isin(lab,list(big))&(lab>0); top[...,3][m]=0; return int(m.sum())
def run():
    clean=None
    for q in('summer','autumn','winter','spring'):
        O,P,I,a=load(q); X0=P[0]['at'][0]; px=lambda u:(u-X0)*U; py=lambda v:(v+47)*U; a=a.copy(); H,W=a.shape[:2]; x=np.arange(W)[None]/U+X0; y=np.arange(H)[:,None]/U-47
        if q=='winter':   # the outline of the great horn and of the old cliff's edge: closed from both sides along each line
            LINE=[(4000,668),(4072,700),(4125,735),(4195,790),(4262,852),(4330,925),(4352,953),(4382,976)]; ys=np.arange(660,982); lx=np.interp(ys,[p[1] for p in LINE],[p[0] for p in LINE]); R=[(int(yy),int(xx)-(13 if yy>700 else 26),int(xx)+(13 if yy>700 else 26)) for yy,xx in zip(ys,lx)]+[(yy,4366,4414) for yy in range(918,1004)]+[(yy,4408,4494) for yy in range(872,934)]
            b_=a.copy()
            for yy,l,r in R: z=ss(np.linspace(0,1,r-l))[:,None]; b_[yy,l:r,:3]=np.median(a[yy,l-9:l-1,:3],0)*(1-z)+np.median(a[yy,r+1:r+9,:3],0)*z
            M=np.zeros((H,W),np.float32); [M.__setitem__((yy,slice(l,r)),1) for yy,l,r in R]; yb=slice(640,1020); xb=slice(3950,4540); sm=np.stack([G(b_[yb,xb,c],(1.4,1)) for c in range(3)],2); w_=G(M[yb,xb],1.2)[...,None]; a[yb,xb,:3]=a[yb,xb,:3]*(1-w_)+sm*w_
        if q=='summer':
            for A,B_,C,E in BITS:
                l,r,t,b=(int(v) for v in(px(ux(A)),px(ux(C)),py(vy(B_)),py(vy(E)))); R=a[t:b]; Lc=np.median(R[:,l-10:l-2,:3],1); Rc=np.median(R[:,r+2:r+10,:3],1); z=ss(np.linspace(0,1,r-l))[None,:,None]; new=Lc[:,None]*(1-z)+Rc[:,None]*z; f=np.ones((b-t,r-l)); e=6; f*=np.minimum(1,np.minimum(np.arange(b-t),np.arange(b-t)[::-1])/e)[:,None]; f=f[...,None]*(R[:,l:r,3:]>250); R[:,l:r,:3]=R[:,l:r,:3]*(1-f)+new*f
            clean=a.copy()
        else:
            src=clean.copy() if q!='winter' else np.roll(a,int(330*U),1)
            m=ss((x-1318)/14)*ss((1985-x)/10)*ss((y-(172 if q!='winter' else 184))/8)*ss((345-y)/22)*(a[...,3]>250)*(src[...,3]>250)
            if q!='winter':
                g=(x>1300)&(x<1330)&(y>200)&(y<300)
                for c in range(3): src[...,c]+=np.median(a[...,c][g])-np.median(src[...,c][g])
            a[...,:3]=a[...,:3]*(1-m[...,None])+src[...,:3]*m[...,None]
        print(q,'sky crumbs',sky(a),[p['f'] for p in P]); o=a.clip(0,255).round().astype('uint8'); X=0
        for p,i in zip(P,I): Image.fromarray(o[:,X:X+i.shape[1]]).save(O+p['f'],quality=95,method=4,exact=True); X+=i.shape[1]
if __name__=='__main__': run()
