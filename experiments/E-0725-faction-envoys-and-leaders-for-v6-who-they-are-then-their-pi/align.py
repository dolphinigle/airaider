"""The two "work" pictures must not jump when the game swaps them: move (and, a little, scale) work B until its lower body lies on work A's. python3 align.py [id ...] -> raw/sprites/align.json: id -> [scale of B, feet x of A, feet x of B, ground offset of B, share of the lower body that matches before, after]"""
import json,os,sys; from concurrent.futures import ProcessPoolExecutor
import numpy as np; from PIL import Image
ME=os.path.dirname(os.path.abspath(__file__)); S=ME+'/raw/sprites/'
def load(i,p,z=1.0):
    im=Image.open(f'{S}{i}-{p}.png').convert('RGBA'); w,h=im.size; im=im.resize((max(1,round(w*z/2)),max(1,round(h*z/2))),Image.BILINEAR); a=np.asarray(im).astype(np.float32); m=a[...,3:]/255; return np.concatenate([(a[...,:3]/255-.5)*m,m*.6],2)   # half size
def put(a,pad,H,W):   # bottom of the picture on one ground line
    o=np.zeros((H,W,4),np.float32); h,w=a.shape[:2]; o[H-pad-h:H-pad,pad:pad+w]=a; return o
def one(i):
    F=json.load(open(S+'frames.json'))[i]; A0=load(i,'work-a'); pad=70; best=None; first=None
    for z in (1,.97,1.03,.94,1.06):
        B0=load(i,'work-b',z); H=max(A0.shape[0],B0.shape[0])+2*pad; W=max(A0.shape[1],B0.shape[1])+2*pad; A=put(A0,pad,H,W); B=put(B0,pad,H,W); body=A0.shape[0]
        w=np.zeros(H,np.float32); y=np.arange(H); g=H-pad; w[(y<=g+8)]=1; w=np.where(y<g-.5*body,.12,w)[:,None,None]   # legs, boots and the foot of a standing weapon count; arms and head hardly
        fa=np.fft.rfft2(A*w,axes=(0,1)); fb=np.fft.rfft2(B,axes=(0,1)); c=np.fft.irfft2((fa*np.conj(fb)).sum(2),s=(H,W)); eb=np.fft.irfft2(np.fft.rfft2(np.broadcast_to(w[...,0],(H,W)))*np.conj(np.fft.rfft2((B**2).sum(2))),s=(H,W)); ea=float((A**2*w).sum())
        sc=2*c/(ea+eb+1e-6)
        fdx=round((F['work-a'][2]-F['work-b'][2]*z)/2)
        if z==1: first=float(sc[0,fdx%W])
        for dy in range(-12,13):
            for dx in range(-pad,pad+1):
                v=float(sc[dy%H,dx%W])-abs(z-1)*.6
                if best is None or v>best[0]: best=(v,z,dx*2,dy*2)
    v,z,dx,dy=best; fa=F['work-a'][2]; return i,[z,fa,fa-dx,dy,round(first,3),round(v,3)]
if __name__=='__main__':
    D=json.load(open(S+'frames.json')); I=[i for i in(sys.argv[1:] or D) if i in D]; p=S+'align.json'; O=json.load(open(p)) if os.path.exists(p) else {}
    with ProcessPoolExecutor(2) as e:
        for i,r in e.map(one,I): O[i]=r; print(i,r,'was',D[i]['work-b'][2])
    json.dump(O,open(p,'w'))
