# D-0619: write the engine's archetype data file from archetypes-v2.json (this folder stays the source).
# Per archetype only name, what, gender, words (when gendered) and clashes; plus byTrait, the pool of each personality trait.
#   python3 experiments/E-0215-…/scripts/export.py
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "archetypes-v2.json")
OUT = os.path.join(HERE, "..", "..", "..", "v5", "src", "engine", "data", "archetypes.json")
d = json.load(open(SRC))
names = {a["name"] for a in d["archetypes"]}
for t, pool in d["byTrait"].items():
    for n in pool: assert n in names, (t, n)
arch = [{k: a[k] for k in ("name", "what", "gender", "words", "clashes") if k in a} for a in d["archetypes"]]
with open(OUT, "w") as f:
    json.dump({"archetypes": arch, "byTrait": d["byTrait"]}, f, indent=1, ensure_ascii=False)
    f.write("\n")
print(f"{len(arch)} archetypes, {len(d['byTrait'])} pools -> {os.path.relpath(OUT)}")
