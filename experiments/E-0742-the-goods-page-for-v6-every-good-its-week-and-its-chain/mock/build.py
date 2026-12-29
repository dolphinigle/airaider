"""python3 mock/build.py OUTFOLDER (from the experiment folder): the whole page for the browser and the artifact, few files.
The pictures: E-0731's popup set (goods, buildings, uses, strips) and E-0679's Market sheet (storehouse, top bar). popup.js is E-0731's accepted popup, its code unchanged but for its wrapper."""
import sys,os,glob,json,base64,shutil,re
O=sys.argv[1];os.makedirs(O+'/i',exist_ok=True);R='../../';P=glob.glob(R+'experiments/E-0731*')[0];M=glob.glob(R+'experiments/E-0679*/mock/play')[0]
F=sorted(f for f in os.listdir(P+'/raw/page/i') if f not in('ground.webp','fort.webp','out.webp'));A={f[:-5]:'data:image/webp;base64,'+base64.b64encode(open(P+'/raw/page/i/'+f,'rb').read()).decode() for f in F}
m=open(M+'/art-market.js').read();m=json.loads(m[m.index('{',m.index(',')):m.rindex('}')+1])
for k in('store','cut','goods'): A[k]=m[k]
W=json.load(open(glob.glob(R+'experiments/E-0670*/where.json')[0]));C=glob.glob(R+'experiments/E-0670*/raw/cut')[0]
from PIL import Image;import io
q=[k for k in W if re.search(r'Items|Inventory|Quest',k)];k=next((k for k in q if k.endswith(('/ Items','/ Inventory'))),q[0]);im=Image.open(f'{C}/{W[k]}.webp').convert('RGBA');im.thumbnail((96,96));b=io.BytesIO();im.save(b,'WEBP',quality=90);A['bag']='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode();print('bag =',k,q[:12])
K=sorted(A)
for n in range(3): open(f'{O}/p{n}.js','w').write('window.URLS??={};Object.assign(URLS,'+json.dumps({k:A[k] for k in K[n::3]})+')')
s=open(M+'/art.js').read();j=json.loads(s[s.index('{',s.index(',')):s.index('});window.BARCSS')+1]);open(O+'/bar.js','w').write('window.ART={"b-bar":"","b-bar2":'+json.dumps(j['b-bar2'])+'};'+s[s.index('window.BARCSS'):])
g=open(P+'/mock/play/game.js').read();i=g.index("const EX=");e=g.index('const tm=');w=g.index('const uses=');body=g[:i].replace("const $=q=>document.querySelector(q),","const ")+"let good,past=[];const G=new Proxy({},{get:(_,k)=>window.G[k]});"+g[e:w]
d=g[g.index('<div class="d w"'):];d=d[:d.index('</div></div></div>`')+len('</div></div></div>')]
css=open(P+'/mock/play/style.css').read();css=css[css.index('#box{'):css.index('/* the goods document */')]
css+='\n'+open('mock/play/cards.css').read()+open('mock/play/chain.css').read()
# round 2: each kind of use a block of its own, so that they stand in two columns
a="return l.length?`<div class=\"k\">${n}</div>`+l.map(u=>row(u,x)).join(''):''";assert a in body;body=body.replace(a,"return l.length?`<div><div class=\"k\">${n}</div>`+l.map(u=>row(u,x)).join('')+'</div>':''")
for q,z in(("m.length?`<div class=\"k\">Made into","m.length?`<div><div class=\"k\">Made into"),("${m.map(tile).join('')}</div>`","${m.map(tile).join('')}</div></div>`"),("x.bt.length?`<div class=\"k\">Building","x.bt.length?`<div><div class=\"k\">Building"),("</span><span></span></div>`:'')","</span><span></span></div></div>`:'')")): assert body.count(q)==1,(body.count(q),q);body=body.replace(q,z)
assert '${does(x)}' in d;d=d.replace('${does(x)}','<div class="dos">${does(x)}</div>')
open(O+'/popup.js','w').write('(()=>{'+body+';window.POP=(g,p)=>{good=g;past=p;const x=G[good];return`'+d+'`}})();window.POPCSS='+json.dumps(css))
for f in('data.js','page.js','style.css','cards.css'): shutil.copy('mock/play/'+f,f'{O}/{f}')
shutil.copy(P+'/raw/page/mw.woff2',O);shutil.copy(P+'/raw/page/i/ground.webp',O+'/i/')
h=open('mock/play/index.html').read();open(O+'/index.html','w').write(h.replace('<script src="data.js">',''.join(f'<script src="p{n}.js"></script>' for n in range(3))+'<script src="bar.js"></script><script src="data.js">'));print(sum(os.path.getsize(O+'/'+f) for f in os.listdir(O))//1000,'KB')
