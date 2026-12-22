"""Fixes after the designer's read of the wolfkin armour pilot (2026-12-22): armour that hung open is closed, and one extra look like the player's Brec.
  python3 armour_fix.py merc|thrall|brec"""
import json, sys
what = sys.argv[1]; T = 'wolfkin-man'; sys.argv = ['unit_table.py', 'fix', T]
import unit_table as U
RULE = ('Armour must read as armour at the first look: metal or leather covers the chest and the belly, buckled shut. Bare skin is at the arms, the thighs or a small opening at the collar, never an open coat or jacket over a bare chest. '
        'It can still show him off: moulded to his chest and abs, bare thick arms.')
IDS = {'merc': ['dark-4', 'single-weapon-3'], 'thrall': ['thrall-melee-3', 'thrall-athletics-4']}
R = U.rows(); by = {x['id']: x for x in R}
if what in IDS:
    ids = IDS[what]; F = ('clothes', 'clothingSubtype', 'palette', 'lowerGarment')
    msg = ('THE ARMOUR ALREADY IN THE TABLE:\n' + '\n'.join(f'{x["id"]} | {x["clothingFamily"]} | {x["clothes"]}' for x in R if x['kind'] == what and x['clothingFamily'].startswith('armored') and x['id'] not in ids)
           + f'\n\nTHESE ARE MEANT TO BE ARMOUR, but they hang open and look undressed. {RULE}\nWrite each a new armour outfit in the same clothing family, unlike the ones above. Keep the person, body, bulge, restraint, what he carries and the colour scheme.'
           + (' It is old armour from the life before, battered but still closed.' if what == 'thrall' else '') + ' Nothing hangs over the lower garment of a large bulge.\n'
           + '\n'.join(json.dumps(by[i], ensure_ascii=False) for i in ids) + '\n\nReply with one JSON object per person, each on ONE line: {"id", "clothes", "clothingSubtype", "palette", and "lowerGarment" for a large bulge (its words exactly as in "clothes")}.')
    def go(): r = U.P.lastjson(U.ask(U.system(what), msg, effort='medium')[0], len(ids)); assert {x['id'] for x in r} == set(ids); return r
    log = json.load(open(f'{U.D}/armour-{what}.json')); lg = {x['id']: x for x in log}
    for x in U.tries(go, 'fix ' + what):
        o = by[x['id']]; new = {k: x[k] for k in F if x.get(k) and k in o}
        if o['bulge'] == 'large': assert new['lowerGarment'] in new['clothes'], x['id']
        o.update(new); lg[x['id']]['after'].update(new); print(x['id'], '|', o['clothingSubtype'], '|', o['clothes'], '\n')
    [json.dump([y for y in R if y['group'] == g], open(f'{U.D}/rows/{g}.json', 'w'), indent=1, ensure_ascii=False) for g in {by[i]['group'] for i in ids}]; json.dump(log, open(f'{U.D}/armour-{what}.json', 'w'), indent=1, ensure_ascii=False)
else:
    G = [x for x in R if x['group'] == 'two-handed-heavy']
    msg = ('The table is written. The designer asks for one more look in the two-handed heavy group: the same concept as Brec, a favourite from their own game:\n'
           'A former greatsword smith who fights with an oversized, rugged greatsword he forged himself. A towering bara wolfkin, proud and boastful, with a cocky, lopsided grin. He loves to flex his arm and does it at every chance. He hates shirts and never wears one: his furry chest is bare, with only a hide harness, clasps or belts on it, a sash, fitted trousers and heavy boots. Tawny fur, cream muzzle, chest and belly, brown eyes, no head hair, only fur. A hint of the forge in what he wears.\n\n'
           'Keep all of that. Say in the twist that he was a smith and in the personality or expression that he flexes. Give him his own name line (what he is, as the others have), an archetype that the four below do not have, and a colour scheme clearly apart from those in use. Bulge none. Plain words, nothing cute.\n\nTHE FOUR IN HIS GROUP:\n'
           + '\n'.join(json.dumps(x, ensure_ascii=False) for x in G) + '\n\nEVERY COLOUR SCHEME IN USE (keep his clearly apart):\n' + '\n'.join(', '.join(f'{a} {b}' for a, b in x['palette']) for x in R if x['kind'] == 'merc')
           + '\n\nReply with one JSON object on ONE line, with the same keys as the four, "id": "two-handed-heavy-5".')
    x = U.tries(lambda: U.P.lastjson(U.ask(U.system('merc'), msg, effort='medium')[0], 1)[0], 'brec'); print('keys missing', set(G[0]) - set(x)); x = {k: x.get(k, '') for k in G[0]} | {'id': 'two-handed-heavy-5'}
    print('nearest scheme', min((round(U.dist(x['palette'], y['palette'])), y['id']) for y in R if y['kind'] == 'merc')); json.dump([x], open(U.D + '/extra.json', 'w'), indent=1, ensure_ascii=False); print(json.dumps(x, indent=1, ensure_ascii=False))
