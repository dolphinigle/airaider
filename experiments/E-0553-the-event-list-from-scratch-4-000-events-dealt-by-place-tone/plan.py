"""The whole event list in numbers (the designer, 2026-12-22: "list each category of events, ALL OF THEM, so that summed they become the total events you make ...
for things like per personality, do name how many per personality etc, put the math there"). python3 plan.py OUT.html -> checks the sums, writes table/plan.json and the page."""
import json, os, sys, html
h = html.escape
PERS = 'Brave, Craven, Calm, Wrathful, Humble, Proud, Patient, Reckless, Gregarious, Quiet, Kind, Cruel, Stubborn, Fickle, Zealous, Cynical, Chaste, Lustful, Temperate, Greedy, Honest, Deceitful, Diligent, Lazy'
BACK = 'Soldier, Officer, Knight, Mercenary, Fighter, Jailer, Outlaw, Thief, Assassin, Farmer, Beast Handler, Hunter, Nomad, Wanderer, Sailor, Laborer, Freed Thrall, Smith, Craftsman, Engineer, Tailor, Cook, Attendant, Merchant, Scholar, Scientist, Healer, Apprentice, Wizard, Witch, Priest, Monk, Shaman, Noble, Official, Courtier, Entertainer, Artist'
DISP = 'Brainwashed, Captured noble, Charmer, Cheerful survivor, Cold, Defiant, Devoted, Docile, Dramatic, Earnest worker, Enduring, Fearful, Masochistic, Menacing, Obsessive, Resentful, Resigned, Schemer, Serene, Shy, Unruffled, Broken will, Perfectly trained, Content in slavery, Longing, Willing, Blind loyalty, Violent, Gagged defiant, Gagged obedient'
JOBS = "Farm, Pasture, Hunter's Lodge, Work Yard, Mine, Workshop, Tailor, Smithy, Alchemy Lab, Apothecary, Kitchen, Brewery, Shrine, Mage Tower, Scriptorium, Atelier, Mess Hall, Tavern, Bathhouse, Laundry, Infirmary, Common Room, Dormitory, Library, Colosseum, Salon, Tournament Grounds, Museum, Garden, Zoo, Guild Hall, Armory, Port, Torture Chamber, Pillory Hall, Watchtower, Captive Market, Broker's Hall, Inn, Training Ground, Training Pit, Embassy"
FAC = 'Northern Jarldom, Western Kingdom, Eastern Empire, Southern Isles, Wolfkin Tribes, Catfolk Bazaar, Elven Woods, Dragon Throne, Orc Horde'
PEO = 'northerners, westerners, easterners, southerners, wolfkin, catfolk, elves, dragonkin, orcs'
FOES = 'Insects, Slimes, Ghosts, Cultists, Demons, Devils, Greenskins, Mermen, Zombies, Gargoyles, Plants, Dragons, Skeletons, Eldritch, Vampires, Inquisitors, Ensorcelled thralls, Spirits, Golems, Constructs, Celestials, Bandits, Slavers, Soldiers, Tribesmen, Beasts'
R = []  # (category, what, the things: a list or None, what a thing is called, events each, stars 1-5, a note)
def row(cat, what, things, unit, each, stars, note=''):
    T = things.split(', ') if isinstance(things, str) else None; n = len(T) if T else things
    assert n * each == sum(stars), (what, n * each, sum(stars)); R.append(dict(cat=cat, what=what, names=T, unit=unit, count=n, each=each, stars=list(stars), note=note, total=sum(stars)))
LANDS = 'plains, forest, jungle, riverlands, savanna, hills, mountains, waterside, marsh, taiga, tundra, desert, volcanic'
C = 'Two units'
row(C, 'Two mercs, any mix that makes a good story', 900, 'mixes', 1, (520, 200, 105, 45, 30), 'Any two things about them: personality, background, body, people, age in the company. A proud merc and a knight, an ex-thief and an ex-jailer, a clumsy orc and a patient tailor. The idea comes first, so no grid is filled.')
row(C, 'A merc and a thrall, any mix', 280, 'mixes', 1, (165, 60, 33, 13, 9), 'The same way: a farmer and the thrall who used to own the next farm, a healer and a thrall who hides a wound.')
row(C, 'Two thralls, any mix', 200, 'mixes', 1, (114, 43, 24, 11, 8), 'A dragonkin and a wolfkin on one chain, a schemer and a shy one, two who were soldiers on opposite sides.')
row(C, "A merc and a thrall, by the merc's personality", PERS, 'personalities', 4, (48, 32, 12, 4, 0))
row(C, "A merc and a thrall, by the thrall's disposition", DISP, 'dispositions', 3, (60, 24, 6, 0, 0))
row(C, 'What two units are to each other', 'friends, best friends, rivals, sworn enemies, lovers, engaged, married, exes', 'relationships', 10, (40, 28, 8, 4, 0))
row(C, 'Family', 'parent and grown child, brothers and sisters', 'kinds', 15, (16, 8, 4, 2, 0))
row(C, 'Opposite personalities', 'Brave and Craven, Calm and Wrathful, Humble and Proud, Patient and Reckless, Gregarious and Quiet, Kind and Cruel, Stubborn and Fickle, Zealous and Cynical, Chaste and Lustful, Temperate and Greedy, Honest and Deceitful, Diligent and Lazy', 'pairs', 2, (12, 12, 0, 0, 0))
C = 'On the quest'
row(C, 'Each location', 360, 'locations', 1, (120, 110, 80, 40, 10), 'One for every location in the game, 36 in each of the 10 kinds of place.')
row(C, 'The enemy they met', FOES, 'enemies', 3, (13, 26, 26, 13, 0))
row(C, 'On the road', 'setting out, the campfire, a night at an inn, people they met, a detour, the way home', 'moments', 13, (40, 24, 8, 3, 3))
row(C, 'How it went', 'won, lost, somebody went down, somebody shone', 'outcomes', 10, (12, 12, 12, 4, 0))
row(C, 'The weather there', 'clear, rain, storm, snowfall, fog, sandstorm, ashfall, gloom, dust, smoke, cold snap', 'weathers', 2, (11, 11, 0, 0, 0), 'Each gets one 1★ and one 2★.')
C = 'Anybody, any week'
for what, *s in [('Nothing but the mood: a small moment, a lovely view', 120, 0, 0, 0, 0), ('News from home', 10, 0, 0, 0, 0), ('Goods found or given', 40, 16, 10, 4, 0), ('An item: a healing potion, or one that teaches or improves a skill', 28, 9, 12, 6, 5), ('A lootbox or an unknown relic', 26, 7, 11, 7, 5), ('Goods lost', 30, 12, 8, 0, 0), ('Work goes better or worse', 20, 16, 4, 0, 0), ('Gold gained', 12, 14, 8, 4, 2), ('Somebody comes to us', 0, 12, 12, 10, 6),
                 ('Gold lost', 10, 10, 6, 3, 1), ('A need gets easier or harder', 18, 8, 4, 0, 0), ('The quest gets better or harder', 10, 10, 6, 4, 0)]: row(C, what, 1, '', sum(s), s)
C = "One unit's own nature"
row(C, 'Two traits together', 200, 'mixes', 1, (100, 50, 28, 14, 8), 'One unit that is both, where the two make a story: a proud knight, a clumsy cook, a greedy priest, a craven soldier, a lazy orc. Any two of personality, background, body, temper and people.')
row(C, 'What they were before', BACK, 'backgrounds', 3, (60, 34, 16, 3, 1))
row(C, 'Personality', PERS, 'personalities', 3, (48, 16, 8, 0, 0), 'Each gets two small ones (1★), one good and one bad, and one bigger.')
row(C, 'Where they are in life', 'new to the company, a year with us, the only one of their people, just levelled up, first kill, a master of their skill, in high spirits, in low spirits, away on a loan, in a lesson, no work this week, a 5★ unit', 'situations', 5, (24, 24, 8, 4, 0))
row(C, 'Body and looks', 'strong, weak, tough, frail, nimble, clumsy, clever, dim, handsome or beautiful, ugly, tall, short, sharp-eyed, scarred', 'traits', 4, (28, 21, 7, 0, 0))
row(C, 'Build', 'Hunk, Muscular, Beefy, Burly, Chubby, Lean, Mature, Slender, Curvy, Voluptuous, Athletic, Thick', 'builds', 2, (12, 12, 0, 0, 0))
row(C, 'Temper', 'Depressive, Pessimist, Optimist, Sanguine', 'tempers', 4, (8, 8, 0, 0, 0))
C = 'Work at a building'
row(C, 'Ordinary and bigger days at a job', JOBS, 'buildings with a job', 9, (210, 126, 42, 0, 0), 'Each building gets five 1★, three 2★ and one 3★.')
row(C, 'Huge days at a job', 33, 'picked buildings', 1, (0, 0, 0, 27, 6), 'Masterpieces, disasters and discoveries, where the building suits one.')
C = 'The factions'
row(C, 'Only while a conflict or alliance runs (6 kinds × 3)', FAC, 'factions', 18, (54, 54, 30, 18, 6), 'Three for each faction in each kind, drawn only while that faction is in one. Catfolk smugglers slip goods past the trade war.')
row(C, 'How much a faction likes us (5 levels × 2)', FAC, 'factions', 10, (18, 27, 27, 12, 6), 'Hates us, cold, friendly, trusts us, honours us.')
C = 'Rare and huge (4★ and 5★ only)'
row(C, 'Anything huge', 1, '', 250, (0, 0, 0, 110, 140), 'No themes and no list. Each one is its own big idea.')
C = 'The whole company'
row(C, 'The land around the fort', LANDS, 'lands', 4, (26, 13, 13, 0, 0))
row(C, 'Buildings where nobody works', 'Gate, War Room, Arsenal, Reliquary, Market, Contracts Office, Warehouse, Prison, Thrall Mess, Discipline Yard, Captive Yard', 'buildings', 4, (22, 22, 0, 0, 0))
row(C, 'The seasons', 'spring, summer, autumn, winter', 'seasons', 10, (16, 12, 8, 2, 2))
row(C, 'Our stores', 'far too much of something, almost out of something', 'states', 20, (10, 14, 12, 4, 0))
row(C, 'Holy days, feasts and fight nights', 1, '', 25, (10, 8, 3, 2, 2))
row(C, 'Being well known', 1, '', 25, (0, 5, 8, 8, 4), 'Any time after we are famous. The fame steps themselves are in the last table.')
row(C, 'Our gold', 'rich, nearly broke', 'states', 12, (4, 4, 8, 4, 4))
C = 'The thralls'
row(C, 'One thrall, by disposition', DISP, 'dispositions', 5, (90, 45, 12, 3, 0))
row(C, 'All the thralls', 'at work, at night, at meals, being punished, a new one arrives, sick or hurt, the weather, plotting or hoping', 'moments', 9, (40, 16, 12, 2, 2))
row(C, 'One thrall, by people', PEO, 'peoples', 3, (18, 9, 0, 0, 0))
C = 'A need or a comfort in use'
row(C, 'Each switch on a building', 99, 'switches', 1, (99, 0, 0, 0, 0), '33 buildings with 3 each, such as Copying at the Library.')
row(C, "Each thing the mercs' needs use", 67, 'things', 1, (67, 0, 0, 0, 0), '10 each for food, drink, washing, clothing, medicine and leisure, and 7 for the bedrooms.')
row(C, "Each thing the thralls' needs use", 42, 'things', 1, (42, 0, 0, 0, 0), '14 each for food, discipline and care.')
row(C, 'A need going very well or badly', "mercs' food, drink, washing, clothing, medicine, leisure, bedrooms, thralls' food, thralls' discipline, thralls' care", 'needs', 4, (0, 40, 0, 0, 0))
C = 'One of the nine peoples'
row(C, 'In each season (4 seasons × 2)', PEO, 'peoples', 8, (54, 18, 0, 0, 0))
row(C, 'Their customs, food and home', PEO, 'peoples', 8, (45, 18, 9, 0, 0))
P1 = list(R); R = []
def fixed(what, things, unit, each, versions, when, note='', texts=None, done=''):
    T = things.split(', ') if isinstance(things, str) else None; n = len(T) if T else things
    R.append(dict(what=what, names=T, unit=unit, count=n, each=each, total=n * each, texts=texts or n * each * versions, versions=versions if not texts else None, when=when, note=note, done=done))
fixed('We become more famous', 19, 'fame steps', 18, 1, 'We reach a new fame step', '19 steps × 9 lands × 2: one from the faction there and one not about it.', done='written')
fixed('A faction does something for us for the first time', FAC, 'factions', 10, 0, 'Favour 10, 20, 40, 80, 160, 320, 640 or 1000', 'First work, two blueprints, four recruits, three gifts. The early ones are told 3 or 4 ways and the late ones 2, because most games reach the early ones.', texts=225, done='22 in the pilot')
fixed('Two factions start a conflict or an alliance', 36, 'pairs of factions', 6, 1, 'The week it starts', 'One for every pair in each of the 6 kinds: war, military alliance, trade war, trade alliance, cold war, spy alliance.')
fixed('Something is brewing between two factions', 'war, military alliance, trade war, trade alliance, cold war, spy alliance', 'kinds', 10, 4, 'The weeks before it starts', 'All 1★. One of our units hears of it: reads it in the newspaper, gets it from a pedlar, sees soldiers on the road.')
fixed('A building opens', 'Inn, Warehouse, Prison', 'buildings', 5, 4, 'The week after we build it', '5 events × 4 versions, so 20 stories for each building.')
fixed('The Embassy opens', FAC, 'factions', 1, 4, 'The week after we build it', 'The faction most of our mercs come from sends its envoy: +10 favour with it. One event a faction, because the Embassy opens once a game (point 2139).')
fixed('Raiders are coming', 'bandits, slavers, rogue soldiers, tribal raiders, wild beasts', 'raiders', 5, 4, 'The raid is sighted')
fixed('The raid hit us', 'bandits, slavers, rogue soldiers, tribal raiders, wild beasts', 'raiders', 2, 4, 'We did not stop it in time')
fixed('A conflict or an alliance ends', FAC, 'factions', 6, 1, 'The week after it ends', 'One for each of the 6 kinds. In a conflict we see the side that won. It has no effect: it says that it is over, and how much favour we gained or lost from its quests.')
fixed('A faction may start raiding us', FAC, 'factions', 1, 1, 'Favour falls under −10 for the first time', 'One for each faction. Any later time is small news.')
fixed('A faction comes to collect', FAC, 'factions', 1, 4, 'While favour is under −10', 'Their men come for the debt.')
fixed('A captive or thrall escapes', 1, '', 10, 4, 'Now and then, while we hold any', 'Ten ways to get out. Each puts the hunt on the quest board. The only event about captives.')
fixed('The first autumn', 1, '', 1, 1, 'The first week of the first autumn', 'Once a game. It tells the player how winter works: the Farm grows no food and the Market is shut.')
P2 = R
import small as SM
P3 = SM.rows(globals())
SHOW = {'Two units': ['Beer Like Back Home', 'Paid to Wash Shirts', 'The Lady Cleans His Boots', 'The Roast Was Gone', 'Her Old Prisoner', 'Chained to the Same Saw'], 'On the quest': ['Carried Across the River', 'Pay Day at the Abbey'], 'Anybody, any week': ['The Guest Never Came Back', 'Testing a New Potion', 'The Flood Took the House', 'A Feast for One'],
        "One unit's own nature": ['He Just Stood There', 'He Hit the Overseer Back'], 'Work at a building': ['Only a Splinter', 'The Roof Came Down'], 'The factions': ['She Bought Every Rug', 'Too Slow for the Pack'], 'Rare and huge (4★ and 5★ only)': ['The Forest Spirit Walked By', 'The Giant Fell Asleep'],
        'The whole company': ['All Night in the Fields', 'Fish Again'], 'The thralls': ['The Village on the Wall', 'Supper in the Dark'], 'A need or a comfort in use': ['Dancing on the Table', 'Soap for the Thralls'], 'One of the nine peoples': ['Sixty Years Later', 'Along the Edge of the Roof']}
SHOW2 = [('We become more famous', ['Dolls of Our Mercs', 'They Brought the Thief to Us']), ('A faction does something for us for the first time', ['They Fought for the Place', 'The Jarl Kept His Word']), ('Two factions start a conflict or an alliance', ['The Orcs March to War', 'Paid by Both Spies']),
         ('Something is brewing between two factions', ["Salt Before It's Gone", 'No Bed at the Inn']), ('A building opens', ['Opening Night at the Inn', 'The First One In']),
         ('The Embassy opens', ['A Hug from the Envoy', 'First We Drink']), ('Raiders are coming', ['The Farmer Gave Our Name', 'Wolves Took the Flock']), ('The raid hit us', ['Gone with Our Own Wagon', 'Bears in the Smokehouse']), ('A conflict or an alliance ends', []), ('A faction may start raiding us', []), ('A faction comes to collect', ["The Tax Collector's Knights", 'The Very Polite Collector']),
         ('A captive or thrall escapes', ['The Captive Played Sick', 'The Empty Cell']), ('The first autumn', ['Getting Ready for Winter'])]
assert list(SHOW2) and [w for w, _ in SHOW2] == [r['what'] for r in P2], [r['what'] for r in P2]
MORE = {'Dolls of Our Mercs': 'our fame reaches Famous · an unknown relic', 'They Brought the Thief to Us': 'our fame reaches Popular · a captive', 'They Fought for the Place': 'favour 20 with the Northern Jarldom · a recruit joins', 'The Jarl Kept His Word': 'favour 1000 with the Northern Jarldom · plans for the best Training Ground'}
CARD = {}
for f in ('ideas/families', 'ideas/tierpairs', 'p100/pilot', 'p100/favour', 'p100/samples'):
    for l in open(f'table/{f}.jsonl'): e = json.loads(l); CARD[e['title']] = e
SMALL = [json.loads(l) for l in open('table/p100/small.jsonl')]
for e in SMALL: e.update(side='', needs=e['news']); CARD[e['title']] = e
tot1 = [sum(r['stars'][i] for r in P1) for i in range(5)]; n1, n2 = sum(tot1), sum(r['total'] for r in P2); t2 = sum(r['texts'] for r in P2); n3, t3 = sum(r['total'] for r in P3), sum(r['texts'] for r in P3)
CATS = list(dict.fromkeys(r['cat'] for r in P1)); print(tot1, n1, n2, n3, n1 + n2 + n3, 'texts', n1 * 4, t2, t3, n1 * 4 + t2 + t3)
for c in dict.fromkeys(r['cat'] for r in P3): print(sum(r['total'] for r in P3 if r['cat'] == c), c, sum(r['texts'] for r in P3 if r['cat'] == c))
for c in CATS: print(f'{sum(r["total"] for r in P1 if r["cat"] == c):5} {c}', [sum(r['stars'][i] for r in P1 if r['cat'] == c) for i in range(5)])
if __name__ == '__main__':
    assert tot1 == [2600, 1300, 650, 390, 260], tot1
    json.dump(dict(random=P1, fixed=P2, small=P3), open('table/plan.json', 'w'), ensure_ascii=False, indent=1)
    ST = lambda v: ' '.join(f'<span>{i}★ {n:,}</span>' for i, n in enumerate(v, 1) if n)
    def what(r): return f'<b>{h(r["what"])}</b>' + (f'<small>{h(r["note"])}</small>' if r['note'] else '') + (f'<small class=n>{h(", ".join(r["names"]))}</small>' if r['names'] else '')
    def math(r): return f'{r["count"]} {h(r["unit"])} × {r["each"]}' if r['unit'] else 'one group'
    key = lambda i: f'k{i}'; W = {c: sum(r['total'] for r in P1 if r['cat'] == c) for c in CATS}; F = 'Events the game sets off itself'; top = max(max(W.values()), n2, n3)
    import os; out = os.path.dirname(os.path.abspath(sys.argv[1])); argv, sys.argv = sys.argv, ['x']; import table_pics as TP; sys.argv = argv
    from PIL import Image
    PIC = {TP.CARDS[k][0]: k for k in TP.CARDS if os.path.exists(f'raw/pics/{k}.png')} | {'Nobody Spoke Out Loud': 'sn-9'}; os.makedirs(out + '/img', exist_ok=True)
    def pic(t):  # its picture, made small beside the page
        k = PIC.get(t)
        if not k: print('NO PICTURE', t); return ''
        if not os.path.exists(f'{out}/img/{k}.jpg'): im = Image.open(f'raw/pics/{k}.png').convert('RGB'); im.thumbnail((1200, 800)); im.save(f'{out}/img/{k}.jpg', quality=84)
        return f'<a href="img/{k}.jpg"><img src="img/{k}.jpg" width=1200 height=800 loading=lazy alt="{h(t)}"></a>'
    MADE = {e['title']: e for e in map(json.loads, open('table/p100/samples-sprites.jsonl'))} | {e['title']: e for e in SMALL}
    def row2(t, e):  # the concept and the sprites
        x = MADE[t]; who = {'all': 'our people', 'A': '{A}', 'B': '{B}'}; s = ', '.join(f'{who[k]}: {v}' for k, v in x['sprites'].items())
        return f'<small><b>Concept:</b> {h(x["concept"])}</small><small><b>Sprites:</b> {h(s or "none, no unit of ours is in it")}</small>'
    def cards(ts):
        def one(t):
            e = CARD[t]; m = ' · '.join(h(x) for x in ('★' * e['star'] if 'star' in e else '', e.get('side', 'good'), e.get('needs') or e.get('trigger') or MORE.get(t, ''), e.get('effect') or '') if x); return f'<article>{pic(t)}<h3>{h(t)}</h3><p>{h(e["text"])}</p><small>{m}</small>{row2(t, e)}</article>'
        return '<div class=cards>' + ''.join(map(one, ts)) + '</div>'
    N3 = 'Small news in the paper'; G = list(dict.fromkeys(r['cat'] for r in P3)); sm = ''
    for g in G:
        P = [r for r in P3 if r['cat'] == g]; tot = sum(r['total'] for r in P)
        sm += f'<h3 class=g><span>{h(g)}</span><em>{tot}</em></h3><table class="stack small"><thead><tr><th>What happened, and ideas for it<th>The math<th>Variations<th>Pictures<th>Rarity</thead><tbody>' + ''.join(f'<tr><td><b>{h(r["what"])}</b>' + ''.join(f'<p class=i>{h(x)}</p>' for x in r['ideas']) + (f'<small>{h(r["note"])}</small>' if r['note'] else '') + (f'<details><summary>All {len(r["names"])}</summary>{h(", ".join(r["names"]))}</details>' if r['names'] and len(r['names']) > 10 else f'<small class=n>{h(", ".join(r["names"]))}</small>' if r['names'] else '') + f'</td><td>{math(r)}</td><td class=t>{r["total"]}</td><td class=v>{r["texts"] or "none new"}</td><td class=w>{h(r["star"])}</td></tr>' for r in P) + '</tbody></table>' + cards([e['title'] for e in SMALL if e['group'] == g])
    sm = f'''<section id=small><h2>{N3} <em>{n3}</em></h2><p>When one of these things happens, the paper prints a small line about it. A click opens its picture and text. They have no effect and give nothing: they are only there to be read.</p>
<p><b>Every one has a rarity, and the paper puts the rarest on top.</b></p>
<p>If a kind has several variations, the player sees all of them before any comes twice. A variation has one picture. It has two when it names one unit (a man and a woman) and four when it names two.</p>{sm}
<h3 class=g><span>Samples you have already seen, now part of the small news</span></h3>{cards(SM.SHOWN)}
<h3 class=g><span>What stays a plain line, with no picture</span></h3><table class=stack><tbody>''' + ''.join(f'<tr><td class=pl><b>{h(a)}</b></td><td>{h(b)}</td></tr>' for a, b in SM.PLAIN) + '</tbody></table></section>'
    A100 = [json.loads(l) for l in open('table/p100/all.jsonl')]; KIND = {'drawn': 'Drawn by chance', 'big': 'Big events the game sets off', 'small': 'Small news in the paper'}
    def one100(e, big=False, same=False):  # a card of the pilot: the picture if it has one, the event, and what it needs behind a click
        sp = ', '.join(f"{ {'all': 'our people', 'A': '{A}', 'B': '{B}'}[k]}: {v}" for k, v in e['sprites'].items()); m = ' · '.join(h(x) for x in (f"rarity: {e['own']} star".replace(' own star', ' own') if e.get('own') else '★' * e['star'], e['side'], e['effect']) if x)
        return f'<article>{pic(e["title"]) if big else ""}<h3>{h(e["title"])}{" <em class=y>yours</em>" if e.get("yours") else ""}</h3><p>{h(e["text"])}</p>{"" if same else f"""<p class=when><b>Comes when:</b> {h(e["news"] or e["needs"] or "any week")}</p>"""}{"" if same else f"<small>{m}</small>"}<details><summary>Concept, sprites</summary><p>Concept: {h(e["concept"])}</p><p>Sprites: {h(sp or "none, no unit of ours is in it")}</p></details></article>'
    def table100(X, id, head, intro, top=''):
        o = f'<section id={id}><h2>{head} <em>{len(X)}</em></h2><p>{intro} {{A}} and {{B}} are your units.</p>{top}'
        for k, name in KIND.items():
            o += f'<h3 class=k>{name}: {sum(e["kind"] == k for e in X)}</h3>'
            for c in dict.fromkeys(e['cat'] for e in X if e['kind'] == k): P = [e for e in X if e['kind'] == k and e['cat'] == c]; o += f'<h3 class=g><span>{h(c)}</span><em>{len(P)}</em></h3><div class=cards>{"".join(one100(e) for e in P)}</div>'
        return o + '</section>'
    SIX = [e for e in A100 if PIC.get(e['title'], '').startswith('ta-')]; B100 = [json.loads(l) for l in open('table/p100/two-final.jsonl')]; ncat = lambda X: len(dict.fromkeys((e["kind"], e["cat"]) for e in X))
    C100 = [json.loads(l) for l in open('table/p100/three-final.jsonl')]; TEN = [e for e in C100 if PIC.get(e['title'], '').startswith('te-')]; dr = [e for e in C100 if e['kind'] == 'drawn']; num = ', '.join(f'{sum(e["star"] == i for e in dr)} at {i}★' for i in range(1, 6))
    MEAN = [('1★', 'every 2 weeks', '3%', 'An ordinary day, with low stakes'), ('2★', 'every 4 weeks', '6%', 'Out of the ordinary'), ('3★', 'every 8 weeks', '12%', 'A real adventure or a real loss'), ('4★', 'every 4 months', '25%', 'Rare and huge'), ('5★', 'every 8 months', '50%', 'The biggest thing of the year')]
    mean = '<h3 class=g><span>What the stars mean</span></h3><table class=stack><thead><tr><th>The story<th>How often<th>Worth, of the company\'s week</thead><tbody>' + ''.join(f'<tr><td><b>{a}</b> {d}</td><td>{b}</td><td class=v2>{c}</td></tr>' for a, b, c, d in MEAN) + '</tbody></table><p>The writer thinks of the event first, then gives it the star that its story deserves. The reward follows the star. Only a few stars are fixed by the game, such as a building\'s steps.</p>'
    third = table100(C100, 'third', 'The third pilot of 100', f'All new, over all {ncat(C100)} categories. The {len(dr)} drawn by chance came out as {num}.', (f'<h3 class=g><span>Ten of the hundred, picked at random, with pictures</span></h3><div class=cards>{"".join(one100(e, True) for e in TEN)}</div>' if TEN else ''))
    F100 = [json.loads(l) for l in open('table/p100/five-final.jsonl')]; dr = [e for e in F100 if e['kind'] == 'drawn']; num = ', '.join(f'{sum(e["star"] == i for e in dr)} at {i}★' for i in range(1, 6)); TF = [e for e in F100 if PIC.get(e['title'], '').startswith('th-')]
    fifth = table100(F100, 'fifth', 'The pilot of 100', f'The one you said is good, over all {ncat(F100)} categories, one card an event. The {len(dr)} drawn by chance came out as {num}.', (f'<h3 class=g><span>Ten of the hundred, picked at random, with pictures</span></h3><div class=cards>{"".join(one100(e, True) for e in TF)}</div>' if TF else ''))
    D6 = [json.loads(l) for l in open('table/p100/six-final.jsonl')]; dr6 = [e for e in D6 if e['kind'] == 'drawn']; num6 = ', '.join(f'{sum(e["star"] == i for e in dr6)} at {i}★' for i in range(1, 6)); ag = sum(e['agreed'] for e in D6)
    def sixth():  # the second four-variant pilot (D-1103 point 2052)
        flat = [dict(c, star=e['star'], side=e['side'], effect=e['effect'], needs=e['needs'], news='', kind=e['kind'], cat=e['cat']) for e in D6 for c in e['cards']]; T = [c for c in flat if PIC.get(c['title'], '').startswith('ti-')]
        o = f'<section id=hundred><h2>The four-variant pilot <em>{len(D6)} × 4</em></h2><p>{len(D6)} events, each told as four different stories: {len(flat)} cards. The game shows one of the four when the event comes, and another one the next time. All four share one trigger, one star and one effect. {{A}} and {{B}} are your units.</p><p>{ag} are events you said yes to: your card is one of the four, marked "yours", and three are new. The other {len(D6) - ag} events are all new. The {len(dr6)} drawn by chance came out as {num6}.</p>'
        o += (f'<h3 class=g><span>Ten of the {len(flat)}, picked at random, with pictures</span></h3><div class=cards>{"".join(one100(c, True) for c in T)}</div>' if T else '')
        o += '<h3 class=g><span>The events</span></h3><p>Each line is an event. Open it to read its four stories.</p>'
        for k, name in KIND.items():
            X = [e for e in D6 if e['kind'] == k]
            if not X: continue
            o += f'<h3 class=k>{name}: {len(X)}</h3>'
            for c in dict.fromkeys(e['cat'] for e in X):
                P = [e for e in X if e['cat'] == c]; o += f'<h3 class=g><span>{h(c)}</span><em>{len(P)}</em></h3>'
                for e in P: o += f'<details class=ev><summary><b>{h(e["general"])}</b><small>{" · ".join(h(x) for x in ("★" * e["star"], e["side"], e["effect"]) if x)}</small><small><b>Comes when:</b> {h(e["needs"] or "any week")}</small></summary><div class=cards>' + ''.join(one100(dict(x, star=e['star'], side='', effect='', needs='', news='', yours=x['agreed']), same=True) for x in e['cards']) + '</div></details>'
        return o + '</section>'
    DEMO = [json.loads(l) for l in open('table/p100/demo1-final.jsonl')]  # eight of the full writing's first two tables, picked by demo_pick.py
    def demo(e):
        m = ' · '.join(h(x) for x in ('★' * e['star'], e['side'], e['effect']) if x); return f'<article>{pic(e["title"])}<h3>{h(e["title"])}</h3><p>{h(e["text"])}</p><p class=when><b>Comes when:</b> {h(e["needs"] or "any week")}</p><small>{m}</small></article>'
    new = f'<section id=new><h2>From the full writing <em>{len(DEMO)}</em></h2><p>Eight stories picked at random from the first two finished tables, each from another category. {{A}} and {{B}} are your units. The pictures are only a demo: the real ones come later.</p><div class=cards>{"".join(map(demo, DEMO))}</div></section>'
    def finished():  # three random stories a category out of the final list (finalize.py)
        import random
        if not os.path.exists('table/final/four.jsonl'): return ''
        rd = lambda f: [json.loads(l) for l in open(f'table/final/{f}.jsonl')]; r = random.Random(1224); X4, X1, XF = rd('four'), rd('one'), rd('fame'); n = sum(len(e['cards']) for e in X4 + X1) + len(XF)
        g = {}; [g.setdefault(({'drawn': 'Drawn by chance', 'big': 'At a big moment', 'small': 'Small news'}[e['kind']], e['cat']), []).append(e) for e in X4 + X1]; g[('At a big moment', 'We become more famous')] = [dict(cards=[e], star=0, side='', effect='', needs='', row='') for e in XF]
        o = f'<section id=done><h2>All written <em>{n:,}</em></h2><p>Every event now has its text: {n:,} stories. Below are three random ones from each kind. {{A}} and {{B}} are your units.</p>'
        for k in ('Drawn by chance', 'At a big moment', 'Small news'):
            o += f'<h3 class=k>{k}</h3>'
            for (kk, c), L in g.items():
                if kk != k: continue
                m = sum(len(e['cards']) for e in L); P = r.sample(L, min(3, len(L))); o += f'<details class=ev><summary><b>{h(c)}</b><small>{m:,} stories</small></summary><div class=cards>'
                for e in P:
                    x = r.choice(e['cards']); w = e.get('needs') if 'needs' in e else e['row'] + (f": {e['thing']}" if e['thing'] else ''); s = ' · '.join(h(y) for y in ('★' * e['star'], e.get('side'), e.get('effect')) if y)
                    o += f'<article><h3>{h(x["title"])}</h3><p>{h(x["text"])}</p>' + (f'<p class=when><b>Comes when:</b> {h(w)}</p>' if w else '') + f'<small>{s}</small></article>'
                o += '</div></details>'
        return o + '</section>'
    hundred = new + finished() + mean + f'<details class=old><summary>The four-variant pilot, with ten pictures</summary>{sixth()}</details>' + f'<details class=old><summary>The pilot of 100 you said is good, with ten pictures: also the small news and the other kinds that have only one card</summary>{fifth}</details>'
    hundred += f'<details class=old><summary>The third pilot of 100, with ten pictures</summary>{third}</details>'
    hundred += f'<details class=old><summary>The second pilot of 100, with its stars corrected</summary>{table100(B100, "second", "The second pilot of 100", "The one you have already read. Its stars are now given by the story.")}</details>'
    hundred += f'<details class=old><summary>The first pilot of 100, with six pictures and its stars corrected</summary>{table100(A100, "first", "The first pilot of 100", "The one you have already read.", "<div class=cards>" + "".join(one100(e, True) for e in SIX) + "</div>")}</details>'
    bars = f'<a href="#small"><span>{N3}</span><i style="width:{n3 / top * 100:.1f}%"></i><b>{n3}</b></a>' + ''.join(f'<a href="#{key(i)}"><span>{h(c)}</span><i style="width:{n / top * 100:.1f}%"></i><b>{n}</b></a>' for i, (c, n) in enumerate([*W.items(), (F, n2)]) )
    o = ''
    for i, c in enumerate(CATS):
        P = [r for r in P1 if r['cat'] == c]
        o += f'<section id={key(i)}><h2>{h(c)} <em>{W[c]}</em></h2><table class=stack><thead><tr><th>What it is about<th>The math<th>Events<th>By stars</thead><tbody>' + ''.join(f'<tr><td>{what(r)}</td><td>{math(r)}</td><td class=t>{r["total"]}</td><td class=s>{ST(r["stars"])}</td></tr>' for r in P)
        o += f'<tr class=sum><td>Together</td><td>{" + ".join(str(r["total"]) for r in P) if len(P) > 1 else ""}</td><td class=t>{W[c]}</td><td class=s>{ST([sum(r["stars"][k] for r in P) for k in range(5)])}</td></tr></tbody></table>{cards(SHOW[c])}</section>'
    o += f'<section id={key(len(CATS))}><h2>{F} <em>{n2}</em></h2><p>These never come from the weekly draw. Each one comes when its moment comes.</p><table class=stack><thead><tr><th>What it is about<th>The math<th>Events<th>When it comes</thead><tbody>' + ''.join(f'<tr><td>{what(r)}</td><td>{math(r)}</td><td class=t>{r["total"]}</td><td>{h(r["when"])}</td></tr>' for r in P2)
    o += f'<tr class=sum><td>Together</td><td>{" + ".join(str(r["total"]) for r in P2)}</td><td class=t>{n2}</td><td></td></tr></tbody></table>' + ''.join(f'<h4>{h(w)}</h4>{cards(ts)}' for w, ts in SHOW2 if ts) + '</section>'
    cell = lambda v: ''.join(f'<td class=t>{x:,}</td>' if x else '<td class=t>0</td>' for x in v)
    stars = '<section id=stars><h2>By stars, drawn events only <em>' + f'{n1:,}' + '</em></h2><table class=grid><thead><tr><th>Category' + ''.join(f'<th>{i}★' for i in range(1, 6)) + '<th>All</thead><tbody>' + ''.join(f'<tr><td>{h(c)}</td>' + cell([sum(r['stars'][k] for r in P1 if r['cat'] == c) for k in range(5)] + [W[c]]) + '</tr>' for c in CATS) + '<tr class=sum><td>Together</td>' + cell(tot1 + [n1]) + '</tr></tbody></table></section>'
    page = f"""<!DOCTYPE html><html lang=en><head><meta charset=utf-8><title>All the events</title><meta name="claude:search" content="The full list of event kinds for a fantasy mercenary-company game, with how many events each kind gets and the sums behind every number. A bar for each kind on top, then one table a kind."><meta name=viewport content="width=device-width">
<link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;600&family=Sofia+Sans+Condensed:wght@800&display=swap"><style>
:root{{color-scheme:light dark;--bg:light-dark(#fff,#120d0b);--ink:light-dark(#111,#f6efec);--dim:light-dark(#3f3936,#d0c6c1);--line:light-dark(#ddd6d3,#3a2f2b);--hot:#ff4a1c;--soft:light-dark(#fff0eb,#2a1610)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 'Instrument Sans',system-ui,sans-serif;overflow-x:clip}}main{{max-width:1160px;margin:auto;padding:36px 20px 80px}}
h1,h2,.bars b,.t{{font-family:'Sofia Sans Condensed',Impact,'Arial Narrow',sans-serif;font-weight:800;line-height:1.05}}h1{{font-size:clamp(38px,6vw,52px);margin:0 0 10px}}h2{{font-size:34px;margin:56px 0 10px;display:flex;justify-content:space-between;gap:16px;border-bottom:3px solid var(--ink);padding-bottom:8px}}h2 em{{font-style:normal;color:var(--hot)}}
p{{max-width:68ch;margin:0 0 14px}}.bars{{margin:26px 0 0}}.bars a{{display:grid;grid-template-columns:230px minmax(0,1fr) 52px;gap:12px;align-items:center;color:inherit;text-decoration:none;padding:3px 0}}.bars a:hover span,.bars a:focus-visible span{{text-decoration:underline}}.bars i{{height:26px;background:var(--hot)}}.bars b{{font-size:22px;text-align:right}}
table{{width:100%;border-collapse:collapse}}th{{text-align:left;font-size:14px;color:var(--dim);font-weight:600;padding:6px 14px 6px 0}}td{{border-top:1px solid var(--line);padding:11px 14px 11px 0;vertical-align:top}}td:nth-child(1){{width:50%}}td:nth-child(2){{width:21%}}.grid td:nth-child(1){{width:auto}}.grid td:nth-child(2){{width:auto}}.grid td{{padding:6px 10px 6px 0}}.grid th:nth-child(n+2),.grid .t{{text-align:right}}.grid .t{{font-size:19px}}.cards{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:18px 0 6px}}article{{background:var(--soft);padding:14px 16px}}article img{{display:block;width:calc(100% + 32px);max-width:none;height:auto;margin:-14px -16px 12px}}article p{{margin:0 0 8px}}article small{{color:var(--dim)}}h3.g{{display:flex;justify-content:space-between;gap:16px;font-size:24px;margin:40px 0 6px}}h3.g em{{font-style:normal;color:var(--hot)}}h3.k{{font-size:28px;margin:52px 0 0}}.jump{{color:var(--hot);font-weight:600}}details p{{margin:4px 0}}details.ev{{font-size:inherit;color:inherit;margin:0;border-top:1px solid var(--line);padding:10px 0}}details.ev>summary small{{color:var(--dim)}}p.i{{margin:5px 0 0;padding-left:12px;border-left:3px solid var(--hot)}}details{{font-size:14px;margin-top:6px;color:var(--dim)}}summary{{cursor:pointer;color:var(--ink)}}.small td:nth-child(1){{width:56%}}.small td:nth-child(2){{width:15%}}td.pl{{width:24%!important}}h3{{font-size:18px;margin:0 0 4px;line-height:1.25}}h4{{font-size:17px;margin:28px 0 -8px}}small{{display:block;font-size:14px;margin-top:2px}}small.n{{color:var(--dim)}}.t{{font-size:22px}}.s span{{white-space:nowrap;margin-right:8px;font-size:15px}}.sum td{{background:var(--soft);border-top:2px solid var(--ink);font-weight:600}}.sum td:first-child{{padding-left:10px}}
@media(max-width:600px){{.cards{{grid-template-columns:minmax(0,1fr)}}.bars a{{grid-template-columns:minmax(0,1fr) 48px}}.bars i{{grid-row:2;height:14px}}.bars b{{grid-row:2;font-size:18px}}.bars span{{grid-column:1/-1}}td:nth-child(n){{width:auto}}table{{font-size:15px}}.stack thead{{display:none}}.stack tr{{display:block;padding:10px 0;border-top:1px solid var(--line)}}.stack td{{display:block;border:0;padding:2px 0}}.stack .t::after{{content:' events'}}.stack .v::before{{content:'Pictures: '}}.stack .v2::before{{content:'Worth: '}}.stack .w::before{{content:'Rarity: '}}td.pl{{width:auto!important}}.stack.small td:nth-child(n){{width:auto}}.small td:nth-child(2)::before{{content:'The math: '}}.grid .t{{font-size:15px}}.grid td{{padding-right:6px}}.sum td{{padding-left:10px}}}}
em.y{{font-style:normal;font-size:13px;color:var(--hot)}}details.ev>summary>small{{display:block}}article .when{{border-left:3px solid var(--hot);padding-left:10px;font-size:15px}}</style></head><body><main><h1>All the events: {n1 + n2 + n3:,}</h1>
<p>{n1:,} are drawn by chance, at most one a week. Another {n2} are big events that come when something happens, such as a war. The last {n3} are small news.</p>
<p>Of the {n1:,}, about 60% are good and 40% bad. Each has four versions, so the people in it can be men, women or both. A unit is a merc or a thrall.</p>
<p>A number such as 9 for each building means the building is always part of it. One or two of the 9 need only the building. The rest can also need something more, such as a second building or a lazy worker.</p>
<p><a class=jump href="#new">See eight finished stories with pictures</a> <a class=jump href="#done">and three of every kind</a></p>{hundred}<h2>The whole list</h2><nav class=bars>{bars}</nav>{sm}{stars}{o}</main></body></html>"""
    open(sys.argv[1], 'w').write(page)
