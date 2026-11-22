# E-0387: R100 with the derived fight length (D-1103 point 143): no per-fight solve. The foes' HP is the budget / lambda,
# their damage from the plain line's k x lambda, the archetype mix by R89's threat sum. Pen-and-paper stepping, no engine.
import random, sys
BONUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.5   # the version bonus a rarity step (0 = mods only)
SEED = int(sys.argv[2]) if len(sys.argv) > 2 else 1
ARCH = {  # name: (HP share, ranks S/w/-)
 "Guardian":(.75,"Sw--"),"Heavyweight":(.40,"SS--"),"Rogue":(.30,"wSw-"),"Balanced Fighter":(.60,"SS--"),
 "Sniper":(.20,"-wSS"),"Shooter":(.35,"-SSw"),"Thrower":(.50,"SSw-"),"Alchemist":(.45,"-wSS"),
 "Hexer":(.40,"-wSS"),"Area Wizard":(.25,"--SS"),"Single Wizard":(.30,"-wSS"),"Frontline Mage":(.55,"SS--"),
 "Support Mage":(.40,"-SSw"),"Witch":(.35,"-wSS"),"Paladin":(.70,"Sw--"),"Animal Master":(.50,"wSSw")}
WANT = {"S":3,"w":1,"-":0}
ODDS = {1:[(0,.5),(1,.5)],1.5:[(0,.2),(1,.65),(2,.15)],2:[(1,.6),(2,.35),(3,.05)],2.5:[(1,.25),(2,.55),(3,.2)],
 3:[(2,.55),(3,.4),(4,.05)],3.5:[(2,.2),(3,.6),(4,.2)],4:[(3,.6),(4,.39),(5,.01)],4.5:[(3,.2),(4,.77),(5,.03)],5:[(4,.9),(5,.1)]}
f = lambda s: 1.2 + 1.8*((s-1)/4)**2
STAR = {"easy":(1,1),"medium":(1,1.5),"hard":(2.5,3.5),"nightmare":(3.5,4.5)}
E = {"easy":[.05,.095,.225,.475,.727],"medium":[.155,.205,.347,.623,.90],"hard":[.344,.402,.568,.888,1.211],"nightmare":[.693,.765,.975,1.378,1.784]}
LV = [1,6,11,16,21]; WP = {1:1,6:3.5,11:6,16:8.5,21:11}
VBYVER = True
SHARE = 0.15   # tunable: a normal fight's damage, share of the squad's max HP
R = random.Random(SEED)
def pick(pairs):
    x = R.random(); a = 0
    for v,p in pairs:
        a += p
        if x < a: return v
    return pairs[-1][0]
def rstar(lo, hi): return lo + 0.5*R.randint(0, int((hi-lo)*2))
def foe(arch, ver, diff):
    h = ARCH[arch][0]; lo, hi = STAR[diff]; st = rstar(lo, hi)
    steps = {"normal":0,"elite":1,"boss":2}[ver]
    n_ab = pick(ODDS[min(5, (1 if VBYVER else st)+steps)]); hm, dm = 1.0, 1.1**n_ab; mods = [f"{n_ab} ability"]
    starred = [] if ver=="normal" else (["Tough"] if ver=="elite" and False else [])
    COUNT = {"easy":1,"medium":1,"hard":2,"nightmare":2}[diff]   # R98 / Enemy Mods 2: the starred count by difficulty
    if ver == "boss": starred = ["Tough"] + R.sample(["Resistant","Strong","Fast","Poisonous"], COUNT-1)
    if ver == "elite": starred = [R.choice(["Tough","Resistant","Strong","Fast","Poisonous"])]
    if diff == "easy" and ver == "elite": starred = ["Tough"]   # easy's 1 starred mod: the leader's Tough
    for m in starred:
        s2 = rstar(lo, hi); k = f(s2); mods.append(f"{m} {s2:g}★")
        if m in ("Tough","Resistant"): hm *= k
        else: dm *= k
    w = (1 + steps*BONUS) * (h*hm + (1-h)*dm) * R.uniform(0.9, 1.1)
    return dict(arch=arch, ver=ver, h=h, hm=hm, dm=dm, w=w, mods=mods, res=[m for m in starred if m=="Resistant"])
import json, os
TYPES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "types.json")))
ARCHNAME = {"Area Wizard":"Area Damage Wizard","Single Wizard":"Single Target Wizard"}
TYPE = None
def lean(a): return TYPE["lean"][ARCHNAME.get(a, a)] if TYPE else 1
def line(Z, diff, lead):
    ranks = [None]*Z
    if lead:
        cands = [a for a,(h,rk) in ARCH.items() if any(rk[i]=="S" for i in range(Z))]
        a = pick([(c, lean(c)/sum(lean(x) for x in cands)) for c in cands]); i = next(i for i in range(Z) if ARCH[a][1][i]=="S"); ranks[i] = foe(a, lead, diff)
    for i in range(Z):
        if ranks[i]: continue
        pool = [(a, WANT[rk[i]]*lean(a)) for a,(h,rk) in ARCH.items() if WANT[rk[i]]]
        tot = sum(p for _,p in pool); a = pick([(a, p/tot) for a,p in pool]); ranks[i] = foe(a, "normal", diff)
    return ranks
def fight(F, mercs, Y, dps):  # continuous stepping: foes hit the front merc, mercs hit the front foe
    fh = [x["HP"] for x in F]; mh = mercs[:]; t = 0; dealt = 0
    while fh and any(m > 0 for m in mh):
        alive = [i for i,m in enumerate(mh) if m > 0]; out = Y*len(alive); inc = sum(dps[-len(fh):])
        tf = fh[0]/out; tm = mh[alive[0]]/inc if inc else 1e9; dt = min(tf, tm)
        fh[0] -= out*dt; mh[alive[0]] -= inc*dt; dealt += inc*dt; t += dt
        if fh[0] <= 1e-9: fh.pop(0)
        if mh[alive[0]] <= 1e-9: mh[alive[0]] = 0
    return t, dealt, mh, len(fh) == 0
def build(F, B):
    W = sum(x["w"] for x in F)
    for x in F:
        s = B*x["w"]/W; hp_part = x["h"]*x["hm"]; d_part = (1-x["h"])*x["dm"]
        x["HPp"] = s*hp_part/(hp_part+d_part); x["Dp"] = s - x["HPp"]; x["HP"] = 2*x["HPp"]; x["share"] = s

import edge as EDGE
def derive(F, N, T, B, X, kl):
    # HP: the line's total is B / lambda, shared by the HP points; damage: the plain line's threat, matched by the R89 sum
    k, lam = kl; Z = len(F); P = sum(x["HPp"] for x in F)
    for x in F: x["HP"] = B/lam * x["HPp"]/P
    C = 0; S = 0
    for x in F: C += x["HP"]; S += x["Dp"]*C
    d_ref = k*X*lam/T                    # each plain foe's damage a second
    target = d_ref * B*(Z+1)/(2*lam)     # the plain line's threat: sum of d x the HP in front of and at each foe
    return [target/S*x["Dp"] for x in F]
def quest(diff, lv, nfights, N, show=True):
    wp = WP[lv]; X = 50*wp; Y = 5*wp*(1+E[diff][LV.index(lv)]); mercs = [X]*N
    if show: print(f"\n=== {diff.upper()} Lv {lv}: squad {N} x (HP {X:.0f}, DPS {Y:.1f}), {nfights} fight(s) [bonus {BONUS:g}, seed {SEED}]")
    global TYPE; TYPE = R.choice(TYPES)
    medium_elite = R.random() < 0.5   # R100: medium one elite in half the quests, in its first normal fight
    plan = [("elite", 12)] if diff=="easy" else [("elite" if diff!="medium" or (j==0 and medium_elite) else None, 10) for j in range(nfights-1)] + [("boss", 20)]
    out = []
    for j,(lead,T) in enumerate(plan):
        last = j == len(plan)-1; Z = R.randint(2, 4); F = line(Z, diff, lead); B = N*T*Y; build(F, B)
        kl = EDGE.last(N, Z, len(plan), SHARE) if last else (2*SHARE*N/(Z+1), 1.0)
        dps = derive(F, N, T, B, X, kl)
        t, dealt, mh, won = fight(F, mercs, Y, dps)
        out.append((diff, lv, j+1, last, T, t, won, sum(mh)/(N*X)))
        if show:
            print(f"-- fight {j+1} ({T} s, k {kl[0]:.3f}, lambda {kl[1]:.3f}; {'wipe edge' if last else f'deals {SHARE:.0%} of squad HP'}): {Z} foes, lasted {t:.1f} s, dealt {dealt:.0f}, {'won' if won else 'LOST'}")
            for x,d in zip(F,dps):
                print(f"   {x['ver']:6} {x['arch']:16} w {x['w']:.2f} | HP {x['HP']:6.0f}  DPS {d:6.1f}  hit/2s {d*2:6.0f} ({d*2/X:4.0%} of a merc)  [{', '.join(x['mods'])}]")
        mercs = [min(X, m + 0.15*X) if m > 0 else 0 for m in mh] if not last else mh
        if show: print("   mercs after:", [f"{m:.0f}" for m in mercs])
    return out
if __name__ == "__main__":
    quest("easy", 1, 1, 1); quest("easy", 6, 1, 2); quest("medium", 11, 2, 3); quest("hard", 16, 3, 3); quest("nightmare", 21, 3, 3)
