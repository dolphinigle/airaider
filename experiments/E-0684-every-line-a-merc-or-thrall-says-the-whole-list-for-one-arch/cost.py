"""What a run cost, by the CLI's own total_cost_usd: python3 cost.py TAG [SINCE epoch]"""
import json, sys, collections
from write import RAW
d = RAW / sys.argv[1]; since = float(sys.argv[2]) if len(sys.argv) > 2 else 0
R = [r for r in map(json.loads, (d / 'calls.jsonl').read_text().splitlines()) if r['at'] > since]
for n, q in (('first calls', [r for r in R if not r.get('top')]), ('top-up calls', [r for r in R if r.get('top')])):
    if q: print(f"{n}: {len(q)}, lines back {sum(r['raw'] for r in q)}, kept {sum(r['kept'] for r in q)}, tokens a line {sum(r['tok'] for r in q) / max(1, sum(r['raw'] for r in q)):.0f}, ${sum(r['usd'] for r in q):.2f}, ${sum(r['usd'] for r in q) / max(1, sum(r['kept'] for r in q)):.5f} a line, {sum(r['sec'] for r in q) / len(q):.0f} s a call")
c = collections.Counter()
for r in R: c.update(r['drop'])
print('dropped by code:', dict(c.most_common()))
p = d / 'read' / 'calls.log'; Q = [r for r in map(json.loads, p.read_text().splitlines()) if r['at'] > since] if p.exists() else []
if Q: print(f"reader: {len(Q)} calls, {sum(r['n'] for r in Q)} lines, ${sum(r['usd'] for r in Q):.2f}, ${sum(r['usd'] for r in Q) / sum(r['n'] for r in Q):.5f} a line, {sum(r['tok'] for r in Q) / sum(r['n'] for r in Q):.0f} tokens a line, {sum(r['sec'] for r in Q) / len(Q):.0f} s a call")
print(f"sum: ${sum(r['usd'] for r in R) + sum(r['usd'] for r in Q):.2f}")
