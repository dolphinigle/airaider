"""python3 falls45.py cut: the Tundra's cliffs, waterfalls and crystals in autumn, winter and spring, painted again from summer's finished pieces (the designer, 3 January 2027: "tundra is still broken the waterfalls", "actually the summer is correct, the rest is not": the other seasons still had the old cut-up pieces with holes for falls). Only the lower four pieces a season; the crystals' tips above them stay summer's.
python3 falls45.py put SEASON...: joined as big45 and laid in near.json in place of the old pieces. The old near.json: kept/tundra-<season>-falls/"""
import sys,os,json,shutil,numpy as np; from PIL import Image
D='/mnt/work/airaider/airaider-data/panorama-all/'; Y=('autumn','winter','spring')
S={'autumn':('late autumn','The strips of grass and moss on the ledges and at the foot of the cliffs have turned rust red, russet and dull ochre; a first thin line of white snow lies on the upper edges of the dark cliffs and ledges. The waterfalls still run, white, each exactly where it is, with a few icicles beside them.'),
'winter':('deep winter','All grass and moss is gone under smooth white snow: snow lies on every ledge, on the tops of the dark cliffs and on the strip of land at their foot. Each waterfall is frozen: at the very same place and as wide and as tall as it is now, a whole, unbroken pale blue and white column of ice, standing on a small mound of ice. The water at the foot is white ice.'),
'spring':('early spring, when it thaws','Old white snow still lies on the tops of the cliffs and in patches on the ledges and on the strip of land at their foot; between the patches the grass and moss are pale olive and straw-coloured, with a little first green. Each waterfall runs again, white and full, at the very same place, as wide and as tall as now, with pale blue ice left at both its sides.')}
def cut():
    L=[]
    for s in Y:
        o=D+f'tundra-{s}/'
        for a in range(4):
            n=f'b45-{a}-1'; Image.open(D+f'tundra-summer/raw/pics/{n}.webp').convert('RGB').save(o+f'ask/{n}.png')
            open(o+f'prompts/{n}.txt','w').write(f"""The attached picture is a finished piece of our own painting on flat magenta: the far cliffs, glaciers, waterfalls and ice crystals of the cold treeless tundra land of our own side-on fantasy game, in summer. Paint the very same picture again in {S[s][0]}, the same size.

The season shows only in the low plants, the snow and the waterfalls. {S[s][1]} Every waterfall is whole from its upper edge to its foot; there are as many as in the picture, no more.

Everything else stays exactly as it is, line for line: the shape of the land and its upper edge against the magenta, every cliff, rock and glacier, every ice crystal with its shape and its bright blue, the even daylight. What is cut off by the picture's edge stays cut off there. Where it is flat magenta, it stays flat magenta, at the same places.

Same calm painted way, clear simple shapes with clean edges, soft contrast, clear air. No gap, no hole. Clean edges against the magenta: no light rim, no fringe of another colour. No buildings, no people, no animals, no text. Add nothing else."""); L.append(f'tundra-{s} {n}')
    open(D+'falls45.txt','w').write('\n'.join(L)+'\n'); print(len(L))
def put(s):
    import join; from scipy.ndimage import binary_closing as C,gaussian_filter as G
    O=D+f'tundra-{s}/out/'; SU=D+'tundra-summer/out/'; K=D+f'kept/tundra-{s}-falls/'; os.makedirs(K,exist_ok=True); os.path.exists(K+'near.json') or shutil.copy2(O+'near.json',K+'near.json')
    st=lambda f:[l for l in f['layers'] if l['name']=='standing'][0]; SJ=json.load(open(SU+'near.json')); big=[p for p in st(SJ)['pieces'] if p['f'].startswith('big45')]; I=[np.asarray(Image.open(SU+p['f']).convert('RGBA')).astype(np.float32) for p in big]; su=np.concatenate(I,1); H,W=su.shape[:2]; k=W/3651; o=np.zeros((H,W,4),np.float32); ss=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
    for a,x in enumerate((0,850,1701,2551)):   # as pieces.json has them
        w,h=round(1100*k),round(550*k); c,al=join.split(D+f'tundra-{s}/raw/pics/b45-{a}-1.png',w,h); q=np.dstack([c*al[...,None],al])*255; X,Y_=round(x*k),round(62*k); w=min(w,W-X); h=min(h,H-Y_); q=q[:h,:w]; m=np.ones(w) if a==0 else ss((np.arange(w)/k-60)/130); m=m[None,:,None]; o[Y_:Y_+h,X:X+w]=o[Y_:Y_+h,X:X+w]*(1-m)+q*m
    pre=np.dstack([su[...,:3]*su[...,3:]/255,su[...,3:]]); y=np.arange(H)[:,None,None]/k; t=ss((y-66)/14); o=pre*(1-t)+o*t   # the tips of the crystals are summer's
    foot=C(np.pad(su[...,3]>128,((0,0),(200,200)),mode='edge'),np.ones((1,161)))[:,200:-200]; low=ss((y[...,0]-430)/10); cut_=1-low*(1-G(foot.astype(np.float32),1)); o*=cut_[...,None]; o[...,:3]/=np.maximum(o[...,3:]/255,1/255); o=o.clip(0,255).round().astype('uint8')
    X=0
    for p,i in zip(big,I): Image.fromarray(o[:,X:X+i.shape[1]]).save(O+p['f'],quality=95,method=4,exact=True); X+=i.shape[1]
    J=json.load(open(K+'near.json')); l=st(J); old=lambda p:450<p.get('row',0)<480 or (1690<p['at'][0]<1715 and 300<p['at'][1]<312); gone=[p for p in l['pieces'] if old(p)]; n=min(j for j,p in enumerate(l['pieces']) if old(p)); l['pieces']=[p for p in l['pieces'][:n] if not old(p)]+[dict(p) for p in big]+[p for p in l['pieces'][n:] if not old(p)]
    json.dump(J,open(O+'near.json','w')); print(s,'out',len(gone),'in',len(big))
if sys.argv[1]=='cut': cut()
else: [put(s) for s in sys.argv[2:]]
