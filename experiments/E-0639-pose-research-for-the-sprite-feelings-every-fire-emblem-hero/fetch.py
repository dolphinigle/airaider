"""Fetches the listed pictures, 512 px high on grey. python3 fetch.py feh-Injured|feh-Special|feh-Attack|genshin|hsr|zzz"""
import json,sys,io,os,re,time,urllib.request,concurrent.futures as cf
from PIL import Image
R='/mnt/work/airaider-splash/posestudy/'; s=sys.argv[1]; L=json.load(open(R+s+'.json')); os.makedirs(R+s,exist_ok=True)
if s in('genshin','zzz'): L=[x for x in L if x['width']>=200 and re.search(r'Emoji|Sticker',x['name'])]
if s=='hsr': L=[x for x in L if x['name'].startswith('Sticker')]
key=lambda x:re.sub(r'[^A-Za-z0-9]+','-',x['name']).strip('-')
def go(x):
    o=f"{R}{s}/{key(x)}.jpg"
    if os.path.exists(o): return 1
    for k in range(3):
        try:
            u=re.sub(r'/revision/latest','/revision/latest/scale-to-height-down/512',x['url'])
            m=Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) research-script'}),timeout=40).read())).convert('RGBA'); m.thumbnail((640,512)); b=Image.new('RGBA',m.size,'#8c8c8c'); b.alpha_composite(m); b.convert('RGB').save(o,quality=86); return 1
        except Exception as e: err=e; time.sleep(2)
    print('no',key(x),str(err)[:80]); return 0
with cf.ThreadPoolExecutor(6) as ex: n=sum(ex.map(go,L))
print(s,n,'of',len(L))
