import sys; sys.path.insert(0,'.')
import steps, paper, edge as EDGE, random, statistics as st
from steps import *
def flip(fn):
    lo,hi=0.3,3.0
    for _ in range(30):
        m=(lo+hi)/2
        if fn(m): lo=m
        else: hi=m
    return lo
res={}
for shape in (("medium",11,2,3),("nightmare",21,3,3)):
  for nf_fixed in (False,True):
    ms=[]
    for seed in range(1,121):
        diff,lv,nf,N=shape; paper.R.seed(seed); R=random.Random(seed)
        wp=paper.WP[lv]; X=50*wp; Y=5*wp*(1+paper.E[diff][paper.LV.index(lv)])
        paper.TYPE=paper.R.choice(paper.TYPES); T=20
        Z=paper.R.randint(2,4); F=paper.line(Z,diff,"boss"); B=N*T*Y; paper.build(F,B)
        # fresh squad at the last fight's start state from edge.state (as the table assumes)
        h=EDGE.state(N,nf,paper.SHARE); mercs=[x*X for x in h]+[0]*(N-len(h))
        kl=EDGE.last(N,Z,nf,paper.SHARE); dps=paper.derive(F,N,T,B,X,kl); HP=[x["HP"] for x in F]; cds=[foe_cd(x["arch"],R) for x in F]
        hp,dd=correct(HP,dps,cds,len(h),Y,X,h,True) if nf_fixed else (HP,dps)
        st0=R.getstate()
        def wins(m):
            R.setstate(st0); return stepped(hp,mercs,Y,[d*m for d in dd],cds,R)[3]
        ms.append(flip(wins))
    print(shape, "fixed" if nf_fixed else "step ", "edge multiplier median", round(st.median(ms),3), "mean", round(st.mean(ms),3))
