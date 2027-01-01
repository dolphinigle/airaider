"""python3 light.py LAND-SEASON...: a land's pictures at quality 80 for the page, in near/<land>-<season>/; and lands.json, the lands the page offers"""
import sys,os,json,glob; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as T
D='/mnt/work/airaider/airaider-data/panorama-all/'; H='/mnt/work/airaider/airaider-data/panorama-near/near/'
N=dict(taiga='Taiga',mountains='Mountains',plains='Plains',forest='Forest',hills='Hills',jungle='Jungle',savanna='Savanna',desert='Desert',riverlands='Riverlands',waterside='Waterside',marsh='Marsh',tundra='Tundra',volcanic='Volcanic',wasteland='Wasteland')
for n in sys.argv[1:]:
    o,t=D+n+'/out/',H+n; os.path.islink(t) and os.remove(t); os.makedirs(t,exist_ok=True); [os.remove(f) for f in glob.glob(t+'/*')]
    def one(f): Image.open(f).save(t+'/'+os.path.basename(f),quality=80,method=4)
    with T(3) as e: list(e.map(one,glob.glob(o+'*.webp')))
    open(t+'/near.json','w').write(open(o+'near.json').read()); print(n,round(sum(os.path.getsize(f) for f in glob.glob(t+'/*'))/1e6,1),'MB')
S={}
for f in sorted(glob.glob(H+'*/near.json')): l,s=f.split('/')[-2].split('-'); S.setdefault(l,[]).append(s)
json.dump({l:{'name':N[l],'seasons':[s for s in('summer','autumn','winter','spring') if s in S[l]]} for l in N if l in S},open(H+'../lands.json','w')); print(open(H+'../lands.json').read())
