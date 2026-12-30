"""The category events (D-1103 points 3989 to 3993): effect, side, star and trigger of every event fixed in the deal, the writer finds the story. Buildings and favour come from fill.py's seeds; the writers and checks are six.py, six_check.py.
EVD=table/run/ RUN=1 python3 category.py deal | write NAME PARTS (plan, cards) | check NAME | judge NAME | mend NAME (a last editor) | show NAME          k00 = the pilot, two events of each of the 20 categories"""
import collections, json, os, re, sys
os.environ.setdefault('EVD', 'table/run/')
import fill as F
D = F.D; rd = F.rd; ALL = F.ALL
# who the factions and the enemies are: the accepted descriptions, whole (docs/design/enemy-types.md, point 2689)
WHO = {m[1].lower(): m[2] for m in re.finditer(r'^\| ([A-Z][A-Za-z ]+?) \| ([^|]{80,}?) \|', open('../../docs/design/enemy-types.md').read(), re.M)}
LANDS = collections.defaultdict(list); [LANDS[l['biome']].append(l['name'].lower()) for l in (lambda L: L if isinstance(L, list) else L.values())(json.load(open('../../docs/design/world-map.json'))['lands']) if not l['city']]  # never a city: a story of a kind of land fits the open lands only
FAC = {k: v[0] for k, v in F.FAC.items()}; F.FAC = {k: (FAC[k], WHO[k]) for k in FAC}
PEOPLE = {'wolfkin': 'wolfkin tribes', 'catfolk': 'catfolk bazaar', 'elf': 'elven woods', 'dragonkin': 'dragon throne', 'orc': 'orc horde', 'northerner': 'northern jarldom', 'westerner': 'western kingdom', 'easterner': 'eastern empire', 'southerner': 'southern isles'}
SKILL = {'Melee': 'fighting hand to hand with any weapon', 'Ranged': 'shooting and throwing', 'Magic': 'casting spells', 'Spirit': 'holy and spirit magic, blessings, healing prayers', 'Nature': 'growing and gathering what the land gives', 'Athletics': 'running, climbing, swimming, lifting', 'Cooking': 'cooking and brewing', 'Crafting': 'making things of wood, rope and glass', 'Tailoring': 'sewing cloth and leather', 'Mining': 'digging stone and ore', 'Artistry': 'painting, music, dance, jewelry', 'Negotiation': 'bargaining and talking people round', 'Leadership': 'leading and teaching others', 'Intimidation': 'frightening people into obeying', 'Lore': 'old books, languages, history, finds', 'Smithing': 'forging metal', 'Roguery': 'sneaking, locks, pockets, tricks', 'Animal Handling': 'calming, riding and keeping animals', 'Doctor': 'treating wounds and sickness', 'Alchemy': 'brewing potions, poisons and bombs', 'Survival': 'tracking, hunting and living in the wild'}
WEEKS = {2: 'this week', 3: 'for two weeks', 4: 'for three weeks', 5: 'for a month'}  # a quest condition lasts longer the higher its star (point 3979); 5 stars four weeks (point 3974)
NEED = {'food': 'food', 'drink': 'drink', 'hygiene': 'what they wash with', 'clothing': 'clothes', 'leisure': 'what they play, smoke and listen to after work', 'quarters': 'what makes their sleeping places comfortable', 'medicine': 'medicine'}
FREE = {3: 'this week', 4: 'for two weeks', 5: 'for a month'}; FAST = {2: 'faster this week', 3: 'twice as fast this week', 4: 'twice as fast for two weeks', 5: 'twice as fast for a month'}; SLOW = {2: 'half as fast this week', 3: 'half as fast for two weeks'}  # rows 7 and 8 of the values: a need is about a tenth of the company's week
def ev(cat, star, side, thing, seed, effect, does, cast='nobody named', needs='', when=(), open_=False):
    return dict(kind='drawn', cat=cat, row=cat, star=star, side=side, cast=cast, seed=seed, pick='', own='', thing=thing, needs=needs, when=list(when), open=open_, effect=effect, does=[does])
def seed(cat, x, s):
    f = FAC.get(x); w = WEEKS.get(s); who = WHO.get(x, ''); N = (f or x)[:1].upper() + (f or x)[1:]; many = (f or 's').endswith('s')
    if cat in ('building more', 'building less'):
        e = F.seed('output', x, s, 'up' if cat.endswith('more') else 'down'); return {'open': False, **e, 'cat': 'A building makes ' + cat.split()[1], 'row': 'A building makes ' + cat.split()[1]}
    if cat in ('favour up', 'favour down', 'favour up {A}', 'favour down {A}'):
        a = cat.endswith('{A}'); by = cat.split()[1]; e = F.seed('favour', x, s, by); return {**e, 'cat': 'Favour ' + by, 'row': 'Favour ' + by, 'open': a, 'cast': '{A}, a merc of ours' if a else 'nobody named', 'seed': e['seed'] + (' It comes from what one merc of ours, {A}, does because of who they are: choose one personality, past or people for {A}, and it is the trigger.' if a else '')}
    L = ', '.join(LANDS.get(x, []))
    if cat == 'land good': return ev("A land's good week", s, 'good', x, f'One land of this kind: {x.lower()}. The game puts one of these in the place of {{land}}: {L}. Something happens there, and people in that land pay more gold for every quest.', f"quests in {{land}} pay more gold {w}", {'t': 'land_pay', 'land': x, 'by': 'up'})
    if cat == 'land danger': return ev('A land in danger', s, 'bad', x, f'One land of this kind: {x.lower()}. The game puts one of these in the place of {{land}}: {L}. Something happens there that makes every enemy in that land stronger, whoever they are, and so the clients there pay more.', f"in {{land}} all enemies are stronger {w}, and quests there pay more", {'t': 'land_harder', 'land': x})
    if cat == 'region': return ev("Work in a faction's region counts more", s, 'good', x, f'{N}: {who} Something happens because of which {f} {"are" if many else "is"} more grateful than usual for every quest we do in {"their" if many else "its"} region. At least one quest there is sure to be on our board.', f"quests in the region of {f} earn us {'extra' if s == 2 else 'much extra'} favour with {'them' if many else 'it'} {w}; at least one is on our board", {'t': 'region_favour', 'f': x})
    if cat == 'all quests': return ev("All quests come from one faction", s, 'good', x, f'{N}: {who} Something happens because of which every quest on our board this week comes from {f}.', f"every quest on our board this week comes from {f}", {'t': 'faction_quests', 'f': x})
    if cat == 'bounty': return ev('A bounty on one enemy', s, 'good', x, f'{N}: {who} Somebody has a reason to want them beaten now, and pays for it.', f"quests against {f or x} pay more this week; at least one is on our board", {'t': 'enemy_pay', 'foe': x})
    if cat == 'rise': return ev('An enemy on the rise', s, 'bad', x, f'{N}: {who} Something happens that makes them stronger everywhere, and clients pay more to whoever still fights them.', f"{f or x} are stronger {w}, and quests against them pay more", {'t': 'enemy_harder', 'foe': x})
    if cat == 'book': return ev('A skill book', s, 'good', x, f'The skill is {x} ({SKILL[x]}). A real book about it comes to us, and one of ours can learn from it.', f"a book that teaches {x} comes to us", {'t': 'skill_item', 'skill': x})
    if cat == 'skill week': return ev('A skill week', s, 'good', x, f'The skill is {x} ({SKILL[x]}). Something happens this week that makes all of ours who know it better at it, mercs and thralls alike.', f"everybody of ours who knows {x} gets better at it this week (XP in {x})", {'t': 'xp', 'who': 'skill', 'skill': x}, needs=f'at least one of us knows {x}', when=[{'t': 'have_skill', 'is': x}])
    if cat in ('recruit', 'captive'):
        an = ('an ' if x[0] in 'aeo' else 'a ') + x; great = 'one of the best of their people' if s == 4 else 'one of the greatest in the whole world'; home = f'Their people at home are {FAC[PEOPLE[x]]}: {WHO[PEOPLE[x]]}'
        return ev('A recruit from one people' if cat == 'recruit' else 'A captive from one people', s, 'good', x, (f'{an[0].upper() + an[1:]} who is {great} at what they do joins our company.' if cat == 'recruit' else f'{an[0].upper() + an[1:]} who is {great} at what they do becomes our captive.') + ' ' + home, f"{an}, {great}, " + ('joins us as a recruit' if cat == 'recruit' else 'becomes our captive'), {'t': cat, 'people': x, 'star': s})
    if cat == 'need free': return ev('A need met free', s, 'good', x, f'The need is {x} ({NEED[x]}). Something happens because of which it costs us nothing for all our mercs.', f"the {x} of all our mercs cost{'' if x == 'quarters' else 's'} nothing {FREE[s]}", {'t': 'need', 'who': 'mercs', 'need': x, 'is': 'free'})
    if cat == 'need faster': return ev('A need used up faster', s, 'bad', x, f'The need is {x} ({NEED[x]}). Something happens because of which our mercs use up far more of it.', f"the mercs' {x} {'are' if x == 'quarters' else 'is'} used up {FAST[s]}", {'t': 'need', 'who': 'mercs', 'need': x, 'is': 'faster'})
    if cat == 'need slower': return ev('A need used up slower', s, 'good', x, f'The need is {x} ({NEED[x]}). Something happens because of which our mercs need far less of it.', f"the mercs' {x} {'are' if x == 'quarters' else 'is'} used up {SLOW[s]}", {'t': 'need', 'who': 'mercs', 'need': x, 'is': 'slower'})
    if cat == 'moon': return ev('Blood Moon', s, 'bad', '', 'The Blood Moon: a huge red moon over the whole land. Under it every robber, beast and monster grows fierce and strong. Name it in the text.', f"Blood Moon {w}: the enemies of every quest are stronger, and every quest pays more", {'t': 'quests_harder'})
    if cat == 'fog': return ev('Dread Fog', s, 'bad', '', 'The Dread Fog: a thick fog over the whole land that takes the strength out of everybody who walks through it. Name it in the text.', f"Dread Fog {w}: our squad reaches every quest at half its strength, and every quest pays double", {'t': 'quests_weary'})
    if cat == 'relic': return ev("A faction's treasure", s, 'good', x, f'{N}: {who} A relic of theirs, very old and full of magic, comes to us. Nobody knows yet what it can do.', f"an unidentified relic {'of great power' if s == 4 else 'of the greatest power'}, made by {f}, comes to us", {'t': 'relic', 'f': x, 'star': s})
    if cat == 'chest': return ev("A faction's treasure", s, 'good', x, f'{N}: {who} A sealed chest of theirs, full of treasure, comes to us.', f"a sealed chest {'full of treasure' if s == 4 else 'with one of the greatest treasures in the world'}, from {f}, comes to us", {'t': 'lootbox', 'f': x, 'star': s})
PILOT = [('building more', "envoy's office", 2), ('building more', 'farm', 5), ('building less', 'training hall', 2), ('building less', 'quarry', 4), ('favour up', 'catfolk bazaar', 3), ('favour up {A}', 'eastern empire', 1), ('favour down', 'northern jarldom', 4), ('favour down {A}', 'western kingdom', 1),
 ('land good', 'Forest', 2), ('land good', 'Coast', 4), ('land danger', 'Mountains', 2), ('land danger', 'Desert', 3), ('region', 'orc horde', 2), ('region', 'southern isles', 4), ('all quests', 'elven woods', 2), ('all quests', 'dragon throne', 2), ('bounty', 'vampires', 2), ('bounty', 'insects', 2), ('rise', 'skeletons', 3), ('rise', 'wolfkin tribes', 3),
 ('book', 'Roguery', 2), ('book', 'Doctor', 2), ('skill week', 'Animal Handling', 2), ('skill week', 'Melee', 2), ('recruit', 'elf', 4), ('recruit', 'orc', 5), ('captive', 'dragonkin', 4), ('captive', 'southerner', 5), ('need free', 'quarters', 3), ('need free', 'leisure', 5), ('need faster', 'hygiene', 2), ('need faster', 'drink', 4), ('need slower', 'clothing', 2), ('need slower', 'medicine', 3),
 ('moon', '', 3), ('moon', '', 5), ('fog', '', 2), ('fog', '', 4), ('relic', 'elven woods', 4), ('chest', 'southern isles', 5)]
def deal(name='k00'):
    S = [{**seed(*p), 'n': i} for i, p in enumerate(PILOT, 1)]; assert all(s['seed'] for s in S); json.dump(S, open(f'{D}{name}-deal.json', 'w'), indent=0, ensure_ascii=False); [print(f"{s['n']:2} {s['star']}* {s['side']:4} {s['cat']} [{s['needs']}] {s['effect']}") for s in S]
def rest():  # the agreed 578 (point 3993) without the pilot's 40, in tables of one kind, at most about 40 a table (a plan of 94 ran into the writer's limit)
    import category_page as C; need = lambda k, st: [('need ' + k, n, s) for s in st for n in C.NEEDS if not C.have[n, k, s]]; M = F.missing(); done = {(c.split(' {')[0], x, s) for c, x, s in PILOT}; FA = list(FAC); foes = sorted(WHO); f34 = (2, 3, 4)
    B = {by: [('building ' + w, x, s) for k, x, s, b in M if k == 'output' and b == by] for by, w in (('up', 'more'), ('down', 'less'))}
    fav = lambda by: [('favour ' + by + (' {A}' if s < 3 else ''), x, s) for k, x, s, b in M if k == 'favour' and b == by]  # the small ones come from one merc, the big ones from the company
    def cut(L, n):  # all stars of one building stay in one table
        X = sorted({x for _, x, _ in L}); return [[p for p in L if p[1] in X[i * len(X) // n:(i + 1) * len(X) // n]] for i in range(n)]
    T = {f'k0{i + 1}': p for i, p in enumerate(cut(B['up'], 3))}; T.update({f'k0{i + 4}': p for i, p in enumerate(cut(B['down'], 3))})
    T.update(k07=fav('up'), k08=fav('down'), k09=[('land good', l, s) for l in LANDS for s in f34], k10=[('land danger', l, s) for l in LANDS for s in f34], k11=[('region', f, s) for f in FA for s in f34] + [('all quests', f, 2) for f in FA], k12=[('bounty', x, 2) for x in foes], k13=[('rise', x, 3) for x in foes],
             k14=[(c, x, 2) for c in ('book', 'skill week') for x in SKILL], k15=[(c, x, s) for c in ('recruit', 'captive') for x in PEOPLE for s in (4, 5)], k16=need('free', (3, 4, 5)) + need('faster', (2, 3, 4, 5)) + need('slower', (2, 3)),
             k17=[(c, '', s) for c in ('moon', 'fog') for s in (2, 3, 4, 5)] + [('relic' if (i + s) % 2 == FA.index('elven woods') % 2 else 'chest', f, s) for i, f in enumerate(FA) for s in (4, 5)])
    return {k: [p for p in v if (p[0].split(' {')[0], p[1], p[2]) not in done] for k, v in T.items()}
def dealrest():
    T = rest(); print({k: len(v) for k, v in T.items()}, sum(map(len, T.values()))); assert sum(map(len, T.values())) == 538
    for k, v in T.items(): S = [{**seed(*p), 'n': i} for i, p in enumerate(v, 1)]; json.dump(S, open(f'{D}{k}-deal.json', 'w'), indent=0, ensure_ascii=False); print(k, len(S), collections.Counter(s['star'] for s in S), S[0]['effect'], '|', S[-1]['effect'])
def full_run(name):  # one table from the plan to the last editor; goes on after a stop
    has = lambda f: os.path.exists(f'{D}{name}-{f}.jsonl')
    if not has('raw'): setup(name)[0].run(name, 4)
    if not has('cards'): setup(name)[2].run(name, 2)
    if not os.path.exists(f'{D}{name}.done'): mend(name); open(f'{D}{name}.done', 'w').write('')
def before(name):  # what the list tells already of the same things and the same effects, so that these are other stories
    S = json.load(open(f'{D}{name}-deal.json')); L = collections.OrderedDict()
    def put(k, e): L.setdefault(k, []); len(L[k]) < (14 if len(S) < 41 and len({s['thing'] for s in S}) < 20 else 6) and L[k].append(' / '.join(f"{c['title']}: {c['text']}" for c in e['cards'][2:4]))
    for s in S:
        d = s['does'][0]
        for e in sorted(ALL, key=lambda e: -e['star']):
            W, E = e['when'], e['does']
            if d['t'] == 'output' and any(w.get('is') == s['thing'] for w in W): put('Work at: ' + s['thing'], e)
            if d['t'] in ('favour', 'region_favour', 'faction_quests', 'relic', 'lootbox') and d.get('f') and any(x.get('f') == d['f'] for x in W + E): put('With: ' + s['thing'], e)
            if d['t'] in ('enemy_pay', 'enemy_harder') and any(w['t'] == 'quest_against' and w['is'] == s['thing'] or w.get('f') == s['thing'] for w in W): put('Against or with: ' + s['thing'], e)
            if d['t'] in ('recruit', 'captive') and e['star'] > 2 and any(x['t'] == d['t'] for x in E): put('Big ones that bring a ' + d['t'], e)
            if d['t'] == 'need' and e['star'] > 1 and any(x['t'] == 'need' and x.get('need') == d['need'] and x['is'] == d['is'] for x in E): put(f"{d['need']}: {d['is']}", e)
            if d['t'] == 'skill_item' and any(x['t'] == 'skill_item' for x in E): put('A thing that teaches a skill', e)
    cats = {s['cat'] for s in S}
    for f in sorted(__import__('glob').glob(f'{D}k[0-9][0-9]-cards.jsonl')):  # the new tables that are written already, the same kinds of event, whole
        o = f[len(D):-12]
        if o == name: continue
        W = {s['n']: s for s in json.load(open(f'{D}{o}-deal.json'))}
        for c in rd(f):
            if W[c['n']]['cat'] in cats: L.setdefault('New, ' + W[c['n']]['cat'], []).append(f"{c['title']}: {c['text']}")
    return '\n\nThe list has these stories already, about the same places, people and outcomes. Yours are other moments.\n' + '\n'.join(f'[{k}]\n' + '\n'.join('- ' + t for t in v) for k, v in L.items())
LORE = '''

THIS TABLE IS DEALT IN SETS. Its star, side, effect and trigger are given with every seed and are fixed: repeat them word for word in the plan. Your work is the story.
- The effect is what the story is about. Begin from the question: what could happen, among these people and in this place, that has exactly this result, for exactly this long? Then tell that. A reader who covers the last sentence should already guess it. The last sentence says the effect plainly, with how long it lasts when that is more than this week.
- The reason must be big enough for the result, and it ends when the result ends: what lasts three weeks has a cause that is over in three weeks (somebody leaves again, a repair is done, a festival ends), never one that would go on for good; and what touches a whole land comes from something the whole land feels.
- People act for the reasons people have: money, fear, pride, love, faith, a quarrel, a debt, a feast, a loss. What a seed says of a faction or an enemy is who they are; use the one thing that brings the story about, and keep to their ruler as named there.
- The star is the size: 2 stars, people talk about it at supper; 3 stars, a real adventure or loss; 4 stars, rare and huge, a ruler, a wonder, a disaster, a creature of legend; 5 stars, the biggest thing of the year, told for the rest of their lives. Also a big one is two or three plain sentences that make sense at one read.
- Goods and gold may stand in the story, but we gain and lose nothing besides the effect.
- When the trigger is empty the story needs nothing of ours: no thrall, no special building, no season, no quest that we have just done. Our captain, our guards, our mercs, our squad, a gate and a yard are always there.
- Many events of this table are of one kind and have nearly the same effect. So the reason is what tells them apart: no two events of the table, and no two stories, have the same reason, and each comes out of what is special about its own building, people, land, enemy, skill or need.
- Words that never stand in a title or a text, because they are the game's own: favour, Morale, Terror, XP, lootbox (say: a sealed chest). No figures: write numbers as words. There are no children in any story.
- The four stories of an event have the same effect and four different incidents, and the four of them do not share a kind of cause (not four gifts, not four letters).

The kinds of event:
- A building makes more or less: a real reason why the work there goes better or worse for as long as the effect lasts: a better way of doing it, a helper, a tool, good or bad material, more people who come, something broken, a quarrel, an illness, an animal. {A} works there. Say the result in the words of that place: a farm harvests more, an envoy wins us more friends, a training hall teaches less.
- Favour: something our people do, say, find or break that this faction hears of and cares about in its own way. It says plainly who likes us better or less now.
- {land}: write {land} wherever the land is named, never at the start of a sentence; the game puts the name in ("the black woods"). The story is true for every land on its line, and names no faction. In a good week the people there have a reason to pay more for help of every kind. In danger, all its enemies, beasts and robbers alike, are stronger or bolder, for one reason that touches them all.
- Work in a faction's region counts more: why this faction, just now, sees and values everything that is done for its land: its ruler is watching, it is in need, it has made a promise, others have let it down.
- All quests come from one faction: why it suddenly has so much work for us that nobody else gets a place on our board. It is good news for whoever wants to be its friend.
- A bounty: who wants these enemies beaten now, and why they pay more than usual.
- An enemy on the rise: what has made all of them stronger for two weeks: a leader, a weapon, a victory, an ally, a rite, food. Clients are frightened, so they pay more.
- A skill book: how a real book on this one skill comes to us. What it teaches is plain from the words (a book about locks, a book about wounds). It ends with what one of us can learn from it.
- A skill week: something that makes everybody of ours who knows this skill practise it, or shows them something new: a contest, a visiting master, a hard task, a quarrel over who is best. Mercs and thralls who know it all learn from it.
- A recruit or a captive from one people: the game deals who it is, so the text never says he, she, a name or what the person is good at, only the people ("the elf", "this orc") and that they are among the best there are, in words that show it: who wanted them, who fears them, what they turned down. It says why such a person comes to us, or how such a person falls into our hands.
- A need met free, used up faster or slower: something that changes for all our mercs at once what they eat, drink, wash with, wear, sleep on, play with or are treated with. It says what is used, in plain words.
- Blood Moon and Dread Fog: the text says what it is and what it does to people. The four show it from four sides: somebody who met it, somebody who fears it, somebody who gains by it, something that never happened before. The longer it lasts, the more the whole land feels it. That quests pay more has its reason in the story too: people are frightened or helpless, and few others dare to go.
- A faction's treasure: what this thing is to its people, and why it is ours now. We came by it honestly or it was given; nobody will want it back. The game decides what the relic does or what lies in the chest, so the text never says.'''
def setup(name):
    import full, six, six_check, four_check as K; from llm import lines
    S = json.load(open(f'{D}{name}-deal.json')); W = {s['n']: s for s in S}; full.before = before; six.tale = six_check.tale = before; six.WHAT = six_check.WHAT = six.WHAT + LORE + '\n\nThe given effects and triggers, by seed:\n' + '\n'.join(f"{s['n']}. [{s['star']}★ {s['side']}] [when: {s['needs'] or ('yours to choose: what {A} is' if s['open'] else 'any week')}] effect: {s['effect']}" for s in S); plan0 = six.plan
    def plan(S, name):
        t, k = plan0(S, name); open(f'{D}{name}-plan.txt', 'w').write(t); out = []
        for p in lines(t):
            if p.get('n') in W: s = W[p['n']]; p.update(star=s['star'], side=s['side'], effect=s['effect']); p['needs'] = p.get('needs') if s['open'] else [s['needs']] if s['needs'] else []; out.append(json.dumps(p, ensure_ascii=False))
        return '\n'.join(out), k
    six.plan = plan; return six, six_check, K
JUDGE = '''You check stories of a fantasy game before they are printed. Each event has four stories with one outcome, which is fixed. Judge each story as a player who reads only that one, once. 5 = perfect sense, the outcome follows by itself and has the right size and length; 4 = good, one small thing is loose; 3 or less = the outcome or how long it lasts feels added at the end, needs explaining, has the wrong size for its stars, people do what nobody would do, or it is hard to follow. Magic, gods and luck are normal in this world. Be strict and honest. One JSON line a story and nothing else: {"n":event number,"v":1-4,"mark":1-5,"why":"for 3 or less, what is wrong, under 20 words, else empty"}'''
def marks(C, S, PL, N):
    import swap as SW, llm; from concurrent.futures import ThreadPoolExecutor; W = {s['n']: s for s in S}
    one = lambda i: llm.lines(llm.ask(JUDGE, '\n\n'.join(f"{n} | {W[n]['star']} stars: {SW.SIZE[W[n]['star']]} | when: {PL[n]['needs'] or 'any week'} | outcome: {W[n]['effect']}\n" + '\n'.join(f"  {c['v']}. {c['title']}: {c['text']}" for k, c in sorted(C.items()) if k[0] == n) for n in N[i::4]), 'medium', writes=False)[0]) if N[i::4] else []
    with ThreadPoolExecutor(4) as ex: return {(x['n'], x['v']): x for r in ex.map(one, range(4)) for x in r if (x.get('n'), x.get('v')) in C and x.get('mark')}
def mend(name, rounds=2):
    """a last editor: every story that a strict judge marks 3 or less is written again, and the better one of the two stays"""
    _, C6, K = setup(name); S = json.load(open(f'{D}{name}-deal.json')); W = {s['n']: s for s in S}; PL = {p['n']: p for p in rd(f'{D}{name}-plan.jsonl')}; C = {(c['n'], c['v']): c for c in rd(f'{D}{name}-cards.jsonl')}; M = marks(C, S, PL, sorted(PL)); titles = {c['title'].lower() for e in ALL for c in e['cards']}
    for i in range(rounds + 1):
        X = {k: [f"a strict reader: {M[k].get('why') or 'loose'}"] for k in sorted(C) if k in M and M[k]['mark'] < 4}; print('round', i, collections.Counter(m['mark'] for m in M.values()), len(X), 'loose', flush=True)
        for k, f in X.items(): print('  ', *k, C[k]['title'], '|', f[0], flush=True)
        if not X or i == rounds: break
        seen = collections.Counter(c['title'].lower() for c in C.values()); new = {}
        for c in K.mend([C[k] for k in sorted(C)], X, S, PL, name):
            k = (c.get('n'), c.get('v'))
            if k in X and c.get('title') and c.get('text'):
                c.setdefault('sprites', {}); bad = K.code(c, W[k[0]], PL[k[0]], titles, seen)
                if bad: print('   not taken', *k, c['title'], bad)
                else: new[k] = {**C[k], **{q: c[q] for q in ('title', 'text', 'sprites')}}
        T = marks({**C, **new}, S, PL, sorted({n for n, _ in new}))
        for k, c in new.items():
            if k in T and T[k]['mark'] > M[k]['mark']: C[k], M[k] = c, T[k]
    open(f'{D}{name}-cards.jsonl', 'w').write(''.join(json.dumps({**C[k], 'mark': M.get(k, {}).get('mark')}, ensure_ascii=False) + '\n' for k in sorted(C)))
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'deal': deal()
    if a[0] == 'dealrest': dealrest()
    if a[0] == 'full': full_run(a[1])
    if a[0] == 'write': six, *_ = setup(a[1]); six.run(a[1], int(a[2]))
    if a[0] == 'check': _, C, K = setup(a[1]); K.run(a[1], int(a[2]) if len(a) > 2 else 2); print('loose:', C.LOOSE)
    if a[0] == 'judge': F.judge(a[1])
    if a[0] == 'show': F.show(a[1])

    if a[0] == 'mend': mend(a[1])
