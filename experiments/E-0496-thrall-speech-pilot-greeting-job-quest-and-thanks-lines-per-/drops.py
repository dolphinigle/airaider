# E-0496: the readers' marks (marks-*.json, zero-context Opus, the designer's "remove the clever lines, clever bad") plus Claude's own
# marks (marks-claude.json) into drop.json, the drop list the pool tool reads before the cap. Each mark must be a line of candidates.json.
# python3 drops.py  -> drop.json and the count left per key (under 20 = top-up)
import json, glob, os, re
here = os.path.dirname(os.path.abspath(__file__))
norm = lambda s: re.sub(r'\s+', ' ', re.sub(r'[^a-z{} ]', '', s.lower())).strip()
old = json.load(open(f'{here}/drop.json')) if os.path.exists(f'{here}/drop.json') else {}
cand = {}
for f in sorted(glob.glob(f'{here}/candidates*.json')):
    for k, xs in json.load(open(f)).items(): cand.setdefault(k, set()).update(map(norm, xs))
drop, miss = {k: list(v) for k, v in old.items()}, []
for f in sorted(glob.glob(f'{here}/marks-*.json')):
    for k, xs in json.load(open(f)).items():
        for x in xs:
            if norm(x) not in cand.get(k, set()): miss.append((f, k, x)); continue
            if x not in drop.setdefault(k, []): drop[k].append(x)
json.dump(dict(sorted(drop.items())), open(f'{here}/drop.json', 'w'), indent=1, ensure_ascii=False)
print('marks not found in the candidates:', miss[:10], len(miss))
print('dropped:', sum(map(len, drop.values())))
