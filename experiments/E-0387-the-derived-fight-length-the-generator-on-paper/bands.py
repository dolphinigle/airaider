# E-0387: the power bands. For each quest shape, the squad power (x the table's damage) at which the quest flips from a loss to a
# win with N down (the wipe edge, p = 1), from N down to N-1, ..., to none down. Bisection on the squad's power over the derived line
# (a read of the paper's own outcome curve, not a tuning of any number in the game).
import power
def downs_at(diff,lv,nf,N,p,seeds=60):
    w,d=power.run(diff,lv,nf,N,p,seeds); return (d if w>0.5 else N+1)
for diff,lv,nf,N in (("easy",1,1,1),("easy",6,1,2),("medium",11,2,3),("hard",16,2,3),("hard",16,3,3),("nightmare",21,3,3)):
    out=[]
    for target in range(N,-1,-1):   # the lowest power with at most `target` down
        lo,hi=0.5,4.0
        for _ in range(18):
            m=(lo*hi)**0.5
            if downs_at(diff,lv,nf,N,m)<=target+0.5: hi=m
            else: lo=m
        out.append(f"<= {target} down from p {hi:.2f}")
    print(diff, lv, f"{nf} fights, N {N}:", "; ".join(out))
