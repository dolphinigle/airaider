"""E-0429: what was actually written per pose slot in the 810 E-0354 specs (E-0213's 540 plus the human races), tagged with the row's
temperament (its archetype family's v5 temperament) and kit, for the pose-archetype writers. Writes raw/dump/<slot>.txt; a sample per
slot stratified by temperament (all lines for work, grouped by trade)."""
import collections, json, os, random
from common import *
specs = all_specs(); rows = {}
for f in glob.glob(os.path.join(E54, 'table', '*.json')):
    t = os.path.basename(f)[:-5]
    for r in json.load(open(f)): rows[f"{t}/{r['key']}"] = r
os.makedirs(os.path.join(HERE, 'raw/dump'), exist_ok=True)
by = collections.defaultdict(list); miss = collections.Counter()
for sid, sp in specs.items():
    r = rows.get(sid) or {}; fam = (sp.get('_sheet') or {}).get('archetype_family') or r.get('archetype_family', '')
    tp = temperament(fam) or 'unknown'; miss[fam] += tp == 'unknown'
    kit = kit_of_key(sid.split('/')[1]); p = sp['poses']
    tag = f"[{tp} | {fam} | kit {kit} | {sp['gender']} {sp['race']}]"
    for slot in ['splash', 'idle', 'windup', 'attack', 'hurt', 'victory', 'serious', 'leisure']:
        if p.get(slot): by[slot].append(f"{tag} {p[slot]}")
    by['rest'].append(f"{tag} {p['rest']['pose']} // A: {p['rest']['a']} // B: {p['rest']['b']}")
    w = p['work']; by['work:' + w['trade']].append(f"{tag} {w['pose']} // A: {w.get('a')} // B: {w.get('b')}")
    for m, v in (sp.get('faces') or {}).items(): by['face-' + m].append(f"{tag} {v}")
print('unmapped families:', [k for k, v in miss.items() if v])
rnd = random.Random(429)
for slot, lines in by.items():
    if slot.startswith('work:'): continue
    g = collections.defaultdict(list)
    for l in lines: g[l.split(' | ')[0]].append(l)
    pick = []
    for k in sorted(g): rnd.shuffle(g[k]); pick += g[k][:12]
    open(os.path.join(HERE, f'raw/dump/{slot}.txt'), 'w').write(f'# {slot}: {len(pick)} of {len(lines)} written lines, up to 12 per temperament\n' + '\n'.join(pick) + '\n')
work = [l for s in sorted(by) if s.startswith('work:') for l in [f'## {s[5:]} ({len(by[s])} lines)'] + by[s][:30]]
open(os.path.join(HERE, 'raw/dump/work.txt'), 'w').write('\n'.join(work) + '\n')
print({k: len(v) for k, v in by.items() if not k.startswith('work:')})
