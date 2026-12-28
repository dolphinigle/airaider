"""Do the men who become Chubby look it already? Then their picture stays. python3 -B chubby_look.py -> body/chubby-look.json {id: [muscle, belly]}"""
import contextlib,io,json,os,re
src=open('mature_mix.py').read().split('\npick={}')[0]
with contextlib.redirect_stdout(io.StringIO()): exec(src)
from hk import ask
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as X
I=[x['id'] for x in json.load(open('body/pick.json')) if x['to']=='chubby' and splash(x['id'])]
def go(i):
    o=f'{H}/raw/in/chub-{nm(i)}.png'; im=Image.open(splash(i)).convert('RGB'); im.thumbnail((900,900)); im.save(o)
    try: return ask([o],'A painted fantasy man. How big and defined are the muscles of his arms, shoulders and chest, and does he have a round belly? One short line. Then a last line with a number for the muscle (0 none, 3 some, 5 huge and clearly defined) and one for the belly (0 flat, 3 clearly round, 5 huge), like: 4 3')
    except Exception as e: return 'FAILED'
    finally: os.path.exists(o) and os.remove(o)
with X(5) as e: V=dict(zip(I,e.map(go,I)))
O={i:[int(n) for n in re.findall(r'\d',v.strip().split('\n')[-1])][-2:] for i,v in V.items()}; json.dump(O,open('body/chubby-look.json','w'),indent=0)
print(len(I),'drawn'); [print(i,R[i]['name'],O[i]) for i in sorted(I,key=lambda i:O[i])]
