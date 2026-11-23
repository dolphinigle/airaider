# E-0392: the fight paper with hits in steps (pen and paper, no engine). E-0387's paper.py lines played three ways:
#   cont  : E-0387's continuous fight (the paper as it stands)
#   step  : the engine's timing rules (sim.ts): 0.1 s ticks; mercs all first use at the first tick at or after 2/3 of the cooldown,
#           then every cooldown (u.next = now + cd); foes first at cd x 2/3 x (1 - U), then every cd (fo.next += cd); mercs act
#           before foes in a tick; each hit = damage a second x cooldown on the front unit; overkill lost on both sides
#   fixed : the stepped line after the derived correction (`correct`)
# A check of the derivation against its own model, not a tuning loop: nothing here is fitted.
import sys, os, json, math, random, statistics as st
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", [d for d in os.listdir(os.path.join(HERE, "..")) if d.startswith("E-0387-")][0]))
import paper, edge as EDGE

DT, OP, C = 0.1, 2 / 3, 2.0           # P.fight.dt, P.fight.opening, P.foes.cooldown (the mercs' Attack and a foe's normal cooldown)
SLOW, QUICK = 2.0, 0.5                # P.foes.slowCd, quickCd
MARGIN = float(sys.argv[1]) if len(sys.argv) > 1 else 0.85
FOES = json.load(open(os.path.join(HERE, "../../v5/src/engine/data/foes.json")))
POOL = {a["name"]: a["pool"] for a in FOES["archetypes"]}
SPEED = {k: ("slow" if "twice the cooldown" in v["rule"] else "quick" if "half the cooldown" in v["rule"] else "") for k, v in FOES["abilities"].items()}
def foe_cd(arch, R):
    ab = R.choice(POOL[paper.ARCHNAME.get(arch, arch)])
    return C * (SLOW if SPEED.get(ab) == "slow" else QUICK if SPEED.get(ab) == "quick" else 1)

def first_tick(x):  # the first tick at or after time x (the engine acts when t >= next - EPS)
    return math.ceil(x / DT - 1e-9) * DT

def stepped(HP, mercs, Y, dps, cds, R):
    """One fight under the engine's timing; returns (length, foe damage landed, merc HP after, won)."""
    fh = HP[:]; mh = mercs[:]; alive = [i for i, m in enumerate(mh) if m > 0]
    mnext = {i: C * OP for i in alive}
    fnext = [cd * OP * (1 - R.random()) for cd in cds]
    fi = 0; landed = 0.0; k = 0
    while True:
        k += 1; t = k * DT
        for i in alive[:]:
            if mh[i] <= 0 or t < mnext[i] - 1e-9: continue
            mnext[i] = t + C
            while fi < len(fh) and fh[fi] <= 1e-9: fi += 1
            if fi >= len(fh): break
            fh[fi] -= min(Y * C, fh[fi])
            if fh[fi] <= 1e-9:
                fi += 1
                if fi >= len(fh): return t, landed, mh, True
        for j in range(fi, len(fh)):
            if t < fnext[j] - 1e-9: continue
            fnext[j] += cds[j]
            front = next((i for i in alive if mh[i] > 0), None)
            if front is None: break
            dmg = min(dps[j] * cds[j], mh[front]); mh[front] -= dmg; landed += dmg
            if mh[front] <= 1e-9:
                mh[front] = 0
                if all(mh[i] <= 0 for i in alive): return t, landed, mh, False
        if t > 120: return t, landed, mh, False

# The phase constants: exact expectations over the engine's timing (a foe's first act uniform in its cd x opening, then on its cd; the
# mercs' uses on their fixed grid; ticks; mercs act first in a tick), not the uniform-phase guesses: with the mercs and most foes on the
# same 2 s cooldown the phases lock (a foe's first hit always lands before the mercs' first use).
O_M = first_tick(C * OP); OFF_M = O_M - C / 2      # the mercs' first use and its offset from half a cooldown
def _taus(cd, n=600): return [cd * OP * (i + 0.5) / n for i in range(n)]   # unrounded: the sim keeps fo.next += cd off the tick grid
def _act(tau, k, cd): return first_tick(tau + k * cd)                        # each act at the first tick at or after it (audit fix)
def foe_lead(cd):
    """A foe's damage over its life = d x (its life + lead): its hits before it dies at a merc use, less the paper's d x t."""
    ts = [O_M + C * j for j in range(4, 16)]
    return st.mean(cd * sum(1 for k in range(200) if _act(tau, k, cd) < t - 1e-9) - t for tau in _taus(cd) for t in ts)
def merc_fall_waste(cd):
    """A merc felled by a foe of cooldown cd has delivered Y x (t_f - OFF_M - this): its uses up to the fall (it acts first in a tick)."""
    out = []
    for tau in _taus(cd):
        for k in range(8, 20):
            tf = _act(tau, k, cd); out.append((tf - OFF_M) - C * sum(1 for j in range(200) if O_M + C * j <= tf + 1e-9))
    return st.mean(out)
from functools import lru_cache
LEAD_ = lru_cache(None)(foe_lead); MFW_ = lru_cache(None)(merc_fall_waste)
class _K(dict):
    def __init__(self, f): self.f = f
    def __getitem__(self, cd): return self.f(round(cd, 6))
LEAD, MFW = _K(LEAD_), _K(MFW_)

def correct(HP, dps, cds, n, Y, X, hs, last):
    """The derived correction (R89 with hits in steps): each side's damage over a life is its continuous damage shifted by its phase
    (the mercs' late first use, the foes' lead), less the overkill at each kill but the last (the fight ends on it). The expected
    waste moves into the line's inputs and the existing rules set the line for them:
      foe HP: each after the first - half a merc hit (the overkill on the foe before it); front first - n x Y x OFF_M (the mercs' late
      first use); at the wipe edge, back first - (n - 1) x Y x the merc fall waste (a merc's bar lost when it falls), so the stepped line
      dies when the paper's does;
      foe damage x g. The foes' lead l = sum d x LEAD[cd] lands on the front merc; at the wipe edge each fall's overkill w (half the
      size-biased foe hit, sum d^2 cd / 2 sum d) lands on the merc behind it.
        a normal fight: the lead is part of its share D (s of the squad's max HP): g = D / (D + l);
        the last fight: R100's closed-form edge k = 2 sum_j (n - j + 1) h_j / (N (Z + 1)) for the state with the lead and the
        overkill moved in (h_1 - g l, h_j + g w behind it); k is linear in the state, so g = 1 / (1 - n ((n - 1) w / 2 - l) / S),
        S = sum_j (n - j + 1) h_j (hs: the squad's HP shares front to back, the table's state)."""
    hp = [h - (Y * C / 2 if i else 0) for i, h in enumerate(HP)]
    def take(amt, order):
        for i in order:
            x = min(amt, hp[i] - 1); hp[i] -= x; amt -= x
            if amt <= 1e-9: break
    take(n * Y * OFF_M, range(len(hp)))
    l = sum(d * LEAD[cd] for d, cd in zip(dps, cds))
    if not last:
        D = paper.SHARE * n * X
        g = D / (D + l)
    else:
        take((len(hs) - 1) * Y * sum(d * MFW[cd] for d, cd in zip(dps, cds)) / sum(dps), reversed(range(len(hp))))
        w = sum(d * d * cd for d, cd in zip(dps, cds)) / (2 * sum(dps))
        S = sum((len(hs) - j) * h for j, h in enumerate(hs))
        g = 1 / (1 - len(hs) * ((len(hs) - 1) * w / 2 - l) / (S * X))
    return hp, [g * d for d in dps]

SHAPES = (("easy", 1, 1, 1), ("easy", 6, 1, 2), ("medium", 11, 2, 3), ("hard", 16, 2, 3), ("hard", 16, 3, 3), ("nightmare", 21, 3, 3))
def quest(diff, lv, nf, N, seed):
    paper.R.seed(seed); R = random.Random(seed * 7919)
    wp = paper.WP[lv]; X = 50 * wp; Y = 5 * wp * (1 + paper.E[diff][paper.LV.index(lv)])
    paper.TYPE = paper.R.choice(paper.TYPES)
    med = paper.R.random() < 0.5
    roll = R.uniform(0.95, 1.05)   # R96: the quest's ±5% roll on its foes' budget (P.foes.questRoll)
    plan = [("elite", 12)] if diff == "easy" else [("elite" if diff != "medium" or (j == 0 and med) else None, 10) for j in range(nf - 1)] + [("boss", 20)]
    squads = {m: [X] * N for m in ("cont", "step", "fixed")}; rows = []
    for j, (lead, T) in enumerate(plan):
        last = j == len(plan) - 1; Z = paper.R.randint(2, 4); F = paper.line(Z, diff, lead); B = N * T * Y * roll * (R.uniform(0.8, 1.0) if diff == 'easy' else 1); paper.build(F, B)   # R95: easy's leeway
        kl = EDGE.last(N, Z, len(plan), paper.SHARE) if last else (2 * paper.SHARE * N / (Z + 1), 1.0)
        dps = paper.derive(F, N, T, B, X, kl); HP = [x["HP"] for x in F]; cds = [foe_cd(x["arch"], R) for x in F]
        m = MARGIN if last else 1.0
        phase = R.getstate()
        for mode in ("cont", "step", "fixed"):
            ms = squads[mode]; n = sum(1 for v in ms if v > 0)
            if mode == "cont":
                for x, h in zip(F, HP): x["HP"] = h
                L, landed, after, won = paper.fight(F, ms, Y, [d * m for d in dps])
            else:
                R.setstate(phase)   # the same foe phases for both stepped modes
                hp, dd = (HP, dps) if mode == "step" else correct(HP, dps, cds, n, Y, X, EDGE.state(N, len(plan), paper.SHARE), last)
                L, landed, after, won = stepped(hp, ms, Y, [d * m for d in dd], cds, R)
            downs = sum(1 for a, b in zip(ms, after) if a > 0 and b <= 0)
            rows.append(dict(shape=(diff, lv, nf, N), fight=j + 1, last=last, mode=mode, T=T, L=L, dealt=landed / (paper.SHARE * N * X), won=won, left=sum(after) / (N * X), downs=downs))
            squads[mode] = [min(X, v + 0.15 * X) if v > 0 else 0 for v in after] if not last else after
    return rows

if __name__ == "__main__":
    print("phase constants (s): mercs' first use", round(O_M, 3), "offset", round(OFF_M, 3), "| foe lead by cd", {cd: round(LEAD[cd], 3) for cd in (1.0, 2.0, 4.0, 2 * 0.917)}, "| merc fall waste by the killer's cd", {cd: round(MFW[cd], 3) for cd in (1.0, 2.0, 4.0, 2 * 0.917)})
    rows = []
    for seed in range(1, 301):
        for s in SHAPES: rows += quest(*s, seed)
    print(f"edgeMargin on the last fight: {MARGIN}")
    print("normal fights (they should last T and deal the share s = 15%):")
    for mode in ("cont", "step", "fixed"):
        rs = [r for r in rows if not r["last"] and r["mode"] == mode]
        print(f"  {mode:5}: length {st.mean(r['L'] for r in rs):5.2f} s (T 10)  length/T {st.mean(r['L']/r['T'] for r in rs):.3f}  dealt / s {st.mean(r['dealt'] for r in rs):.3f}   n {len(rs)}")
    print("quests (the last fight at the edge x margin):")
    for s in SHAPES:
        line = f"  {s[0]:9} Lv{s[1]:2} {s[2]} fights {s[3]} mercs:"
        for mode in ("cont", "step", "fixed"):
            rs = [r for r in rows if r["last"] and r["mode"] == mode and r["shape"] == s]
            qs = [r for r in rows if r["mode"] == mode and r["shape"] == s]
            seeds = len(rs); downs = sum(r["downs"] for r in qs) / seeds
            line += f" | {mode} won {sum(r['won'] for r in rs)/seeds:4.0%} downs {downs:.2f} left {st.mean(r['left'] for r in rs):.2f} last L/T {st.mean(r['L']/r['T'] for r in rs):.2f}"
        print(line)
