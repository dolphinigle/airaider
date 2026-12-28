"""The line Toned / Muscular on the designer's own answers (2026-12-29: of the page's Muscular list only the miner, the knife maker and the overseer are). python3 -B toned3.py test | PART OF -> raw/toned3/ID.txt"""
import sys,contextlib,io,re,os,json,time
ARG=sys.argv[1:]; src=open('mature_mix.py').read().split('\npick={}')[0]
with contextlib.redirect_stdout(io.StringIO()): exec(src)
from hk import ask
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as X
M=['southerner-woman/intimidation-6','catkin-woman/mining-1','orc-woman/smithing-5','northerner-woman/nature-5']
T=['orc-woman/two-handed-heavy-1','easterner-woman/lightning-2','easterner-woman/nature-5','easterner-woman/dual-wield-4','southerner-woman/melee-natural-or-beast-3','northerner-woman/unarmed-1','southerner-woman/blood-1','dragonkin-woman/holy-2','easterner-woman/unarmed-3','elf-woman/athletics-1','catkin-woman/athletics-4']
os.makedirs('raw/toned3',exist_ok=True)
def crop(i):   # the scene without the four portraits
    im=Image.open(splash(i)).convert('RGB'); 
    return im.crop((0,0,round(im.width*.742),im.height)) if abs(im.width/im.height-1)<.05 else im
def sheet(ids,o):
    P=[crop(i) for i in ids]; P=[p.resize((round(p.width*700/p.height),700)) for p in P]; g=Image.new('RGB',(sum(p.width for p in P)+10*len(P),700),'white'); x=0
    for p in P: g.paste(p,(x,0)); x+=p.width+10
    g.save(o); return o
QA='Three pictures, all painted fantasy art of grown women who work or fight. The FIRST picture shows women with a MUSCULAR build. The SECOND shows women with a TONED build: fit, but not muscular. Judge the woman in the THIRD picture by the thickness of her upper arms and the breadth of her shoulders, compared with both. One short line. Then a last line with a number from 0 (slimmer than the toned women) over 3 (like the toned women) and 7 (like the muscular women) to 10 (bigger than they are). If her arms are hidden write HIDDEN.'
QB='A painted fantasy character, a grown woman who works or fights. How thick are her upper arms compared with an ordinary fit woman, and how large and defined are the muscles of her shoulders, arms and back? One short line. Then a last line with a number: 0 slim, 3 fit and firm, 5 clearly trained, 7 thick muscular arms, 10 a bodybuilder. If her arms are hidden write HIDDEN.'
def one(i,refs,tag):
    o=f'{H}/raw/in/t3-{tag}-{nm(i)}.png'; c=crop(i); c.thumbnail((900,1000)); c.save(o)
    try: return ask(refs+[o],QA if refs else QB)
    except Exception as e: return 'FAILED '+repr(e)[:80]
    finally: os.path.exists(o) and os.remove(o)
last=lambda v: re.sub(r'[^\w.]','',v.strip().split()[-1])
if __name__=='__main__' and ARG[0]=='test':
    r1,r2=sheet(M[:2],f'{H}/raw/in/refM.png'),sheet(T[:3],f'{H}/raw/in/refT.png'); J=[(i,k) for i in M+T for k in('A','B')]
    with X(5) as e: V=dict(zip(J,e.map(lambda j:one(j[0],[r1,r2] if j[1]=='A' else [],j[1]),J)))
    for i in M+T: print('MUSCULAR' if i in M else 'toned   ',R[i]['name'],'| refs',last(V[i,'A']),'| alone',last(V[i,'B']),'|',V[i,'B'][:90].replace('\n',' '))
else:   # everybody the looser look called muscular, scored both ways; only to put the likely ones before the designer
    a,b=map(int,ARG); r1,r2=sheet(M[:2],f'{H}/raw/in/refM{a}.png'),sheet(T[:3],f'{H}/raw/in/refT{a}.png')
    I=[i for i in sorted(f[:-4].replace('~','/') for f in os.listdir('raw/toned2')) if i not in M+T and splash(i) and re.sub('[^A-Z]','',open(f'raw/toned2/{nm(i)}.txt').read().strip().split()[-1])=='MUSCULAR'][a::b]
    def go(i):
        f=f'raw/toned3/{nm(i)}.txt'
        if os.path.exists(f): return
        va,vb=one(i,[r1,r2],'A'),one(i,[],'B')
        if 'FAILED' not in va+vb: open(f,'w').write(f'{last(va)} {last(vb)}\n{va}\n---\n{vb}')
        else: print('FAILED',i)
    with X(5) as e: list(e.map(go,I))
    print('done',a,len(I))
