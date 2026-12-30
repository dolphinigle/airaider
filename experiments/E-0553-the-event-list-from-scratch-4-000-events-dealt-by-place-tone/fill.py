"""The events that fill the balance (D-1103 point 3985): one event a building with a worker and a star that makes it put out more, one that makes it put out less; for every faction one with its favour up and one down a star.
The writers and checks of the full run (six.py, six_check.py); trigger, star, side and effect are given, only the story is the writer's.
EVD=table/run/ RUN=1 python3 fill.py deal | write NAME PARTS (plan, cards) | check NAME | judge NAME | show NAME          b00 = the pilot of 20, b01.. the rest"""
import collections, json, os, re, sys
os.environ.setdefault('EVD', 'table/run/'); D = 'table/run/'; rd = lambda f: [json.loads(l) for l in open(f)]; Z = collections.Counter
ALL = rd('table/final/four.jsonl'); BL = {b['first'].lower(): b for b in json.load(open('table/buildings.json'))}
FAC = {'wolfkin tribes': ('the Wolfkin Tribes', 'wolfkin clans of the cold forest: hunters, honest and rough; a chief, howling, furs'), 'catfolk bazaar': ('the Catfolk Bazaar', 'catfolk merchants of the desert: haggling, markets, caravans; led by a merchant prince'), 'elven woods': ('the Elven Woods', 'elves who live for centuries in a city in the trees: archers, healers, patient and proud'), 'dragon throne': ('the Dragon Throne', 'dragonkin of the burning mountains: proud, rich in treasure, strict about honour; dragons'), 'orc horde': ('the Orc Horde', 'orcs of the plains: warriors who respect strength and courage, feasts, wrestling; a warchief'), 'northern jarldom': ('the Northern Jarldom', 'northerners of the snow and the fjords: longships, a Jarl, mead halls, oaths'), 'western kingdom': ('the Western Kingdom', 'westerners: knights, castles, a King and a Queen, tournaments, laws'), 'eastern empire': ('the Eastern Empire', 'easterners: an Emperor, officials, scholars, tea, fine manners, long walls'), 'southern isles': ('the Southern Isles', 'southerners of warm islands: sailors, spices, fruit, music, festivals')}
LONG = {1: ('{} a little more this week', '{} a little less this week'), 2: ('{} twice as much this week', '{} almost nothing this week'), 3: ('{} almost twice as much for two weeks', '{} very little for two weeks'), 4: ('{} twice as much for three weeks', '{} nothing for three weeks'), 5: ('{} twice as much for six weeks', '{} nothing for six weeks')}
FAV = {1: 'a little', 2: '', 3: 'a good deal', 4: 'greatly', 5: 'as much as can be'}
def needs():  # the worker's trigger, as the list has it
    N = collections.defaultdict(Z)
    for e in ALL:
        j = [w for w in e['when'] if w['t'] == 'job']
        if j and (len([w for w in e['when'] if w['t'] != 'kind']) == 1 or j[0]['is'] == 'obedience classroom' and 'captives in training' in e['needs'] and len(e['when']) <= 3): N[j[0]['is']][(e['needs'], json.dumps(e['when']))] += 1
    return {b: c.most_common(1)[0][0] for b, c in N.items()}
def have(): return Z((d['t'], d.get('is') if d['t'] == 'output' else d['f'], e['star'], d['by']) for e in ALL if e['slot'] == 'random' for d in e['does'] if d['t'] in ('output', 'favour'))
def seed(kind, x, star, by):
    side = 'good' if by == 'up' else 'bad'; b = by == 'down'
    if kind == 'output':
        n, when = NEED[x]; return dict(kind='drawn', cat='Work at a building', row='Work goes better or worse', star=star, side=side, cast='{A}, who works there', seed=f"Our {{{x}}}: {BL[x]['what']} Something happens at work that makes it put out {'more' if not b else 'less'}.", pick='', own='', thing=x, needs=n, when=json.loads(when), effect='our {' + x + '} ' + LONG[star][b].format('makes'), does=[{'t': 'output', 'is': x, 'by': by}])
    n, lore = FAC[x]; up = 'likes us better' if not b else 'likes us less'
    return dict(kind='drawn', cat='The factions', row='Favour goes up or down', star=star, side=side, cast='nobody named, or {A} a merc when the story is about one', seed=f"{n[0].upper()}{n[1:]} ({lore}). Something happens between us and its people, and the whole faction {up}.", pick='', own='', thing=x, needs='', when=[], effect=' '.join(f"favour {by} {FAV[star]} with {n}".split()), does=[{'t': 'favour', 'f': x, 'by': by}])
NOT = {'reading room', 'arena', 'parlor', 'archery range', 'exhibit room', 'garden', 'beast pens', 'guild hall', 'weapon room', 'dock', 'mess hall', 'taproom', 'wash house', 'laundry', 'infirmary', 'common room', 'dormitory'}  # the ten Prestige buildings and the seven Morale buildings: none for them (the designer, point 3986)
NEED = needs()
def missing():
    H = have(); return [('output', b, s, by) for b in sorted(set(NEED) - NOT) for s in range(1, 6) for by in ('up', 'down') if not H['output', b, s, by]] + [('favour', f, s, by) for f in FAC for s in range(1, 6) for by in ('up', 'down') if not H['favour', f, s, by]]
PILOT = [('output', b, s, by) for b, s, by in [("envoy's office", 2, 'up'), ('hostel', 3, 'up'), ('brewhouse', 3, 'up'), ('herbalist', 4, 'up'), ('farm', 5, 'up'), ('taproom', 5, 'up'), ('laundry', 1, 'down'), ('training hall', 2, 'down'), ('torture room', 3, 'down'), ('quarry', 4, 'down'), ('infirmary', 4, 'down'), ("mage's study", 5, 'down')]] + [('favour', f, s, by) for f, s, by in [('orc horde', 1, 'up'), ('southern isles', 2, 'up'), ('catfolk bazaar', 3, 'up'), ('eastern empire', 4, 'up'), ('western kingdom', 1, 'down'), ('wolfkin tribes', 3, 'down'), ('elven woods', 4, 'down'), ('northern jarldom', 5, 'down')]]
def deal():
    M = missing(); print(len(M), 'missing', Z((k, s) for k, _, s, _ in M))
    S = [{**seed(*p), 'n': i} for i, p in enumerate(PILOT, 1)]; json.dump(S, open(D + 'b00-deal.json', 'w'), indent=0, ensure_ascii=False); [print(s['n'], s['star'], s['side'], s['needs'], '|', s['effect']) for s in S]
def before(name):  # what the list tells already about these buildings and factions
    S = json.load(open(f'{D}{name}-deal.json')); T = {s['thing'] for s in S}; L = collections.defaultdict(list)
    for e in ALL:
        for x in {w.get('is') if w['t'] in ('job', 'building') else w.get('f') for w in e['when']} | {d.get('f') for d in e['does']}:
            if x in T: L[x].append(' / '.join(f"{c['title']}: {c['text']}" for c in e['cards']))
    return '\n\nThe list has these stories about the same buildings and factions already. Yours are other moments.\n' + '\n'.join(f'{x}:\n' + '\n'.join('  ' + t for t in v) for x, v in L.items())
LORE = '''

EVERY EFFECT OF THIS TABLE IS GIVEN WITH ITS SEED, and so are the star, the side and (at the buildings) the trigger. Repeat them word for word in the plan. Your work is the story:
- The effect is what the story is about, never a sentence added at its end. Begin from the question: what could happen to this workplace, or between us and these people, that has exactly this result for exactly this long? Then tell that. A reader who covers the last sentence should already guess it.
- At a building: a real reason why the work there goes better or worse, of the kind that lasts as long as the effect lasts: a better way of doing it, a helper, a tool, more customers or patients or visitors, good or bad material, something broken, a quarrel, an illness, an animal, a guest, a craze. "Put out" means what the place is for: a farm more food, an envoy more good will, a hostel more people who want to join, a taproom more merry evenings. Say it in the words of that place, not "makes more" every time.
- How long it lasts is said in plain words where it is more than this week ("for two weeks", "for six weeks").
- With a faction: something our people do, say, find or break that its people hear of and care about, in their own way. The bigger the star, the more of them it touches. The story says plainly who likes us better or less, and the reason is in it. The trigger is your choice and simple, or none.
- Goods may stand in the story, but we are never said to gain or lose goods, gold or anything else besides the effect.
- The star is the size: 4 stars is rare and huge, a thing people talk about for years; 5 stars is the greatest thing of the year, with a king, a god, a dragon, a plague, a miracle in it, and still two sentences that make sense at one read.
- The four stories of an event have the same effect and four different incidents.'''
def setup(name):
    import full, six, six_check, four_check as K; from llm import lines
    S = json.load(open(f'{D}{name}-deal.json')); W = {s['n']: s for s in S}; full.before = before; six.tale = six_check.tale = before; six.WHAT = six_check.WHAT = six.WHAT + LORE + '\n\nThe given effects and triggers, by seed:\n' + '\n'.join(f"{s['n']}. [{s['star']}★ {s['side']}] [when: {s['needs'] or 'yours to choose, or any week'}] effect: {s['effect']}" for s in S); plan0 = six.plan
    def plan(S, name):
        t, k = plan0(S, name); out = []
        for p in lines(t):
            if p.get('n') in W: s = W[p['n']]; p.update(star=s['star'], side=s['side'], effect=s['effect']); p['needs'] = [s['needs']] if s['needs'] else p.get('needs') or []; out.append(json.dumps(p, ensure_ascii=False))
        return '\n'.join(out), k
    six.plan = plan; return six, six_check, K
def judge(name):
    import swap as SW, llm; W = {s['n']: s for s in json.load(open(f'{D}{name}-deal.json'))}; P = {p['n']: p for p in rd(f'{D}{name}-plan.jsonl')}; C = collections.defaultdict(list); [C[c['n']].append(c) for c in rd(f'{D}{name}-cards.jsonl')]; N = sorted(C)
    q = '''You check stories of a game before they are printed. Each event has four stories with one outcome. Judge each as a player who reads it once, and mark it 1 to 5: 5 = perfect sense, the outcome follows by itself and has the right size and length; 4 = good, one small thing is loose; 3 or less = the outcome feels added at the end, needs explaining, has the wrong size for its stars, people do what nobody would do, or it is hard to follow. Be strict and honest. One JSON line an event: {"id":n,"marks":[m1,m2,m3,m4],"worst":"what is wrong with the weakest story, in a few words"}'''
    r, _ = llm.ask(q, '\n\n'.join(f"{n} | {W[n]['star']} stars: {SW.SIZE[W[n]['star']]} | when: {P[n]['needs'] or 'any week'} | outcome: {W[n]['effect']}\n" + '\n'.join(f"  {c['v']}. {c['title']}: {c['text']}" for c in sorted(C[n], key=lambda c: c['v'])) for n in N), 'medium', writes=False); open(f'{D}{name}-judge.jsonl', 'w').write(r)
    for x in llm.lines(r): print(x)
def show(name):
    W = {s['n']: s for s in json.load(open(f'{D}{name}-deal.json'))}; P = {p['n']: p for p in rd(f'{D}{name}-plan.jsonl')}; last = 0
    for c in sorted(rd(f'{D}{name}-cards.jsonl'), key=lambda c: (c['n'], c['v'])):
        n = c['n']; last != n and print(f"\n{n}. {W[n]['star']}* {W[n]['side']} [{P[n]['needs'] or 'any week'}] {W[n]['effect']}"); last = n; print(f"   {c['v']} {c['title']}: {c['text']}")
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'deal': deal()
    if a[0] == 'write': six, *_ = setup(a[1]); six.run(a[1], int(a[2]))
    if a[0] == 'check': _, C, K = setup(a[1]); K.run(a[1], 2); print('loose:', C.LOOSE)
    if a[0] == 'judge': judge(a[1])
    if a[0] == 'show': show(a[1])
