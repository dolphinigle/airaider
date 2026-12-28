"""Haiku on the two work pictures only: python3 worklook.py ID.."""
import glob as _g; import sys,os,json; sys.path.append('/mnt/work/airaider-splash/pages/pose4'); from hk import ask
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as X
H=os.path.dirname(os.path.abspath(__file__)); W={x['id']:x for x in json.load(open(H+'/raw/pw.json'))}
for f in _g.glob(H+'/../E-0646-*/table/*.json'):
    for x in json.load(open(f)): i=os.path.basename(f)[:-5]+'/'+x['id']; W[i]={'name':W.get(i,{}).get('name',i),'new':(x['art']['a'],x['art']['b'])}
import glob as _g
def go(i):
    n=i.replace('/','~'); im=Image.open(f'{H}/raw/pics/sheet-{n}.png').convert('RGB'); a,b=im.size; f=f'{H}/raw/in/w-{n}.png'; im.crop((round(a*.54),round(b*.336),a,round(b*.663))).resize((1280,717)).save(f)
    r=ask([f],f"Two game sprites that flip back and forth, a person at work. Ordered: 1. {W[i]['new'][0]} 2. {W[i]['new'][1]} Judge only what a player would notice; small differences do not matter. In at most 40 words: can you tell what the person does, and do the two pictures read as one movement? Is anything being shot or thrown at a target that stands right beside the person? Any extra or missing limb, blood, cross? Last line: OK, or WRONG and the plain fault."); os.remove(f); return i,r
with X(8) as ex:
    for i,r in ex.map(go,sys.argv[1:]): print('##',i,W[i]['name'],'|',' '.join(r.split())[-330:],flush=True)
