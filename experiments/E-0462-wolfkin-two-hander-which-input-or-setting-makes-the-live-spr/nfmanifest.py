"""E-0462 follow-up (magenta, no effects drawn): art/noeffects/manifest.json, art/manifest.json's record format (id, label, factors,
sample, face, strip, headSharp, hardEdge, headRatio, cost, frames, note) plus magmanifest.py's key and edges fields, and here
fx (the Haiku "effect drawn?" reads on the wind-up and attack cells, two each), keyCells (outline on the wind-up and attack cells)
and palette (nfmeasure.py's hue shares). Anchors first, copied from art/magenta/manifest.json with their files: wolf4, the wolfkin's
transparent control sharp-K-1/K-2, the woman's transparent E-0461 A1/A2, last round's WK-1/WK-2 (wolfkin t-v76 magenta) and XP-1/XP-2
(woman, template P); then the four outputs.
  python3 nfmanifest.py"""
import json, os, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
OUT = 'art/noeffects'
M = json.load(open('raw/noeffects/measures.json'))
COST = {json.loads(l)['id']: json.loads(l)['usd'] for l in open('cost-noeffects.jsonl')}
HR = {json.loads(l)['file'].split('/')[3]: json.loads(l)['head_ratio'] for l in open('raw/noeffects/headreads.jsonl')}
T = json.load(open('raw/noeffects/blind-tally.json')); P2 = json.load(open('raw/noeffects/pink2-verdicts.json'))
recs = []
old = {r['id']: r for r in json.load(open('art/magenta/manifest.json'))}
for rid in ('ref-wolf4', 'sharp-K-1', 'sharp-K-2', 'mag-m17-A1', 'mag-m17-A2', 'mag-WK-1', 'mag-WK-2', 'mag-XP-1', 'mag-XP-2'):
    r = dict(old[rid])
    for k in ('face', 'strip', 'edges'):
        if r.get(k): shutil.copy(f'art/magenta/{r[k]}', f'{OUT}/{r[k]}')
    if not r['note'].startswith('Anchor'): r['note'] = 'Anchor (last round). ' + r['note']
    if rid in ('mag-WK-1', 'mag-WK-2', 'mag-XP-1', 'mag-XP-2'):
        r['fx'] = {c: T['fx'][f'fx-{rid}-{c}'] for c in ('windup', 'attack')}
        r['palette'] = M['_refPalette'][rid]
    recs.append(r)
LAB = {'WN': 'wolfkin two-hander', 'XN': 'southerner woman m17'}
for id_ in ('WN-1', 'WN-2', 'XN-1', 'XN-2'):
    m = M[id_]; k = m['key']['total']; V, n = id_.split('-')
    r = {'id': f'nf-{id_}', 'label': f'Magenta + black outline, no effects drawn: {LAB[V]}, t-v76 layout with magenta cells #{n}',
         'factors': {'P': 'nobg+magenta-outline+noeffects', 'T': 'K', 'B': 'op', 'char': 'wolfkin' if V == 'WN' else 'm17'}, 'sample': int(n),
         'face': f'face-nf-{id_}.png', 'strip': f'strip-nf-{id_}.png', 'headSharp': m['mean']['headSharp'], 'hardEdge': m['mean']['hardEdge'],
         'headRatio': HR.get(id_), 'cost': COST[id_],
         'frames': {f: {'headSharp': round(m[f]['headSharp']), 'hardEdge': m[f]['hardEdge'], 'figSharp': round(m[f]['figSharp'])} for f in ('idle', 'hurt', 'attack')},
         'key': {x: k.get(x) for x in ('rawFringe', 'fringe', 'paleFringe', 'framesWithFringe', 'outline', 'outlineMin', 'interior', 'interiorShare')},
         'keyCells': {c: m['key']['cells'][c]['outline'] for c in ('windup', 'attack')},
         'edges': f'edges-nf-{id_}.png', 'fx': {c: T['fx'][f'fx-{id_}-{c}'] for c in ('windup', 'attack')}, 'palette': m['palette']}
    p1 = T['pink'][f'edges-nf-{id_}']; p2 = P2[f'edges-nf-{id_}']
    fxs = [x['effect'] for c in ('windup', 'attack') for x in r['fx'][c]]
    r['note'] = (f"Haiku effect drawn (wind-up, attack; 2 reads each): {fxs.count('yes')} yes of {len(fxs)}. "
                 f"Haiku pink edge (tiles: idle head top, idle left, hurt right, attack tip): read 1 {p1['pink']} {p1['tiles']} ({p1['note']}); "
                 f"read 2 {p2.get('pink')} {p2.get('tiles')} ({p2.get('note')})")
    recs.append(r)
json.dump(recs, open(f'{OUT}/manifest.json', 'w'), indent=1)
print(len(recs), 'records'); [print(r['id'], r['headSharp'], r['hardEdge'], r['headRatio'], r.get('key', {}).get('fringe'), r.get('key', {}).get('outline')) for r in recs]
for r in recs:
    for k in ('face', 'strip', 'edges'):
        if r.get(k): assert os.path.exists(f'{OUT}/{r[k]}'), r[k]
