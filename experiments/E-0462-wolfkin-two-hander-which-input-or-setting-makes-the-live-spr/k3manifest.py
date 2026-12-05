"""E-0462 follow-up (enclosed magenta pockets): add the four no-effects runs keyed with key_magenta3 to art/noeffects/manifest.json
(records nf-<id>-k3, key "magenta3", art/manifest.json's format: id, label, factors, sample, face, strip, headSharp, hardEdge,
headRatio, cost, frames, note; plus keyStats (k3measure.py) and pockets (the Haiku tally)). Existing records are kept; earlier
-k3 records are replaced.  python3 k3manifest.py"""
import json, os
import numpy as np
import tempfile
from measure import run_sheet
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
OUT = 'art/noeffects'
recs = [r for r in json.load(open(f'{OUT}/manifest.json')) if not r['id'].endswith('-k3')]
old = {r['id']: r for r in recs}
M = json.load(open('raw/pockets/measures.json')); T = json.load(open('raw/pockets/blind-tally.json'))
FL = json.load(open('raw/pockets/flag-verdicts.json'))
for id_ in ('WN-1', 'WN-2', 'XN-1', 'XN-2'):
    base = old[f'nf-{id_}']; m = M[id_]; t = T.get(id_, {})
    cut = run_sheet(f'raw/noeffects/{id_}/sheet-keyed-k3-lines.png', tempfile.mkdtemp(prefix='k3cut-'))  # the same cut as cut-k3/, measures only
    r = dict(base)
    r.update({'id': f'nf-{id_}-k3', 'label': base['label'] + ', keyed with key_magenta3 (enclosed pockets cleared)', 'key': 'magenta3',
              'face': f'face-nf-{id_}-k3.png', 'strip': f'strip-nf-{id_}-k3.png',
              'headSharp': round(float(np.mean([cut[f]['headSharp'] for f in ('idle', 'hurt', 'attack')]))),
              'hardEdge': round(float(np.mean([cut[f]['hardEdge'] for f in ('idle', 'hurt', 'attack')])), 3),
              'frames': {f: {'headSharp': round(cut[f]['headSharp']), 'hardEdge': cut[f]['hardEdge'], 'figSharp': round(cut[f]['figSharp'])} for f in ('idle', 'hurt', 'attack')},
              'keyStats': {'k2': m['k2'], 'k3': m['k3'], 'regions': m['regions'], 'core': m['core'], 'removed': m['removed'],
                           'removedInPocket': m['removedInPocket'], 'removedBeyond': m['removedBeyond'], 'framesMagLeft': m['frames']['k3']},
              'pockets': t})
    for k in ('edges', 'fx', 'keyCells'): r.pop(k, None)
    k2, k3 = t.get('k2', {}), t.get('k3', {})
    fl = [f for f in FL if f['sheet'] == id_]
    r['note'] = (f"key_magenta3: {m['regions']} pockets keyed ({m['core']} px cleared); magenta-ish px left {m['k2']['magLeft']} -> {m['k3']['magLeft']} "
                 f"(dark {m['k2']['magLeftDark']} -> {m['k3']['magLeftDark']}); fringe {m['k3']['fringe']}, pale {m['k3']['paleFringe']}; opaque px removed vs key_magenta2 "
                 f"{m['removed']} ({m['removedBeyond']} beyond the magenta regions). Haiku blind pocket tiles (smudge / punched of n): key_magenta2 "
                 f"{k2.get('smudge')}/{k2.get('punched')} of {k2.get('n')}, key_magenta3 {k3.get('smudge')}/{k3.get('punched')} of {k3.get('n')}. "
                 f"Flagged regions read by Haiku: {len(fl)}, background {sum(1 for f in fl if f.get('spot') == 'background')}.")
    recs.append(r)
json.dump(recs, open(f'{OUT}/manifest.json', 'w'), indent=1)
for r in recs:
    for k in ('face', 'strip', 'edges'):
        if r.get(k): assert os.path.exists(f'{OUT}/{r[k]}'), r[k]
print(len(recs), 'records'); [print(r['id'], r.get('key'), r['headSharp'], r['hardEdge']) for r in recs[-4:]]
