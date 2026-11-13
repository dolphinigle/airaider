#!/usr/bin/env python3
"""Build an E-0208 table: old rows copied from E-0041 redo-v2 + specs, then edits and new rows merged.
usage: python3 gen.py <race-man>   (data in data_<race>.py next to this script: EDITS, NEW)"""
import json, sys, os, importlib.util, re

EXP = '/home/irvan/airaider/experiments'
E41 = EXP + '/E-0041-v5-unit-art-set-one-sheet-per-race-gender-and-top-skill-made'
E208 = EXP + '/E-0208-unit-art-table-v3-45-rows-per-race-and-gender-for-the-new-fi'
here = os.path.dirname(os.path.abspath(__file__))

t = sys.argv[1]
race = t.split('-')[0]
spec = importlib.util.spec_from_file_location('d', os.path.join(here, f'data_{race}.py'))
D = importlib.util.module_from_spec(spec); spec.loader.exec_module(D)

Q = json.load(open(E208 + '/quotas-v3.json'))
keys = [k for k in Q['keys'] if not k.get('races') or race in k['races']]
old = {r['skill']: r for r in json.load(open(E41 + '/table/redo-v2.json'))['tables'][t]['rows']}
specs = {s['skill']: s for s in json.load(open(E41 + f'/specs/{t}.json'))}

def subtype(fam, v):
    v = v.lower()
    def has(*w): return any(x in v for x in w)
    if fam == 'skimpy':
        if has('loincloth'): return 'loincloth'
        if has('trunks'): return 'wrestling trunks'
        if has('apron'): return "smith's apron"
        if has('crop'): return 'crop top'
        if has('harness', 'strap', 'pauldron', 'gorget'): return 'harness'
        return 'shirtless with bottoms'
    if fam == 'revealing':
        if has('belly'): return 'belly window'
        if has('crop'): return 'crop top'
        if has('apron'): return 'apron over bare chest'
        if has('tank', 'undershirt'): return 'sleeveless'
        return 'open chest'
    if fam == 'armored':
        if has('samurai', 'lamellar'): return 'lamellar'
        if has('fur', 'barbarian'): return 'barbarian fur'
        if has('paladin'): return 'paladin plate'
        if has('brigandine'): return 'brigandine'
        if has('scale', 'hauberk'): return 'scale'
        return 'plate'
    if fam == 'skintight':
        if has('bodysuit') and has('coat'): return 'bodysuit under open coat'
        if has('plate', 'armored'): return 'armored bodysuit'
        if has('harness', 'strap'): return 'bodysuit with harness'
        if has('thief'): return "thief's leathers"
        if has('cape', 'cloak'): return 'bodysuit with cape'
        return 'tight leathers'
    if fam == 'non-revealing, body-hugging':
        if has('doublet'): return 'fitted doublet'
        if has('waistcoat', 'vest'): return 'fitted waistcoat'
        if has('cassock'): return 'fitted robes'
        if has('coat'): return 'fitted coat'
        if has('jerkin'): return 'fitted jerkin'
        if has('tunic'): return 'fitted tunic'
        return 'fitted shirt'
    if fam == 'non-revealing, plain':
        if has('robe'): return 'robes'
        if has('kimono'): return 'kimono and hakama'
        if has('coat', 'cloak', 'greatcoat'): return 'long coat'
        return 'casual'
    if fam == 'uniform, plain':
        if has('gown', 'academy'): return 'academy gown'
        if has('smock', 'overalls'): return 'workwear'
        return 'service'
    if fam == 'uniform, body-hugging':
        if has('chef'): return 'service (chef)'
        if has('livery'): return 'livery'
        if has('academy'): return 'academy coat'
        return 'service'
    if fam == 'costume':
        return 'themed costume (ringmaster)'
    return fam

rows = []
for k in keys:
    key = k['key']
    if key in D.NEW:
        n = D.NEW[key]
        row = dict(key=key, skill=k['skill'], **{'class': k['class']}, **{'from': None}, action='new')
        row.update(n)
        row.setdefault('furry', D.FURRY)
        row.setdefault('change', 'new row for the ' + k['skill'] + ' style' if k['class'] != 'Work' else 'new row')
    else:
        o, s = old[k['old']], specs[k['old']]
        row = dict(key=key, skill=k['skill'], **{'class': k['class']}, **{'from': k['old']}, action='keep',
                   name=o['name'], body=o['body'], archetype_family=o['archetype_family'], twist=o['twist'],
                   personality=s['personality'], expression=s['expression'],
                   clothing_family=o['clothing_family'], clothing_subtype=subtype(o['clothing_family'], o['clothing_variant']),
                   clothing=s['clothes'], colors=s['colors'],
                   furry={'fur': 'furry'}.get(o['furry'], o['furry']), gear=s['gear'], change='')
        row['clothing_subtype'] = getattr(D, 'SUB', {}).get(key, row['clothing_subtype'])
        e = D.EDITS.get(key)
        if e:
            row.update(e); row['action'] = 'edit'
            assert row['change'], key
    missing = [f for f in ['name', 'body', 'archetype_family', 'twist', 'personality', 'expression', 'clothing_family', 'clothing_subtype', 'clothing', 'colors', 'gear'] if not row.get(f)]
    assert not missing, (key, missing)
    order = ['key', 'skill', 'class', 'from', 'action', 'name', 'body', 'archetype_family', 'twist', 'personality', 'expression',
             'clothing_family', 'clothing_subtype', 'clothing', 'colors', 'furry', 'gear', 'change']
    rows.append({f: row[f] for f in order})

# distinct colour schemes inside the table
seen = {}
for r in rows:
    sig = tuple(sorted(c[1].lower() for c in r['colors']))
    if sig in seen: print('SAME COLOURS', r['key'], seen[sig])
    seen[sig] = r['key']

out = E208 + f'/table/{t}.json'
json.dump(rows, open(out, 'w'), indent=1, ensure_ascii=False)
print('wrote', out, len(rows))
from collections import Counter
print('families:', Counter(r['archetype_family'] for r in rows).most_common(6))
print('actions:', Counter(r['action'] for r in rows))
