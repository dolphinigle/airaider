"""The finished lines of a run: python3 final.py TAG   -> final/<archetype>.json (raw stays in raw/)
{"voice": .., "lines": {"<group>/<moment>": {"man": [..], "woman": [..]}}, "own": {"<skill>": {"man": {"<moment>": [..]}}}, "placeholder": ["curio/.."]}   refuses a voice with a gap
--voices "a;b": writes only these files (all voices are still compared)
python3 final.py add TAG GROUP: puts one group written later into the files that are there; every older line stays as it is
python3 final.py more TAG PACK,PACK: the packs of lines.py PACK, behind the lines that are there"""
import json, sys, collections
import lines as L, rules as Q
from write import RAW, slug, opt, finished
def best(R, short=None):
    """R: voice -> rows of a run, spares and all -> the lines the game gets, as many a moment as it wants: of the spares the one goes whose idea most other voices have at that moment, else the last"""
    J = Q.Jokes(); [J.add(r['t'], r['k'], v) for v, rs in R.items() for r in rs]; out = {}
    def common(r): b, ps = J.pairs(r['t'], r['k']); return max((len(J.by[b][p]) for p in ps), default=0)
    for v, rs in R.items():
        by = collections.defaultdict(list); [by[r['k']].append(r) for r in rs]; gone = set()
        for k, x in by.items():
            m = len(x) - (short[v][k] if short else L.wants(k))
            if m > 0: gone |= {id(r) for _, _, r in sorted(((common(r) if common(r) > 3 else 0, i, r) for i, r in enumerate(x)), key=lambda q: q[:2])[-m:]}
        out[v] = [r for r in rs if id(r) not in gone]
    return out
def more(tag, packs):
    """packs of L.PACK: the lines a run wrote go behind those that are there, which stay, until the number of lines.txt"""
    V = opt('--voices'); V = V.split(';') if V else L.SPEAK; R = {v: [json.loads(l) for l in (RAW / tag / f'{slug(v)}.jsonl').read_text().splitlines()] for v in L.SPEAK if (RAW / tag / f'{slug(v)}.jsonl').exists()}; K = {v: [k for p in packs.split(',') for k in L.pack(p, v)] for v in L.SPEAK}; short = {}; D = {}; gaps = n = 0
    for v in L.SPEAK: c = collections.Counter(r['k'] for r in finished(v)); short[v] = {k: L.wants(k) - c[k] for k in K[v]}; R[v] = [r for r in R.get(v, []) if r['k'] in short[v]]
    R = best(R, short)
    for v in V:
        d = json.loads((L.H / 'final' / f'{slug(v)}.json').read_text()); by = collections.defaultdict(list); [by[r['k']].append(r['t']) for r in R[v]]
        for k in K[v]:
            if len(by[k]) != short[v][k]: print('GAP', v, k, len(by[k]), 'of', short[v][k]); gaps += 1
            d['lines'].setdefault(L.base(k), {}).setdefault(L.sex(k), []).extend(by[k]); n += len(by[k])
        D[v] = d
    if gaps: sys.exit(f'{gaps} gaps: nothing written')
    for v, d in D.items(): (L.H / 'final' / f'{slug(v)}.json').write_text(json.dumps(d, ensure_ascii=False, indent=0))
    print(n, 'lines added to', len(D), 'files')
def add(tag, g):
    V = opt('--voices'); V = V.split(';') if V else L.SPEAK; R = {v: [json.loads(l) for l in (RAW / tag / f'{slug(v)}.jsonl').read_text().splitlines()] for v in L.SPEAK if (RAW / tag / f'{slug(v)}.jsonl').exists()}; R = best(R); D = {}; gaps = n = 0
    for v in V:
        d = json.loads((L.H / 'final' / f'{slug(v)}.json').read_text()); d['lines'] = {b: x for b, x in d['lines'].items() if not b.startswith(g + '/')}; by = collections.defaultdict(list); [by[r['k']].append(r['t']) for r in R.get(v, [])]
        for k in (k for k in L.keys(v) if k.startswith(g + '/')):
            if len(by[k]) != L.wants(k): print('GAP', v, k); gaps += 1
            d['lines'].setdefault(L.base(k), {})[L.sex(k)] = by[k]; n += len(by[k])
        D[v] = d
    if gaps: sys.exit(f'{gaps} gaps: nothing written')
    for v, d in D.items(): (L.H / 'final' / f'{slug(v)}.json').write_text(json.dumps(d, ensure_ascii=False, indent=0))
    print(n, 'lines added to', len(D), 'files')
if __name__ == '__main__' and sys.argv[1] == 'add': add(*sys.argv[2:4])
elif __name__ == '__main__' and sys.argv[1] == 'more': more(*sys.argv[2:4])
elif __name__ == '__main__':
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
