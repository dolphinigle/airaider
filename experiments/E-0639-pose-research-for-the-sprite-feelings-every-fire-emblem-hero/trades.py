"""Craftsmen at work from Wikimedia Commons: the house books of the Nuremberg Twelve Brothers foundations (1425 on) and Amman's Book of Trades (1568). Lists, then fetches at 512 px on grey."""
import json,io,os,re,time,urllib.request,urllib.parse,urllib.error,concurrent.futures as cf
from PIL import Image
R='/mnt/work/airaider-splash/posestudy/'; H={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) research-script'}
C=['Hausbuch der Mendelschen Zwölfbrüderstiftung Band 1','Das Ständebuch (1568)','Scans from Das Ständebuch','Ständebuch 1698 (Christoph Weigel d. Ä.)']
def op(u):
    for k in range(6):
        try: r=urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=40).read(); time.sleep(1); return r
        except urllib.error.HTTPError as e:
            if e.code!=429: raise
            time.sleep(max(60,int(e.headers.get('Retry-After') or 0)))   # it asked us to slow down: wait as long as it says
    raise Exception('still 429')
L={}
for c in C:
    k={}; n=0
    while 1:
        r=json.loads(op('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','generator':'categorymembers','gcmtitle':'Category:'+c,'gcmtype':'file','gcmlimit':200,'prop':'imageinfo','iiprop':'url|size','iiurlwidth':500,**k})))
        for p in r.get('query',{}).get('pages',{}).values():
            if p.get('imageinfo'): L[p['title']]=dict(name=p['title'][5:],cat=c,url=p['imageinfo'][0].get('thumburl') or p['imageinfo'][0]['url']); n+=1
        if 'continue' not in r: break
        k=r['continue']; time.sleep(.5)
    print(c,n,flush=True)
json.dump(list(L.values()),open(R+'trades.json','w'),ensure_ascii=False); os.makedirs(R+'trades',exist_ok=True)
def go(x):
    o=R+'trades/'+re.sub(r'[^A-Za-z0-9]+','-',x['name']).strip('-')+'.jpg'
    if os.path.exists(o): return 1
    for k in range(2):
        try: m=Image.open(io.BytesIO(op(x['url']))).convert('RGB'); m.thumbnail((500,700)); m.save(o,quality=86); time.sleep(.3); return 1
        except Exception as e: err=e; time.sleep(5+10*k)
    print('no',x['name'],str(err)[:60]); return 0
with cf.ThreadPoolExecutor(1) as ex: print(sum(ex.map(go,L.values())),'of',len(L))
