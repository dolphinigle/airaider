"""The background trees made much smaller (the designer: "you should NOT be able to tell its palm tree [...] they are VERY FAR"): each layer's leaves are its own picture at a part of its size, laid side by side, under its own broad light; rock, water, sand and the pyramid stay. A guide for the painter: python3 tiny.py -> jungle-tiny/ask, prompts"""
import sys,os,numpy as np; sys.path.insert(0,'.'); import bowl; from PIL import Image; from scipy import ndimage as N
bowl.use('jungle'); D=bowl.C.DATA+'jungle-tiny/'; [os.makedirs(D+d,exist_ok=True) for d in('ask','prompts','raw/pics','raw/logs')]
Z={'back':.3,'far':.33,'zig':.33,'river':.36,'ridge-b':.45,'ridge':.6}
for k,z in Z.items():
    if len(sys.argv)>1 and k not in sys.argv[1:]: continue
    a=bowl.load(k).astype(np.float32)/255; c,al=a[...,:3],a[...,3]; h,w=al.shape
    leaf=((c[...,1]>c[...,0]*1.0)&(c[...,1]>c[...,2]*1.08)&(c[...,1]<.85)).astype(np.float32); leaf=N.gaussian_filter((N.uniform_filter(leaf,15)>.62).astype(np.float32),4)   # where it is mostly leaves
    m=al>.5; r=6 if k in('back','far') else 9; o=N.binary_opening(np.pad(m,((0,40),(40,40)),mode='edge'),N.generate_binary_structure(2,1),iterations=r)[:h,40:-40]; keep=leaf<.4; o|=m&N.binary_dilation(keep&m,iterations=4); o|=N.binary_closing(o,iterations=2)&m   # single plants no longer stand out of the upper line
    low=np.dstack([N.gaussian_filter(c[...,i]*m,10)/np.maximum(N.gaussian_filter(m.astype(np.float32),10),.02) for i in range(3)])
    ys,xs=np.nonzero(m&(leaf>.9)); t=int(np.median(m.argmax(0))); s0=c[min(t+120,h-420):min(t+120,h-420)+400]; s=np.asarray(Image.fromarray((s0*255).astype('uint8')).resize((round(w*z),round(400*z)),Image.LANCZOS),np.float32)/255
    R=np.random.default_rng(len(k)*7+int(z*100)); P=72; yy,xx=np.mgrid[0:P,0:P]; T=np.zeros((h+P*2,w+P*2,3),np.float32)   # never side by side: thousands of soft ragged patches from chance places, turned over by chance, so that nothing repeats
    for y0 in range(0,h,26):
        for x0 in range(0,w,26):
            y,x=y0+R.integers(0,26),x0+R.integers(0,26); i,j=R.integers(0,s.shape[0]-P),R.integers(0,s.shape[1]-P); q=s[i:i+P,j:j+P]; q=q[:,::-1] if R.random()<.5 else q; e=(P/2)*R.uniform(.55,.95); g=np.clip((e-np.hypot(yy-P/2,(xx-P/2)*R.uniform(.7,1.3)))/5,0,1)[...,None]*R.uniform(.9,1.1); u=T[y:y+P,x:x+P]; u[:]=u*(1-np.clip(g,0,1))+(q*R.uniform(.88,1.12)*np.array([R.uniform(.93,1.07),1,R.uniform(.9,1.1)],np.float32))*np.clip(g,0,1)
    T=T[:h,:w]; d=T-np.dstack([N.gaussian_filter(T[...,i],9) for i in range(3)])
    q=(low+d*.9).clip(0,1); L=leaf[...,None]; q=c*(1-L)+q*L; im=np.where(o[...,None],q,np.array([1,0,1],np.float32)); Image.fromarray((im*255).round().astype('uint8')).save(D+f'ask/{k}.png'); print(k,'leaves %.2f'%leaf[m].mean(),'upper line lowered at most',int((o.argmax(0)-m.argmax(0)).max()))
