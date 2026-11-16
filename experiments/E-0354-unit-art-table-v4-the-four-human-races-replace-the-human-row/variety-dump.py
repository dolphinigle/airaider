# E-0354 variety pass input (from E-0213's): python3 variety-dump.py
# -> variety/<table>.md for the 8 human tables (each pose slot's 45 lines side by side), and variety/by-key-<n>.md: each key's 18 rows
# across the nine races and two genders (the five other races' rows are final, there to compare against; only human rows and the
# `_bulge_redo` splashes may change). Five by-key files, a fifth of the keys each.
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
N = 5; keys = list(bykey); size = -(-len(keys) // N)
for n in range(N):
    with open(os.path.join(out, f'by-key-{n + 1}.md'), 'w') as o:
        o.write('# Each key across the 18 tables (rows marked * may change: human rows, and the splash of a bulge-redo row)\n')
        for k in keys[n * size:(n + 1) * size]:
            o.write(f'\n## {k}\n')
            o.write('\n**who** (name | persona | twist; read the spec for the clothes)\n\n')
            for t, sp in bykey[k]:
                o.write(f"- {'*' if t.startswith(HUMAN) else ' '}{t}: {sp['name']} | {sp.get('persona', '')} | {sp.get('_sheet', {}).get('twist', '')}\n")
            for s in ['splash', 'idle', 'attack', 'serious', 'victory', 'leisure', 'rest', 'work']:
                o.write(f'\n**{s}**\n\n')
                for t, sp in bykey[k]:
                    star = '*' if t.startswith(HUMAN) or (s == 'splash' and sp.get('_bulge_redo')) else ' '
                    o.write(f'- {star}{t}: {line(sp, s)}\n')
print('ok', out, len(keys), 'keys')
# by slot over the 360 human rows (the human tables' writers each saw only their own table): three groups of slots
GROUPS = {'a': ['splash', 'idle', 'hurt'], 'b': ['victory', 'serious', 'shocked', 'windup', 'attack'], 'c': ['leisure', 'rest', 'work']}
human = [(t, k, sp) for k, rows in bykey.items() for t, sp in rows if t.startswith(HUMAN)]
human.sort(key=lambda x: (x[0], keys.index(x[1])))
for g, slots in GROUPS.items():
    with open(os.path.join(out, f'slot-{g}.md'), 'w') as o:
        o.write(f'# The 360 human rows by slot: {", ".join(slots)} (every line may change)\n')
        for s in slots:
            o.write(f'\n## {s}\n')
            last = None
            for t, k, sp in human:
                if t != last: o.write(f'\n### {t}\n\n'); last = t
                o.write(f'- `{t}/{k}` ({sp["name"]}): {line(sp, s)}\n')
print('slot files', list(GROUPS))
