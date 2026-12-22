"""The stars of the first two pilots, given again by the story (D-1103 point 2029): three readers who never see the old star, the middle one counts.
Only drawn events whose star the writer may choose; the fixed ones keep theirs. python3 restar.py [write] -> table/p100/restar.json; with `write`, into all.jsonl and two-final.jsonl"""
import json, sys, os
from concurrent.futures import ThreadPoolExecutor
import full_check as C, full_deal as D
R = {(r['cat'], r['what']): r for r in D.P['random']}; out = 'table/p100/restar.json'
def one(f):
    E = [json.loads(l) for l in open(f'table/p100/{f}.jsonl')]; W = {e['n']: e for e in E}
    with ThreadPoolExecutor(2) as ex: a, b = ex.map(lambda _: C.sizes(E, W), range(2))
    return f, {n: sorted((*a[n], b[n][0]))[1] for n in a}, {n: (*a[n], *b[n]) for n in a}
if not os.path.exists(out):
    with ThreadPoolExecutor(2) as ex: json.dump({f: (m, v) for f, m, v in ex.map(one, ('all', 'two-final'))}, open(out, 'w'))
Z = json.load(open(out))
for f, (m, v) in Z.items():
    E = [json.loads(l) for l in open(f'table/p100/{f}.jsonl')]
    for e in E:
        n = str(e['n'])
        if n not in m: continue
        r = R.get((e['cat'], e['row'])); g = D.given('drawn', r) if r else 'any star'; 
        if m[n] != e['star']: print(f, n, 'old', e['star'], 'new', m[n], v[n], 'GIVEN' if not g else '', '|', e['title'], '|', e['effect'])
        if 'write' in sys.argv and g: e['star'] = m[n]
    if 'write' in sys.argv: open(f'table/p100/{f}.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in E))
