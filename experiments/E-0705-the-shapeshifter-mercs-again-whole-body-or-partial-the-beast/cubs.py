"""Is any real animal in the ordinary pictures drawn like a cub? python3 -B cubs.py ID.. (Haiku)"""
import sys,json; sys.path.append('/mnt/work/airaider-splash/pages/pose4'); from hk import ask
from concurrent.futures import ThreadPoolExecutor as X
from PIL import Image
import sheets as S
N=dict(idle=0,sad=1,leisure=2,rest=3,surprised=4,angry=5,talk=6,celebrate=7,work=8)
S.load(); L={r['id'][6:]:r['changed'] for r in json.load(open('sheet-lines.json'))}
J=[(k,c) for k in L for c in L[k] if ' real ' in S.U[k].get('b' if c=='work' else c,'') and (len(sys.argv)<2 or k in sys.argv)]
def go(j):
    k,c=j; n=N[c]; im=Image.open(f'raw/pics/sheet-{k}.png').convert('RGB'); w=im.width//5; h=round(im.height*.665)//2; x,y=n%5*w,n//5*h; f=f'raw/in/cub-{k}-{c}.png'; im.crop((max(0,x-15),y,x+w+15,y+h)).resize(((w+30)*2,h*2)).save(f)
    return k,c,ask([f],f'A game figure: "{S.U[k].get("b" if c=="work" else c)}" Judge the animal by its proportions (head against body, legs, muzzle). Is it a FULL-GROWN animal or does it look like a CUB / young one? One word, then one short reason.')
with X(3) as ex:
    for r in ex.map(go,J): print(*r)
