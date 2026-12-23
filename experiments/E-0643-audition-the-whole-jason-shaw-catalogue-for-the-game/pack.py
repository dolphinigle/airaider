"""Bundle s/*.mp3 into p/NN.mp3 (about 3 MB each, in page order) and write each track's pack, offset and size into data.js. usage: pack.py site_dir"""
import json,sys,os,re
site=sys.argv[1]; s=open(site+'/data.js').read(); D=json.loads(s[s.index('=')+1:].rstrip().rstrip(';'))
os.makedirs(site+'/p',exist_ok=True); [os.remove(f'{site}/p/{f}') for f in os.listdir(site+'/p')]
i=0; buf=b''; sizes=[]
def flush():
    global i,buf
    if buf: open(f'{site}/p/{i:02}.mp3','wb').write(buf); sizes.append(len(buf)); i+=1; buf=b''
for t in D['tracks']:
    b=open(f"{site}/s/{t['id']}.mp3",'rb').read()
    if len(buf)+len(b)>3_300_000: flush()
    t['p'],t['o'],t['n']=i,len(buf),len(b); buf+=b
flush()
open(site+'/data.js','w').write('window.DATA={"lead":'+json.dumps(D['lead'])+',\n"license":'+json.dumps(D['license'])+',\n"groups":'+json.dumps(D['groups'])+',\n"tracks":[\n'+',\n'.join(json.dumps(t) for t in D['tracks'])+'\n]};\n')
print(len(sizes),'packs',sum(sizes)/1e6)
