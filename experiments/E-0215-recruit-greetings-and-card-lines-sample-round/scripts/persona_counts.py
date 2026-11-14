# E-0215, D-0619: count a Persona round (samples/persona-round<N>.json). Mechanical first pass; the README's counts are
# this script's, checked by eye (a tail word is matched to a trait by its first four letters: "kind heart" -> Kind).
#   python3 experiments/E-0215-…/scripts/persona_counts.py 1
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
N = sys.argv[1] if len(sys.argv) > 1 else "1"
rows = json.load(open(os.path.join(HERE, "..", "samples", f"persona-round{N}.json")))
SAMPLES = {"tsundere ice queen with a good heart", "genki femme fatale", "diligent klutz"}
FILLER = {"with", "a", "an", "the", "and", "heart", "of", "who"}
words = lambda s: re.findall(r"[a-z]+", s.lower().replace("-", " "))
stem = lambda w: w[:4]
c = dict(n=len(rows), words2to5=0, wordsOut=[], usesClaimed=0, notUsing=[], tails=[], copies=0, rejected=[])
for r in rows:
    p, took = r["out"].get("persona") or "", r["out"].get("archetypes") or []
    single = len(r["input"]["personality"]) == 1
    n = len(words(p))
    if (1 if single else 2) <= n <= 5: c["words2to5"] += 1
    else: c["wordsOut"].append((r["id"], n, p))
    pw = words(p); pstems = {stem(w) for w in pw}
    used = all(any(stem(w) in pstems for w in words(a) if w != "the") for a in took)
    if used: c["usesClaimed"] += 1
    else: c["notUsing"].append((r["id"], took, p))
    arch_stems = {stem(w) for a in took for w in words(a)}
    tail = [w for w in pw if stem(w) not in arch_stems and w not in FILLER]
    if tail:
        tr = {d["name"]: d["trait"] for d in r["input"]["dealt"]}
        shown = {tr.get(a) for a in took}
        kinds = []
        for w in tail:
            pers = [t for t in r["input"]["personality"] if stem(t.lower()) == stem(w)]
            other = [t for t in r["input"]["traits"] if t not in r["input"]["personality"] and stem(t.lower()) == stem(w)]
            kinds.append(f"{w}: " + (("personality trait not shown" if pers[0] not in shown else "personality trait already shown") if pers else f"other trait ({other[0]})" if other else "not a trait (corollary or meaning)"))
        c["tails"].append((r["id"], p, kinds))
    if p.lower() in SAMPLES: c["copies"] += 1
    if r["bad"]: c["rejected"].append((r["id"], r["bad"]))
print(json.dumps(c, indent=1))
