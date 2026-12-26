"""The bulk's time from a run's own speed by group: python3 speed.py TAG"""
import json, sys, collections, lines as L
from write import RAW
C = [json.loads(l) for l in open(RAW / sys.argv[1] / 'calls.jsonl')]; G = collections.defaultdict(lambda: [0, 0., 0, 0]); d = collections.Counter()
for x in C:
    g = G['lands' if x['g'] in ('orders', 'curio') else x['g']]; g[0] += x['kept']; g[1] += x['sec']; g[2] += x['tok']; g[3] += x['raw']
    for k, m in x['drop'].items(): d[k.split(':')[0]] += m
want = collections.Counter()
for v in L.SPEAK:
    for k in L.keys(v): g = k.split('/')[0]; want['lands' if g in ('orders', 'curio') else g] += L.wants(k)
raw = sum(x['raw'] for x in C); H = {g: want[g] / (n / s) / 4 / 3600 for g, (n, s, t, r) in G.items()}
print(raw, 'came back,', sum(x['kept'] for x in C), 'kept, dropped', f'{sum(d.values()) * 100 / raw:.1f}%', {k: f'{m} ({m * 100 / raw:.2f}%)' for k, m in d.most_common()})
print('hours at four calls', {g: round(h, 1) for g, h in H.items()}, 'sum', round(sum(H.values()), 1), '| lines', sum(want.values()), '| million tokens written', round(sum(want[g] * t / n for g, (n, s, t, r) in G.items()) / 1e6, 1), '| lines an hour in this run', round(sum(x['kept'] for x in C) / sum(x['sec'] for x in C) * 4 * 3600))
