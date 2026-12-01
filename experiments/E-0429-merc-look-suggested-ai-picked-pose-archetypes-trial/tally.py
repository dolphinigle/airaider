"""E-0429: how often the AI picked a suggestion vs wrote its own, per field and per pose slot (six mercs; the regenerate run apart);
which suggestion number it picked; spec-check pass rate; spend. Writes tally.json."""
import collections, json, os
from common import *
import cost
SIX = ['veylan', 'hedran', 'firoz', 'gordana', 'nozomi', 'arda']
def tally(tags):
    f = collections.defaultdict(collections.Counter); s = collections.defaultdict(collections.Counter); num = collections.Counter()
    for t in tags:
        L = json.load(open(os.path.join(HERE, 'looks', t + '.json')))
        for k in ['look', 'clothes', 'gear']: src = L['look'][k]['source']; f[k]['own' if src == 'own' else 'picked'] += 1; num[src] += src != 'own'
        for c in L['look']['colours']: f['colours']['own' if c['source'] == 'own' else 'picked'] += 1
        for slot, v in L['pose_sources'].items(): s[slot]['own' if v['from'] == 'own' else 'picked'] += 1; num[v['from']] += v['from'] != 'own'
    return {k: dict(v) for k, v in f.items()}, {k: dict(v) for k, v in s.items()}, {str(k): v for k, v in num.items()}
F, S, N = tally(SIX)
poses = collections.Counter(); faces = collections.Counter()
for k, v in S.items():
    (faces if k.startswith('face-') else poses).update(v)
chk = {t: json.load(open(os.path.join(HERE, 'looks', t + '.json'))).get('check', {}) for t in SIX + ['nozomi-regen']}
out = {'fields': F, 'slots': S, 'poses_all': dict(poses), 'faces_all': dict(faces), 'picked_number': N, 'regen': dict(zip(['fields', 'slots', 'picked_number'], tally(['nozomi-regen']))),
       'spec_check': {t: {'slots_passed_first': c.get('slots_passed_first'), 'slots_total': c.get('slots_total'), 'errors_first': c.get('errors_first'), 'fallback': c.get('fallback')} for t, c in chk.items()},
       'spend': {r: round(sum(e['cost'] for e in cost.log() if e['run'] == r), 5) for r in ['write', 'art', 'read', 'art2', 'sep']} | {'total': round(cost.total(), 5)}}
json.dump(out, open(os.path.join(HERE, 'tally.json'), 'w'), indent=1)
print(json.dumps({k: out[k] for k in ['fields', 'poses_all', 'faces_all', 'picked_number', 'spend']}))
for k, v in S.items(): print(f'  {k:13s} {v}')
