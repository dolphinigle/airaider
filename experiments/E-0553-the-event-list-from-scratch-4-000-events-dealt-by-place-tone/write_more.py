# E-0553: the stories that always come (points 1657, 1604, 1621, 1677): the factions' 225 firsts, the Prestige tiers' 342, the openings and winter.
# python3 write_more.py N [NAME..] -> written/more-<name>.jsonl (fe-<faction>, tier-<region>, fixed); skips what is there.
import json, os, sys, re, random, collections
from concurrent.futures import ThreadPoolExecutor
import write
from write import ask, lines, P, SYS, BUILD, W, here, read
V5 = here + '/../../v5/src/engine/data'; F = open(V5 + '/factions.ts').read(); ns = {}; R = random.Random(1611)
src = open(here + '/deal.py').read(); ns = {'__file__': here + '/deal.py'}; exec(src[:src.index("JOBS = [")], ns); bag = lambda xs, n: (lambda o: (R.shuffle(o), o)[1])([x for _ in range(n // len(xs) + 1) for x in xs])[:n]
BASE = SYS[:SYS.index('# How this batch works')] + BUILD
OUT = '\n\nOutput: only JSON lines, in the order given, nothing before or after:\n{"id":"...","t":"title, 2-5 words, none twice","l":"%s","scene":"60-110 words","faces":["..."],"tags":{"restraint":["none"],"marks":"none","doing":"work"},"changed":""}\n`tags`: what the picture shows, for counting variety. `restraint`: every one that shows, from "none", "collar", "cuffs or chains", "rope", "cage", "stocks or yoke", "gag, hood or muzzle". `marks`: one of "none", "scars or lash marks", "bandages", "blood", "dirt, soot or sweat". `doing`: one of "work", "fight", "play", "eat or drink", "rest or sleep", "talk", "travel", "hunt", "care for someone", "celebrate", "sneak", "punish", "search".'
def show(t): p = P[t['place']] if t.get('place') else None; return f'{t["tone"]} | {t["kind"]} | {t["light"]} | {t["frame"]} | ' + '; '.join(f'{x["gender"]}, {x["race"]}, {x["build"]}' for x in t['people']) + (f'\n  place {p["name"]} ({"inside" if p["inside"] else "outside"}): {p["look"]}' if p else '')
def faction(f):
    row = F[F.index(f"id: '{f}'"):]; row = row[:row.index('\n  { id:')] if '\n  { id:' in row else row[:2500]
    D = [x for x in map(json.loads, open(here + '/deals-factions.jsonl')) if x['faction'] == f]; b = read('BRIEF-FACTIONS.md')
    return BASE + '\n\n' + b[:b.index('## Output')] + '\n# The faction\n' + row + OUT % 'the text, 20-45 words', [x['id'] for x in D], '\n'.join(f'## {x["id"]}: {x["happens"]}\n{show(x)}' for x in D), None
LAND = {}; exec(re.search(r'^LAND = \{.*?\}$', open(__import__('glob').glob(here + '/../E-0539-*/scenes.py')[0]).read(), re.M | re.S)[0], LAND); LAND = LAND['LAND']
FAME = ['', '', 'nobody knows who lives in the fort', 'somebody noticed us', 'our name is mentioned', 'they know our faces', 'our mark is recognized', 'everyone in the region knows us', 'our word is trusted', 'they step aside for us', 'crowds cheer', 'children copy us', 'we sit among the great houses', 'known abroad', 'people travel to look at us', 'feasts and songs', 'the masters call us the best', 'honours only the great names of history had', 'known in every land', 'a tale people thought invented', 'a living legend']
GIFT = {**{n: 'a relic nobody has studied; say "relic"' for n in (4, 6, 7, 9, 11, 12, 14, 16, 17, 19, 20)}, 2: 'a healing potion; say "potion"', 3: 'somebody who wants to join us', 5: 'somebody who wants to join us', **{n: 'a prisoner handed to us (it may be a recruit in a fort without cells, so let the words fit both: "was left with us", "is ours to deal with"); never say race or gender of this person in the text' for n in (8, 10, 13, 15, 18)}}
T = json.load(open(V5 + '/tier-events.json'))
def tier(r):
    xs = [x for x in T if x['region'] == r]; n = len(xs); race = re.search(r'people are (?:the )?(\w+)', LAND[r]); race = next(x for x in ns['RACES'] if x[:5] in LAND[r].lower()); b = {k: bag(ns[k], n) for k in ('TONES', 'SHAPES', 'LIGHTS', 'FRAMES')}; pl = bag([p['id'] for p in ns['PL'] if p['where'] != 'quest'], n); out = []
    for i, x in enumerate(xs):
        g = ['man', 'woman'][i % 2]; k = R.choice([1, 2, 2, 3]); P_ = [{'gender': g, 'race': race, 'build': R.choice(list(ns['BW'][f'{race}-{g}']))}] + ns['people']('mixed', i, ns['TWO'] if k > 1 else ns['ONE'], ('', None))[:k - 1]
        out.append(f'## {x["id"]}: tier {x["tier"]} of 20, {FAME[x["tier"]]}; brings {GIFT[x["tier"]]}\nwas: {x["t"]}: {x["l"]}\n' + show({'tone': b['TONES'][i], 'kind': b['SHAPES'][i], 'light': b['LIGHTS'][i], 'frame': b['FRAMES'][i], 'people': P_}))
    return BASE + f'''

# The events that mark the company's growing fame
Each time the company becomes better known, that week's event shows it and brings a gift. These 38 all happen in one land: {LAND[r]}. Two are written for each level of fame, and a game shows one of them, so a pair must be two different incidents. There is no {{A}} here: say "we", "our company", "one of our mercs".
- **The gift comes BECAUSE our fame grew** (the designer, 2026-12-18: "less specific i think and more about how we got something BECUASE our fame increase"): somebody gives it, sends it or comes to us because of what they now know of us, and the text says so plainly ("they had heard of the company in the fort", "our name was enough"). The story is that link, simply told: who heard of us, what they heard, and why it made them give or come. Never a long chain of chance (a bear dug it up, then somebody mentioned our name).
- **Show how famous we are by what people do,** by the level given; never name the level. At the low ones only a few have heard of us.
- **Keep the gift general** (D-1103 point 1696): the game rolls who joins, which relic, which prisoner, so the story never gives the newcomer a trade, a weapon, a past or a look, and a relic is named by its kind at most.
- The first person of the frame belongs to this land and its people; find a different spot of this land for each (a hall, a ford, a market, a shrine, a wreck, a pass...), with its own materials, never the fort's gate twice.
- `was` is the old story. Make a new one; keep an old idea only where it is really good. The weather and season belong to the land.''' + OUT % 'the text, 20-45 words', [x['id'] for x in xs], '\n'.join(out), None
def fixed(_):
    X = json.load(open(V5 + '/fixed-events.json')); what = {'key.inn': 'the Inn has just opened: two people who want to join are waiting (an Inn brings recruits)', 'key.warehouse': 'the Warehouse has just opened: a small gift comes with it (one useful item; never say what)', 'key.embassy': 'the Embassy has just opened: the first faction makes contact; use the slot {faction} once in the text, never in the scene', 'key.prison': 'the Prison has just opened: its first captive arrives', 'cal.winter': 'winter begins: no farm, pasture or hunting food until spring; a small notice'}
    ids = [x['id'] for v in X.values() for x in v]; n = len(ids); b = {k: bag(ns[k], n) for k in ('TONES', 'SHAPES', 'LIGHTS', 'FRAMES')}; i = iter(range(n)); out = []
    for k, v in X.items():
        out.append(f'# {k}: {what[k]}')
        for x in v: j = next(i); out.append(f'## {x["id"]}\nwas: {x["t"]}: {x["l"]}\n' + show({'tone': b['TONES'][j], 'kind': b['SHAPES'][j], 'light': b['LIGHTS'][j], 'frame': b['FRAMES'][j], 'people': ns['people']('mixed', j, R.choice([ns['ONE'], ns['TWO'], ns['TWO'], ns['THREE']]), ('', None))}))
    return BASE + '''

# The events every game has
These five events come in every game, so each is told several ways, and the tellings of one event must be different things that happened. There is no {A} here: say "we", "one of our mercs". `was` is the old story: make a new one, and keep an old idea only where it is really good. The place is that building (or, for winter, the fort and the land round it), a different corner each time, each with its own strong look and materials. The captive of the Prison is a captive: rope, chains or a cage, never hurt in the picture.''' + OUT % 'the text, 20-45 words', ids, '\n'.join(out), None
def job(name):
    f = f'{W}/more-{name}.jsonl'
    if os.path.exists(f): return
    kind, _, arg = name.partition('-'); s, ids, body, _ = {'fe': faction, 'tier': tier, 'fixed': fixed}[kind](arg); t, k = ask(s, f'Write these {len(ids)}.\n\n{body}'); out = {x['id']: x for x in lines(t) if x.get('id') in ids}
    bad = [i for i in ids if i not in out or not 12 <= len(out[i].get('l', '').split()) <= 52 or not 40 <= len(out[i].get('scene', '').split()) <= 150 or re.search(r'\{[AB]\}|\d', out[i]['l'])]
    open(f, 'w').write(''.join(json.dumps(out[i], ensure_ascii=False) + '\n' for i in ids if i in out)); print(name, len(out), 'of', len(ids), 'faults', bad, k, flush=True)
ALL = ['fixed'] + ['fe-' + f['id'] for f in ns['N']['factions']] + ['tier-' + r for r in dict.fromkeys(x['region'] for x in T)]
if __name__ == '__main__':
    with ThreadPoolExecutor(int(sys.argv[1])) as ex: list(ex.map(job, sys.argv[2:] or ALL))
