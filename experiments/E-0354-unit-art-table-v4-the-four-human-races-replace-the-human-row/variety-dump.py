# E-0354 variety pass input (from E-0213's): python3 variety-dump.py
# -> variety/<table>.md for the 8 human tables (each pose slot's 45 lines side by side), and variety/by-key-<n>.md: each key's 18 rows
# across the nine races and two genders (the five other races' rows are final, there to compare against; only human rows and the
# `_bulge_redo` splashes may change). Three by-key files, a third of the keys each.
import json, glob, os
here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, 'variety'); os.makedirs(out, exist_ok=True)
HUMAN = ('northerner', 'westerner', 'easterner', 'southerner')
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
    if t.startswith(HUMAN):
        with open(os.path.join(out, t + '.md'), 'w') as o:
            o.write(f'# {t}: every pose slot, all {len(specs)} rows\n')
            for s in SLOTS:
                o.write(f'\n## {s}\n\n')
                for k, sp in specs.items(): o.write(f'- `{k}` ({sp["name"]}): {line(sp, s)}\n')
    for k, sp in specs.items(): bykey.setdefault(k, []).append((t, sp))
keys = list(bykey); size = -(-len(keys) // 3)
for n in range(3):
    with open(os.path.join(out, f'by-key-{n + 1}.md'), 'w') as o:
        o.write('# Each key across the 18 tables (rows marked * may change: human rows, and the splash of a bulge-redo row)\n')
        for k in keys[n * size:(n + 1) * size]:
            o.write(f'\n## {k}\n')
            o.write('\n**who** (name | persona | twist | clothes)\n\n')
            for t, sp in bykey[k]:
                o.write(f"- {'*' if t.startswith(HUMAN) else ' '}{t}: {sp['name']} | {sp.get('persona', '')} | {sp.get('_sheet', {}).get('twist', '')} | {sp['clothes']}\n")
            for s in ['splash', 'idle', 'attack', 'serious', 'victory', 'leisure', 'rest', 'work']:
                o.write(f'\n**{s}**\n\n')
                for t, sp in bykey[k]:
                    star = '*' if t.startswith(HUMAN) or (s == 'splash' and sp.get('_bulge_redo')) else ' '
                    o.write(f'- {star}{t}: {line(sp, s)}\n')
print('ok', out, len(keys), 'keys')
