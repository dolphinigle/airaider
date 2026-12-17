# E-0553 (the designer 2026-12-18: "slice of live events is included in type right? you probably want lots of those as 1* ones"):
# a new kind, "a slice of life", dealt to the 1★ events not written yet: 60% of their gently toned tellings (thrall events and gifts
# aside: rule 9 keeps the thralls' world hard; a gift's story is how the newcomer comes). Seeded; run once. Rewrites the deals files.
import json, glob, random, collections
R = random.Random(1718); GENTLE = {'funny', 'warm', 'proud', 'cool', 'tender', 'rowdy', 'hopeful'}; KIND = 'a slice of life'
W = {json.loads(l)['id'] for f in glob.glob('written/*.jsonl') for l in open(f)}; n = collections.Counter()
for f in ('deals.jsonl', 'deals-old.jsonl'):
    xs = [json.loads(l) for l in open(f)]
    for d in xs:
        if d['id'] in W or d['star'] != 1 or 'gives' in d or d.get('source') in ('thrall', 'merc and thrall'): continue
        for t in d['tellings']:
            if t['tone'] in GENTLE and t['kind'] != KIND and R.random() < .6: t['kind'] = KIND; n[f] += 1
    open(f + '.new', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in xs))
    __import__('os').replace(f + '.new', f)
print(dict(n), sum(n.values()), 'tellings are now a slice of life')
# Step 2 (the designer: "slice of life i mean things like dragonkin in winter, etc basically no stake things", "the existing events have
# many slice of life events which is amazing"): every telling of an old 1★ event (thralls aside) is a slice of life; the old ones already
# written go to raw/reslice.json for reslice.py. (Run once, inline, 2026-12-18: 2,499 tellings, 180 written events.)
# Step 3 (the designer: "yea 1* mostly should be low stake events right? so slice of life things are great"): every telling of a new 1★
# event not yet written is a slice of life unless its tone is menacing or fierce (1,393 more; 2,365 of 2,828), and the 213 new 1★ events
# already written join raw/reslice.json (393 in all). Run once, inline, 2026-12-18.
