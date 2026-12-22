"""The pilot of 100 over EVERY category (D-1103 point 2016), by the deal of pilot_deal.py. python3 pilot_all.py -> table/p100/all-raw.jsonl (two ideas a seed, four mixed tables side by side);
pilot_all_pick.py keeps one each. The two fame events come from the 342 already written (table/tiers/full.jsonl), so 98 are written here."""
import json, collections
from concurrent.futures import ThreadPoolExecutor
from pilot_deal import DEAL
SPRITES = {'idle': 'stands, breathing, looking on or listening', 'talk': 'in the middle of saying something, one open hand held out: chats, tells, asks, offers, bargains, gives an order', 'walk': 'walks on the spot', 'work': 'does their own trade with its tool', 'leisure': 'their own off-duty pleasure, held', 'rest': 'sits or lies down: resting, dozing, ill, wounded or worn out', 'sad': 'stands with head and shoulders down: grieving, hurt feelings, disappointed, homesick, ashamed', 'celebrate': 'cheers with joy', 'attack': 'strikes with their weapon', 'angry': 'plainly angry: a quarrel, a threat, a glare', 'surprised': 'jumps back with wide eyes: startled, shocked, frightened, or hit at this very moment'}  # the designer, 2026-12-22: talk is new, serious -> angry, hurt -> surprised; 2026-12-23: sad is new (D-1103 point 2054)
# (kind, category, row of the plan, star, side, cast, what brings it and what is true)
S = []
def d(cat, row, star, side, cast, seed): S.append(('drawn', cat, row, star, side, cast, seed))
def b(cat, star, side, cast, seed): S.append(('big', cat, cat, star, side, cast, seed))
def n(cat, row, star, cast, seed): S.append(('small', cat, row, star, '', cast, seed))
C = 'Two units'
d(C, 'Two mercs, any mix that makes a good story', 1, 'good', '{A} a woman merc, {B} a man merc', 'Two mercs; choose one thing about each from the lists (a personality, a past, a people, a body) that make a story when these two meet. Never a pair of opposite personalities.')
d(C, 'A merc and a thrall, any mix', 2, 'bad', '{A} a man merc, {B} a man thrall', 'A merc and a thrall; choose one thing about each from the lists that make a story when these two meet.')
d(C, 'Two thralls, any mix', 1, 'good', '{A} and {B} both women thralls', 'Two thralls; choose one thing about each from the lists that make a story when these two meet.')
d(C, "A merc and a thrall, by the merc's personality", 1, 'bad', '{A} a woman merc, {B} a man thrall', 'A patient merc, and a thrall. Her patience is the cause.')
d(C, "A merc and a thrall, by the thrall's disposition", 1, 'good', '{A} a man merc, {B} a woman thrall', 'A dramatic thrall (she makes a great scene out of every small thing), and a merc.')
d(C, 'What two units are to each other', 2, 'bad', '{A} a man merc, {B} a man merc', 'Two sworn enemies who serve in the same company.')
d(C, 'Family', 1, 'good', '{A} a woman merc, {B} a man merc', 'A sister and a brother, both grown up, both mercs here.')
d(C, 'Opposite personalities', 1, 'bad', '{A} a man merc, {B} a woman merc', 'A temperate merc (never too much of anything) and a greedy one.')
C = 'On the quest'
d(C, 'Each location', 2, 'good', 'our squad, nobody named', "This week's quest was at the tar pits: bubbling black pits in the desert, with bones, a derrick and a caravan that sank long ago.")
d(C, 'The enemy they met', 3, 'bad', 'our squad, nobody named', "This week's quest was against golems (huge walking figures of stone).")
d(C, 'On the road', 1, 'good', 'our squad, nobody named', 'The squad spends a night at an inn on its way to the quest.')
d(C, 'How it went', 2, 'good', '{A} a woman merc of the squad', 'The quest was won, and {A} was the one who shone.')
d(C, 'The weather there', 1, 'bad', 'our squad, nobody named', 'There was thick fog where the quest was.')
C = 'Anybody, any week'
d(C, 'Nothing but the mood: a small moment, a lovely view', 1, 'good', 'nobody named', 'A moment at the fort with no story, only who is where, doing what, and how it looks.')
d(C, 'Goods lost', 1, 'bad', '{A} a man merc', 'Any week. We lose a little of one good through an ordinary mishap.')
d(C, 'Gold gained', 2, 'good', 'nobody named', 'Any week. We earn or gain gold in a way that fits a mercenary company.')
d(C, 'Somebody comes to us', 3, 'good', 'nobody named', 'Any week. A recruit comes to join us, with a good reason to come to us (no name, no people, sex or trade told: the game deals who it is).')
d(C, 'A need gets easier or harder', 1, 'good', 'nobody named', "Any week. One need of the mercs is met for free or lasts longer this week (food, drink, washing, clothing, medicine, leisure or bedrooms).")
C = "One unit's own nature"
d(C, 'Two traits together', 1, 'bad', '{A} a man merc', 'One merc who is two things at once (choose two from the lists, a personality with a past or a people or a body), and the two together make the story.')
d(C, 'What they were before', 2, 'good', '{A} a woman merc', 'A merc who was an engineer before she joined us.')
d(C, 'Where they are in life', 1, 'good', '{A} a man merc', 'A merc who is in a lesson this week: a teacher is teaching him a skill.')
d(C, 'Body and looks', 1, 'good', '{A} a woman merc', 'A very short merc.')
d(C, 'Build', 1, 'bad', '{A} a man merc', 'A chubby merc.')
C = 'Work at a building'
d(C, 'Ordinary and bigger days at a job', 1, 'good', '{A} a man, a merc or a thrall', 'The shipwright who builds and mends ships at our Port.')
d(C, 'Ordinary and bigger days at a job', 2, 'bad', '{A} a woman, a merc or a thrall', 'The artist who paints at our Atelier.')
d(C, 'Ordinary and bigger days at a job', 1, 'good', '{A} a woman merc', 'The overseer on our Watchtower, who watches the thralls in the yard with a bow in her hand. It keeps them afraid.')
d(C, 'Huge days at a job', 4, 'good', '{A} a man merc', 'The smith at our Smithy, on the greatest day of his working life.')
C = 'The factions'
d(C, 'Only while a conflict or alliance runs (6 kinds × 3)', 1, 'good', 'nobody named', 'Only while the Dragon Throne has a trade alliance with another faction.')
d(C, 'Only while a conflict or alliance runs (6 kinds × 3)', 2, 'good', 'nobody named', 'Only while the Elven Woods is in a spy alliance with another faction (they share their secrets and their spies).')
d(C, 'How much a faction likes us (5 levels × 2)', 2, 'bad', 'nobody named', 'Only while the Western Kingdom hates us.')
d(C, 'How much a faction likes us (5 levels × 2)', 3, 'good', 'nobody named', 'Only while the Eastern Empire honours us above almost everyone.')
C = 'Rare and huge (4★ and 5★ only)'
d(C, 'Anything huge', 5, 'good', 'nobody named', 'Any week. The kind of day a company talks about for the rest of its life. Your own big idea.')
d(C, 'Anything huge', 4, 'good', '{A} a woman merc', 'Any week. A huge thing that happens to one merc of ours. Your own big idea.')
d(C, 'Anything huge', 4, 'bad', 'nobody named', 'Any week. A huge misfortune that the whole land feels, and we too. Your own big idea.')
C = 'The whole company'
d(C, 'The land around the fort', 1, 'good', 'nobody named', 'Our fort stands in the savanna: tall yellow grass, wide sky, herds of wild animals.')
d(C, 'Buildings where nobody works', 1, 'good', 'nobody named', 'The Reliquary, the locked room where we keep our relics.')
d(C, 'Being well known', 3, 'bad', 'nobody named', 'We are famous in the whole land, and this time it costs us something. Without the fame it could not happen.')
C = 'The thralls'
d(C, 'One thrall, by disposition', 1, 'good', '{A} a woman thrall', 'A cheerful survivor: a thrall who makes the best of whatever comes.')
d(C, 'All the thralls', 1, 'good', 'nobody named', 'A new thrall arrives in the thralls\' quarters.')
d(C, 'All the thralls', 2, 'bad', 'nobody named', 'The thralls are sick or hurt.')
d(C, 'One thrall, by people', 1, 'bad', '{A} a man thrall', 'A dragonkin thrall. Dragonkin are proud and love warmth and gold.')
C = 'A need or a comfort in use'
d(C, 'Each switch on a building', 1, 'good', 'nobody named', 'Our Kitchen has an ice cellar, kept cold by frost essence. A random day with it, not its first.')
d(C, "Each thing the thralls' needs use", 1, 'good', 'nobody named', 'The thralls are given sleeping rugs. A random night with them, not the first.')
d(C, 'A need going very well or badly', 2, 'bad', 'nobody named', "The mercs' clothing has been going badly for weeks: we have almost nothing new for them to wear.")
C = 'One of the nine peoples'
d(C, 'In each season (4 seasons × 2)', 1, 'good', '{A} a man merc', 'A wolfkin merc in spring. Wolfkin men have fur all over.')
d(C, 'Their customs, food and home', 1, 'bad', '{A} a woman merc', 'An easterner merc, living as her people do. Easterners come from a very old empire of scholars, letters, tea and good manners.')
d(C, 'Their customs, food and home', 2, 'good', 'nobody named, or {A} an orc merc, a man', 'Orc mercs, living as their people do. Orcs roam in warbands and respect whoever fights well.')
C = 'A faction does something for us for the first time'
b(C, 1, 'good', "nobody named, \"we\"", 'The Eastern Empire starts to like us and has work for us for the first time: its first quest is on our board this week (never say what the job is).')
b(C, 3, 'good', "nobody named, \"we\"", 'The Southern Isles like us enough to let us hire their people from now on, for the first time. They give us a real thing on paper that makes it possible.')
C = 'Two factions start a conflict or an alliance'
b(C, 3, 'good', 'nobody named', 'This week the Western Kingdom and the Eastern Empire become military allies: their armies fight side by side from now on.')
b(C, 2, 'bad', 'nobody named', 'This week a trade war starts between the Northern Jarldom and the Catfolk Bazaar: each tries to ruin the trade of the other.')
C = 'Something is brewing between two factions'
b(C, 1, 'good', '{A} a man merc', 'A war may soon start between the Western Kingdom and the Orc Horde. {A} sees or hears a sign of it.')
b(C, 1, 'bad', '{A} a woman merc', 'The Elven Woods and the Catfolk Bazaar may soon become spy allies, and share their spies and secrets. {A} sees or hears a sign of it.')
C = 'A building opens'
b(C, 2, 'good', 'nobody named', 'Our new Warehouse opens this week: a long dry shed for all our stores, where nothing spoils so fast any more.')
b(C, 2, 'good', 'nobody named', 'Our new Inn opens this week: travellers can now sleep and drink beside our fort, and mercs who look for work come there too.')
b('The Embassy opens', 2, 'good', 'nobody named', "Our new Embassy opens, and the Orc Horde sends its envoy first: a slave trader, with a wagon of cages behind.")
C = 'Raiders are coming'
b(C, 3, 'bad', 'nobody named', 'Rogue soldiers (they deserted their army, still in its uniforms) are coming to raid our fort. Show what they do out in the country on their way, never at our gate. The fight is on our quest board now.')
b(C, 3, 'bad', 'nobody named', 'Tribal raiders are coming to raid our fort. Show what they do out in the country on their way, never at our gate. The fight is on our quest board now.')
C = 'The raid hit us'
b(C, 3, 'bad', 'nobody named', 'Slavers raided our fort and we did not stop them. They took gold.')
b(C, 3, 'bad', 'nobody named', 'Rogue soldiers raided our fort and we did not stop them. They took gold.')
C = 'A conflict or an alliance ends'
b(C, 1, '', 'nobody named', 'The war is over, and the Wolfkin Tribes have won it (say "their enemies", the game prints who). No effect; the text says it is over.')
b(C, 1, '', 'nobody named', 'The trade alliance of the Southern Isles has ended (say "their partners", the game prints who). No effect; the text says it is over, in a natural way, with no quarrel.')
b('A faction may start raiding us', 3, 'bad', 'nobody named', 'The Dragon Throne has turned against us for the first time: we owe it more than we ever paid back, and from now on it may send raiders. A warning; no fight yet.')
b('A faction comes to collect', 3, 'bad', 'nobody named', 'The Elven Woods sends its people to our fort to collect what we owe it. If we do not fight them off, they take it: the fight is on our quest board now.')
C = 'A captive or thrall escapes'
b(C, 3, 'bad', '{A} a man, a thrall', 'He breaks out of our fort. The hunt for him is on our quest board now. The way out is plain and believable.')
b(C, 3, 'bad', '{A} a woman, a captive from our cells', 'She breaks out of our fort. The hunt for her is on our quest board now. The way out is plain and believable, and quite different from the other one.')
C = 'The fort grows'
n(C, 'A new building stands', 3, 'nobody named', 'Our Zoo is built: a place to keep strange beasts, which visitors pay to see. One curious beast is in it already.')
n(C, 'A building grows a step', 1, 'nobody named', 'Our Farm has grown into an Orchard Farm: rows of young fruit trees beside the fields.')
n(C, 'A building grows a step', 2, 'nobody named', 'Our Sick Ward has grown into a Surgery: a real table, a saw, steady hands.')
n(C, 'We make something for the first time', 3, 'nobody named', 'Our people have made glassware for the first time.')
C = 'Between two units'
n(C, 'The two that happen most', 2, '{A} a woman merc, {B} a man merc', '{A} and {B} have become rivals. The game says nothing of their trait or trade.')
n(C, 'The other ties', 2, '{A} and {B} both men, mercs', '{A} and {B} were sworn enemies, and make peace this week. The game says nothing of their trait or trade.')
n(C, 'The other ties', 4, '{A} a woman merc, {B} a man merc', '{A} and {B}, who are lovers, get engaged this week.')
n(C, 'The rare ones', 3, '{A} and {B} both women, mercs', '{A} and {B} discover that they are family, and had lost each other long ago. It fits any two mercs of one people.')
C = 'People come and go'
n(C, 'A merc joins, by people', 2, '{A} a woman, an elf', '{A}, an elf, has joined us as a merc. Elves live for hundreds of years, in a city high in the trees.')
n(C, 'A captive agrees to join us as a merc', 3, '{A} a man, our captive until today', '{A} sat in our cells, and has agreed to fight for us as a free merc.')
n(C, 'We send a merc away', 1, '{A} a man merc', 'We have let {A} go; he leaves the company today, in peace. The text gives no reason (the player decided it).')
n(C, 'How an escape ended', 2, '{A} a woman, a thrall or captive: the text must fit both', '{A} had escaped, and our mercs have found her and brought her back.')
C = 'One unit'
n(C, 'A nickname for a 5★ skill', 4, '{A} a woman, a merc or a thrall', '{A} is so gifted at Ranged (bow and crossbow) that people have given her a nickname. Never say the name; the game prints it.')
n(C, 'A nickname for mastering a skill (level 20)', 5, '{A} a man, a merc or a thrall', '{A} has mastered Mining and is as good a miner as anybody alive, so people have given him a nickname. Never say the name; the game prints it.')
n(C, 'A nickname for 20 years with us', 5, '{A} a woman merc', '{A} has been with our company for twenty years, longer than almost anyone, and has earned a nickname. Never say the name; the game prints it.')
n(C, 'A wound has healed', 1, '{A} a man, a merc or a thrall', "{A}'s hurt leg has healed, and he is up again.")
C = 'Quests and raids'
n(C, 'The first win at each difficulty', 5, 'our squad, nobody named', 'The squad has won a nightmare quest for the first time, the hardest kind there is. Nobody thought it could be done.')
n(C, 'The squad brings home something rare (4★ and 5★ only)', 4, 'our squad, nobody named', 'The squad has brought home a very rare relic from the quest. Nobody knows yet what it does.')
n(C, 'The raiders attack this week', 3, 'nobody named', 'The wild beasts that were sighted weeks ago reach our fort this week. It is the last chance to fight them off. Show them out in the country, close now.')
n(C, 'We beat the raiders', 3, 'our mercs, nobody named', 'Slavers came to raid our fort, and we have beaten them.')
C = 'Side quests done'
n(C, 'A merc or a thrall comes home from a loan, by the skill they were asked for', 2, '{A} ours, a man, a merc or a thrall: the text must fit both', 'Somebody outside borrowed {A} for a week because they needed a good miner. He is home again. The game prints who it was and the pay.')
n(C, 'A merc or a thrall comes home from a loan, by the skill they were asked for', 2, '{A} ours, a woman, a merc or a thrall: the text must fit both', 'Somebody outside borrowed {A} for a week because they needed somebody good with animals. She is home again. The game prints who it was and the pay.')
n(C, 'We deliver the goods somebody needed, by who made them', 2, 'our people, nobody named', 'Somebody asked for goods of the kind our Tailor makes (cloth or clothes: do not say which), and we have delivered them. The game prints the buyer, the goods and the pay.')
n(C, 'A captive is handed over to a buyer', 3, '{A} a man, our captive', 'A buyer asked us for a captive like {A}, and takes him along today. The game prints the buyer and the pay.')
C = 'Our name and the factions'
n(C, 'Our fame slips, but our name still holds (grace left)', 2, 'nobody named', 'We are talked about a little less than before. Our name still holds, but one small sign shows that it is starting to fade.')
n(C, 'A gift, again', 3, 'nobody named', 'The Elven Woods like us and have sent us a gift again, not the first (the game prints what it is: say only a gift, a chest or a parcel).')
n(C, 'Favour falls under −10 again: they may raid us', 4, 'nobody named', 'The Orc Horde has turned against us again, and may raid us from now on.')
n(C, 'Favour is back over −10: the debt is settled', 3, 'nobody named', 'We owed the Catfolk Bazaar, and the debt is settled now. It will not send anyone to raid us or collect any more.')
C = 'The year and the stores'
n(C, 'Winter arrives, spring arrives', 3, 'nobody named', 'Winter arrives, in any land. For the next weeks our Farm grows no food and the Market is shut.')
n(C, 'Winter arrives, spring arrives', 2, 'nobody named', 'Spring arrives, in any land. The Farm can grow food again and the Market is open again.')
n(C, 'Summer and autumn begin', 1, 'nobody named', 'Summer begins, in any land. An ordinary day in the fort.')
n(C, 'A week without food or drink', 3, 'nobody named', 'There was nothing to drink in our stores this week but a little water from the well.')
S = [dict(zip(('kind', 'cat', 'row', 'star', 'side', 'cast', 'seed'), s), n=i) for i, s in enumerate(S, 1)]
G = collections.Counter((s['kind'], s['cat']) for s in S); WANT = {(k, c): v for k, D in DEAL.items() for c, v in D.items()}; WANT['big', 'We become more famous'] = 0
assert {k: v for k, v in WANT.items() if v} == dict(G), {k: (v, G[k]) for k, v in WANT.items() if v != G[k]}
N = 4; PART = [S[i::N] for i in range(N)]
def told():
    T = [json.loads(l)['title'] for f in ('ideas/pairs', 'ideas/mixed', 'ideas/families', 'ideas/tierpairs', 'p100/pilot', 'p100/favour', 'p100/samples', 'p100/small') for l in open(f'table/{f}.jsonl')]; return '; '.join(dict.fromkeys(T))
def table(i):
    import plan, pilot100 as P
    from llm import ask, lines
    K = {'drawn': "drawn by chance: at most one a week, {star}★, {side}", 'big': "the game sets it off, {star}★, {side}", 'small': "small news, {star}★"}
    q = ('This table mixes three kinds of event.\n- "drawn by chance": the week\'s event card. It has an effect.\n- "the game sets it off": the week\'s event card too, and it comes because of the thing named. What happened is plain in the words. It has an effect unless its line says no.\n- "small news": not the week\'s event. The newspaper prints one line, and a click opens the card. It brings nothing and costs nothing: never tell of a gain, a loss, a payment or a number that its line does not name. The text says plainly that this thing happened, and shows the one small moment of it that a player is glad to see.\n\nThe seeds:\n'
     + '\n'.join(f"{s['n']}. [{s['cat']}: {s['row']}] ({K[s['kind']].format(**s).rstrip(', ')}; {s['cast']}). {s['seed']}" for s in PART[i])
     + '\n\nA seed only says where to look and what brings the event; the idea is yours. It is the plain, natural thing such people would really do that day, for a reason that is in the words, so that one read is enough; and it makes a player glad they saw it. Where the seed gives a trait, a past, a people or a feeling, that is the cause of what happens, worked into the sentence. The feel is a classic fantasy RPG.\n\nHow big: 1★ an ordinary day with low stakes, in any mood; 2★ out of the ordinary; 3★ a real adventure or a real loss; 4★ and 5★ rare and huge. In small news a higher star is only a rarer moment. Star and side are a guide: when the best idea wants another, change it and write what it is.\n\nFor each seed write two cards, a and b, from two different ideas. Plan the whole table side by side first, so that no two share a moment, a gesture, a kind of joke, an effect told the same way or a way to end, and the moods range as widely as life does: cosy, tender, funny, wry, rowdy, calm, beautiful, hot (safe for work), cool, proud, epic, tense, fierce, menacing, eerie, bittersweet, grim. The gate, the supper table and "everybody stopped and watched" are used too often: only where the story needs them. Then read each card once as a player who knows nothing: would these people do this, for this reason? Is it clear what happened and what came of it? If not, take a plainer idea.'
     + f"\n\nThis world has only these, never invent another (no dwarves, no gnomes):\n- peoples: northerners, westerners, easterners, southerners (humans), wolfkin, catfolk, elves, dragonkin, orcs\n- personalities: {plan.PERS}\n- body and temper: strong, weak, tough, frail, nimble, clumsy, clever, dim, handsome or beautiful, ugly, tall, short, sharp-eyed, scarred, depressive, pessimist, optimist, sanguine\n- pasts: {plan.BACK}\n- a thrall's disposition: {plan.DISP}\n\n"
     + '{A} and {B} are units of ours, used only where the seed names them; everybody else is named by what they are (the cook, a trader). Everyone is an adult; no children anywhere. No merc dies. The thralls live in a hard world; most of their stories are hard, and a kindness is a small relief. Terror up is good for the player. A faction is named once and shows itself in its people and their manners.\n\nOther writers have these seeds; leave their ground to them:\n' + '; '.join(s['seed'].split(':')[0].split('.')[0] for s in S if s not in PART[i])
     + '.\n\nTold already, none of these moments comes again:\n' + told() + '.\n\nWhat an effect can be (as big as the story, and following plainly from it; not for small news):\n' + P.EFFECTS
     + '\n\nThe sprites: small animated figures of our units stand in front of the picture, and there are only these:\n' + '\n'.join(f'- {k}: {v}' for k, v in SPRITES.items())
     + '\n\nOne JSON line a card and nothing else:\n{"n":seed number,"v":"a or b","star":1-5,"side":"good or bad, empty for small news or no effect","needs":"what must be true for this to come up, a few words","title":"two to five words, what happened","text":"15 to 40 words, two or three short sentences; the last says plainly what came of it (a moment with no story may simply end)","effect":"one or two from the list, a few words; empty for small news","concept":"the picture in one plain sentence of 10 to 20 words: who does what, where, and the one thing to see","sprites":{"A":"walk"} for each unit the text names, {"all":"work"} when our people are in it but unnamed, {} when none of ours are in it,"mood":"one word"}')
    t, k = ask(P.SYS, q, 'medium'); E = lines(t); print('table', i, len(E), 'of', 2 * len(PART[i]), k, flush=True); open(f'table/p100/all-{i}.txt', 'w').write(t); return E
if __name__ == '__main__':
    print(len(S))
    with ThreadPoolExecutor(N) as ex: E = sorted((e for p in ex.map(table, range(N)) for e in p), key=lambda e: (e['n'], e['v']))
    open('table/p100/all-raw.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in E)); W = {s['n']: s for s in S}; g = ''
    for e in E:
        s = W[e['n']]
        if s['cat'] != g: g = s['cat']; print('##', g)
        if e['v'] == 'a': print(f"{e['n']}. {s['row']} ({s['star']}★ {s['side']})")
        print(f"  {e['v']} {e['star']}★ {e['side']} | {e['needs']} | {e['title']} | {e['text']} ({len(e['text'].split())}) | {e['effect']} | {e['concept']} | {e['sprites']} | {e['mood']}")
