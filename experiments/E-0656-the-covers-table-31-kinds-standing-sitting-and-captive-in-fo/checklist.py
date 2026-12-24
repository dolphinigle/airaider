# Writes raw/check/<kind>.txt: what each of a kind's four sheets should show, for the Haiku look.  python3 checklist.py
import json, os, collections
os.makedirs('raw/check', exist_ok=True); d = collections.defaultdict(dict)
for e in json.load(open('entries.json')): d[e['kind']][(e['version'], e['star'])] = e
for k, v in d.items():
    s = k.lower().replace(' ', '-'); out = [f'KIND: {k}']
    for ver in ('standing', 'sitting', 'caged', 'tied'):
        out.append(f'\nPICTURE raw/page/img/{s}-{ver}.webp, left to right:')
        for n, st in enumerate((2, 3, 4, 5)):
            e = v[(ver, st)]; out.append(f"  {n+1}. " + '; '.join(f'{a}: {b}' for a, b in e.items() if a not in ('id', 'kind', 'star', 'version') and b))
    open(f'raw/check/{s}.txt', 'w').write('\n'.join(out) + '\n')
