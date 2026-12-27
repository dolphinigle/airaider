import os,sys,json,glob,random
H='/mnt/work/airaider/3/experiments/E-0691-how-the-fort-s-rooms-look-in-the-finished-frame'; os.chdir(H); sys.path[:0]=[glob.glob(H+'/../E-0674-*')[0]]
from PIL import Image; import look as L; from concurrent.futures import ThreadPoolExecutor
A='/mnt/work/airaider/assets/v6/fort/rooms/'; J=json.load(open(A+'rooms.json')); random.seed(7)
f={os.path.basename(x)[5:-4] for x in glob.glob('raw/pics/solo-*.png')}; w={os.path.basename(x)[:-5] for x in glob.glob(A+'*.webp')}; fin={os.path.basename(x)[:-4] for x in glob.glob('raw/final/*.png')}
print('files',len(w),'rooms',len(J),'same as originals',w==fin,'fronts named',sum('front' in v for v in J.values()))
cut=[k for k,v in J.items() if v['open']>0]; ns=random.sample(cut,14)+random.sample([k for k in J if k not in cut],2)
def one(k):
    im=Image.open(A+k+'.webp').convert('RGBA'); bg=Image.new('RGBA',im.size,(120,190,235,255)); bg.alpha_composite(im); p=f'raw/shots/exp-{k}.png'; bg.convert('RGB').save(p)
    try: return k,L.ask([Image.open(p)],'A painted room from a game, seen from the front. Its windows and openings were cut out by code and show plain light blue. List every fault of the CUTTING only: pink or magenta left at edges, a window or opening still pink, blue holes in walls, floor or things that should be solid. If there is none, say exactly NONE.')
    except Exception as e: return k,repr(e)
with ThreadPoolExecutor(5) as x:
    for k,a in x.map(one,ns): print('==',k,J[k]['open'],a.strip()[:350])
