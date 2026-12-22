"""A random part of finished tables to read: python3 run_sample.py N SEED TABLE... (N cards a table); then what the tables have in common: triggers told twice, how goods come, openings."""
import collections, json, random, re, sys
n, R, T = int(sys.argv[1]), random.Random(int(sys.argv[2])), sys.argv[3:]
for t in T:
    if t[0] == 'f':
        E = {e['n']: e for e in map(json.loads, open(f'table/run/{t}-events.jsonl'))}; C = [json.loads(l) for l in open(f'table/run/{t}-cards.jsonl')]
    else: C = [json.loads(l) for l in open(f'table/run/{t}.jsonl')]; E = {e['n']: e for e in C}
    print(f'== {t}: thanked {sum(bool(re.search(r"thank|grateful|gave us", c["text"])) for c in C) * 100 // len(C)}%, words {sum(len(c["text"].split()) for c in C) // len(C)}')
    for c in sorted(R.sample(C, n), key=lambda c: c['n']):
        e = E[c['n']]; print(f"{c['n']}{'.' + str(c['v']) if 'v' in c else ''} {e['star']}* [{e.get('needs') or e.get('news', '')[:70]}] => {e['effect']} | {c['title']}: {c['text']}" + (' !! ' + '; '.join(c['left']) if c['left'] else ''))
import glob
N = collections.defaultdict(list); ti = collections.Counter()
for f in sorted(glob.glob('table/run/f??-events.jsonl')):
    for e in map(json.loads, open(f)):
        if e['needs']: N[(e['needs'], e['effect'])].append(f[10:13] + ':' + str(e['n']))
for f in glob.glob('table/run/f??-cards.jsonl') + glob.glob('table/run/o??.jsonl'):
    for l in open(f): ti[json.loads(l)['title'].lower()] += 1
print('same trigger and effect:', {k: v for k, v in N.items() if len(v) > 1}); print('titles used twice:', sum(v > 1 for v in ti.values()), 'of', len(ti), [k for k, v in ti.items() if v > 1][:12])
