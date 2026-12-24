"""The work pictures again (the designer, 2026-12-24): one movement in one place, a second person only where the job is done to a person.
  RUN=1 python3 -B work.py sample ID.. | all [N]   -> work/<nn>.json;  python3 -B work.py show ID.."""
import collections, concurrent.futures as cf, glob, json, os, re, sys, table as T
WITH = {**dict.fromkeys(('punisher', 'intimidation', 'negotiation', 'roguery', 'gladiator', 'doctor'), 'yes'), 'leadership': 'maybe'}
PEOPLE = re.compile(r'\b(thrall|captive|prisoner|patient|customer|guest|recruit|pilgrim|soldier|trainee|merchant|gladiator|bather|villager|traveller|worker|noble|apprentice|squire|silhouette|crowd|listener|someone|somebody|woman|man)s?\b')
stem = lambda w: re.sub(r'(ies|es|s)$', '', w.lower()); SKIP = {'a', 'the', 'old', 'young', 'two', 'of', 'in', 'grown', 'male', 'female'}
def both(o, a, b): ws = {stem(w) for w in re.findall(r'\w+', o) if w.lower() not in SKIP}; return all(ws & {stem(w) for w in re.findall(r'\w+', k)} for k in (a, b))
A = {f"{t}/{x['id']}": x for t in T.TABLES for x in T.J(f'{T.HERE}/table/{t}.json')}; N = T.n
def row(s):
    r, x = T.get(s)[0], A[s]; k = T.trade(r); return json.dumps({'id': s, 'name': r['name'], 'who': r['twist'], 'job': T.job(r) if k not in T.BUILD else f'{T.BUILD[k][0]}: {T.BUILD[k][1]}', 'gear': r['kit'], **({'restraints': T.get(s)[1].get('res', '')} if r['kind'] == 'thrall' else {}), 'with': WITH.get(k, 'no'), 'now': {'work': x['concept']['work'], 'a': x['art']['a'], 'b': x['art']['b']}}, ensure_ascii=False)
def bad(x):
    w = WITH.get(T.trade(T.get(x['id'])[0]), 'no'); o = x['other'].strip(); b = [f for f in ('a', 'b') if not 6 <= N(x[f]) <= 20] + ([] if 2 <= N(x['work']) <= 11 else ['work']) + (['young'] if T.YOUNG.search(' '.join((x['a'], x['b'], o))) else [])
    if w == 'no' and o: b.append('alone')
    if not o and PEOPLE.search(re.sub(r"(his|her) own|patient(ly|,|\.|$)|like an? \w+ \w+", '', x['a'] + ' ' + x['b'])): b.append('names a person but other is empty')
    if o and not both(o, x['a'], x['b']): b.append('other in both, same word')
    return b
def write(ids, f):
    if os.path.exists(f): return
    msg = '\n'.join(map(row, ids)) + '\n\nReply with one JSON object per character, in this order, each on ONE line: {"id", "work", "a", "b", "other"}.'; keep = {}
    def go():
        r = T.P.lastjson(T.P.ask(open(T.HERE + '/work.md').read(), msg, effort='low', writes=False)[0], len(ids)); [x.update(id=i) for x, i in zip(r, ids) if i.endswith(x['id'])]; assert [x['id'] for x in r] == ids, 'ids'
        for x in r:
            if not bad(x): keep.setdefault(x['id'], {k: x[k].strip() for k in ('id', 'work', 'a', 'b', 'other')})
        m = [(x['id'], bad(x)) for x in r if x['id'] not in keep]; assert not m, m[:3]; return [keep[i] for i in ids]
    try: r = T.P.tries(go, os.path.basename(f))
    except SystemExit as e: print('GAVE UP', e, flush=True); r = [keep[i] for i in ids if i in keep]
    json.dump(r, open(f, 'w'), indent=1, ensure_ascii=False)
def done(): return {x['id']: x for f in sorted(glob.glob(T.HERE + '/work/*.json')) for x in T.J(f)}
if __name__ == '__main__':
    os.makedirs(T.HERE + '/work', exist_ok=True); D = done(); a = sys.argv[1]
    if a == 'show':
        for s in sys.argv[2:]: x = D[s]; print(f"\n{s} [{T.trade(T.get(s)[0])}] {x['other']}\n  {A[s]['concept']['work']}  ->  {x['work']}\n  A {x['a']}\n  B {x['b']}")
    else:
        I = [s for s in (sys.argv[2:] if a == 'sample' else A) if s not in D]; G = collections.defaultdict(list); [G[T.trade(T.get(s)[0])].append(s) for s in I]; k = 9 if a == 'sample' else 10; S = sorted(I, key=lambda s: (s.split('/')[0] if a == 'all' else '', T.trade(T.get(s)[0]))); B = [S[i:i + k] for i in range(0, len(S), k)]; m = len(glob.glob(T.HERE + '/work/*.json')); print(len(I), 'people', len(B), 'calls', flush=True)
        with cf.ThreadPoolExecutor(int(sys.argv[2]) if a == 'all' and len(sys.argv) > 2 else 8) as ex: list(ex.map(lambda z: write(z[1], f'{T.HERE}/work/{m + z[0]:04}.json'), enumerate(B)))
        print('END')
