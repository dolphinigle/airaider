# D-0619: write the engine's archetype data file from archetypes-v2.json (this folder stays the source).
# Per archetype only name, what, gender, words (when gendered), clashes and talk (E-0215 round 5: scripts/talk.json, how it sounds and
# the everyday thing on its mind), and temperament (the thrall temperament it maps to, E-0358 temperaments.json, D-0861: a thrall's voice
# set, E-0365); plus byTrait, the pool of each personality trait.
#   python3 experiments/E-0215-…/scripts/export.py
import json, os, glob
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "archetypes-v2.json")
OUT = os.path.join(HERE, "..", "..", "..", "v5", "src", "engine", "data", "archetypes.json")
d = json.load(open(SRC))
names = {a["name"] for a in d["archetypes"]}
for t, pool in d["byTrait"].items():
    for n in pool: assert n in names, (t, n)
TALK = os.path.join(HERE, "talk.json")
talk = json.load(open(TALK)) if os.path.exists(TALK) else {}
missing = sorted(names - set(talk))
if talk and missing: print("no talk cue:", ", ".join(missing))
TEMP = {a: t for t, v in json.load(open(glob.glob(os.path.join(HERE, '..', '..', 'E-0358-*', 'temperaments.json'))[0])).items() if not t.startswith('_') for a in v['archetypes']}
assert names <= set(TEMP), sorted(names - set(TEMP))
arch = [{**{k: a[k] for k in ("name", "what", "gender", "words", "clashes") if k in a}, **({"talk": talk[a["name"]]} if a["name"] in talk else {}), "temperament": TEMP[a["name"]]} for a in d["archetypes"]]
with open(OUT, "w") as f:
    json.dump({"archetypes": arch, "byTrait": d["byTrait"]}, f, indent=1, ensure_ascii=False)
    f.write("\n")
print(f"{len(arch)} archetypes, {len(d['byTrait'])} pools -> {os.path.relpath(OUT)}")
