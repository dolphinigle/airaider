#!/usr/bin/env python3
"""E-0676: final tables as short text for a reader. show.py final/x.yaml .. | show.py enemy Vampires | show.py land Caves
Across all places, for the look-alike readers: show.py key recruit (every curio that holds it) | show.py rooms Caves (every room of a land)"""
import sys, glob, final as F
a = sys.argv[1:]; ALL = ('enemy', 'land', 'key', 'rooms'); D = [F.load(f) for f in (sorted(glob.glob('final/*.yaml')) if a[0] in ALL else a)]
if a[0] in ('key', 'rooms'):
    for d in D:
        for q in (d['curios'] if a[0] == 'key' else d['rooms'] if d['land'] == a[1] else []):
            if a[0] == 'rooms' or any(a[1] in h for h in q['holds']): print(f"{d['location']} ({d['enemy']}): {q['name']}. {q['concept']}" + (f" AFTER {q['after']}" if a[1] in ('recruit', 'captive') else ''))
    sys.exit()
for d in D:
    if a[0] in ('enemy', 'land') and d[a[0]] not in a[1:]: continue
    print(f"\n# {d['location']} ({d['enemy']}, {d['land']})\nROOMS"); [print(f"{i}. {r['name']}{' (BOSS)' if 'boss' in r['holds'] else ''}: {r['concept']} [{r['ground']}; {r['cover']}]") for i, r in enumerate(d['rooms'], 1)]
    print('CURIOS'); [print(f"- {q['name']} [{', '.join(q['holds'])}] {q['concept']} | {'; '.join(f'{s}: {h} ({p})' for s, h, p in q['skills'])} | AFTER {q['after']} | in: {', '.join(q['rooms'])}{' | CLASSIC ' + q['classic'] if q.get('classic') else ''}") for q in d['curios']]
