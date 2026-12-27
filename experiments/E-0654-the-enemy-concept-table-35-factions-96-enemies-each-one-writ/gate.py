"""the full table for tools/art-gate.mjs: every enemy with its concept and its art concept -> art-full.json; the pilot in art-table.json stays: python3 -B gate.py"""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); J = lambda f: json.load(open(f'{H}/{f}')); o = []
for f in sorted(os.listdir(H + '/table')):
    S = {x['id']: x for x in J('splash/' + f)}
    for x in J('table/' + f): s = S.get(x['id']); o.append({'id': f"{f[:-5]}-{x['id']}", 'concept': x['who'], 'artConcept': f"{s['pose']} {s['place']}" if s else ''})
json.dump(o, open(H + '/art-full.json', 'w'), indent=0, ensure_ascii=False); g = J('art-table.json')
g.update(table='art-full.json', reader='a and b: read in the faction, across all and by the rules (README). c and d: the same readers (more.py), 2026-12-27', approved={'point': 2910, 'words': 'looks good.'}); json.dump(g, open(H + '/art-table.json', 'w'), indent=1, ensure_ascii=False)
print(len(o), 'rows,', sum(not x['artConcept'] for x in o), 'without an art concept')
