"""Ten people posed afresh, one a call as in the game, the sounds in the same answer (B40 step 3).  python3 -B ten.py -> raw/ten.json"""
import sys, os, json, glob, random, time, concurrent.futures as cf; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H + '/../E-0646-*')[0]); import table as t
random.seed(40); I = []
for i, T in enumerate(random.sample(t.TABLES, 10)):      # ten races and genders, half mercs half thralls, fighters and workers in turn
    c = [f'{T}/{k}' for k, r in t.table(T)[0].items() if r['kind'] == ('merc', 'thrall')[i % 2] and k in t.table(T)[1] and bool(t.skill(r)) == (i % 4 < 2)]; I.append(random.choice(sorted(c)))
def one(s):
    c = t.ask(t.HEAD + t.read('concept.md') + t.ideas([s]), [t.row(s)], [s], t.C, 'ideas ' + s); a0 = time.time()
    a = t.ask(t.HEAD + t.read('art.md') + '\n\n' + t.PS.PART, [t.row(s, ideas={k: c[0][k] for k in t.C})], [s], t.F, 'lines ' + s); r = t.get(s)[0]
    return {'id': s, 'name': r['name'], 'kind': r['kind'], 'job': r['job'], 'kit': t.get(s)[1]['kit'], 'out': t.get(s)[1]['out'], 'ideas': c[0], 'art': a[0], 'secs': round(time.time() - a0)}
with cf.ThreadPoolExecutor(3) as X: R = list(X.map(one, I))
json.dump(R, open(H + '/raw/ten.json', 'w'), ensure_ascii=False, indent=1)
for r in R:
    a = r['art']; print(f"\n{r['name']} | {r['job']} | {r['kit']} | {r['secs']} s\n  leisure: {a['leisure']}\n  work: {a['a']} THEN {a['b']}\n  blow: {a['windup']} THEN {a['attack']}\n  {json.dumps(a['sounds'], ensure_ascii=False)}")
