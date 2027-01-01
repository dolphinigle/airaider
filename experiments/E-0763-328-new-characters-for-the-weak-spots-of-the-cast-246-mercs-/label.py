"""Steps 3 and 4 of E-0738 add.sh for our 325, many at once: the two questions a row, the close-up of every weapon, then the data. Who is not cut or has no columns yet is waited for.
  SLOTS=8 python3 -u -B label.py [names..]     goes on after a stop; raw/STOP-label ends it; nobody else's answers are touched"""
import sys,os,glob,time; H=os.path.dirname(os.path.abspath(__file__)); A=sys.argv[1:]; sys.argv=['x']; N=A or open(H+'/raw/label.txt').read().split(); W=int(os.environ.get('SLOTS','8')); sys.path.insert(0,os.path.realpath(glob.glob(H+'/../E-0738-*')[0])); os.chdir(sys.path[0])
import again as G, final as Z; from concurrent.futures import ThreadPoolExecutor as X, ProcessPoolExecutor as PX
ok=lambda u: Z.full(u) and G.ready(u); can=lambda u: Z.cut(u) and os.path.exists(f'{G.columns.OUT}/{u}.json') and u.replace('--','/',1) in Z.PEOPLE
def go(u):
    if os.path.exists(H+'/raw/STOP-label'): return 0
    return Z.one(u) and G.more(u)
if __name__=='__main__':
    miss=0
    while not os.path.exists(H+'/raw/STOP-label') and miss<4:
        L=[u for u in N if not ok(u)]; P=[u for u in L if can(u)][:40]; print(time.strftime('%H:%M'),len(L),'left,',len(P),'now',flush=True)
        if not L: break
        if not P: time.sleep(60); continue
        with X(W) as ex: k=sum(bool(r) for r in ex.map(go,P))
        miss=0 if k else miss+1; k or time.sleep(120)
    T=os.path.getmtime; U=[u for u in N if ok(u) and (u in A or not os.path.exists(f'{Z.read.DATA}/{u}.json') or T(f'{Z.read.DATA}/{u}.json')<=T(f'{G.CU}/{u}.json'))]      # the close-up step leaves a half-made data file behind: only final.build's counts
    with PX(2) as x: R=list(x.map(Z.build,U,chunksize=4))
    print('END',time.strftime('%H:%M'),len(R),'built; a picture missing:',[(u,m) for u,n,m,_ in R if m],'not read:',[u for u in N if not ok(u)],flush=True)
