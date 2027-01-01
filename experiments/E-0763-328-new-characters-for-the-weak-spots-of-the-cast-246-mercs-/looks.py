"""sheetlook.py over every drawn sheet that has no answer yet, while sheets.sh still draws: python3 -u -B looks.py [SLOTS]   ends when all 325 have an answer, or when nothing is drawn any more; raw/STOP-looks ends it"""
import sys,os,glob,time,subprocess; N=int(sys.argv[1]) if len(sys.argv)>1 else 4; sys.argv=sys.argv[:1]
from concurrent.futures import ThreadPoolExecutor as X
import sheetlook as Q; H=Q.H; ALL=open(H+'/raw/sheets.txt').read().split(); up=lambda: subprocess.run(['systemctl','--user','is-active','-q','airaider-new-sheets']).returncode==0
def go(n):
    try: r=Q.go(n)[1]; return None if 'OK' in r or 'WRONG' in r else n
    except Exception as e: f=f'{H}/raw/look/sheet-{n}.txt'; os.path.exists(f) and os.remove(f); print('ERR',n,repr(e)[:150],flush=True); return n
miss=0
while not os.path.exists(H+'/raw/STOP-looks') and miss<5:
    u=up(); P=[n for n in ALL for f in [f'{H}/raw/pics/sheet-{n}.png'] if os.path.exists(f) and time.time()-os.path.getmtime(f)>30]; old=lambda n: (lambda a: not os.path.exists(a) or os.path.getmtime(a)<os.path.getmtime(f'{H}/raw/pics/sheet-{n}.png'))(f'{H}/raw/look/sheet-{n}.txt')
    L=[n for n in P if old(n)]
    if L:
        with X(N) as ex: bad=[n for n in ex.map(go,L[:40]) if n]
        miss=miss+1 if len(bad)==len(L[:40]) else 0; print(time.strftime('%H:%M'),len(P),'drawn,',len(L)-len(L[:40])+len(bad),'to look at',flush=True)
        if miss: time.sleep(120)
    elif not u: break
    else: time.sleep(30)
print('END',time.strftime('%H:%M'),flush=True)
