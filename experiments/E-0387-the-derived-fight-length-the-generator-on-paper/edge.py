# The plain line's edge, exactly, event to event (no time step): the derived table of k and lambda (D-1103 point 143).
# N equal mercs at the state the quest's earlier fights leave (each normal fight deals `share` of the squad's max HP to the
# front, the survivors heal 15%), Z equal foes; the damage a second each foe needs for the squad to fall exactly as its last
# foe does (k, in merc HP a fight length) and the fight's real length over T (lambda).
from functools import lru_cache
def fight(h, Y, Z, F, d):
    h=list(h); fh=[F]*Z; t=0.0
    while h and fh:
        nm, nf = len(h), len(fh); tm = h[0]/(d*nf); tf = fh[0]/(Y*nm); dt=min(tm,tf); t+=dt
        h[0]-=d*nf*dt; fh[0]-=Y*nm*dt
        if h[0]<=1e-12: h.pop(0)
        if fh and fh[0]<=1e-12: fh.pop(0)
    return t, sum(h), len(fh)
def state(N, fights, share, heal=0.15):
    h=[1.0]*N
    for _ in range(fights-1):
        dmg=share*N; i=0
        while dmg>1e-12 and i<len(h):
            take=min(dmg,h[i]); h[i]-=take; dmg-=take; i+=1
        h=[min(1.0,x+heal) for x in h if x>1e-12]
    return h
@lru_cache(None)
def last(N, Z, fights, share):
    h=state(N, fights, share); T=10.0; F=N*T/Z; lo,hi=1e-9,1e9
    for _ in range(200):  # the edge is where the outcome flips; it is monotone in d
        m=(lo*hi)**0.5; t,left,fl=fight(h,1.0,Z,F,m)
        lo,hi=(m,hi) if (fl==0 and left>0) else (lo,m)
    L,_,_=fight(h,1.0,Z,F,lo*(1-1e-9))
    return lo*T, L/T

def k_closed(N, Z, fights, share):
    """The audit's closed form (E-0387): k = 2 x sum_j (n - j + 1) h_j / (N (Z + 1)), h_j the HP shares front to back, n alive."""
    h = state(N, fights, share); n = len(h)
    return 2*sum((n-j)*x for j, x in enumerate(h)) / (N*(Z+1))

if __name__ == "__main__":
    worst = max(abs(k_closed(N, Z, F, 0.15) - last(N, Z, F, 0.15)[0]) for N in (1,2,3,4) for Z in (1,2,3,4) for F in (1,2,3))
    print("closed form k against the walk, worst difference:", worst)
