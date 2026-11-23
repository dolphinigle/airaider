import sys; sys.path.insert(0,'.')
import steps, paper, edge as EDGE, random, statistics as st
from steps import *
def flip(fn):
    lo,hi=0.3,3.0
    for _ in range(22):
        m=(lo+hi)/2
        if fn(m): lo=m
        else: hi=m
    return lo
for nf in (2,3):
  for cdmode in ("pool","all2"):
    out=[]
    for seed in range(1,201):
        diff,lv,N="medium",11,3; paper.R.seed(seed); R=random.Random(seed)
        wp=paper.WP[lv]; X=50*wp; Y=5*wp*(1+paper.E[diff][paper.LV.index(lv)]); T=20
        paper.TYPE=paper.R.choice(paper.TYPES); Z=paper.R.randint(2,4); F=paper.line(Z,diff,"boss"); B=N*T*Y*R.uniform(.95,1.05); paper.build(F,B)
        h=EDGE.state(N,nf,paper.SHARE); mercs=[x*X for x in h]
        kl=EDGE.last(N,Z,nf,paper.SHARE); dps=paper.derive(F,N,T,B,X,kl); HP=[x["HP"] for x in F]
        cds=[foe_cd(x["arch"],R) for x in F] if cdmode=="pool" else [2.0]*Z
        hp,dd=correct(HP,dps,cds,N,Y,X,h,True); s0=R.getstate()
        def w(m): R.setstate(s0); return stepped(hp,mercs,Y,[d*m for d in dd],cds,R)[3]
        out.append(flip(w))
    print("fights",nf,cdmode,"edge median",round(st.median(out),3),"mean",round(st.mean(out),3))
