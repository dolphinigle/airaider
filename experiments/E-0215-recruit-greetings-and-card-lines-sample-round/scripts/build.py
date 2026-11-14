import json, itertools, hashlib, collections, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from data import A, SRC, RENAMES, POOL_EDITS, GENDERED

TRAITS = ["Brave", "Craven", "Calm", "Wrathful", "Humble", "Proud", "Patient", "Reckless",
          "Gregarious", "Quiet", "Kind", "Cruel", "Stubborn", "Fickle", "Zealous", "Cynical",
          "Chaste", "Lustful", "Honest", "Deceitful", "Temperate", "Greedy", "Diligent", "Lazy"]
OPP = {}
for i in range(0, 24, 2):
    OPP[TRAITS[i]] = TRAITS[i + 1]; OPP[TRAITS[i + 1]] = TRAITS[i]
HERE = os.path.dirname(os.path.abspath(__file__))
ART = set(json.load(open(os.path.join(HERE, "art_families.json"))))

POOL_MIN, POOL_MAX, TARGET, CAP, FAM_MAX = 10, 14, 12, 5, 3

arch = {}
for (name, aliases, what, fam, gender, src, pref, clashes) in A:
    assert name not in arch, name
    for t in pref + clashes: assert t in TRAITS, (name, t)
    assert not set(pref) & set(clashes), name
    assert len(what.split()) <= 18, (name, len(what.split()))
    arch[name] = dict(name=name, aliases=aliases, what=what, family=fam, gender=gender,
                      source=SRC[src], inArtTable=(name in ART or any(a in ART for a in aliases)),
                      pref=pref, clashes=clashes)

# ---- build pools: primary trait first, then secondary preferences by position
pools = {t: [] for t in TRAITS}
count = collections.Counter()
for t, ed in POOL_EDITS.items():
    for n in ed.get("add", []): pools[t].append(n); count[n] += 1
def can_add(t, n):
    a = arch[n]
    if n in POOL_EDITS.get(t, {}).get("drop", []): return False
    if n in pools[t] or t in a["clashes"] or count[n] >= CAP or len(pools[t]) >= POOL_MAX: return False
    fams = collections.Counter(arch[m]["family"] for m in pools[t])
    return fams[a["family"]] < FAM_MAX
for pos in range(5):
    for n, a in arch.items():
        if pos < len(a["pref"]):
            t = a["pref"][pos]
            if (pos == 0 or len(pools[t]) < TARGET) and can_add(t, n):
                pools[t].append(n); count[n] += 1
# an archetype still in no pool takes its best preferred pool with room (past the target, up to the max)
for n, a in arch.items():
    if count[n] == 0:
        for t in a["pref"]:
            if can_add(t, n): pools[t].append(n); count[n] += 1; break

# report
for t in TRAITS:
    print(t, len(pools[t]), pools[t])
missing = [n for n in arch if count[n] == 0]
print("not pooled:", missing)
short = {t: len(p) for t, p in pools.items() if len(p) < POOL_MIN}
print("short pools:", short)

# ---- deal simulation
def deal(traits, seed):
    quota = {2: 3, 3: 2}[len(traits)]
    dealt = []
    def ok(n):
        return n not in dealt and not (set(arch[n]["clashes"]) & set(traits))
    def order(t):
        return sorted(pools[t], key=lambda n: hashlib.md5(f"{seed}|{t}|{n}".encode()).hexdigest())
    for t in traits:
        got = 0
        for n in order(t):
            if got == quota: break
            if ok(n): dealt.append(n); got += 1
    for t in traits:  # top up
        for n in order(t):
            if len(dealt) >= 6: break
            if ok(n): dealt.append(n)
    return dealt[:6]

def legal(combo):
    return all(OPP[a] not in combo for a in combo)
combos = [c for k in (2, 3) for c in itertools.combinations(TRAITS, k) if legal(c)]
SEEDS = int(os.environ.get("SEEDS", 200))
appear = collections.Counter(); total = 0; mind = 99; minat = None
for c in combos:
    for s in range(SEEDS):
        d = deal(list(c), s)
        total += 1
        if len(d) < mind: mind, minat = len(d), c
        appear.update(d)
print("combos", len(combos), "deals", total, "minDealt", mind, minat)
top = appear.most_common(8)
print("top", [(n, round(100 * v / total, 1)) for n, v in top])
never = [n for n in arch if appear[n] == 0]
print("never", never)
print("pool counts per archetype", collections.Counter(count.values()))
fam = collections.Counter(a["family"] for a in arch.values())
print("archetypes", len(arch), dict(fam))

if "--write" in sys.argv:
    out = json.load(open(os.path.join(HERE, "extra.json")))
    archetypes = []
    for n, a in arch.items():
        fits = [t for t in TRAITS if n in pools[t]]
        archetypes.append(dict(name=n, aliases=a["aliases"], what=a["what"], family=a["family"],
                               gender=a["gender"], source=a["source"], inArtTable=a["inArtTable"],
                               fits=fits, clashes=a["clashes"], **({"words": GENDERED[n]} if n in GENDERED else {})))
    for m in out["mix"] + out["single"]:
        for n in m["dealt"]: assert n in arch, n
    doc = {"archetypes": archetypes, "byTrait": pools,
           "coverage": {"minDealt": mind, "deals": total, "combinations": len(combos), "seedsPerCombination": SEEDS,
                        "mostDealt": [{"name": n, "pct": round(100 * v / total, 1)} for n, v in appear.most_common(5)],
                        "neverDealt": never},
           "renames": RENAMES, "mix": out["mix"], "single": out["single"], "sources": out["sources"], "notes": out["notes"]}
    json.dump(doc, open(os.path.join(HERE, "..", "archetypes-v2.json"), "w"), indent=1, ensure_ascii=False)
    print("written")

if "--show" in sys.argv:
    for spec in sys.argv[sys.argv.index("--show") + 1:]:
        ts, seed = spec.split("@")
        print(spec, deal(ts.split("+"), int(seed)))
