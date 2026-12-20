"""E-0564: the repeat read's findings (tables/gender-GEN.json) to each table's redo-notes.json (a person) and mend.json (an outfit only).
The approved benchmark tables (wolfkin men, pt 1774) and the drawn looks are never the one to change: their partner changes instead.
  python3 gender_fix.py man|woman   -> prints the ids per table; old mend.json / redo-notes.json are moved to *-pre-GEN.json first"""
import json, os, sys, glob
from collections import defaultdict
GEN = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)) + '/tables'
BENCH = {'man': {'wolfkin'}, 'woman': set()}[GEN]
keep = set()
for f in glob.glob(f'{H}/*-{GEN}/*/prompts/*.txt'): keep.add(f.split('/tables/')[1].split('-')[0] + '/' + os.path.basename(f)[:-4])
fixed = lambda k: k in keep or k.split('/')[0] in BENCH
F = json.load(open(f'{H}/gender-{GEN}.json')); P = defaultdict(dict); O = defaultdict(dict); seen = set()
for x in F:
    a, b = x['change'], x['like']
    if fixed(a): a, b = b, a
    if fixed(a) or frozenset((a, b)) in seen: continue
    seen.add(frozenset((a, b))); rc, i = a.split('/')
    (P if x['what'] == 'person' else O)[rc].setdefault(i, []).append(f'{x["what"]} of {b}: {x["why"]}')
RACES = sorted({os.path.basename(d).rsplit('-', 1)[0] for d in glob.glob(f'{H}/*-{GEN}')})
for rc in RACES:
    d = f'{H}/{rc}-{GEN}'
    for k in ('merc', 'thrall'):
        if os.path.exists(f'{d}/redo-{k}.txt'): os.rename(f'{d}/redo-{k}.txt', f'{d}/redo-pre-{GEN}-{k}.txt'); os.path.exists(f'{d}/redo-{k}.txt.raw') and os.rename(f'{d}/redo-{k}.txt.raw', f'{d}/redo-pre-{GEN}-{k}.txt.raw')
    for n in ('redo-notes.json', 'mend.json'):
        if os.path.exists(f'{d}/{n}') and not os.path.exists(f'{d}/{n[:-5]}-pre-{GEN}.json'): os.rename(f'{d}/{n}', f'{d}/{n[:-5]}-pre-{GEN}.json')
    p = {i: '; '.join(v) for i, v in P[rc].items()}; o = {i: '; '.join(v) for i, v in O[rc].items() if i not in p}
    if p: json.dump(p, open(f'{d}/redo-notes.json', 'w'), indent=1, ensure_ascii=False)
    if o: json.dump(o, open(f'{d}/mend.json', 'w'), indent=1, ensure_ascii=False)
    elif os.path.exists(f'{d}/mend.json'): os.remove(f'{d}/mend.json')
    print(rc, len(p), 'persons', len(o), 'outfits'); open(f'{d}/redo-ids.txt', 'w').write(' '.join(p))
