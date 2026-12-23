"""Which leg is in front, B vs A: near(lit) leg judged by Haiku on tight leg crops, guide mannequins mixed in as known answers. legs.py crops | read"""
import sys,os,glob,json,random,subprocess,re,numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as TP
W='/mnt/work/airaider-splash/pages/pose4/'; O=W+'legs/'; os.makedirs(O,exist_ok=True)
def crop(m,name):
    m=m.convert('RGBA'); m=m.crop(m.getbbox()); h=m.height; m=m.crop((0,int(h*.55),m.width,h)); m=m.crop(m.getbbox()); g=Image.new('RGB',m.size,'#dfe6d8'); g.paste(m,(0,0),m); k=min(900/g.width,650/g.height); g=g.resize((round(g.width*k),round(g.height*k)),Image.LANCZOS); g.save(O+name+'.png')
sys.path.insert(0,W); import cut as C; sys.path.insert(0,glob.glob('/home/irvan/airaider/4/experiments/E-0640-*')[0])
L=[x['id'].replace('/','--') for x in json.load(open(glob.glob('/home/irvan/airaider/4/experiments/E-0640-*/poses.json')[0]))]
def keyed(m):
    b=np.asarray(m.convert('RGB')).copy(); e=b.astype(int); q=(e[...,0]<130)&(e[...,1]>150)&(e[...,2]>150); b[:,q.mean(0)>.4]=(255,0,255); b[q.mean(1)>.4]=(255,0,255); b[:4]=b[-4:]=(255,0,255); b[:,:4]=b[:,-4:]=(255,0,255); k=C.K.key(b); k=k[0] if isinstance(k,tuple) else k; k=np.asarray(k).astype('uint8').copy(); l,z=C.N.label(k[...,3]>20,np.ones((3,3))); s=np.bincount(l.ravel()); s[0]=9999; k[np.isin(l,np.where(s<60)[0])]=0; return Image.fromarray(k,'RGBA')
def pairs():
    for k in range(4):
        im=Image.open(f'{W}out/pair-{k}.png').convert('RGB'); X,H=im.size
        for r in range(3):
            y0,y1=round(H*r/3)+8,round(H*(r+1)/3)-8; u=L[3*k+r]
            for c in(0,1): m=keyed(im.crop((round(X*c/2)+8,y0,round(X*(c+1)/2)-8,y1))); m=m.crop(m.getbbox()); m.save(f'{W}pub/s/pair-{u}-{"AB"[c]}.webp',quality=92); crop(m,f'pair-{u}-{"AB"[c]}')
def f1(u):
    r=C.go('full-'+u); [crop(Image.open(f'{W}pub/s/full-{u}-{i}.webp'),f'full-{u}-{c}') for i,c in((10,'A'),(11,'B'))]; return r
def fulls():
    from concurrent.futures import ProcessPoolExecutor as PP
    with PP(3) as ex: [print(x) for x in ex.map(f1,[u for u in L if os.path.exists(f'{W}out/full-{u}.png')])]
def flips():
    for k in range(3):
        if not os.path.exists(f'{W}out/flip-{k}.png'): continue
        im=Image.open(f'{W}out/flip-{k}.png').convert('RGB'); X,H=im.size
        for i,u in enumerate(L[4*k:4*k+4]):
            c,r=i%2,i//2; m=keyed(im.crop((round(X*c/2)+7,round(H*r/2)+7,round(X*(c+1)/2)-7,round(H*(r+1)/2)-7))); m=m.crop(m.getbbox()); m.save(f'{W}pub/s/flip-{u}-B.webp',quality=92); crop(m,f'flip-{u}-B')
V=os.environ.get('V','leg2-')
def legv():
    for u in L:
        for i,c in((10,'A'),(11,'B')):
            f=f'{W}pub/s/{V}{u}-{i}.webp'
            if os.path.exists(f): crop(Image.open(f),f'{V}{u}-{c}')
def guides():
    import walkfix as F
    for i in(0,1):
        m=np.asarray(F.mann(i).convert('RGB')).copy(); a=keyed(Image.fromarray(np.pad(m,((8,8),(8,8),(0,0)),constant_values=0)+np.pad(np.zeros_like(m),((8,8),(8,8),(0,0)),constant_values=0)) ) if 0 else None
        g=np.asarray(F.mann(i).convert('RGB')).astype(int); al=(~((g[...,0]>200)&(g[...,1]<80)&(g[...,2]>200))*255).astype('uint8'); lum=g.mean(2,keepdims=True).repeat(3,2).astype('uint8'); crop(Image.fromarray(np.dstack([lum,al]),'RGBA'),f'guide-{"AB"[i]}')
Q='''Each picture shows the legs of a cartoon figure walking to the right: one leg reaches to the RIGHT of the picture, the other to the LEFT. One of the two legs is nearer to us: its thigh is drawn in front, whole and unbroken. The other leg comes out from behind it.
For each picture, in order, say which leg is the NEARER one: the one going RIGHT or the one going LEFT. If skirts or robes hide it, say HIDDEN. The answers are a mix. Reply only one line per picture: number, RIGHT / LEFT / HIDDEN.'''
def read(pat):
    F=sorted(sum([glob.glob(O+p+'*.png') for p in pat.split(',')],[])); G=[O+'guide-A.png',O+'guide-B.png']; open(W+'legq.txt','w').write(Q); T={}
    def run(a):
        i,b=a; import tempfile,shutil; d=tempfile.mkdtemp(dir=W); q=[shutil.copy(x,f'{d}/{j+1}.png') for j,x in enumerate(b)]; r=subprocess.run(['python3',W+'hk.py',W+'legq.txt',*q],capture_output=True,text=True).stdout; v=re.findall(r'(?m)^\W*(\d+)\W+(RIGHT|LEFT|HIDDEN)',r); return b,[x[1] for x in v] if len(v)==len(b) else ['?']*len(b)
    J=[]
    for s in range(3):
        f=F[:]; random.Random(s).shuffle(f); J+=[(s,random.Random(s+9).sample(f[i:i+6]+G,len(f[i:i+6])+2)) for i in range(0,len(f),6)]
    with TP(6) as ex:
        for b,v in ex.map(run,J):
            for x,y in zip(b,v): T.setdefault(os.path.basename(x)[:-4],[]).append(y)
    for n in sorted(T): print(n,' '.join(T[n]))
if __name__=='__main__': os.chdir(W); [globals()[a]() if a in('pairs','fulls','guides','flips','legv') else read(a) for a in sys.argv[1:]]
