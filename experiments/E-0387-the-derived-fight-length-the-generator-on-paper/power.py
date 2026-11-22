# E-0387: a squad p x the table's damage a second against the derived lines (paper, continuous stepping): wins and mercs down.
import paper, edge, statistics as st
def run(diff, lv, nf, N, p, seeds=200):
    wins=0; downs=[]
    for seed in range(1, seeds+1):
        paper.R.seed(seed)
        wp=paper.WP[lv]; X=50*wp; Y=5*wp*(1+paper.E[diff][paper.LV.index(lv)]); mercs=[X]*N
        plan=[("elite",12)] if diff=="easy" else [("elite" if diff!="medium" or j==0 else None,10) for j in range(nf-1)]+[("boss",20)]
        ok=True; down=0
        for j,(lead,T) in enumerate(plan):
            last=j==len(plan)-1; Z=paper.R.randint(2,4); F=paper.line(Z,diff,lead); B=N*T*Y; paper.build(F,B)
            kl=edge.last(N,Z,len(plan),paper.SHARE) if last else (2*paper.SHARE*N/(Z+1),1.0)
            d=paper.derive(F,N,T,B,X,kl)
            t,dealt,mh,won=paper.fight(F,[m for m in mercs if m>0],Y*p,d)
            alive=[m for m in mercs if m>0]; down+=sum(1 for m in mh if m<=1e-9)
            if not won: ok=False; break
            mh2=iter(mh); mercs=[ (min(X,next(mh2)+0.15*X) if m>0 else 0) for m in mercs]
            mercs=[m if m>0.15*X+1e-9 or m==0 else m for m in mercs]
        wins+=ok; downs.append(down)
    return wins/seeds, st.mean(downs)
for diff,lv,nf,N in (("easy",6,1,2),("medium",11,2,3),("hard",16,3,3),("nightmare",21,3,3)):
    print(diff, ' '.join(f"p{p}: win {w:.0%} down {d:.1f}" for p in (0.9,1.0,1.1,1.25,1.5,2.0) for w,d in [run(diff,lv,nf,N,p)]))
