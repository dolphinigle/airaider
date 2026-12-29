"""Haiku looks at the other session's 167 splashes (the bulge men) for faults: python3 -B late_look.py -> raw/late-look.json"""
import sys,json,os,re,threading
from concurrent.futures import ThreadPoolExecutor as X
sys.path.insert(0,'/mnt/work/airaider-splash/pages/pose4'); sys.dont_write_bytecode=True
from hk import ask
from PIL import Image
ME=os.path.dirname(os.path.abspath(__file__)); os.chdir(ME); Q=re.search(r"^Q='(.*)'$",open('redraw_heavy.py').read(),re.M)[1]; LF='raw/late-look.json'; L=json.load(open(LF)) if os.path.exists(LF) else {}; K=threading.Lock(); nm=lambda i:i.replace('/','~')
def one(i):
    if i in L: return
    j=f'raw/redo-jpg/late-{nm(i)}.jpg'; Image.open(f'raw/pics/late-{nm(i)}.png').convert('RGB').save(j,quality=88)
    try: a=str(ask([os.path.abspath(j)],Q)).strip()
    except Exception as e: return print('NO LOOK',i,repr(e)[:100])
    os.remove(j)
    with K: L[i]=a; json.dump(L,open(LF,'w'),indent=0,ensure_ascii=False)
with X(5) as e: list(e.map(one,json.load(open('body/held-men.json'))))
f=[(i,a) for i,a in L.items() if not a.upper().startswith('NONE')]; print(len(L),'looked,',len(f),'flagged'); [print(i,'|',a[:240].replace('\n',' ')) for i,a in f]
