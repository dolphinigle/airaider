"""python3 cliff12.py cut: the Tundra's near cliff at the left in autumn, winter and spring, painted again from summer's whole one (the designer, 3 January 2027: "tundra falls definitely not fixed, since holes on the left ones": the old pieces had open holes for falls and arches at the foot). Summer's has no falls there, so neither have these.
python3 cliff12.py put SEASON...: the new cliff (big12), and the far hills behind everything (ground-*-0): summer's clean ones in the season's colours, without the scraps of old falls and crystals. Originals: kept/tundra-<season>-cliff/"""
import sys,os,json,shutil,numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as G
D='/mnt/work/airaider/airaider-data/panorama-all/'; SU=D+'tundra-summer/out/'
S={'autumn':('late autumn','The grass on the ledges, on the upper edge and on the strip of land at the foot has turned rust red, russet and dull ochre, and a first thin line of white snow lies along the upper edges.'),
'winter':('deep winter','All grass is gone under smooth white snow: snow lies thick on the upper edge, on every ledge and on the strip of land at the foot. The water at the foot is frozen: white and palest blue ice.'),
'spring':('early spring, when it thaws','Old white snow still lies on the upper edge, on the ledges and in patches on the strip of land at the foot; between the patches the grass is pale olive and straw-coloured, with a little first green.')}
def cut():
    a=Image.open(SU+'big12-0-0.webp').convert('RGBA'); im=Image.new('RGB',(a.height*2,a.height),(255,0,255)); im.paste(a,(0,0),a); L=[]
    for s,(t,w) in S.items():
        o=D+f'tundra-{s}/'; im.save(o+'ask/b12-whole.png'); L.append(f'tundra-{s} b12-whole')
        open(o+'prompts/b12-whole.txt','w').write(f"""The attached picture is a finished piece of our own painting on flat magenta: one long dark cliff of the cold treeless tundra land of our own side-on fantasy game, in summer. Paint the very same picture again in {t}, the same size.

The season shows only in the grass, the snow and the ice. {w} The rock face is bare and whole, the same dark blue stone with the same cracks.

Everything else stays exactly as it is, line for line: the shape of the cliff and its upper edge against the magenta, every ledge, the soft even daylight, the haze at its foot. What is cut off by the picture's edge stays cut off there. Where it is flat magenta, it stays flat magenta, at the same places.

Same calm painted way, clear simple shapes with clean edges, soft contrast. Solid rock everywhere, with no opening, no cave and no waterfall. Clean edges against the magenta: no light rim, no fringe of another colour. No trees, no buildings, no people, no animals, no text. Add nothing else.""")
    open(D+'cliff12.txt','w').write('\n'.join(L)+'\n')
ss=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
def season(c,s,seed):   # summer's greens in the season's colours; c 0..1
    r,g,b=c[...,0],c[...,1],c[...,2]; sat=(c.max(2)-c.min(2)); gr=ss((g-np.maximum(r*.9,b)-.01)/.1)*ss((sat-.14)/.12); te=ss((g-r-.16)/.14)*ss((g-b*.8)/.1)*(1-gr); l=(.3*r+.59*g+.11*b); l=np.clip((l-.35)/.45,0,1)[...,None]; rng=np.random.default_rng(seed); H,W=l.shape[:2]
    n=G(rng.standard_normal((H,W)).astype(np.float32),(7,60)); n=ss((n/n.std()+NS[s])/.35+.5)[...,None]   # where the snow lies, long flat patches
    mix=lambda a,b_:np.array(a)*(1-l)+np.array(b_)*l; snow=mix((.66,.79,.95),(.95,.98,1.)); plant=mix(*{'autumn':((.45,.24,.25),(.70,.42,.34)),'winter':((.7,.8,.95),(.95,.98,1.)),'spring':((.45,.50,.36),(.72,.73,.50))}[s]); t=plant*(1-n)+snow*n; gy=np.stack([r+.10,g*.5+b*.34+.02,b*.5+g*.44+.06],2); c=c*(1-te[...,None])+gy*te[...,None]; return c*(1-gr[...,None])+t*gr[...,None]
NS={'autumn':-.75,'winter':9,'spring':.35}
def put(s):
    import join; O=D+f'tundra-{s}/out/'; K=D+f'kept/tundra-{s}-cliff/'; os.makedirs(K,exist_ok=True)
    for n in ('big12-0-0.webp','near.json','ground-0-0.webp','ground-1-0.webp','ground-2-0.webp','ground-3-0.webp'): os.path.exists(K+n) or shutil.copy2(O+n,K+n)
    a=np.asarray(Image.open(SU+'big12-0-0.webp').convert('RGBA')).astype(np.float32)/255; h,w=a.shape[:2]
    c,al=join.split(D+f'tundra-{s}/raw/pics/b12-whole.png',h*2,h); c,al=c[:,:w],al[:,:w]; al=np.minimum(al,np.where(np.arange(h)[:,None]>h*.8,a[...,3],1)); yy=np.arange(h)[:,None]/h; al=al*(1-ss((yy-.895)/.02)); al=al*(1-ss((np.arange(w)[None]/w-.985)/.014)); Image.fromarray((np.dstack([c,al]).clip(0,1)*255).round().astype('uint8')).save(O+'big12-0-0.webp',quality=95,method=4,exact=True)
    J=json.load(open(K+'near.json')); SJ=json.load(open(SU+'near.json')); st=lambda f:[l for l in f['layers'] if l['name']=='standing'][0]['pieces']
    for p in st(J):
        if p['f']=='big12-0-0.webp': p.update([q for q in st(SJ) if q['f']=='big12-0-0.webp'][0])
    json.dump(J,open(O+'near.json','w'))
    fs=[f'ground-{i}-0.webp' for i in range(4)]; R=[np.asarray(Image.open(SU+f).convert('RGBA')).astype(np.float32)/255 for f in fs]; Q=[np.asarray(Image.open(K+f).convert('RGBA')).astype(np.float32)/255 for f in fs]; r,q=np.concatenate(R,1),np.concatenate(Q,1); H=r.shape[0]; k=H/771.183
    y=np.arange(H)[:,None,None]/k-47; t=ss((y-TO)/40); o=np.dstack([season(r[...,:3],s,5),r[...,3:]])*(1-t)+q*t; o=(o.clip(0,1)*255).round().astype('uint8'); X=0
    for f,i in zip(fs,R): Image.fromarray(o[:,X:X+i.shape[1]]).save(O+f,quality=95,method=4,exact=True); X+=i.shape[1]
    print(s,'put')
TO=352   # above this the far hills are summer's; below, the cliffs stand before them
if __name__=='__main__': cut() if sys.argv[1]=='cut' else [put(s) for s in sys.argv[2:]]
