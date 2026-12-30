"""The finished lines of a run: python3 final.py TAG   -> final/<archetype>.json (raw stays in raw/)
{"voice": .., "lines": {"<group>/<moment>": {"man": [..], "woman": [..]}}, "own": {"<skill>": {"man": {"<moment>": [..]}}}, "placeholder": ["curio/.."]}   refuses a voice with a gap
--voices "a;b": writes only these files (all voices are still compared)"""
import json, sys, collections
import lines as L, rules as Q
from write import RAW, slug, opt
def best(R):
    """R: voice -> rows of a run, spares and all -> the lines the game gets, as many a moment as it wants: of the spares the one goes whose idea most other voices have at that moment, else the last"""
    J = Q.Jokes(); [J.add(r['t'], r['k'], v) for v, rs in R.items() for r in rs]; out = {}
    def common(r): b, ps = J.pairs(r['t'], r['k']); return max((len(J.by[b][p]) for p in ps), default=0)
    for v, rs in R.items():
        by = collections.defaultdict(list); [by[r['k']].append(r) for r in rs]; gone = set()
        for k, x in by.items():
            m = len(x) - L.wants(k)
            if m > 0: gone |= {id(r) for _, _, r in sorted(((common(r) if common(r) > 3 else 0, i, r) for i, r in enumerate(x)), key=lambda q: q[:2])[-m:]}
        out[v] = [r for r in rs if id(r) not in gone]
    return out
if __name__ == '__main__':
    out = L.H / 'final'; out.mkdir(exist_ok=True); n = 0; R = best({v: [json.loads(l) for l in (RAW / sys.argv[1] / f'{slug(v)}.jsonl').read_text().splitlines()] for v in L.SPEAK if (RAW / sys.argv[1] / f'{slug(v)}.jsonl').exists()})
    V = opt('--voices'); V = V.split(';') if V else L.SPEAK
    for v in L.SPEAK:
        if v not in R or v not in V: continue
        by = collections.defaultdict(list)
        for r in R[v]: by[r['k']].append(r['t'])
        gap = [k for k in L.keys(v) if len(by[k]) < L.wants(k)]
        if gap: print('GAP', v, len(gap), gap[0]); continue
        d = dict(voice=v, lines=collections.defaultdict(dict), own=collections.defaultdict(lambda: collections.defaultdict(dict)), placeholder=[])
        for k in L.keys(v):
            n += len(by[k])
            if k.startswith('own/'): _, s, x, m = k.split('/', 3); d['own'][s][x][m] = by[k]
            else: d['lines'][L.base(k)][L.sex(k)] = by[k]
        d['placeholder'] = [k for k in d['lines'] if k.startswith('curio/')]; (out / f'{slug(v)}.json').write_text(json.dumps(d, ensure_ascii=False, indent=0))
    print(n, 'lines')
