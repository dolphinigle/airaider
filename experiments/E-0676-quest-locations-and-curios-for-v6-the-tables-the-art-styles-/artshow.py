"""E-0676: a location's accepted table, short, for the writer of its art concepts. artshow.py <location file name ..>  (final/<name>.yaml)"""
import sys, yaml, json, re
L = {l['name']: l['concept'] for l in json.load(open('locations.json'))}; ET = {m[1].strip(): m[2].strip() for m in re.finditer(r'^\| ([^|]+)\| ([^|]{80,})\|', open('../../docs/design/enemy-types.md').read(), re.M)}; told = set()
for n in sys.argv[1:]:
    d = yaml.safe_load(open(f'final/{n}.yaml')); print(f"\n######## art/{n}.py  {d['location']} | {d['enemy']} | {d['land']}\nTHE PLACE: {L.get(d['location'])}" + ('' if d['enemy'] in told else f"\nTHE ENEMY: {ET.get(d['enemy'])}") + '\nROOMS'); told.add(d['enemy'])
    for r in d['rooms']: print(f"- {r['name']} [{r['cover']}; ground: {r['ground']}{'; BOSS' if 'boss' in r['holds'] else ''}] {r['concept']}")
    print('CURIOS')
    for c in d['curios']: print(f"- {c['name']} [{c['kind']}; {', '.join(c['holds'])}] {c['concept']}\n    done by: " + ' / '.join(f'{s}: {t}' for s, t, *_ in c['skills']) + f"\n    AFTER: {c['after']}")
