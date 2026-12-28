"""How much muscle do the women show, by the picture: python3 -B toned.py PART OF -> raw/bulk/ID.txt ; the athletic ones and everybody whose text names strong muscle"""
import sys,contextlib,io,re,os; a,b=int(sys.argv[1]),int(sys.argv[2])
src=open('mature_mix.py').read().split('\npick={}')[0]
with contextlib.redirect_stdout(io.StringIO()): exec(src)
from hk import ask
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as X
rx=re.compile(r'\b(abs|visible muscle|hard muscle|solid muscle|powerful|muscular|defined (stomach|midriff|abs)|muscled|corded|brawny)\b',re.I); os.makedirs(H+'/raw/bulk',exist_ok=True)
I=sorted(i for i in R if '-woman/' in i and splash(i) and (R[i]['body']=='athletic' or rx.search(R[i].get('bodyText',''))))
def go(i):
    f=f'{H}/raw/bulk/{nm(i)}.txt'
    if os.path.exists(f): return
    im=Image.open(splash(i)).convert('RGBA'); g=Image.new('RGBA',im.size,(225,225,225,255)); g.alpha_composite(im); g=g.convert('RGB'); g.thumbnail((900,1100)); o=f'{H}/raw/in/blk-{nm(i)}.png'; g.save(o)
    try: t=ask([o],'A painted fantasy character, a grown woman, for sorting by build. Is she lean and toned, or truly muscular? One short line on the size of her arms, shoulders and thighs. Then a last line with one word: TONED (slim or shapely, with lean defined muscle, perhaps lines on the stomach, but slender arms), MUSCULAR (big muscles: thick arms, broad heavy shoulders or massive thighs, a strongwoman), NEITHER (no muscle to see) or COVERED (clothes or armour hide it).'); open(f,'w').write(t)
    except Exception as e: print('FAILED',i,repr(e)[:80])
    finally: os.path.exists(o) and os.remove(o)
with X(5) as e: list(e.map(go,I[a::b]))
print('done',a,len(I[a::b]))
