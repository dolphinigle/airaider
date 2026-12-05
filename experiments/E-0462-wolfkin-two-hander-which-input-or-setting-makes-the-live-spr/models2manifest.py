"""E-0462 follow-up (models2): art/models2/manifest.json in art/manifest.json's record format: wolf4, today's sunburst live transparent
call #1-3, the opaque anchor #1, the subscription sub-1..3, then the six new sheets (gpt-image-2.5-flare, 2.6-sunburst, 2.6-flare, two each,
the live call exactly, background transparent). New records' headSharp/hardEdge are from the veil-keyed sheet (models2key.py; the
same as the returned sheet within 4% where there is no veil); extra fields: model, seconds, usage, c2pa, alpha (veil stats),
headSharpUnkeyed, sheet (the returned sheet on grey).
  python3 models2manifest.py"""
import json, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
F = ('idle', 'hurt', 'attack')
M = json.load(open('measures.json')); G = json.load(open('raw/model/measures.json')); N = json.load(open('raw/models2/measures.json'))
RP = json.load(open('raw/models2/rank-places.json'))
VEIL = {json.loads(l)['file'].split('/')[2]: json.loads(l) for l in open('raw/models2/veil.jsonl')}
HR = {r['id']: r['headRatio'] for r in json.load(open('art/model/manifest.json'))}
for r in json.load(open('art/manifest.json')): HR.setdefault(r['id'], r['headRatio'])
for l in open('raw/models2/headreads.jsonl'):
    j = json.loads(l); src = j['file'].split('/')[3].replace('@key', '')
    if j['head_ratio'] is not None and j['head_ratio'] <= 0.45: HR['models2-' + src] = j['head_ratio']
cost = {}
for l in open('cost.jsonl'):
    j = json.loads(l); cost[f"{j['cell']}-{j['n']}"] = j['usd']
CALL = {}
for l in open('cost-models2.jsonl'):
    j = json.loads(l); CALL[f"models2-{j['id']}"] = j; cost[f"models2-{j['id']}"] = j['usd']
mean = lambda m, k: np.mean([m[f][k] for f in F])


def rec(id_, m, label, factors=None, sample=None, note=None, extra=None):
    r = {'id': id_, 'label': label, 'factors': factors, 'sample': sample, 'face': f'face-{id_}.png', 'strip': f'strip-{id_}.png',
         'headSharp': round(float(mean(m, 'headSharp'))), 'hardEdge': round(float(mean(m, 'hardEdge')), 3),
         'headRatio': HR.get(id_), 'cost': cost.get(id_, 0), 'frames': {k: {'headSharp': round(m[k]['headSharp']), 'hardEdge': m[k]['hardEdge'], 'figSharp': round(m[k]['figSharp'])} for k in F}}
    if extra: r.update(extra)
    if id_ in RP['places']: note = ((note + '; ') if note else '') + 'Haiku blind mean place of 8 over six rankings: sharp %.1f, lines %.1f, closer to wolf4 %.1f' % tuple(RP['places'][id_][k] for k in ('sharp', 'lines', 'closer'))
    if note: r['note'] = note
    return r


L = "today's live prompt, t-v76, transparent splash"
out = [rec('ref-wolf4', M['ref-wolf4'], 'Old sheet: E-0213 run wolf4, the in-game source (R in the blind)', note='gpt-image-2.5-sunburst quality HIGH, returned opaque RGB on magenta (2026-11-14)')]
for n in (1, 2, 3):
    out.append(rec(f'P_live-T_tr-S_tr-B_tr-{n}', M[f'P_live-T_tr-S_tr-B_tr-{n}'], f'Control: API gpt-image-2.5-sunburst medium, {L}, transparent output #{n} (the live call)', {'P': 'live', 'T': 'tr', 'S': 'tr', 'B': 'tr', 'model': 'gpt-image-2.5-sunburst'}, n))
out.append(rec('P_old-T_tr-S_tr-B_op-1', M['P_old-T_tr-S_tr-B_op-1'], 'Earlier: API gpt-image-2.5-sunburst medium, old prompt, t-v76, transparent splash, OPAQUE output #1 (the opaque anchor)', {'P': 'old', 'T': 'tr', 'S': 'tr', 'B': 'op'}, 1))
for n in (1, 2, 3):
    g, g2 = G[f'sub-{n}'], G[f'sub-{n}@1280']
    out.append(rec(f'model-sub-{n}', g, f'Subscription: Codex built-in image tool (request model gpt-image-2, quality auto, size auto), {L}, transparent_background true #{n}',
                   {'P': 'live', 'T': 'tr', 'S': 'tr', 'B': 'tr', 'gen': 'codex-subscription'}, n, note='headSharp at its own size (1402-1414 wide); headSharp1280 after Lanczos to 1280 wide; face and strip from the 1280-wide cut; no $ cost',
                   extra={'headSharp1280': round(float(mean(g2, 'headSharp'))), 'hardEdge1280': round(float(mean(g2, 'hardEdge')), 3)}))
for v, model in (('F25', 'gpt-image-2.5-flare'), ('S26', 'gpt-image-2.6-sunburst'), ('F26', 'gpt-image-2.6-flare')):
    for n in (1, 2):
        id_ = f'{v}-{n}'; m = N[id_ + '@key']; c = CALL['models2-' + id_]; w = VEIL[id_]
        clean = w['veil_alpha_p10_50_90'][1] <= 5
        al = ('real alpha, backdrop clear (median backdrop alpha %d)' % w['veil_alpha_p10_50_90'][1]) if clean else \
             ('real alpha but a semi-opaque pale backdrop veil: median backdrop alpha %d (p10-p90 %d-%d), colour %s; figure alpha peaks at %d, not 253' % (
              w['veil_alpha_p10_50_90'][1], w['veil_alpha_p10_50_90'][0], w['veil_alpha_p10_50_90'][2], w['veil_rgb_median'], round(w['alpha_peak_p99_5'])))
        out.append(rec(f'models2-{id_}', m, f'API {model} medium 1280x1008, {L}, transparent output #{n} (the live call, model switched)',
                       {'P': 'live', 'T': 'tr', 'S': 'tr', 'B': 'tr', 'model': model}, n,
                       note=al + '; measured on the veil-keyed sheet (models2key.py), grid %s' % m['grid'],
                       extra={'model': model, 'seconds': c['s'], 'usage': c['usage'], 'c2pa': N[id_]['c2pa'], 'sheet': f'sheet-models2-{id_}.png',
                              'alpha': {'clear': clean, 'backdropAlphaP10_50_90': w['veil_alpha_p10_50_90'], 'veilRgb': w['veil_rgb_median'], 'figureAlphaPeak': w['alpha_peak_p99_5'],
                                        'rawShares': N[id_]['raw']},
                              'headSharpUnkeyed': N[id_]['mean']['headSharp'], 'haikuStyle': RP['style'].get(f'models2-{id_}')}))
json.dump(out, open('art/models2/manifest.json', 'w'), indent=1)
for r in out:
    for k in ('face', 'strip') + (('sheet',) if 'sheet' in r else ()): assert os.path.exists(f'art/models2/{r[k]}'), r[k]
print(len(out), 'records; new API cost $%.4f' % sum(r['cost'] for r in out if r['id'].startswith('models2-')))
for r in out: print(r['id'], r['headSharp'], r['hardEdge'], r.get('headSharp1280', ''), r['headRatio'], r['cost'], r.get('alpha', {}).get('clear', ''))
