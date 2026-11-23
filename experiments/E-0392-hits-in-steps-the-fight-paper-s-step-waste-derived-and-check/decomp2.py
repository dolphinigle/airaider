import sys; sys.path.insert(0,'.')
import steps, paper, edge as EDGE, random, statistics as st, math
from steps import *
def sim(HP, mercs, Y, dps, cds, R, mstep, fstep, dt=0.01):
    fh=HP[:]; mh=mercs[:]; alive=[i for i,m in enumerate(mh) if m>0]
    mnext={i:C*OP for i in alive}; fnext=[cd*OP*(1-R.random()) for cd in cds]; fi=0; k=0
    while True:
        k+=1; t=k*dt
        for i in alive:
            if mh[i]<=0: continue
            if mstep:
                if t< first_tick(mnext[i])-1e-9: continue
                mnext[i]=first_tick(mnext[i])+C; amt=Y*C
            else: amt=Y*dt
            while fi<len(fh) and fh[fi]<=1e-9: fi+=1
            if fi>=len(fh): return True
            fh[fi]-=min(amt,fh[fi])
            if fh[fi]<=1e-9:
                fi+=1
                if fi>=len(fh): return True
        for j in range(fi,len(fh)):
            if fstep:
                if t<fnext[j]-1e-9: continue
                fnext[j]+=cds[j]; amt=dps[j]*cds[j]
            else: amt=dps[j]*dt
            front=next((i for i in alive if mh[i]>0),None)
            mh[front]-=min(amt,mh[front])
            if mh[front]<=1e-9:
                mh[front]=0
                if all(mh[i]<=0 for i in alive): return False
def flip(fn):
    lo,hi=0.3,3.0
    for _ in range(25):
        m=(lo+hi)/2
        if fn(m): lo=m
        else: hi=m
    return lo
for shape in (("medium",11,2,3),("nightmare",21,3,3)):
  for ms_,fs_,fixhp,fixd in ((True,False,True,False),(False,True,False,True),(True,True,True,True)):
    out=[]; gs=[]
    for seed in range(1,61):
        diff,lv,nf,N=shape; paper.R.seed(seed); R=random.Random(seed)
        wp=paper.WP[lv]; X=50*wp; Y=5*wp*(1+paper.E[diff][paper.LV.index(lv)]); T=20
        paper.TYPE=paper.R.choice(paper.TYPES); Z=paper.R.randint(2,4); F=paper.line(Z,diff,"boss"); B=N*T*Y; paper.build(F,B)
        h=EDGE.state(N,nf,paper.SHARE); mercs=[x*X for x in h]
        kl=EDGE.last(N,Z,nf,paper.SHARE); dps=paper.derive(F,N,T,B,X,kl); HP=[x["HP"] for x in F]; cds=[foe_cd(x["arch"],R) for x in F]
        hp2,d2=correct(HP,dps,cds,len(h),Y,X,h,True)
        g=d2[0]/dps[0]
        if fixhp: HP=hp2
        if fixd: dps=d2
        gs.append(g)
        s0=R.getstate()
        def w(m): R.setstate(s0); return sim(HP,mercs,Y,[d*m for d in dps],cds,R,ms_,fs_)
        out.append(flip(w))
    print("merc steps",ms_,"foe steps",fs_,"fixHP",fixhp,"fixD",fixd,"g mean",round(st.mean(gs),3),"edge median",round(st.median(out),3),"mean",round(st.mean(out),3))
