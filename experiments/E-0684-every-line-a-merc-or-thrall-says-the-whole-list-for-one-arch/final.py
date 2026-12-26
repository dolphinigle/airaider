"""The finished lines of a run: python3 final.py TAG   -> final/<archetype>.json (raw stays in raw/)
{"voice": .., "lines": {"<group>/<moment>": {"man": [..], "woman": [..]}}, "own": {"<skill>": {"man": {"<moment>": [..]}}}, "placeholder": ["curio/.."]}   refuses a voice with a gap"""
import json, sys, collections
import lines as L
from write import RAW, slug
out = L.H / 'final'; out.mkdir(exist_ok=True); n = 0
for v in L.SPEAK:
    p = RAW / sys.argv[1] / f'{slug(v)}.jsonl'
    if not p.exists(): continue
    by = collections.defaultdict(list)
    for r in map(json.loads, p.read_text().splitlines()): by[r['k']].append(r['t'])
    gap = [k for k in L.keys(v) if len(by[k]) < L.wants(k)]
    if gap: print('GAP', v, len(gap), gap[0]); continue
    d = dict(voice=v, lines=collections.defaultdict(dict), own=collections.defaultdict(lambda: collections.defaultdict(dict)), placeholder=[])
    for k in L.keys(v):
        n += len(by[k])
        if k.startswith('own/'): _, s, x, m = k.split('/', 3); d['own'][s][x][m] = by[k]
        else: d['lines'][L.base(k)][L.sex(k)] = by[k]
    d['placeholder'] = [k for k in d['lines'] if k.startswith('curio/')]; (out / f'{slug(v)}.json').write_text(json.dumps(d, ensure_ascii=False, indent=0))
print(n, 'lines')
