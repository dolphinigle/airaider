# E-0539: texts-*.txt (region headings, then "tier|title|line") -> v5/src/engine/data/tier-events.json. python3 build.py
import json, re, glob, os, collections
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(H + '/../..')
REG = {'north-west': 'NW', 'north': 'NO', 'north-east': 'NE', 'west': 'WE', 'centre': 'CE', 'east': 'EA', 'south-west': 'SW', 'south': 'SO', 'south-east': 'SE'}
out, n, bad = [], collections.Counter(), []
for f in sorted(glob.glob(H + '/texts-*.txt')):
    reg = None
    for ln in open(f, encoding='utf8').read().splitlines():
        if ln.startswith('# '): reg = ln[2:].strip(); continue
        if not ln.strip(): continue
        tier, t, l = ln.split('|'); tier = int(tier); n[reg, tier] += 1
        w = len(l.split()); id_ = f"TI-{REG[reg]}-{tier:02d}{'abc'[n[reg, tier] - 1]}"
        if not 18 <= w <= 45: bad.append((id_, w))
        if re.search(r'\d|—|–', t + l) or '{' in (t + l).replace('{tier}', ''): bad.append((id_, 'chars'))
        # the gift's kind by tier (README; test/must-events.test.ts): a relic or potion tier names it (D-1103 point 1611)
        if tier in (4, 6, 7, 9, 11, 12, 14, 16, 17, 19, 20) and 'relic' not in l: bad.append((id_, 'no relic'))
        if tier == 2 and not re.search('potion|brew', l): bad.append((id_, 'no potion'))
        if re.search('silver and|treasure', l) and 'relic' not in l: bad.append((id_, 'wrong gift'))
        out.append({'id': id_, 'region': reg, 'tier': tier, 't': t, 'l': l})
dup = [t for t, c in collections.Counter(e['t'] for e in out).items() if c > 1]
miss = [(r, t) for r in REG for t in range(2, 21) if n[r, t] < 2]
print(len(out), 'events; bad', bad, '; twice', dup, '; missing', miss)
if not (bad or dup or miss):
    open(R + '/v5/src/engine/data/tier-events.json', 'w', encoding='utf8').write('[\n' + ',\n'.join(json.dumps(e, ensure_ascii=False) for e in out) + '\n]\n')
