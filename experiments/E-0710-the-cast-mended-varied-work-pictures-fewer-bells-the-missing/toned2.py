"""The toned and muscular women beside the designer's two measures ("the desert pit brawler is muscular", "the orc great cleaver berserkr is toned actually"): python3 -B toned2.py PART OF -> raw/toned2/ID.txt"""
import sys,contextlib,io,re,os,json; a,b=int(sys.argv[1]),int(sys.argv[2])
src=open('mature_mix.py').read().split('\npick={}')[0]
with contextlib.redirect_stdout(io.StringIO()): exec(src)
from hk import ask
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as X
os.makedirs('raw/toned2',exist_ok=True); N=json.load(open('women-bodies.json')); MU,TO='southerner-woman/intimidation-6','orc-woman/two-handed-heavy-1'
def pic(i,o):
    im=Image.open(splash(i)).convert('RGBA'); g=Image.new('RGBA',im.size,(225,225,225,255)); g.alpha_composite(im); g=g.convert('RGB'); g.thumbnail((800,1000)); g.save(o); return o
r1,r2=(f'{H}/raw/in/ref{k}-{a}.png' for k in(1,2)); pic(MU,r1); pic(TO,r2); I=[i for i in sorted(N) if N[i] in('toned','muscular') and i not in(MU,TO) and splash(i)]
def go(i):
    f=f'raw/toned2/{nm(i)}.txt'
    if os.path.exists(f): return
    o=pic(i,f'{H}/raw/in/tn2-{nm(i)}.png')
    try: open(f,'w').write(ask([r1,r2,o],'Three painted fantasy characters, all grown women, fighters or workers. The first is the measure for MUSCULAR, the second is the measure for TONED. MUSCULAR: clear muscle, such as a full six-pack on the stomach, or big, plainly defined arms and shoulders. TONED: slim, firm and fit, with only a hint of muscle on the stomach. A full six-pack is always MUSCULAR. Which is the third woman? One short line. Then a last line with one word: MUSCULAR, TONED, or COVERED (clothes or armour hide her build).'))
    except Exception as e: print('FAILED',i,repr(e)[:90])
    finally: os.path.exists(o) and os.remove(o)
with X(5) as e: list(e.map(go,I[a::b]))
print('done',a,len(I[a::b]))
