# E-0213 variety pass input: python3 variety-dump.py -> variety/<table>.md (each pose slot's 45 lines side by side) and
# variety/by-key.md (each key's 12 rows across the races and genders), for the reviewers that check no two read alike.
import json, glob, os
here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, 'variety'); os.makedirs(out, exist_ok=True)
SLOTS = ['splash', 'idle', 'windup', 'attack', 'serious', 'victory', 'leisure', 'rest', 'work', 'hurt', 'shocked']
def line(sp, s):
    p = sp['poses']
    if s == 'rest': return f"{p['rest']['pose']} (A: {p['rest']['a']}; B: {p['rest']['b']})"
    if s == 'work': return f"[{p['work']['trade']}] {p['work']['pose']} (A: {p['work']['a']}; B: {p['work']['b']})"
    if s == 'shocked': return sp.get('faces', {}).get('shocked', '(default)')
    return p.get(s, '')
bykey = {}
for f in sorted(glob.glob(os.path.join(here, 'specs', '*.json'))):
    t = os.path.basename(f)[:-5]; specs = {k: v for k, v in json.load(open(f)).items() if not k.startswith('_')}
    with open(os.path.join(out, t + '.md'), 'w') as o:
        o.write(f'# {t}: every pose slot, all {len(specs)} rows\n')
        for s in SLOTS:
            o.write(f'\n## {s}\n\n')
            for k, sp in specs.items(): o.write(f'- `{k}` ({sp["name"]}): {line(sp, s)}\n')
    for k, sp in specs.items(): bykey.setdefault(k, []).append((t, sp))
with open(os.path.join(out, 'by-key.md'), 'w') as o:
    o.write('# Each key across the 12 tables\n')
    for k, rows in bykey.items():
        o.write(f'\n## {k}\n')
        for s in ['splash', 'idle', 'attack', 'serious', 'victory', 'leisure', 'rest', 'work']:
            o.write(f'\n**{s}**\n\n')
            for t, sp in rows: o.write(f'- {t}: {line(sp, s)}\n')
print('ok', out)
