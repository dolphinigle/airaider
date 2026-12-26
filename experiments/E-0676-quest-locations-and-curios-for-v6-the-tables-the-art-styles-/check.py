#!/usr/bin/env python3
"""E-0676: counts and rules on the sample tables."""
import collections
from places import PLACES
SK='Melee Ranged Magic Spirit Nature Athletics Cooking Crafting Tailoring Mining Artistry Negotiation Leadership Intimidation Lore Smithing Roguery Doctor Alchemy Survival'.split()+['Animal Handling']
KEYS='gold lootbox recruit captive material goods item healing injure strengthen weaken gate wound'.split()
tot=collections.Counter()
for p in PLACES:
    cs=[c for r in p['rooms'] for c in (r['prize'],r['hazard']) if c]
    held=collections.Counter(h for c in cs for h in c['holds'])
    print(p['name'],len(p['rooms']),'rooms',len(cs),'curios','missing',[k for k in KEYS if k not in held],'twice',[k for k,v in held.items() if v>1])
    for c in cs:
        for s in c['ways']: assert s in SK,s; tot[s]+=1
    for r in p['rooms']:
        assert len(r['look'].split())<=26,r['name']; assert len(r['things'].split(', '))==4,r['name']
print(tot.most_common(),'unused',[s for s in SK if s not in tot])
