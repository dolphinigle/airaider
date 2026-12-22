"""The dealer of the full writing: any row of table/plan.json x any of its things -> a seed with the game's own facts in words (every weak card of the first pilot came from a thin seed).
python3 full_deal.py SEED NAME [OLDER NAMES] -> table/p100/NAME-deal.json: pilot_deal.py's count a category, rows the older tables did not use first. The star is dealt only where the game fixes it (`given`)."""
import json, random, re, sys
from pilot_deal import DEAL
V = '../../v5/src/engine/data/'; P = json.load(open('table/plan.json')); L = json.load(open(V + 'ledger.json')); LOC = json.load(open(V + 'locations.json'))['locations']
FN = 'Northern Jarldom, Western Kingdom, Eastern Empire, Southern Isles, Wolfkin Tribes, Catfolk Bazaar, Elven Woods, Dragon Throne, Orc Horde'.split(', '); F = dict(zip(FN, re.findall(r"^    story: '([^']+)'", open(V + 'factions.ts').read(), re.M))); assert len(F) == 9 and all(F.values())
B = {b['name']: b for b in L['buildings']}; NM = open(V + 'names.ts').read()
def steps(b):  # [(name, line)] of a building's steps
    i = min((x for x in (NM.find(f"\n  '{b}': {{"), NM.find(f'\n  "{b}": {{'), NM.find(f'\n  {b}: {{')) if x >= 0), default=-1); assert i >= 0, b
    j = NM.find('steps: [', i); return re.findall(r"s\((?:'((?:[^'\\]|\\.)*)'|\"([^\"]*)\"), (?:'((?:[^'\\]|\\.)*)'|\"([^\"]*)\")\)", NM[j:NM.find('\n', j)])
def job(b): return ' or the '.join(j['name'].lower() for j in B[b]['jobs'] if j['name'] != 'Patient') or 'nobody'
def makes(b): return ', '.join(dict.fromkeys(B[b]['base']['goods'] + [u['good'] for u in B[b]['upgrades'] if u['kind'] == 'yield']))
PEOPLE = {'northerners': 'Northerners are sailors and fighters from a cold mountain city; they settle quarrels with steel and keep their word', 'westerners': 'Westerners come from an old kingdom of castles, knights and noble houses, fond of fine clothes and long talks', 'easterners': 'Easterners come from a very old empire of scholars, letters, tea and good manners', 'southerners': 'Southerners come from sunny islands with busy harbours, big markets and bigger feasts',
          'wolfkin': 'Wolfkin follow the hunt through the deep forest with their pack; the men have fur all over, the women only ears and a tail', 'catfolk': 'Catfolk come from a huge desert market, and are sly, friendly and good at a bargain; the men have fur all over, the women only ears and a tail', 'elves': 'Elves live for hundreds of years, in a city high in the trees', 'dragonkin': 'Dragonkin are proud, with horns and a tail, and love warmth and gold', 'orcs': 'Orcs roam in warbands, are big and loud, and respect whoever fights well'}
ONE = {'northerners': 'northerner', 'westerners': 'westerner', 'easterners': 'easterner', 'southerners': 'southerner', 'elves': 'elf', 'orcs': 'orc'}
WAR = {'war': 'a war', 'military alliance': 'a military alliance (their armies fight side by side)', 'trade war': 'a trade war (each tries to ruin the trade of the other)', 'trade alliance': 'a trade alliance', 'cold war': 'a cold war (no battles, only spies and threats)', 'spy alliance': 'a spy alliance (they share their secrets and their spies)'}
RAID = {'bandits': 'bandits', 'slavers': 'slavers, who catch people to sell', 'rogue soldiers': 'rogue soldiers (they deserted their army, still in its uniforms)', 'tribal raiders': 'tribal raiders', 'wild beasts': 'wild beasts'}
TOOK = {'bandits': 'They took gold.', 'slavers': 'They took gold.', 'rogue soldiers': 'They took gold.', 'tribal raiders': 'They took gold.', 'wild beasts': 'They ate and spoiled part of our food.'}
FIRST = [('starts to like us and has work for us for the first time: its first quest is on our board this week (never say what the job is)', 1), ('likes us, and one of its people, not yet a great fighter, joins us', 3), ('likes us, and sends us its first gift, a small sealed chest', 2), ('trusts us, and one of its skilled people joins us', 4), ('trusts us, and sends us a finer gift than before, a sealed chest', 3), ('sees us almost as family, and one of its strongest joins us', 4), ('sees us almost as family, and sends us a great treasure, still sealed', 4), ('loves us like its own, its greatest honour, and one of its very best joins us', 5)]
MEN = 'Hunk Muscular Beefy Burly Chubby Lean Mature'.split()
def seed(k, r, x, rng, star, side, sexless=False):
    """-> (cast, words). k: drawn, big, small; r: the plan's row; x: its thing (or None)."""
    w = r['what']; g = rng.choice(['man', 'woman']); g2 = rng.choice(['man', 'woman']); he, his, him = ('he', 'his', 'him') if g == 'man' else ('she', 'her', 'her'); A = f'{{A}} a {g} merc'; N = 'nobody named'; low = x.lower() if isinstance(x, str) else ''
    if sexless: g = g2 = ''; he, his, him = 'they', 'their', 'them'; A = '{A} a merc'  # an event with four variants: the variant says man or woman
    two = lambda a, b: f'{{A}} a {g} {a}, {{B}} a {g2} {b}'; free = 'the text must fit a merc and a thrall'
    p = rng.choice(['good', 'bad'])
    WHO = lambda b: A if 'mercs only' in json.dumps(B[b]) else f'{{A}} a {g} thrall' if 'thralls only' in json.dumps(B[b]) else f'{{A}} a {g}, a merc or a thrall'
    M = {
     'Two mercs, any mix that makes a good story': lambda: (two('merc', 'merc'), 'Two mercs; choose one thing about each from the lists (a personality, a past, a people, a body) that make a story when these two meet.'),
     'A merc and a thrall, any mix': lambda: (two('merc', 'thrall'), 'A merc and a thrall; choose one thing about each from the lists that make a story when these two meet.'),
     'Two thralls, any mix': lambda: (two('thrall', 'thrall'), 'Two thralls; choose one thing about each from the lists that make a story when these two meet.'),
     "A merc and a thrall, by the merc's personality": lambda: (two('merc', 'thrall'), f'A {low} merc, and a thrall. That the merc is {low} is the cause.'),
     "A merc and a thrall, by the thrall's disposition": lambda: (two('merc', 'thrall'), f'A thrall whose disposition is "{low}", and a merc. That the thrall is like this is the cause.'),
     'What two units are to each other': lambda: (two('merc', 'merc'), f'Two mercs of ours who are {low}' + (' (they were lovers once)' if low == 'exes' else '') + '. That is the cause.'),
     'Family': lambda: (two('merc', 'merc'), 'A parent and their grown child, both mercs here.' if 'parent' in low else 'Two grown-up siblings, both mercs here.'),
     'Opposite personalities': lambda: (two('merc', 'merc'), 'Two mercs: one is {}, the other is {}. That they are so different is the cause.'.format(*low.split(' and '))),
     'Each location': lambda: ('our squad, nobody named', f"This week's quest was at {x['name'][0].lower() + x['name'][1:]} ({x['mapLook']}; {x['biome']}). It holds, among other places: {', '.join(q['name'].lower() for q in rng.sample(x['rooms'], 6))}."),
     'The enemy they met': lambda: ('our squad, nobody named', f"This week's quest was against {low}."),
     'On the road': lambda: ('our squad, nobody named', f'The squad on the road, to its quest or home from it: {low}.'),
     'How it went': lambda: ('our squad, nobody named' if low in ('won', 'lost') else f'{{A}} a {g} merc of the squad', {'won': 'The quest was won.', 'lost': 'The quest was lost, and everybody is alive.', 'somebody went down': 'In the fight {A} was knocked down, badly hurt but alive.', 'somebody shone': 'The quest was won, and {A} was the one who shone.'}[low]),
     'The weather there': lambda: ('our squad, nobody named', f'The weather where the quest was: {low}.'),
     'Nothing but the mood: a small moment, a lovely view': lambda: (N, 'A moment at the fort with no story, only who is where, doing what, and how it looks.'),
     'News from home': lambda: (A, 'Any week. {A} hears from home: people of ' + his + ' own, far away.'),
     'Goods found or given': lambda: (rng.choice([N, A]), 'Any week. We find or are given some of one good; the reason is a thing the player sees happen.'),
     'An item: a healing potion, or one that teaches or improves a skill': lambda: (rng.choice([N, A]), 'Any week. We come by ' + rng.choice(['a healing potion', 'an old book or scroll that teaches one of our units a skill (never say which skill)', 'a thing that makes one of our units better at a skill they have (never say which skill)']) + '; how we come by it is the story.'),
     'A lootbox or an unknown relic': lambda: (rng.choice([N, A]), 'Any week. We come by ' + rng.choice(['a sealed chest, still closed (a lootbox)', 'a relic nobody knows yet (only say a relic)']) + '; how we come by it is the story.'),
     'Goods lost': lambda: (rng.choice([N, A]), 'Any week. We lose some of one good; how is the story.'), 'Work goes better or worse': lambda: (N, f'Any week. The work of a group of ours, or of one building, goes {"better" if side == "good" else "worse"} than usual this week, for a plain reason.'),
     'Gold gained': lambda: (N, 'Any week. We earn or gain gold in a way that fits a mercenary company.'), 'Gold lost': lambda: (N, 'Any week. We lose or must pay gold in a way that fits a mercenary company.'),
     'Somebody comes to us': lambda: (N, 'Any week. ' + rng.choice(['A recruit comes to join us', 'A captive falls into our hands']) + ' for a reason the player sees happen (no name, no people, sex or trade told: the game deals who it is).'),
     'A need gets easier or harder': lambda: (N, f'Any week. One need of the mercs ({rng.choice(["food", "drink", "washing", "clothing", "medicine", "leisure", "bedrooms"])}) is ' + ('met for free or lasts longer' if side == 'good' else 'harder to meet: its goods are used up faster') + ' this week.'),
     'The quest gets better or harder': lambda: ('our squad, nobody named', "This week's quest turns out " + ('to pay more than was agreed.' if side == 'good' else rng.choice(['to pay less than was agreed.', 'to have stronger foes, and it pays more for it.']))),
     'Two traits together': lambda: (A, 'One merc who is two things at once (choose two from the lists: a personality, a past, a people, a body), and the two together make the story.'),
     'What they were before': lambda: (A, f'A merc who was {"an" if low[0] in "aeio" else "a"} {low} before {he} joined us.'), 'Personality': lambda: (A, f'A {low} merc. That is the cause.'),
     'Where they are in life': lambda: (A, f'A merc, and where {he} is in life: {low}.'), 'Body and looks': lambda: (A, f'A very {low} merc.' if low not in ('scarred', 'sharp-eyed') else f'A {low} merc.'), 'Build': lambda: (f'{{A}} a {"man" if x in MEN else "woman"} merc', 'A hunk of a merc: handsome, with a powerful body.' if x == 'Hunk' else f'A merc whose body is {low}.'), 'Temper': lambda: (A, f'A merc whose temper is {low}.'),
     'Ordinary and bigger days at a job': lambda: (WHO(x), f'The {job(x)} who works at our {x}' + (f' (it makes {makes(x)})' if makes(x) else '') + ', at that job.'),
     'Huge days at a job': lambda: (WHO(x), f'The {job(x)} at our {x}' + (f' (it makes {makes(x)})' if makes(x) else '') + ', on the ' + ('greatest' if side == 'good' else 'worst') + ' day of a working life.'),
     'Only while a conflict or alliance runs (6 kinds × 3)': lambda: (N, f'Only while the {x} is in {WAR[rng.choice(list(WAR))]} with another faction ("their allies" or "their enemies": the game prints who). {F[x]}'),
     'How much a faction likes us (5 levels × 2)': lambda: (N, f'Only while the {x} ' + rng.choice(['trusts us', 'is friendly to us', 'honours us above almost everyone'] if side == 'good' else ['hates us', 'is cold to us']) + f'. {F[x]}'),
     'Anything huge': lambda: (rng.choice([N, N, A]), 'Any week. ' + ('The kind of day a company talks about for the rest of its life.' if side == 'good' else 'A huge misfortune, for us or for the whole land.') + ' Your own big idea.'),
     'The land around the fort': lambda: (N, f'Our fort stands in this land: {low}.'), 'Buildings where nobody works': lambda: (N, f'Our {x}: {steps(x)[0][2] or steps(x)[0][3]} Nobody has a job there; people come and go.'), 'The seasons': lambda: (N, f'It is {low}, any week of it, in any land.'),
     'Our stores': lambda: (N, 'Our stores are full to bursting with far too much of one good.' if 'far' in low else 'We are almost out of one good that people use every day.'), 'Holy days, feasts and fight nights': lambda: (N, rng.choice(['A holy day at our Shrine.', 'A feast in our Mess Hall.', 'A fight night: our mercs fight each other for sport, and bet on it.'])),
     'Being well known': lambda: (N, 'We are famous in the whole land, and this comes of it. Without the fame it could not happen.'), 'Our gold': lambda: (N, 'Our vault is full of gold; we are rich.' if low == 'rich' else 'We are nearly broke.'),
     'One thrall, by disposition': lambda: (f'{{A}} a {g} thrall', f'A thrall whose disposition is "{low}". That is the cause.'), 'All the thralls': lambda: (N, f'All our thralls together: {low}.'), 'One thrall, by people': lambda: (f'{{A}} a {g} thrall', f'A thrall who is {"an" if x[0] in "eo" else "a"} {ONE.get(x, x)}. {PEOPLE[x]}.'),
     'Each switch on a building': lambda: (N, f'Our {x["building"]} has "{x["label"]}", which uses up {x["good"]}. A random day with it, not its first.'),
     "Each thing the mercs' needs use": lambda: (N, f'The mercs have "{x["label"]}" ({", ".join(x["goods"])}) for their {x["need"]}. A random day with it, not its first.'), "Each thing the thralls' needs use": lambda: (N, f'The thralls get "{x["label"]}" ({", ".join(x["goods"])}), for their {x["need"]}. A random day with it, not its first.'),
     'A need going very well or badly': lambda: (N, f'For weeks now, this has been going very {"well" if side == "good" else "badly"} here: {low}.'),
     'In each season (4 seasons × 2)': lambda: (A, f'{"An" if x[0] in "eo" else "A"} {ONE.get(x, x)} merc in {rng.choice(["spring", "summer", "autumn", "winter"])}. {PEOPLE[x]}.'), 'Their customs, food and home': lambda: (rng.choice([A, N]), f'{"An" if x[0] in "eo" else "A"} {ONE.get(x, x)} merc, or our mercs of that people, living as at home. {PEOPLE[x]}.'),
     # the game sets it off
     'A faction does something for us for the first time': lambda: ('nobody named, "we"', f'The {x[0]} {x[1]}. {F[x[0]]}'),
     'Two factions start a conflict or an alliance': lambda: (N, f'This week {WAR[x[2]]} starts between the {x[0]} and the {x[1]}. The {x[0]}: {F[x[0]]} The {x[1]}: {F[x[1]]}'),
     'Something is brewing between two factions': lambda: (A, f'{WAR[low][0].upper() + WAR[low][1:]} may soon start between the {(q := rng.sample(FN, 2))[0]} and the {q[1]}. {{A}} sees or hears a sign of it.'),
     'A building opens': lambda: (N, f'Our new {x} opens this week. ' + {'Inn': 'Travellers can now sleep and drink beside our fort, and mercs who look for work come there too.', 'Warehouse': 'A long dry shed for all our stores, where nothing spoils so fast any more.', 'Prison': 'Real cells for our captives, with locks and guards.'}[x]),
     'The Embassy opens': lambda: (N, f'Our new Embassy opens, and the {x} sends its envoy first. {F[x]}'),
     'Raiders are coming': lambda: (N, f'{RAID[low][0].upper() + RAID[low][1:]} are coming to raid our fort. Show what they do out in the country on their way, never at our gate. The fight is on our quest board now.'),
     'The raid hit us': lambda: (N, f'{RAID[low][0].upper() + RAID[low][1:]} raided our fort and we did not stop them. {TOOK[low]}'),
     'A conflict or an alliance ends': lambda: (N, (f'{WAR[y][0].upper() + WAR[y][1:]} is over, and the {x} has won it (say "their enemies": the game prints who).' if (y := rng.choice(list(WAR))) in ('war', 'trade war', 'cold war') else f'{WAR[y][0].upper() + WAR[y][1:]} of the {x} has ended (say "their allies": the game prints who), in a natural way, with no quarrel.') + f' No effect; the text says it is over. {F[x]}'),
     'A faction may start raiding us': lambda: (N, f'The {x} has turned against us for the first time: we owe it more than we ever paid back, and from now on it may send raiders. A warning; no fight yet. {F[x]}'),
     'A faction comes to collect': lambda: (N, f'The {x} sends its people to our fort to collect what we owe it. If we do not fight them off, they take it: the fight is on our quest board now. {F[x]}'),
     'A captive or thrall escapes': lambda: (f'{{A}} a {g}, ' + rng.choice(['a thrall', 'a captive from our cells']), f'{he.capitalize()} breaks out of our fort. The hunt for {him} is on our quest board now. The way out is plain and believable, every step of it said.'),
     # small news
     'A new building stands': lambda: (N, f'Our {x} is built: {steps(x)[0][2] or steps(x)[0][3]} ' + (f'The {job(x)} works there' + (f'; it makes {makes(x)}.' if makes(x) else '.') if B[x]['jobs'] else 'Nobody has a job there; people come and go.')),
     'A building grows a step': lambda: (N, (lambda s, i: f'Our {s[i][0] or s[i][1]} has grown into a {s[i + 1][0] or s[i + 1][1]}: {s[i + 1][2] or s[i + 1][3]}')(steps(x), star - 1)), 'We make something for the first time': lambda: (N, f'Our people have made {low} for the first time.' if low not in ('beasts',) else 'Our hunters have caught wild beasts alive for the first time.'),
     'The two that happen most': lambda: (two('merc', 'merc'), f'{{A}} and {{B}} have become {low}. The game says nothing of their traits or trades.'),
     'The other ties': lambda: (two('merc', 'merc'), {'good friends': 'have become good friends', 'best friends': 'have become best friends', 'sworn enemies': 'have become sworn enemies', 'drifting apart': 'were friends, and are drifting apart', 'making peace': 'were enemies, and make peace this week', 'falling in love': 'have fallen in love', 'engaged': 'are lovers, and get engaged this week', 'the wedding': 'get married this week', 'trouble': 'are a couple, and there is trouble between them', 'breaking up': 'were a couple, and have broken up'}[low].join(['{A} and {B} ', '. The game says nothing of their traits or trades.'])),
     'The rare ones': lambda: (two('merc', 'merc' if low != 'family in chains' else 'thrall'), {'divorced': '{A} and {B} were married, and are divorced now', 'back together': '{A} and {B} had broken up, and are together again', 'lost family found': '{A} and {B} discover that they are family, and had lost each other long ago', 'family in chains': '{A}, a merc, discovers that {B}, a thrall of ours, is family'}[low] + '. The game says nothing of their traits or trades.'),
     'A merc joins, by what they were before': lambda: (A, f'{{A}}, who was {"an" if low[0] in "aeio" else "a"} {low} before, has joined us as a merc.'), 'A merc joins, by people': lambda: (A, f'{{A}}, {"an" if x[0] in "eo" else "a"} {ONE.get(x, x)}, has joined us as a merc. {PEOPLE[x]}.'), 'Somebody rare joins (4★ or 5★)': lambda: (A, '{A} has joined us as a merc: one of the best there are, plainly far above the rest of us. The game says nothing of what at.'),
     'A captive agrees to join us as a merc': lambda: (f'{{A}} a {g}, our captive until today', f'{{A}} sat in our cells, and has agreed to fight for us as a free merc.'), 'A captive becomes a thrall, by disposition': lambda: (f'{{A}} a {g}, our captive until today', f'{{A}} was our captive and is a thrall of ours from today. {his.capitalize()} disposition: {low}.'), 'We send a merc away': lambda: (A, f'We have let {{A}} go; {he} leaves the company today, in peace. The text gives no reason (the player decided it).'),
     'A merc walks out': lambda: (A, f'There has been {low} for the mercs for weeks, and {{A}} has left the company for good because of it.'), 'How an escape ended': lambda: (f'{{A}} a {g}, a thrall or captive: the text must fit both', '{A} had escaped, and ' + (f'our mercs have found {him} and brought {him} back.' if 'back' in low else f'has got away for good; we have stopped looking.')),
     'A nickname for mastering a skill (level 20)': lambda: (f'{{A}} a {g}; {free}', f'{{A}} has mastered {x} and is as good at it as anybody alive, so people have given {him} a nickname. Never say the name; the game prints it.'), 'A nickname for a 5★ skill': lambda: (f'{{A}} a {g}; {free}', f'{{A}} is so gifted at {x} that people have given {him} a nickname. Never say the name; the game prints it.'), 'A nickname for 20 years with us': lambda: (A, f'{{A}} has been with our company for twenty years, longer than almost anyone, and has earned a nickname. Never say the name; the game prints it.'),
     'Somebody comes home hurt': lambda: (A, f'{{A}} came home from the quest with a wound, {dict(zip("2345", ["a light one", "a bad one", "a very bad one", "one that nearly killed " + him]))[x[0]]}. Never say which part of the body.'), 'A wound has healed': lambda: (f'{{A}} a {g}; {free}', f"{{A}}'s hurt {low} has healed."),
     'The quest we did last week, by location': lambda: ('our squad, nobody named', f"Last week our squad's quest was at {x['name'][0].lower() + x['name'][1:]} ({x['mapLook']}; {x['biome']}; enemies there: {', '.join(x['enemies'][:3]).lower()}). Name the place, never one room of it. The game adds whether we won or lost: the text fits both, and says neither."),
     'The first win at each difficulty': lambda: ('our squad, nobody named', f'The squad has won a quest of the kind called {low} for the first time' + {'easy': ', our very first win.', 'medium': '.', 'hard': ': a really hard one.', 'nightmare': ', the hardest kind there is. Nobody thought it could be done.'}[low]), 'The first time we beat each enemy': lambda: ('our squad, nobody named', f'The squad has beaten {low} for the first time.'),
     'The squad brings home something rare (4★ and 5★ only)': lambda: ('our squad, nobody named', {'a relic': 'The squad has brought home a very rare relic from the quest. Nobody knows yet what it does.', 'an item': 'The squad has brought home a very rare item from the quest (the game prints which: say only a treasure or a find).', 'a lootbox': 'The squad has brought home a great sealed chest from the quest, still closed.', 'news of a recruit': 'The squad has brought news from the quest: a very great fighter is ready to join us.'}[low]),
     'The raiders attack this week': lambda: (N, f'The {low} that were sighted weeks ago reach our fort this week. It is the last chance to fight them off. Show them out in the country, close now.'), 'We beat the raiders': lambda: ('our mercs, nobody named', f'{RAID[low][0].upper() + RAID[low][1:]} came to raid our fort, and we have beaten them.'),
     'A merc or a thrall comes home from a loan, by the skill they were asked for': lambda: (f'{{A}} ours, a {g}; {free}', f'Somebody outside borrowed {{A}} for a week because they needed somebody good at {x}. {he.capitalize()} is home again. The game prints who it was and the pay.'), 'We deliver the goods somebody needed, by who made them': lambda: ('our people, nobody named', f'Somebody asked for goods of the kind our {x} makes ({makes(x)}: do not say which), and we have delivered them. The game prints the buyer, the goods and the pay.'),
     'A captive is handed over to a buyer': lambda: (f'{{A}} a {g}, our captive', f'A buyer asked us for a captive like {{A}}, and takes {him} along today. The game prints the buyer and the pay.'),
     'Our fame slips, but our name still holds (grace left)': lambda: (N, 'We are talked about a little less than before. Our name still holds, but one small sign shows that it is starting to fade.'), 'Our fame drops a step (no grace left)': lambda: (N, 'We are less famous than we were: people have found others to talk about. One plain sign of it.'),
     'A gift, again': lambda: (N, f'The {x} likes us and has sent us a gift again, not the first (the game prints what it is: say only a gift, a chest or a parcel). {F[x]}'), 'Favour falls under 10: no more work from them': lambda: (N, f'The {x} no longer likes us enough to give us work. Nobody is angry. {F[x]}'), 'Favour is back over 10: they give us work again': lambda: (N, f'The {x} likes us again, and will give us work again. {F[x]}'),
     'Favour falls under −10 again: they may raid us': lambda: (N, f'The {x} has turned against us again, not for the first time, and may raid us from now on. {F[x]}'), 'Favour is back over −10: the debt is settled': lambda: (N, f'We owed the {x}, and the debt is settled now. It will not send anyone to raid us or collect any more. {F[x]}'),
     'Winter arrives, spring arrives': lambda: (N, 'Winter arrives, in any land. For the next weeks our Farm grows no food and the Market is shut.' if low == 'winter' else 'Spring arrives, in any land. The Farm can grow food again and the Market is open again.'), 'The new year': lambda: (N, 'The first day of the new year, in our fort: winter is just over and spring begins.'), 'Summer and autumn begin': lambda: (N, f'{x.capitalize()} begins, in any land. An ordinary day in the fort.'), 'A week without food or drink': lambda: (N, f'There was no {low} in our stores this week' + (' but a little water from the well.' if low == 'drink' else ' and everybody went hungry.')),
    }
    if not sexless: return M[w]()
    f = lambda t: re.sub(r'\b([Tt])hey (is|breaks|has|leaves)\b', lambda m: f'{m[1]}hey ' + dict([('is', 'are'), ('breaks', 'break'), ('has', 'have'), ('leaves', 'leave')])[m[2]], re.sub(r' +', ' ', t)).replace(' ,', ',').replace(' a, a ', ' a ')
    return tuple(map(f, M[w]()))
def things(r):
    w = r['what']
    if w in ('Each location', 'The quest we did last week, by location'): return LOC
    if w == 'Each switch on a building': return L['toggles']
    if w == "Each thing the mercs' needs use": return [{**i, 'need': n.lower()} for n, v in L['needs'].items() if isinstance(v, list) for i in v]
    if w == "Each thing the thralls' needs use": return [{**i, 'need': {'Food': 'food', 'Discipline': 'discipline', 'Wellbeing': 'care'}.get(n, n.lower())} for n, v in L['dreads'].items() if isinstance(v, list) for i in v]
    if w == 'Huge days at a job': return [b for b in B if B[b]['jobs']]
    if w == 'A faction does something for us for the first time': return [(f, *s) for f in FN for s in FIRST]
    if w == 'Two factions start a conflict or an alliance': return [(a, b, k) for i, a in enumerate(FN) for b in FN[i + 1:] for k in WAR]
    return r['names'] or [None]
TIER = {g['name']: g.get('tier', 1) for g in L['goods']}
def star_side(k, r, x, rng):
    if k == 'drawn':
        s = rng.choices(range(1, 6), r['stars'])[0]; w = r['what']; return s, ('good' if x == 'somebody shone' or x == 'won' or w in ('Gold gained', 'Goods found or given', 'Somebody comes to us', 'News from home', 'Nothing but the mood: a small moment, a lovely view') or w.startswith(('An item', 'A lootbox')) else 'bad' if w in ('Gold lost', 'Goods lost') or x in ('lost', 'somebody went down', 'being punished') and rng.random() < .8 else 'good' if rng.random() < .6 else 'bad')
    if k == 'big':
        w = r['what']; return (x[2], 'good') if w.startswith('A faction does') else (1, '') if w.startswith('A conflict or') else (1, rng.choice(['good', 'bad'])) if w.startswith('Something') else (3, rng.choice(['good', 'bad'])) if w.startswith('Two factions') else (2, 'good') if 'opens' in w else (3, 'bad')
    m = re.search(r'(\d)★', x if x and isinstance(x, str) and '★' in x else r['star']); s = int(m[1]) if m else rng.choice([1, 2, 2, 3]); w = r['what']
    if w == 'A building grows a step': s = rng.choice(range(1, len(steps(x))))
    if w == 'Winter arrives, spring arrives': s = 3 if x == 'winter' else 2
    if w == 'The other ties': s = {'trouble': 1, 'drifting apart': 1, 'the wedding': 5, 'engaged': 4}.get(x, 3)
    if w == 'The first win at each difficulty': s = dict(easy=2, medium=3, hard=4, nightmare=5)[x]
    if '4★ and 5★' in w or '4★ or 5★' in w: s = rng.choice([4, 5])
    if w == 'The rare ones': s = {'divorced': 2, 'back together': 2}.get(x, 4)
    if w == 'We make something for the first time': s = min(4, max(1, int(TIER.get(x, 1))))
    return s, ''
def given(k, r):
    """who gives the star (D-1103 point 2029): '' = the deal, because the game or the list fixes it; else what the writer may choose from."""
    if k != 'drawn' or r['what'] == 'Ordinary and bigger days at a job' or sum(map(bool, r['stars'])) == 1: return ''
    return '4★ or 5★' if not any(r['stars'][:3]) else 'any star'
def deal(rng, used=(), counts=DEAL, sexless=False):
    """counts a category -> seeds; rows not in `used` {(cat,row)} first, never one row twice while another of its category waits."""
    S = []
    for k, D in counts.items():
        rows = P[dict(drawn='random', big='fixed', small='small')[k]]
        for c, n in D.items():
            if c == 'We become more famous': continue  # taken from the 342 written
            R = [r for r in rows if (r['cat'] if k != 'big' else r['what']) == c]; rng.shuffle(R); R.sort(key=lambda r: (c, r['what']) in used); T = {id(r): rng.sample(t := list(things(r)), len(t)) for r in R}; i = 0
            for j in range(n):
                r = R[j % len(R)]; x = T[id(r)].pop() if T[id(r)] else rng.choice(things(r)); st, sd = star_side(k, r, x, rng); cast, words = seed(k, r, x, rng, st, sd, sexless); S.append(dict(kind=k, cat=c, row=r['what'], star=st, side=sd, cast=cast, seed=words, pick=given(k, r), own=r['star'] if k == 'small' and r['star'].endswith('own') and '4★' not in r['what'] else '', n=len(S) + 1))
    return S
if __name__ == '__main__':
    import pilot_all as A
    name, before = sys.argv[2], sys.argv[3:]; rng = random.Random(int(sys.argv[1]))  # SEED NAME [older deals whose rows wait]
    for k, t in (('drawn', 'random'), ('big', 'fixed'), ('small', 'small')):  # every row x every thing gives a seed
        for r in P[t]:
            if r['what'] in ('We become more famous', 'The first autumn'): continue
            for x in things(r): st, sd = star_side(k, r, x, rng); c, s = seed(k, r, x, rng, st, sd); assert 12 < len(s) < 1000 and 'None' not in s and '{}' not in s, (r['what'], x, s)
    print('every row and thing gives a seed'); S = deal(rng, {(s['cat'], s['row']) for s in A.S} | {(s['cat'], s['row']) for b in before for s in json.load(open(f'table/p100/{b}-deal.json'))}); print(len(S)); json.dump(S, open(f'table/p100/{name}-deal.json', 'w'), indent=0, ensure_ascii=False)
    for s in S: print(f"{s['n']} [{s['cat']}: {s['row']}] {s['pick'] or s['own'] or s['star']} {s['side']} | {s['cast']} | {s['seed'][:330]}")
