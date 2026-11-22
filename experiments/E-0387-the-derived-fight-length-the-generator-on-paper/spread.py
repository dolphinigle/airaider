# E-0387: the derivation's spread over many dealt lines (a check of the formula, not a tuning loop)
import importlib, sys, statistics as st
import paper
rows=[]
for seed in range(1,301):
    paper.R.seed(seed)
    for args in (("easy",1,1,1),("easy",6,1,2),("medium",11,2,3),("hard",16,2,3),("hard",16,3,3),("nightmare",21,3,3)):
        rows+= [(seed,)+r for r in paper.quest(*args, show=False)]
for key in sorted(set((r[1],r[2],r[3],r[4]) for r in rows)):
    rs=[r for r in rows if (r[1],r[2],r[3],r[4])==key]
    L=[r[6]/r[5] for r in rs]; won=sum(r[7] for r in rs)/len(rs); left=[r[8] for r in rs]
    print(f"{key[0]:9} Lv{key[1]:2} fight {key[2]} {'edge' if key[3] else 'share'}: length/T mean {st.mean(L):.3f} [{min(L):.2f}-{max(L):.2f}], won {won:.0%}, squad HP left mean {st.mean(left):.3f} max {max(left):.3f}")
