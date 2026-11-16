# E-0354: carry the pose writers' clothes and gear edits back into the tables, so the table stays the character sheet of record.
# python3 sync-table.py [table ...]   (default: the 8 human tables and the 5 non-human men's tables' _bulge_redo rows)
# The bulge phrase stays out of the table (the `bulge` field sets it; D-0838), so it is cut from the synced clothing.
# Each synced row gets "; pose writer: clothes/gear synced from the spec" in `change`. Then run table-check.mjs and color-check.mjs.
import json, os, sys, re
here = os.path.dirname(os.path.abspath(__file__))
PHRASE = re.compile(r'\s*,?\s*whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape')
HUMAN = [f'{r}-{g}' for r in ('northerner', 'westerner', 'easterner', 'southerner') for g in ('man', 'woman')]
OTHER = [f'{r}-man' for r in ('elf', 'orc', 'catkin', 'wolfkin', 'dragonkin')]
for t in (sys.argv[1:] or HUMAN + OTHER):
    sp_path, tb_path = os.path.join(here, 'specs', t + '.json'), os.path.join(here, 'table', t + '.json')
    if not os.path.exists(sp_path): print(t, 'no specs yet'); continue
    specs, rows, n = json.load(open(sp_path)), json.load(open(tb_path)), 0
    for r in rows:
        sp = specs.get(r['key'])
        if not sp or (t in OTHER and not sp.get('_bulge_redo')): continue
        clothes = PHRASE.sub('', sp['clothes']).strip()
        changed = [f for f, v in (('clothing', clothes), ('gear', sp['gear'])) if r[f] != v]
        if not changed: continue
        r['clothing'], r['gear'] = clothes, sp['gear']; n += 1
        r['change'] = (r.get('change') or '') + f"; pose writer: {' and '.join(changed)} synced from the spec"
    json.dump(rows, open(tb_path, 'w'), indent=1, ensure_ascii=False); print(t, n, 'rows synced')
