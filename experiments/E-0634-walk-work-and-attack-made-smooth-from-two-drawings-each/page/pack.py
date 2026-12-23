import json,base64,io,re
from PIL import Image
W='/mnt/work/airaider-splash/pages/anim/'; M=json.loads(open(W+'marks.js').read()[len('const MARKS='):-1]); I={}
for u in M:
    for f,m in M[u].items():
        b=io.BytesIO(); Image.open(W+'grid/'+m['file']).convert('RGBA').save(b,'WEBP',quality=90,method=5); I[m['file']]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
open(W+'imgs.js','w').write('const IMGS='+json.dumps(I)+';'); print(len(I),sum(map(len,I.values()))//1024,'KB')
u=open(W+'units.js').read().replace('loadFrame(`grid/${M[f].file}`','loadFrame(IMGS[M[f].file]'); open(W+'units-pub.js','w').write(u)
h=open(W+'index.html').read(); h=h.replace('<script src="marks.js"></script>','<script src="imgs.js"></script><script src="marks.js"></script>').replace('src="units.js"','src="units-pub.js"'); open(W+'pub.html','w').write(h)
