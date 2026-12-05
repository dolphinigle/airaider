"""E-0462 follow-up (model): art/model/manifest.json in art/manifest.json's record format: wolf4, today's sunburst live transparent
call #1-3, the opaque anchor #1-2, then the subscription draws sub-1..3 (headSharp/hardEdge at their own size; the 1280-wide values in
headSharp1280/hardEdge1280; face and strip from the 1280-wide cut) and the API gpt-image-2 opaque draw Gop-1.
  python3 modelmanifest.py"""
import json, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
F = ('idle', 'hurt', 'attack')
M = json.load(open('measures.json')); G = json.load(open('raw/model/measures.json'))
RP = json.load(open('raw/model/rank-places.json'))['places']
HR = {}
for r in json.load(open('art/manifest.json')): HR[r['id']] = r['headRatio']
for l in open('raw/model/headreads.jsonl'):
    j = json.loads(l); src = j['file'].split('/')[3].replace('@1280', '')
    if j['head_ratio'] is not None and j['head_ratio'] <= 0.45: HR['model-' + src] = j['head_ratio']
cost = {}
for l in open('cost.jsonl'):
    j = json.loads(l); cost[f"{j['cell']}-{j['n']}"] = j['usd']
for l in open('cost-model.jsonl'):
    j = json.loads(l); cost[f"model-{j['id']}"] = j['usd']
mean = lambda m, k: np.mean([m[f][k] for f in F])


def rec(id_, m, label, factors=None, sample=None, note=None, extra=None):
    r = {'id': id_, 'label': label, 'factors': factors, 'sample': sample, 'face': f'face-{id_}.png', 'strip': f'strip-{id_}.png',
         'headSharp': round(float(mean(m, 'headSharp'))), 'hardEdge': round(float(mean(m, 'hardEdge')), 3),
         'headRatio': HR.get(id_), 'cost': cost.get(id_, 0), 'frames': {k: {'headSharp': round(m[k]['headSharp']), 'hardEdge': m[k]['hardEdge'], 'figSharp': round(m[k]['figSharp'])} for k in F}}
    if extra: r.update(extra)
    if id_ in RP: note = ((note + '; ') if note else '') + 'Haiku blind mean place of 8 over six rankings: sharp %.1f, lines %.1f, closer to wolf4 %.1f' % (RP[id_]['sharp'], RP[id_]['lines'], RP[id_]['closer'])
    if note: r['note'] = note
    return r


L = "today's live prompt, t-v76, transparent splash"
out = [rec('ref-wolf4', M['ref-wolf4'], 'Old sheet: E-0213 run wolf4, the in-game source (R in the blind)', note='gpt-image-2.5-sunburst quality HIGH, returned opaque RGB on magenta (2026-11-14)')]
for n in (1, 2, 3):
    out.append(rec(f'P_live-T_tr-S_tr-B_tr-{n}', M[f'P_live-T_tr-S_tr-B_tr-{n}'], f'Earlier: API gpt-image-2.5-sunburst medium, {L}, transparent output #{n} (the live call)', {'P': 'live', 'T': 'tr', 'S': 'tr', 'B': 'tr'}, n))
for n in (1, 2):
    out.append(rec(f'P_old-T_tr-S_tr-B_op-{n}', M[f'P_old-T_tr-S_tr-B_op-{n}'], f'Earlier: API gpt-image-2.5-sunburst medium, old prompt, t-v76, transparent splash, OPAQUE output #{n} (the opaque anchor)', {'P': 'old', 'T': 'tr', 'S': 'tr', 'B': 'op'}, n))
for n in (1, 2, 3):
    g, g2 = G[f'sub-{n}'], G[f'sub-{n}@1280']
    out.append(rec(f'model-sub-{n}', g, f'Subscription: Codex built-in image tool (request model gpt-image-2, quality auto, size auto), {L}, transparent_background true #{n}',
                   {'P': 'live', 'T': 'tr', 'S': 'tr', 'B': 'tr', 'gen': 'codex-subscription'}, n,
                   note='real alpha (RGBA %dx%d, %.0f%% of px fully clear); headSharp at its own size, headSharp1280 after Lanczos to 1280 wide; face and strip from the 1280-wide cut; no $ cost' % (*g['raw']['size'], 100 * g['raw']['alpha0']),
                   extra={'headSharp1280': round(float(mean(g2, 'headSharp'))), 'hardEdge1280': round(float(mean(g2, 'hardEdge')), 3)}))
out.append(rec('model-Gop-1', G['Gop-1'], f'API gpt-image-2 medium 1280x1008, {L}, OPAQUE output #1 (the API refused background transparent for gpt-image-2)',
               {'P': 'live', 'T': 'tr', 'S': 'tr', 'B': 'op', 'gen': 'api-gpt-image-2'}, 1,
               note='returned RGB on a drawn near-white checkerboard (tones ~242 and ~254); keyed for measuring by modelkey.py (within 14 of the border median, connected to the border or a cyan line; hard key)'))
os.makedirs('art/model', exist_ok=True)
json.dump(out, open('art/model/manifest.json', 'w'), indent=1)
for r in out:
    for k in ('face', 'strip'): assert os.path.exists(f'art/model/{r[k]}'), r[k]
print(len(out), 'records; new API cost $%.4f' % sum(r['cost'] for r in out if r['id'].startswith('model-')))
for r in out: print(r['id'], r['headSharp'], r['hardEdge'], r.get('headSharp1280', ''), r['headRatio'], r['cost'])
