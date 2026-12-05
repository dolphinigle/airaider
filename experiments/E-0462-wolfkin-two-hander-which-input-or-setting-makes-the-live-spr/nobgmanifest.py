"""E-0462 follow-up (no background words): art/nobg/manifest.json in art/manifest.json's record format: wolf4, the earlier live
transparent call, the sharp follow-up's K control, the opaque anchor, then N-1, N-2 (no background words, transparent) and Nop-1
(the same prompt, opaque; black backdrop keyed by nobgkey.py).
  python3 nobgmanifest.py"""
import json, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
F = ('idle', 'hurt', 'attack')
M = json.load(open('measures.json')); S = json.load(open('raw/sharp/measures.json')); N = json.load(open('raw/nobg/measures.json'))
RP = json.load(open('raw/nobg/rank-places.json'))['places']
HR = {}
for p in ('raw/headreads.jsonl', 'raw/sharp/headreads.jsonl', 'raw/nobg/headreads.jsonl'):
    for l in open(p):
        j = json.loads(l); r = j['head_ratio']; parts = j['file'].split('/')
        k = ('sharp-' + parts[3]) if 'sharp' in parts else ('nobg-' + parts[3]) if 'nobg' in parts else parts[2]
        if r is not None and r <= 0.45: HR[k] = r
        else: HR.setdefault(k, None)
for p in ('art/manifest.json', 'art/sharp/manifest.json'):  # the earlier records keep their own published head ratio
    for r in json.load(open(p)):
        if not r['id'].startswith('template-'): HR[r['id']] = r['headRatio']
cost = {}
for l in open('cost.jsonl'):
    j = json.loads(l); cost[f"{j['cell']}-{j['n']}"] = j['usd']
for l in open('cost-sharp.jsonl'):
    j = json.loads(l); cost[f"sharp-{j['id']}"] = j['usd']
for l in open('cost-nobg.jsonl'):
    j = json.loads(l); cost[f"nobg-{j['id']}"] = j['usd']


def rec(id_, m, label, factors=None, sample=None, note=None):
    r = {'id': id_, 'label': label, 'factors': factors, 'sample': sample, 'face': f'face-{id_}.png', 'strip': f'strip-{id_}.png',
         'headSharp': round(float(np.mean([m[k]['headSharp'] for k in F]))), 'hardEdge': round(float(np.mean([m[k]['hardEdge'] for k in F])), 3),
         'headRatio': HR.get(id_), 'cost': cost.get(id_, 0), 'frames': {k: {'headSharp': round(m[k]['headSharp']), 'hardEdge': m[k]['hardEdge'], 'figSharp': round(m[k]['figSharp'])} for k in F}}
    if id_ in RP: note = ((note + '; ') if note else '') + 'Haiku blind mean place of 8 over six rankings: sharp %.1f, lines %.1f, closer to wolf4 %.1f' % (RP[id_]['sharp'], RP[id_]['lines'], RP[id_]['closer'])
    if note: r['note'] = note
    return r


L = "today's live prompt"
out = [
    rec('ref-wolf4', M['ref-wolf4'], 'Old sheet: E-0213 run wolf4, the in-game source (R in the blind)', note='quality HIGH, returned opaque RGB on magenta (2026-11-14)'),
    rec('P_live-T_tr-S_tr-B_tr-1', M['P_live-T_tr-S_tr-B_tr-1'], f"Earlier: {L} (with its background words), t-v76, transparent splash, transparent output #1", {'P': 'live', 'T': 'tr', 'S': 'tr', 'B': 'tr'}, 1),
    rec('P_live-T_tr-S_tr-B_tr-2', M['P_live-T_tr-S_tr-B_tr-2'], 'Earlier: the same live call #2', {'P': 'live', 'T': 'tr', 'S': 'tr', 'B': 'tr'}, 2),
    rec('sharp-K-1', S['K-1'], 'Earlier (sharp-template follow-up): the same live call, control K #1', {'P': 'live', 'T': 'K', 'S': 'tr', 'B': 'tr'}, 1),
    rec('sharp-K-2', S['K-2'], 'Earlier (sharp-template follow-up): control K #2', {'P': 'live', 'T': 'K', 'S': 'tr', 'B': 'tr'}, 2),
    rec('P_old-T_tr-S_tr-B_op-1', M['P_old-T_tr-S_tr-B_op-1'], 'Earlier: old prompt, t-v76, transparent splash, OPAQUE output #1 (the opaque anchor)', {'P': 'old', 'T': 'tr', 'S': 'tr', 'B': 'op'}, 1),
    rec('P_old-T_tr-S_tr-B_op-2', M['P_old-T_tr-S_tr-B_op-2'], 'Earlier: the opaque anchor #2', {'P': 'old', 'T': 'tr', 'S': 'tr', 'B': 'op'}, 2),
]
for n in (1, 2):
    out.append(rec(f'nobg-N-{n}', N[f'N-{n}'], f'N: {L} with every background / transparency / backdrop / cut-out phrase removed, t-v76, transparent splash, transparent output #{n}',
                   {'P': 'live-nobg', 'T': 'tr', 'S': 'tr', 'B': 'tr'}, n, note='real alpha (RGBA, %.0f%% of px fully clear)' % (100 * N[f'N-{n}']['raw']['alpha0'])))
out.append(rec('nobg-Nop-1', N['Nop-1'], 'N-op: the same no-background-words prompt, OPAQUE output #1', {'P': 'live-nobg', 'T': 'tr', 'S': 'tr', 'B': 'op'}, 1,
               note='returned RGB on a plain black (0,0,0) backdrop, no checkerboard; keyed for measuring by nobgkey.py (every channel <= 6, connected to the border or a cyan line)'))
json.dump(out, open('art/nobg/manifest.json', 'w'), indent=1)
for r in out:
    for k in ('face', 'strip'): assert os.path.exists(f'art/nobg/{r[k]}'), r[k]
print(len(out), 'records; new cost $%.4f' % sum(r['cost'] for r in out if r['id'].startswith('nobg-')))
for r in out: print(r['id'], r['headSharp'], r['hardEdge'], r['headRatio'], r['cost'])
