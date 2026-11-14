"""Relabel a character file (old v1 archetype labels) to the v2 list.

    python3 translate.py <characters.json>

Writes <name>-v2.json into the experiment folder (one level up from this script).
A label resolves, in order: a v2 name; an old label in `renames`; an alias of a v2 name;
one of the file's own proposed labels. An old label split in two becomes archetype + second.
A character that would end with more than two labels, or holds a label that does not
resolve, is kept as it was and marked `unresolved`.
"""
import json, os, sys, collections

HERE = os.path.dirname(os.path.abspath(__file__))
EXP = os.path.dirname(HERE)
src = sys.argv[1]
d = json.load(open(src))
v2 = json.load(open(os.path.join(EXP, "archetypes-v2.json")))
names = [a["name"] for a in v2["archetypes"]]
alias = {x: a["name"] for a in v2["archetypes"] for x in a["aliases"]}
renames = v2["renames"]
for old, new in renames.items():
    for n in new: assert n in names, (old, n)

def resolve(label):
    if label in names: return [label]
    if label in renames: return list(renames[label])
    if label in alias: return [alias[label]]
    return None

proposed = []
for p in d.get("proposed", []):
    p = {k: v for k, v in p.items() if k != "sample"}  # D-0618: no sample persona per archetype
    r = resolve(p["name"])
    if r: p["alreadyInList"] = r
    proposed.append(p)
own = {p["name"] for p in proposed if "alreadyInList" not in p}

def resolve_any(label):
    r = resolve(label)
    if r is None and label in own: r = [label]
    return r

def labels_of(c): return [c["archetype"]] + ([c["second"]] if c.get("second") else [])

chars, relabelled, unresolved = [], 0, []
for c in d["characters"]:
    c = dict(c)
    sec = c.get("second")
    old = [c["archetype"]] + (list(sec) if isinstance(sec, list) else [sec] if sec else [])
    new, bad = [], []
    for label in old:
        r = resolve_any(label)
        if r is None: bad.append(f"'{label}' is not in the list"); continue
        for n in r:
            if n not in new: new.append(n)
    if not bad and len(new) > 2:
        bad.append(" + ".join(old) + " would become " + " + ".join(new))
    if bad:
        c["unresolved"] = "; ".join(bad)
        unresolved.append((c["name"], c["unresolved"]))
    else:
        if new != old: relabelled += 1
        c["archetype"] = new[0]
        c["second"] = new[1] if len(new) > 1 else None
    chars.append(c)

out = dict(d)
out["characters"] = chars
out["proposed"] = proposed
used = collections.Counter()
for c in chars:
    if "unresolved" in c: continue
    for k in ("archetype", "second"):
        if c[k]: used[c[k]] += 1
out["counts"] = dict(used.most_common())
out["unused"] = [n for n in names if n not in used]
if "compoundsSeen" in out:  # old compound labels and the split the researcher proposed (atoms); the designer's rulings replaced the atoms
    out["compoundsSeen"] = [{"label": x["label"], "characters": x.get("characters"), "now": resolve(x["label"]) or x["label"]}
                            for x in out["compoundsSeen"]]
out["translation"] = {"from": os.path.basename(src), "labels": "archetypes-v2.json",
                      "relabelled": relabelled, "unresolved": [n for n, _ in unresolved]}
stem = os.path.splitext(os.path.basename(src))[0]
dst = os.path.join(EXP, stem + "-v2.json")
json.dump(out, open(dst, "w"), indent=1, ensure_ascii=False)

print(f"{len(chars)} characters, {relabelled} relabelled, {len(unresolved)} unresolved -> {dst}")
for p in proposed:
    if "alreadyInList" in p and p["alreadyInList"] != [p["name"]]:
        print(f"  proposed '{p['name']}' is not a list name; it resolves to {' + '.join(p['alreadyInList'])}:")
        for o, c in zip(d["characters"], chars):
            if p["name"] in (o["archetype"], o.get("second")):
                print(f"    {c['name']}: {' + '.join(labels_of(o))} -> {' + '.join(labels_of(c))}")
    elif "alreadyInList" in p: print(f"  proposed '{p['name']}' is now in the list")
for n, why in unresolved: print(f"  UNRESOLVED {n}: {why}")
