# E-0553: the stories that always come (points 1657, 1604, 1621, 1677): the factions' 225 firsts, the Prestige tiers' 342, the openings and winter.
# python3 write_more.py N [NAME..] -> written/more-<name>.jsonl (fe-<faction>, tier-<region>, fixed); skips what is there.
import json, os, sys, re, random, collections
from concurrent.futures import ThreadPoolExecutor
import write
from write import ask, lines, P, SYS, BUILD, W, here, read
from reader import read as reader_read
V5 = here + '/../../v5/src/engine/data'; F = open(V5 + '/factions.ts').read(); ns = {}; R = random.Random(1611)
src = open(here + '/deal.py').read(); ns = {'__file__': here + '/deal.py'}; exec(src[:src.index("JOBS = [")], ns); bag = lambda xs, n: (lambda o: (R.shuffle(o), o)[1])([x for _ in range(n // len(xs) + 1) for x in xs])[:n]
BASE = SYS[:SYS.index('# How this batch works')] + BUILD
# point 1735: the cut above left out every writing rule of BRIEF-WRITE.md (sensible first, the trigger said in words, interesting = who they
# are, no variety for its own sake, no thralls forced in); they go in here as they stand there
_W = read('BRIEF-WRITE.md').split('\n\n'); _K = ('**The story first, then the place', '**The last sentence', '**Interesting means', '**Sensible and easy', '**The trigger is why', '**Different from each other', '**Read your line back')
BASE += '\n\n# How to write them\n\n' + '\n\n'.join(x.strip() for x in _W if x.strip().startswith(_K)) + '\n\nA thrall is in a story only when the event is about thralls; everyone else is drawn free: no collar, no rags, no chains.'
import collections as _c; _G = _c.defaultdict(list); [_G[(p['group'], p['where'])].append(f"{p['id']} {p['name']}") for p in P.values()]
BASE += '\n\nThe place list (id and name; pick the one where the story would really happen):\n' + '\n'.join(f"- {g} ({ {'fort': 'a building of the fort' if g != 'The fort' else 'the fort itself', 'around': 'around the fort', 'town': 'town and road', 'quest': 'on a quest, far away'}[w]}): " + '; '.join(xs) for (g, w), xs in _G.items())  # point 1742
OUT = '\n\nOutput: only JSON lines, in the order given, nothing before or after:\n{"id":"...","t":"title, 2-5 words, none twice","l":"%s","scene":"40-80 words: one moment that reads at a glance, one action everyone in it is part of, the place in one short clause","place":"the id of the place you picked","faces":["..."],"mood":"the mood of what happens, one of: funny, warm, tender, proud, rowdy, hopeful, cool, strange, tense, eerie, menacing, grim; never grim because of the weather or the place","changed":""}'
def show(t): return f'tone {t["tone"]}' + (' | a slice of life' if t['kind'] == 'a slice of life' else '') + f' | picture: {t["frame"]} | ' + '; '.join(f'{x["gender"]}, {x["race"]}, {x["build"]}' for x in t['people'])  # point 1742: no dealt place or kind
def faction(f):
    row = F[F.index(f"id: '{f}'"):]; row = row[:row.index('\n  { id:')] if '\n  { id:' in row else row[:2500]
    D = [x for x in map(json.loads, open(here + '/deals-factions.jsonl')) if x['faction'] == f]; b = read('BRIEF-FACTIONS.md')
    return BASE + '\n\n' + b[:b.index('## Output')] + '\n# The faction\n' + row + OUT % 'the text, 20-45 words', [x['id'] for x in D], '\n'.join(f'## {x["id"]}: {x["happens"]}\n{show(x)}' for x in D), None
LAND = {}; exec(re.search(r'^LAND = \{.*?\}$', open(__import__('glob').glob(here + '/../E-0539-*/scenes.py')[0]).read(), re.M | re.S)[0], LAND); LAND = LAND['LAND']
FAME = ['', '', 'the first neighbours notice the old fort is lived in', 'somebody noticed us', 'our name is mentioned', 'they know our faces', 'our mark is recognized', 'everyone in the region knows us', 'our word is trusted', 'they step aside for us', 'crowds cheer', 'children copy us', 'we sit among the great houses', 'known abroad', 'people travel to look at us', 'feasts and songs', 'the masters call us the best', 'honours only the great names of history had', 'known in every land', 'a tale people thought invented', 'a living legend']
GIFT = {**{n: 'a relic nobody has studied; say "relic"' for n in (4, 6, 7, 9, 11, 12, 14, 16, 17, 19, 20)}, 2: 'a healing potion; say "potion"', 3: 'somebody who wants to join us', 5: 'somebody who wants to join us', **{n: 'a prisoner handed to us (it may be a recruit in a fort without cells, so let the words fit both: "was left with us", "is ours to deal with"); never say race or gender of this person in the text' for n in (8, 10, 13, 15, 18)}}
T = json.load(open(V5 + '/tier-events.json'))
def tier(r):
    xs = [x for x in T if x['region'] == r]; n = len(xs); race = re.search(r'people are (?:the )?(\w+)', LAND[r]); race = next(x for x in ns['RACES'] if x[:5].replace('elf', 'elv') in LAND[r].lower()); b = {k: bag(ns[k], n) for k in ('TONES', 'SHAPES', 'LIGHTS', 'FRAMES')}; pl = bag([p['id'] for p in ns['PL'] if p['where'] != 'quest'], n); out = []
    for i, x in enumerate(xs):
        g = ['man', 'woman'][i % 2]; k = R.choice([1, 2, 2, 3]); P_ = [{'gender': g, 'race': race, 'build': R.choice(list(ns['BW'][f'{race}-{g}']))}] + ns['people']('mixed', i, ns['TWO'] if k > 1 else ns['ONE'], ('', None))[:k - 1]
        out.append(f'## {x["id"]}: tier {x["tier"]} of 20, {FAME[x["tier"]]}; brings {GIFT[x["tier"]]}\nwas: {x["t"]}: {x["l"]}\n' + show({'tone': b['TONES'][i], 'kind': b['SHAPES'][i], 'light': b['LIGHTS'][i], 'frame': b['FRAMES'][i], 'people': P_}))
    return BASE + f'''

# The events that mark the company's growing fame
Each time the company becomes better known, that week's event shows it and brings a gift. These 38 all happen in one land: {LAND[r]}. Two are written for each level of fame, and a game shows one of them, so a pair must be two different incidents. There is no {{A}} here: say "we", "our company", "one of our mercs".
- **The story is our fame growing, and the gift comes from it** (the designer, 2026-12-18: "less specific i think and more about how we got something BECUASE our fame increase", then on the samples: "te prestige tiers are particularly bad because it made no sense / connection to the trigger (gaining a new prestige level/ becomeing more famous)"). Then on the samples: "its still unclear that it was triggered due to prestige increase". So the first sentence says outright that our fame has grown, in those words or near them ("Our fame has grown:", "Word of our company has spread:", "We are better known now:"), then what people now do (by the level given; never name the level); the second says who gives, sends or comes to us, and says it is because of our name ("because they had heard of us", "for the company everyone talks about"). A reader who sees only the card must know at once that this happened because we became more famous. Nothing else happens in it: no accident, rescue, find or brawl at its centre; the only incident is people hearing of us and acting on it. The models: "Word of our company has spread: folk at the ash market have started asking who lives in the old fort. One of them walked up the road to see us for himself, and asked to join." "Our fame has grown: carters pull off the road now when our banner passes. One left a relic at our gate, with a note: for the company everyone makes way for."
- **At the lowest levels** we are only just noticed: the first neighbours see smoke from the fort, a carter asks whose banner that is. Fame still grows: it is never "nobody knows us".
- **Keep the gift general** (D-1103 point 1696): the game rolls who joins, which relic, which prisoner, so the story never gives the newcomer a trade, a weapon, a past or a look, and a relic is named by its kind at most.
- The first person of the frame belongs to this land and its people; the story happens where it really would: at our fort when they come to us, or the spot of this land where we met them (point 1742: never a place picked for variety); in `place` put the nearest id from the place list.
- `was` is the old story. Make a new one; keep an old idea only where it is really good. The weather and season belong to the land.''' + OUT % 'the text, 20-45 words', [x['id'] for x in xs], '\n'.join(out), None
def fixed(_):
    X = json.load(open(V5 + '/fixed-events.json')); what = {'key.inn': 'the Inn has just opened: two people who want to join are waiting (an Inn brings recruits)', 'key.warehouse': 'the Warehouse has just opened: a small gift comes with it (one useful item; never say what)', 'key.embassy': 'the Embassy has just opened: the first faction makes contact; use the slot {faction} once in the text, never in the scene', 'key.prison': 'the Prison has just opened: its first captive arrives', 'cal.winter': 'winter begins: no farm, pasture or hunting food until spring; a small notice'}
    ids = [x['id'] for v in X.values() for x in v]; n = len(ids); b = {k: bag(ns[k], n) for k in ('TONES', 'SHAPES', 'LIGHTS', 'FRAMES')}; i = iter(range(n)); out = []
    for k, v in X.items():
        out.append(f'# {k}: {what[k]}')
        for x in v: j = next(i); out.append(f'## {x["id"]}\nwas: {x["t"]}: {x["l"]}\n' + show({'tone': b['TONES'][j], 'kind': b['SHAPES'][j], 'light': b['LIGHTS'][j], 'frame': b['FRAMES'][j], 'people': ns['people']('mixed', j, R.choice([ns['ONE'], ns['TWO'], ns['TWO'], ns['THREE']]), ('', None))}))
    return BASE + '''

# The events every game has
These five events come in every game, so each is told several ways, and the tellings of one event must be different things that happened. There is no {A} here: say "we", "one of our mercs". `was` is the old story: make a new one, and keep an old idea only where it is really good. The place is that building (or, for winter, the fort and the land round it), the corner of it where the story would really happen (point 1742: never a place picked for variety). The captive of the Prison is a captive: rope, chains or a cage, never hurt in the picture.''' + OUT % 'the text, 20-45 words', ids, '\n'.join(out), None
def job(name):
    f = f'{W}/more-{name}.jsonl'
    if os.path.exists(f): return
    kind, _, arg = name.partition('-'); s, ids, body, _ = {'fe': faction, 'tier': tier, 'fixed': fixed}[kind](arg); t, k = ask(s, f'Write these {len(ids)}.\n\n{body}'); out = {x['id']: x for x in lines(t) if x.get('id') in ids}
    # the zero-context reader (point 1690), here too since point 1733: a card it fails, or one with a fault, is written once more with the why
    FD = {x['id']: x for x in map(json.loads, open(here + '/deals-factions.jsonl'))}; TI = {x['id']: x for x in T}
    trig = lambda i: (f'our fame grew: {FAME[TI[i]["tier"]]}' if i in TI else f'the faction\'s first: {FD[i]["happens"]}' if i in FD else 'one of the events every game has (an opening, or winter)')
    gift = lambda i: GIFT[TI[i]['tier']].split(';')[0] if i in TI else ''
    def faulty(i): return i not in out or not 12 <= len(out[i].get('l', '').split()) <= 52 or not 30 <= len(out[i].get('scene', '').split()) <= 95 or re.search(r'\{[AB]\}|\d', out[i]['l'])
    why = {i: 'a fault: missing, or the text or scene the wrong length, or a name slot or a figure in the text' for i in ids if faulty(i)}
    try:
        r, k2 = reader_read([{'id': i, 'tellings': [{'title': out[i].get('t', ''), 'text': out[i].get('l', '')}]} for i in ids if i in out], {i: {'trigger': trig(i), 'effects': [{'text': gift(i)}] if gift(i) else []} for i in ids}); k += k2
        for i, ks in r.items(): why[i] = '; '.join(ks.values())
    except Exception as x: print(name, 'reader:', str(x)[:120], flush=True)
    if why:
        blocks = {b.split(':')[0].split('\n')[0].strip(): '## ' + b for b in re.split(r'(?m)^## ', body)[1:]}
        again = '\n\n'.join(blocks.get(i, '## ' + i) + (f'\nyour line: {json.dumps(out[i], ensure_ascii=False)}' if i in out else '') + f'\nWHY IT FAILED: {w}' for i, w in why.items())
        try: t2, k3 = ask(s, f'These came back failed. Write each one again whole, plainer and sensible, the trigger plainly why it happened.\n\n{again}'); k += k3; out.update({x['id']: x for x in lines(t2) if x.get('id') in why})
        except Exception as x: print(name, 'second call:', str(x)[:120], flush=True)
    bad = [i for i in ids if faulty(i)]
    open(f, 'w').write(''.join(json.dumps(out[i], ensure_ascii=False) + '\n' for i in ids if i in out)); print(name, len(out), 'of', len(ids), 'faults', bad, 'read again', len(why), k, flush=True)
ALL = ['fixed'] + ['fe-' + f['id'] for f in ns['N']['factions']] + ['tier-' + r for r in dict.fromkeys(x['region'] for x in T)]
if __name__ == '__main__':
    with ThreadPoolExecutor(int(sys.argv[1])) as ex: list(ex.map(job, sys.argv[2:] or ALL))
