"""Step 5 of E-0738 add.sh (what sways) for our people, 48 at a time: looked for (Haiku), cut, bent and judged; goes on after a stop.
  SLOTS=8 python3 -u -B sway.py NAMES..   (all of raw/label.txt without names); raw/STOP-sway here ends it"""
import sys,os,glob,time,json; H=os.path.dirname(os.path.abspath(__file__)); N=sys.argv[1:] or open(H+'/raw/label.txt').read().split(); sys.argv=sys.argv[:1]; sys.path.insert(0,os.path.realpath(glob.glob(H+'/../E-0744-*')[0])); os.chdir(sys.path[0])
import bulk_sway as S; from concurrent.futures import ThreadPoolExecutor as X
there=lambda u: os.path.exists(f'{S.H}/raw/a/loose2-{u}.json'); cut=lambda u: os.path.exists(f'{S.Y}/cut2/{u}.json'); miss=0
while (U:=[u for u in N if not there(u) and cut(u)]) and miss<4 and not os.path.exists(H+'/raw/STOP-sway'):
    P=U[:48]
    with X(S.SL) as ex: R=list(ex.map(S.one,P))
    miss=miss+1 if R.count(None)>len(P)/2 else 0
    print(time.strftime('%H:%M'),len(P),'looked at,',sum(r or 0 for r in R),'loose things,',R.count(None),'failed,',len(U)-len(P)+R.count(None),'left;',S.second(P),flush=True)
print('late',S.second(N)); print('END not looked at:',[u for u in N if not there(u)],'pieces but no cut:',[u for u in N if there(u) and json.load(open(f'{S.H}/raw/a/loose2-{u}.json')) and not os.path.exists(f'{S.H}/raw/swaycut/{u}.json')],flush=True)
