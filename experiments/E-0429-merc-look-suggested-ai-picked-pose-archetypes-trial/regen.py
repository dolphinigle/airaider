"""E-0429 regenerate demo: a scripted player edit on one merc (its archetypes changed to clearly different ones, one lore line added).
What the merc keeps: who it is (race, gender, name, skills, fight style, weapon) and the engine's dealt body, height, bulge, fur and work.
What regenerate re-deals: the suggestions and the pose archetypes, now from the edited archetypes (a new seed). Then one new Luna call,
new splash, sheet and read (tag "<id>-regen"); the old set stays beside it.
  python3 regen.py   -> deals/nozomi-regen.json"""
import json, os
from common import *
from deal import deal
MERC = 'nozomi'
EDIT = {'archetypes': ['genki', 'foodie'], 'persona': 'Sunny foodie',
        'lore': 'She quit the militia the day they cut the noodle ration, and still cooks a pot for anyone who wins a fight beside her.'}
m = {x['id']: x for x in json.load(open(os.path.join(HERE, 'mercs.json')))}[MERC]
old = json.load(open(os.path.join(HERE, 'deals', MERC + '.json')))
d = deal(m | EDIT, tag=MERC + '-regen')
d['dealt'] = old['dealt']; d['merc'] = MERC; d['merc_edit'] = EDIT; d['regenerated_from'] = old['seed']
json.dump(d, open(os.path.join(HERE, 'deals', MERC + '-regen.json'), 'w'), indent=1)
print(d['temperaments'], [x['family'] for x in d['suggest']['look']], {k: [a['name'] for a in v] for k, v in d['poses'].items() if k in ('idle', 'victory', 'leisure')})
