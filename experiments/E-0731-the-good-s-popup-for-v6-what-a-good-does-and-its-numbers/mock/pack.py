# The page for the artifact: the pictures in three scripts, so that a publish names 10 files, not 217. Run after build.py: python3 mock/pack.py OUTFOLDER
import sys, os, json, base64, shutil
O=sys.argv[1]; os.makedirs(O+'/i',exist_ok=True)
F=sorted(f for f in os.listdir('raw/page/i') if f not in('ground.webp','fort.webp','out.webp'))
for n in range(3): open(f'{O}/p{n}.js','w').write('window.URLS??={};Object.assign(URLS,'+json.dumps({f[:-5]:'data:image/webp;base64,'+base64.b64encode(open('raw/page/i/'+f,'rb').read()).decode() for f in F[n::3]})+')')
for f in('data.js','game.js','style.css','mw.woff2','i/ground.webp','i/fort.webp'): shutil.copy('raw/page/'+f,f'{O}/{f}')
h=open('raw/page/index.html').read(); open(O+'/index.html','w').write(h.replace('<script src="data.js">',''.join(f'<script src="p{n}.js"></script>' for n in range(3))+'<script src="data.js">'))
