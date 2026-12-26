#!/usr/bin/env python3
"""E-0676: final tables as short text for a reader. show.py final/x.yaml .. | show.py enemy Vampires | show.py land Caves"""
import sys, glob, final as F
a = sys.argv[1:]; D = [F.load(f) for f in (sorted(glob.glob('final/*.yaml')) if a[0] in ('enemy', 'land') else a)]
for d in D:
    if a[0] in ('enemy', 'land') and d[a[0]] not in a[1:]: continue
    print(f"\n# {d['location']} ({d['enemy']}, {d['land']})\nROOMS"); [print(f"{i}. {r['name']}{' (BOSS)' if 'boss' in r['holds'] else ''}: {r['concept']} [{r['ground']}; {r['cover']}]") for i, r in enumerate(d['rooms'], 1)]
    print('CURIOS'); [print(f"- {q['name']} [{', '.join(q['holds'])}] {q['concept']} | {'; '.join(f'{s}: {h} ({p})' for s, h, p in q['skills'])} | AFTER {q['after']} | in: {', '.join(q['rooms'])}{' | CLASSIC ' + q['classic'] if q.get('classic') else ''}") for q in d['curios']]
