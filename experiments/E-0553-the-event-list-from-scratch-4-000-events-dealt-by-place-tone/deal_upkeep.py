# E-0553 (the designer 2026-12-18: "having an event for EACH needs / toggles sounds like a good idea too for 1* events"): a new family, one
# 1★ event, 60% of its tellings slices of life and the rest any kind (point 1727), for each need item (the mercs' seven needs, the thralls' three) and each building toggle, read from the game's ledger.
# The event comes while that item is served or that toggle is on; its first two tellings are at the building that serves or runs it.
# python3 deal_upkeep.py -> deals-upkeep.jsonl, and its batches (u01..) added to raw/plan.json. Seeded; run once.
import json, os, random, collections
here = os.path.dirname(os.path.abspath(__file__)); src = open(here + '/deal.py').read(); ns = {'__file__': here + '/deal.py'}
exec(src[:src.index('\nout = []\nfor i, (s, st)')], ns)
R = random.Random(1727); GENTLE = ['funny', 'warm', 'tender', 'hopeful', 'rowdy', 'proud', 'cool', 'strange']
L = json.load(open(here + '/../../v5/src/engine/data/ledger.json'))
NEED_AT = {'Food': 'Mess Hall', 'Drink': 'Tavern', 'Hygiene': 'Bathhouse', 'Clothing': 'Laundry', 'Medicine': 'Infirmary', 'Entertainment': 'Common Room', 'Quarters': 'Dormitory'}
DREAD_AT = {'Food': 'Thrall Mess', 'Discipline': 'Discipline Yard', 'Wellbeing': 'Captive Yard'}
rows = []  # (trigger, building, a thrall's)
rows += [(f'the {NEED_AT[n]} serves the mercs\' {n} item "{i["label"]}" ({", ".join(i["goods"])})', NEED_AT[n], False) for n, xs in L['needs'].items() for i in xs]
rows += [(f'the company has a thrall, and the {DREAD_AT[n]} serves the thralls\' {n} item "{i["label"]}" ({", ".join(i["goods"])})', DREAD_AT[n], True) for n, xs in L['dreads'].items() for i in xs]
rows += [(f'the {t["building"]}\'s toggle "{t["label"]}" is on (it draws {t["good"]})', t['building'], False) for t in L['toggles']]
out = []
for i, (trig, b, th) in enumerate(rows):
    T = []; tones = R.sample(GENTLE, 4); s = ('merc and thrall', 'the company has a thrall') if th else ('building', trig, b)
    for k, w in enumerate(ns['WHO']):
        c = ns['pick'](ns['casts']['mixed' if w == 'mixed' else 'alone or not'], {t['cast'] for t in T} | {ns['NOBODY'], ns['BEAST']})
        sl = R.random() < .6  # the designer: "VARIETY is good in general. 1* is less important so slice of life things gets a major focus there"
        kt = {'tone': tones[k], 'kind': 'a slice of life'} if sl else {f: ns['pick'](bg, {t[f] for t in T}) for f, bg in (('tone', ns['tones']), ('kind', ns['shapes']))}
        T.append({'who': w, 'place': ns['place']('building', b, k, [t['place'] for t in T]), **kt,
                  **{f: ns['pick'](bg, {t[f] for t in T}) for f, bg in (('light', ns['lights']), ('frame', ns['frames']))}, 'cast': c, 'people': ns['people'](w, k, c, s)})
    out.append({'id': f'U{i + 1:03d}', 'star': 1, 'side': 'good' if R.random() < .75 else 'bad', 'source': 'upkeep: a need item or a toggle', 'trigger': trig, 'tellings': T})
from check import allowed, P as PLACES
bad = 0
for x in out:  # point 1688: a building place only where the trigger names it; else a shared place of another material
    for t in x['tellings']:
        if not allowed(t['place'], x['trigger']):
            bad += 1; no = {y['place'] for y in x['tellings']}; mats = {PLACES[y['place']]['material'] for y in x['tellings']}
            xs = [p for p in PLACES.values() if (p['where'] in ('around', 'town') or (p['where'] == 'fort' and allowed(p['id'], x['trigger']))) and p['id'] not in no]
            t['place'] = R.choice([p for p in xs if p['material'] not in mats] or xs)['id']
open(here + '/deals-upkeep.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in out))
Q = json.load(open(here + '/raw/plan.json')); ids = [x['id'] for x in out]; R.shuffle(ids)
for k in range(0, len(ids), 12): Q[f'u{k // 12 + 1:02d}'] = ids[k:k + 12]
json.dump(Q, open(here + '/raw/plan.json', 'w'))
print(len(out), 'events, side', collections.Counter(x['side'] for x in out), 'moved places', bad, 'batches', [k for k in Q if k[0] == 'u'])
print('at its building', sum(PLACES[x['tellings'][0]['place']]['group'] in x['trigger'] for x in out))
