"""the Fae splashes that were missing: one for each of the 12 archetypes without a picture, as every other faction has (the designer, 2026-12-26: "like all the other enemies, one per archetype?"). Splashes only.
  PILOT=pilot-rest python3 -B pick8.py     then: PILOT=pilot-rest python3 -B twenty.py draw splash 4      after the designer's OK: keep.py takes them in"""
import collections, json, os, sys, twenty as T
E, J, H = T.E, T.E.J, T.HERE; assert E.HERE.endswith('pilot-rest'), __doc__
IDS = 'guardian-elite-b rogue-normal-b balanced-fighter-boss-a sniper-elite-b shooter-boss-b thrower-normal-b alchemist-elite-a hexer-boss-b area-damage-wizard-normal-a frontline-mage-normal-a summoner-boss-a monk-elite-a'.split()
X = {f: {x['id']: x for x in J(f'{H}/{f}/fae.json')} for f in ('table', 'splash', 'art')}; role = lambda k: k.rsplit('-', 2)[0]
D = {k[4:] for k in __import__('drawn').load() if k.startswith('fae-')}; assert not D & set(IDS) and {role(i) for i in D} | {role(i) for i in IDS} == {role(i) for i in X['table']} and len(IDS) == 12
O = {'concept': [T.row('fae', X['table'][i]) for i in IDS], 'splash': [{**X['splash'][i], 'id': 'fae-' + i} for i in IDS], 'art': [{**X['art'][i], 'id': 'fae-' + i} for i in IDS]}
for f, o in O.items(): json.dump(o, open(f'{E.HERE}/table/{f}.json', 'w'), indent=1, ensure_ascii=False)
print(collections.Counter(X['table'][i]['rank'] if 'rank' in X['table'][i] else i.rsplit('-', 2)[1] for i in IDS), collections.Counter(X['table'][i]['sex'] for i in IDS), collections.Counter(X['table'][i]['member'] for i in IDS)); E.splashes()
