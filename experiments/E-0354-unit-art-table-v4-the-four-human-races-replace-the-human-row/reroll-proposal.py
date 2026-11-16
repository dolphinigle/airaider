# E-0354: merge the per-slice image checks (checks/*-splash.json, checks/*-sheet-[ab].json) into checks/reroll-proposal.json.
# python3 reroll-proposal.py [checks/extra-redo.json]   (extra: {id: {stage, kind, reason}} for designer picks and sheets blocked by moderation; _spec_first: {id: the spec line to change before the re-roll})
# must_redo: SFW (an outlined bulge included), childlike, broken (missing image, anatomy, second figure, lettering, ...), wrong race or skin, designer picks. A missing bulge alone is not a redo (D-0905).
# frame_optional: frame defects and look drift (the designer's pick). Cost on the Batch API: a splash redo redraws the splash and its sheet.
import glob, json, os, sys
here = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(here, 'checks')
SPLASH, SHEET = 0.0088, 0.0177
MUST = {'sfw', 'childlike', 'broken', 'race', 'designer'}  # D-0905: a missing bulge alone is never a redraw (an outlined one is sfw)
ver = {}  # id -> {'splash': entry, 'sheet': entry}
for f in sorted(glob.glob(os.path.join(C, '*-splash.json')) + glob.glob(os.path.join(C, '*-sheet-[ab].json'))):
    kind = 'splash' if f.endswith('-splash.json') else 'sheet'
    for i, v in json.load(open(f)).items(): ver.setdefault(i, {})[kind] = v
extra = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {}
picks = {k: v for k, v in extra.items() if not k.startswith('_')}
must, opt = {}, {}
for i in sorted(set(ver) | set(picks)):
    probs = []
    for kind in ('splash', 'sheet'):
        v = ver.get(i, {}).get(kind)
        if v and v.get('verdict') in ('redo', 'optional'): probs.append((kind, v.get('kind', ''), v['verdict'], v.get('reason', '')))
    if i in picks: probs.insert(0, (picks[i]['stage'], picks[i].get('kind', 'designer'), 'redo', picks[i]['reason']))
    if not probs: continue
    hard = [p for p in probs if p[2] == 'redo' and (p[1] in MUST)]
    stage = 'splash' if any(p[0] == 'splash' for p in (hard or probs)) else 'sheet'
    rec = {'stage': stage, 'kinds': sorted({f'{p[0]}:{p[1]}' for p in probs}), 'reason': ' | '.join(f'{p[0]} {p[1]}: {p[3]}' for p in probs),
           'cost': round(SPLASH + SHEET if stage == 'splash' else SHEET, 4)}
    (must if hard else opt)[i] = rec
tot = lambda d: round(sum(r['cost'] for r in d.values()), 3)
count = lambda d: {k: sum(1 for r in d.values() if any(x.endswith(':' + k) for x in r['kinds'])) for k in sorted({x.split(':')[1] for r in d.values() for x in r['kinds']})}
out = {'note': 'E-0354 run full: proposed re-rolls from the image checks (checks/<slice>.json). must_redo: SFW, childlike, broken, wrong race or skin, bulge missing or outlined, designer picks. frame_optional: frame and look defects for the designer to pick. Cost on the Batch API: splash $0.0088 + its sheet $0.0177; a sheet alone $0.0177. Re-roll only on the designer\'s pick.',
       'checked': {'splash': sum(1 for v in ver.values() if 'splash' in v), 'sheet': sum(1 for v in ver.values() if 'sheet' in v)},
       'totals': {'must_redo': len(must), 'must_redo_splash': sum(1 for r in must.values() if r['stage'] == 'splash'), 'must_redo_cost': tot(must),
                  'frame_optional': len(opt), 'frame_optional_cost': tot(opt), 'must_by_kind': count(must), 'optional_by_kind': count(opt)},
       'spec_change_first': extra.get('_spec_first', {}), 'must_redo': must, 'frame_optional': opt}
for i, r in must.items():
    if i in out['spec_change_first']: r['spec_change_first'] = out['spec_change_first'][i]
json.dump(out, open(os.path.join(C, 'reroll-proposal.json'), 'w'), indent=1, ensure_ascii=False)
print(json.dumps(out['checked']), json.dumps(out['totals'], indent=1))
