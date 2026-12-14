#!/usr/bin/env python3
"""E-0528 part B: calls.jsonl -> the table (model x effort x kind) as markdown, and the totals."""
import json, statistics as st, collections, os
H = os.path.dirname(os.path.abspath(__file__))
rows = [json.loads(l) for l in open(os.path.join(H, 'calls.jsonl')) if l.strip()]
g = collections.defaultdict(list)
for r in rows: g[(r['kind'], r['model'], r['effort'])].append(r)
def p90(xs): xs = sorted(xs); return xs[min(len(xs) - 1, int(round(0.9 * (len(xs) - 1))))]
out = ['| kind | model | effort | n | parses | passes | median s | p90 s | tokens in / out (reasoning) | $ per call | $ per 1,000 |', '|---|---|---|---|---|---|---|---|---|---|---|']
order = ['chat', 'report', 'run', 'look']
for k in sorted(g, key=lambda x: (order.index(x[0]), x[1], x[2])):
    xs = g[k]; n = len(xs); usd = st.mean(x['usd'] for x in xs)
    out.append(f"| {k[0]} | {k[1]} | {k[2]} | {n} | {sum(x['parse'] for x in xs)}/{n} | {sum(x['pass'] for x in xs)}/{n} | {st.median(x['ms'] for x in xs)/1000:.1f} | {p90([x['ms'] for x in xs])/1000:.1f} | "
               f"{round(st.mean(x['tin'] for x in xs))} / {round(st.mean(x['tout'] for x in xs))} ({round(st.mean(x['treason'] for x in xs))}) | {usd:.4f} | {usd*1000:.2f} |")
print('\n'.join(out))
print(f"\ntotal calls {len(rows)}, total ${sum(r['usd'] for r in rows):.3f}")
bad = collections.Counter((r['kind'], r['model'], r['effort'], b.split(':')[0][:60]) for r in rows for b in r.get('bad', []))
errs = [(r['kind'], r['model'], r['effort'], r.get('error')) for r in rows if r.get('error')]
print('\nrejected fields (kind, model, effort, field): count'); [print(' ', k, v) for k, v in bad.most_common(40)]
print('\nerrors'); [print(' ', e) for e in errs]
