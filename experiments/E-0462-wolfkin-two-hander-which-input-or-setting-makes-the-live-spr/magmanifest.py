"""E-0462 follow-up (magenta): art/magenta/manifest.json, art/manifest.json's record format (id, label, factors, sample, face, strip,
headSharp, hardEdge, headRatio, cost, frames, note) plus the key's fields (key: rawFringe, fringe, framesWithFringe, outline, outlineMin,
interior, interiorShare; edges: the edge-crop file) and the Haiku verdicts in the note. Anchors first (wolf4, the earlier transparent
control K-1/K-2, an opaque anchor, N-op; the southerner woman's E-0461 A1, A2 and D1), then PH-1, then the outputs.
  python3 magmanifest.py"""
import json, os, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
OUT = 'art/magenta'
M = json.load(open('raw/magenta/measures.json'))
COST = {json.loads(l)['id']: json.loads(l)['usd'] for l in open('cost-magenta.jsonl')}
HR = {}
for l in open('raw/magenta/headreads.jsonl'):
    j = json.loads(l)
    if j.get('head_ratio') is not None and j['head_ratio'] <= 0.45: HR[j['file'].split('/')[3]] = j['head_ratio']
T = json.load(open('raw/magenta/blind-tally.json')) if os.path.exists('raw/magenta/blind-tally.json') else {}
P3 = json.load(open('raw/magenta/pink3-verdicts.json')) if os.path.exists('raw/magenta/pink3-verdicts.json') else {}   # the final key's read

recs = []
# anchors from the earlier manifests, files copied in
old = {r['id']: r for r in json.load(open('art/manifest.json'))}
sharp = {r['id']: r for r in json.load(open('art/sharp/manifest.json'))}
nobg = {r['id']: r for r in json.load(open('art/nobg/manifest.json'))}
for src, rid, d in ((old, 'ref-wolf4', 'art'), (sharp, 'sharp-K-1', 'art/sharp'), (sharp, 'sharp-K-2', 'art/sharp'),
                    (old, 'P_old-T_tr-S_tr-B_op-1', 'art'), (nobg, 'nobg-Nop-1', 'art/nobg')):
    r = dict(src[rid])
    for k in ('face', 'strip'): shutil.copy(f'{d}/{r[k]}', f'{OUT}/{r[k]}')
    r['note'] = ('Anchor. ' + (r.get('note') or '')).strip()
    recs.append(r)

LAB = {'WK': ('wolfkin two-hander, t-v76 layout with magenta cells (control)', 'K'), 'WM': ('wolfkin two-hander, template M (the in-game wolfkin frames)', 'M'),
       'WP': ('wolfkin two-hander, template P (the neutral placeholder)', 'P'), 'XM': ('southerner woman m17, template M (the WOLFKIN frames)', 'M'),
       'XP': ('southerner woman m17, template P (the neutral placeholder)', 'P'), 'PH': ('the neutral placeholder itself (template P source), t-v76 layout magenta', 'K')}


def rec(id_, label, factors, sample, cost, note=''):
    m = M[id_]; k = m.get('key', {}).get('total', {})
    r = {'id': f'mag-{id_}', 'label': label, 'factors': factors, 'sample': sample, 'face': f'face-mag-{id_}.png', 'strip': f'strip-mag-{id_}.png',
         'headSharp': m['mean']['headSharp'], 'hardEdge': m['mean']['hardEdge'], 'headRatio': HR.get(id_), 'cost': cost,
         'frames': {f: {'headSharp': round(m[f]['headSharp']), 'hardEdge': m[f]['hardEdge'], 'figSharp': round(m[f]['figSharp'])} for f in ('idle', 'hurt', 'attack')}}
    if k:
        r['key'] = {x: k.get(x) for x in ('rawFringe', 'fringe', 'paleFringe', 'framesWithFringe', 'outline', 'outlineMin', 'interior', 'interiorShare')}
    r['edges'] = f'edges-mag-{id_}.png'
    p = P3.get(f'edges-mag-{id_}')
    bits = [note] if note else []
    if p: bits.append(f"Haiku pink edge (final key, tiles: idle head top, idle left, hurt right, attack tip): {p.get('pink')} {p.get('tiles')} ({p.get('note')})")
    idv = T.get('identity', {}).get(id_)
    if idv: bits.append('Haiku identity: ' + '; '.join(f"{v['is']} ({v['conf']}), leak {v['leak_from'] or 'none'}" for v in idv))
    r['note'] = ' '.join(bits)
    return r


for v in ('A1', 'A2'):
    recs.append(rec(f'm17-{v}', f'Anchor: southerner woman m17, E-0461 {v}: today\'s live prompt, transparent output', {'P': 'live', 'T': 'K', 'B': 'tr'}, int(v[1]), 0))
recs.append(rec('m17-D1', 'Anchor: southerner woman m17, E-0461 D1: opaque on magenta, no outline line, keyed by key_magenta2', {'P': 'live-magenta', 'T': 'K-mag', 'B': 'op'}, 1, 0))
for id_ in ['PH-1', 'WK-1', 'WK-2', 'WM-1', 'WM-2', 'WP-1', 'WP-2', 'XM-1', 'XM-2', 'XP-1', 'XP-2']:
    V, n = id_.split('-'); lab, T_ = LAB[V]
    recs.append(rec(id_, f'Magenta + black outline: {lab} #{n}', {'P': 'nobg+magenta-outline', 'T': T_, 'B': 'op', 'char': 'placeholder' if V == 'PH' else ('wolfkin' if V[0] == 'W' else 'm17')}, int(n), COST[id_]))
json.dump(recs, open(f'{OUT}/manifest.json', 'w'), indent=1)
print(len(recs), 'records'); [print(r['id'], r['headSharp'], r['hardEdge'], r['headRatio'], r.get('key', {}).get('fringe'), r.get('key', {}).get('outline')) for r in recs]
