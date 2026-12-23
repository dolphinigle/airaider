import json,base64,io,os
from PIL import Image
W='/mnt/work/airaider-splash/pages/anim/'; os.makedirs(W+'pub',exist_ok=True); g=lambda f:json.loads(open(W+f).read()[len('const MARKS='):-1]); M={**g('marks.js'),**g('marks2.js')}; I={}
for u in M:
    for f,m in M[u].items():
        if m['file'] in I: continue
        b=io.BytesIO(); Image.open(W+'grid/'+m['file']).convert('RGBA').save(b,'WEBP',quality=90,method=5); I[m['file']]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
open(W+'pub/imgs.js','w').write('const IMGS='+json.dumps(I)+';'); open(W+'pub/marks.js','w').write('const MARKS='+json.dumps(M)+';')
for a,b in (('engine.js','engine.js'),('acts.js','acts.js'),('units-both.js','units.js')): open(W+'pub/'+b,'w').write(open(W+a).read())
T=json.load(open(W+'text2.json')); h=open(W+'page2.html').read(); p=open(W+'page2.js').read()
for k,v in T.items():
    n=h.count(k)+p.count(k); assert n==1,(k,n); h=h.replace(k,v); p=p.replace(k,v)
open(W+'pub/index.html','w').write(h); open(W+'pub/page.js','w').write(p); print(len(I),sum(map(len,I.values()))//1024,'KB')
