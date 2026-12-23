"""Lists every picture from the wikis' own file lists. python3 list.py <wiki> <out.json> [prefix or category]"""
import json,sys,time,urllib.request,urllib.parse
W=sys.argv[1]; out=sys.argv[2]; cat=sys.argv[3] if len(sys.argv)>3 else None
def get(p):
    for k in range(5):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(f'https://{W}.fandom.com/api.php?'+urllib.parse.urlencode(p),headers={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) research-script'}),timeout=40))
        except Exception as e: err=e; time.sleep(2+3*k)
    raise err
L=[]; c={}
while 1:
    if cat: r=get({'action':'query','format':'json','generator':'categorymembers','gcmtitle':cat,'gcmtype':'file','gcmlimit':500,'prop':'imageinfo','iiprop':'url|size',**c}); L+=[{'name':v['title'][5:],**{k:v['imageinfo'][0][k] for k in('url','width','height')}} for v in r.get('query',{}).get('pages',{}).values() if v.get('imageinfo')]
    else: r=get({'action':'query','format':'json','list':'allimages','ailimit':500,'aiprop':'url|size',**c}); L+=[{k:v[k] for k in('name','url','width','height')} for v in r['query']['allimages']]
    if 'continue' not in r: break
    c=r['continue']; time.sleep(.2)
json.dump(L,open(out,'w')); print(W,cat or '',len(L))
