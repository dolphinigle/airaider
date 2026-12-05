"""E-0462 follow-up: art/sharp/manifest.json, art/manifest.json's record format: the three templates, the references and earlier anchors,
then the six outputs (raw/sharp/measures.json, raw/sharp/headreads.jsonl, cost-sharp.jsonl, raw/sharp/rank-places.json).
  python3 sharpmanifest.py"""
import json, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
F = ('idle', 'hurt', 'attack')
M = json.load(open('measures.json')); S = json.load(open('raw/sharp/measures.json')); TP = json.load(open('raw/sharp/templates.json'))
RP = json.load(open('raw/sharp/rank-places.json'))
HR = {}
for p in ('raw/headreads.jsonl', 'raw/sharp/headreads.jsonl'):
    for l in open(p):
        j = json.loads(l); r = j['head_ratio']; parts = j['file'].split('/')
        HR[('sharp-' + parts[3]) if 'sharp' in parts else parts[2]] = r if r is not None and r <= 0.45 else None
cost = {}
for l in open('cost.jsonl'):
    j = json.loads(l); cost[f"{j['cell']}-{j['n']}"] = j['usd']
for l in open('cost-sharp.jsonl'):
    j = json.loads(l); cost[f"sharp-{j['id']}"] = j['usd']


def rec(id_, m, label, factors=None, sample=None, note=None):
    r = {'id': id_, 'label': label, 'factors': factors, 'sample': sample, 'face': f'face-{id_}.png', 'strip': f'strip-{id_}.png',
         'headSharp': round(float(np.mean([m[k]['headSharp'] for k in F]))), 'hardEdge': round(float(np.mean([m[k]['hardEdge'] for k in F])), 3),
         'headRatio': HR.get(id_), 'cost': cost.get(id_, 0), 'frames': {k: {'headSharp': round(m[k]['headSharp']), 'hardEdge': m[k]['hardEdge'], 'figSharp': round(m[k]['figSharp'])} for k in F}}
    if id_ in RP: note = ((note + '; ') if note else '') + 'Haiku blind mean place of 8 over six rankings: sharp %.1f, lines %.1f, closer to wolf4 %.1f' % (RP[id_]['sharp'], RP[id_]['lines'], RP[id_]['closer'])
    if note: r['note'] = note
    return r


TN = {'K': 't-v76.png as live (640x504, half size)', 'L': 'clean line-art template (1280x1008, t-v76 stand-ins redrawn: flat fills, bold near-black outline)',
      'M': 'sharp-exemplar template (1280x1008, each stand-in replaced by the in-game wolfkin two-hander frame)'}
out = []
for T in 'KLM':
    t = TP[T]['mean']
    out.append({'id': f'template-{T}', 'label': f'Template {T}: {TN[T]}', 'factors': {'T': T}, 'sample': None, 'face': f'tface-{T}.png', 'strip': f'template-{T}.png',
                'headSharp': None, 'hardEdge': t['hardEdge'], 'headRatio': None, 'cost': 0, 'frames': None,
                'note': 'the input itself, measured over its 14 stand-ins at its own scale: Laplacian variance %.0f, hard edge %.3f, partial-alpha px per silhouette edge px %.2f; face = the idle stand-in head at 4x' % (t['lapVar'], t['hardEdge'], t['edgeWidth'])})
out += [
    rec('ref-wolf4', M['ref-wolf4'], 'Old sheet: E-0213 run wolf4, the in-game source (R in the blind)', note='quality HIGH, returned opaque RGB on magenta (2026-11-14)'),
    rec('P_live-T_tr-S_tr-B_tr-1', M['P_live-T_tr-S_tr-B_tr-1'], 'Earlier: today\'s live call (live prompt, t-v76, transparent splash, transparent output) #1', {'P': 'live', 'T': 'tr', 'S': 'tr', 'B': 'tr'}, 1),
    rec('P_live-T_tr-S_tr-B_tr-2', M['P_live-T_tr-S_tr-B_tr-2'], 'Earlier: today\'s live call #2', {'P': 'live', 'T': 'tr', 'S': 'tr', 'B': 'tr'}, 2),
    rec('P_old-T_tr-S_tr-B_op-1', M['P_old-T_tr-S_tr-B_op-1'], 'Earlier: old prompt, t-v76, transparent splash, OPAQUE output #1 (the sharpest clean-keyed opaque cell)', {'P': 'old', 'T': 'tr', 'S': 'tr', 'B': 'op'}, 1),
    rec('P_old-T_tr-S_tr-B_op-2', M['P_old-T_tr-S_tr-B_op-2'], 'Earlier: the same OPAQUE cell #2', {'P': 'old', 'T': 'tr', 'S': 'tr', 'B': 'op'}, 2),
]
for T in 'KLM':
    for n in (1, 2):
        id_ = f'sharp-{T}-{n}'
        out.append(rec(id_, S[f'{T}-{n}'], f'Template {T} ({TN[T].split(" (")[0]}), live prompt{" (first line: full size)" if T != "K" else ""}, transparent splash, transparent output #{n}',
                       {'P': 'live' if T == 'K' else 'live-fullsize', 'T': T, 'S': 'tr', 'B': 'tr'}, n))
json.dump(out, open('art/sharp/manifest.json', 'w'), indent=1)
for r in out:
    for k in ('face', 'strip'): assert os.path.exists(f'art/sharp/{r[k]}'), r[k]
print(len(out), 'records; new cost $%.4f' % sum(r['cost'] for r in out if r['id'].startswith('sharp-')))
for r in out: print(r['id'], r['headSharp'], r['hardEdge'], r['headRatio'], r['cost'])
