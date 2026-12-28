"""Did a sheet grow a stand nobody asked for? python3 -B stands.py -> raw/stands.json (id -> answer), only sheets whose prompt has the stand sentence"""
import sys,os,glob,re,json; sys.path.append('/mnt/work/airaider-splash/pages/pose4'); from hk import ask
from concurrent.futures import ThreadPoolExecutor as X
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); F=H+'/raw/stands.json'; D=json.load(open(F)) if os.path.exists(F) else {}
def go(p):
    n=os.path.basename(p)[6:-4]; g=f'{H}/raw/pics/sheet-{n}.png'; s=open(p).read()
    if 'wooden stand' not in s or n in D or not os.path.exists(g): return
    im=Image.open(g).convert('RGB'); w,h=im.size; o=f'{H}/raw/in/stand-{n}.png'; im.crop((round(w*.54),round(h*.336),w,round(h*.663))).resize((1280,717),Image.LANCZOS).save(o)
    l=' '.join(re.findall(r'^(?:9|10)\. At work, [^.]*\. (.*)$',s,re.M)); D[n]=ask([o],f'Two game pictures of one person at work. Ordered: {l} Is there a wooden stand, frame, gallows or post in the pictures that the order does not name? If so, what is on it, and does it look needless or is it holding up the thing that hangs? One short line, then a last line with one word: NONE (no such stand), HOLDS (it holds up the ordered hanging thing, sensible) or NEEDLESS.'); os.remove(o)
with X(6) as e: list(e.map(go,sorted(glob.glob(H+'/prompts/sheet-*.txt'))))
json.dump(D,open(F,'w'),indent=0,ensure_ascii=False)
for v in('NEEDLESS','HOLDS','NONE'): L=[n for n,a in D.items() if a.strip().split()[-1].strip('.*')==v]; print(v,len(L)); [print('  ',n,'|',D[n].replace('\n',' ')[:200]) for n in L if v!='NONE']
