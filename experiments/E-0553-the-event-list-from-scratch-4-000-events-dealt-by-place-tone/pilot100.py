"""The pilot of ALL the events (the designer, 2026-12-22: "please pilot 100 events spread across the things first then check yourself if its ok"):
every kind of the plan (events.md "The mix") and the fixed families, one telling each, four tables side by side. python3 pilot100.py -> table/p100/raw.jsonl"""
import json, os
from concurrent.futures import ThreadPoolExecutor
from llm import ask, lines
import guide
D = 'table/p100/'; os.makedirs(D, exist_ok=True)
S = {
 'no trigger': ['any merc, an ordinary evening at the fort', 'any two mercs, an ordinary morning', 'the whole company on a lazy afternoon', 'weather over the fort: a moment with no story, only something lovely to look at', 'the wall or the gate, an ordinary watch', 'an animal at the fort', 'a small everyday mishap that costs us some goods', 'a pedlar, a singer or a performer passing through', 'somebody in trouble asks us for help', 'something found in or under our fort', 'somebody tries to cheat or rob us', 'a stranger asks to stay one night'],
 'a job': ['somebody working at the Farm or the Pasture', 'a merc cooking at the Kitchen', 'somebody working at the Mine', 'the brewer at the Brewery', 'a scribe or a reader at the Library or the Scriptorium', 'somebody mixing things at the Alchemy Lab or the Apothecary', 'the healer at the Infirmary', 'a mage working at the Mage Tower', "a hunter of the Hunter's Lodge", 'the keeper of the Zoo and one of its beasts', 'a tailor or a craftsman at the Tailor or the Workshop'],
 'the quest': ['the squad travelling through a jungle or a marsh', 'the squad high in the snowy mountains', 'the squad in the desert', 'the squad by its campfire at night', 'the squad in an ancient ruin or a crypt', 'one merc of the squad and the monster they beat', 'the squad on its way home, on foot or by ship', 'a villager the squad meets on its quest', 'the squad finds something nobody expected'],
 "a merc's own trait": ['a merc who used to be a thief', 'a merc who used to be a noble', 'a merc who used to be a monk or a priest', 'a merc who used to be an entertainer', 'a merc who used to be an assassin', 'a very strong merc', 'a clumsy merc', 'a very beautiful merc', 'a very tall or a very short merc', 'a merc who is a pessimist, or an optimist (choose one)', 'the newest merc in the company', 'a lustful merc, or a chaste one (choose one)'],
 'a people': ['an orc merc, as only an orc would live it', 'a dragonkin merc in winter', 'a catfolk merc', 'an elf merc, who has lived for a very long time', 'a southerner or an easterner merc, far from home'],
 'a need or a comfort in use': ['the Mess Hall serves a feast, a roast or sweets', 'the Tavern pours grog, wine or mead', 'the Bathhouse has soap, bath oil or an ember steam room', 'the mercs get new boots, cloaks or fine clothes', 'the Common Room has games, magicians or reading nights', 'the Dormitory gets blankets, cushions or velvet drapes', 'the thralls sleep in cages, or are chained in irons', 'the thralls get cheese, soap or cots'],
 'two people': ['best friends', 'rivals who respect each other', 'two mercs falling in love', 'exes in the same company', 'a married couple, both mercs', 'a mother and her grown son, or a father and his grown daughter, both mercs', 'two grown siblings, both mercs', 'a calm merc and a wrathful merc', 'a humble merc and a proud merc', 'a gregarious merc and a quiet merc', 'a zealous merc and a cynical merc', 'a stubborn merc and a patient merc'],
 'a merc and a thrall': ['a kind merc and a fearful thrall', 'a cruel merc and a defiant thrall', 'a lazy merc and a hard-working thrall', 'a merc who was once a thrall, and a thrall', 'a proud merc and the thrall who serves them', 'a wrathful merc and a thrall nothing can upset'],
 'the thralls': ['a defiant thrall', 'a thrall whose will is broken', 'a thrall who longs for home', 'a thrall who is content', 'the thralls at hard labour, a moment with no story', 'the thralls at night, when the mercs are gone', 'a menacing or violent thrall'],
 'the company': ['the first warm day of spring', 'the harvest', 'our vault is full of gold', 'we are almost out of gold', 'far too much of one good in the Warehouse', 'a holy day at our Shrine', 'a fight night at our Colosseum'],
 'the captives': ["a noble captive in the cells", "a captive in training at the Broker's Hall who learns fast", 'a buyer comes to our Captive Market'],
 'the factions': ['the Eastern Empire likes us', 'the Southern Isles like us', 'the Orc Horde is angry with us', 'two factions form a trade alliance', 'two factions in a cold war, with spies about', 'the Wolfkin Tribes trust us'],
 'the rare big ones (4 or 5 stars)': ['a dragon, a giant or a sea monster', 'a god, a spirit or old magic', 'a disaster strikes the land or the fort', 'the richest find of our lives', 'an army, a siege or a great battle', 'a legendary fighter, beast or ruler comes to us'],
 'the fixed ones': ['raid: the undead are coming to raid our fort (show them out in the country, on their way to us)', 'raid: pirates or slavers are coming to raid our fort (show them out in the country, on their way to us)', 'debt: we have fallen badly out of favour with the Catfolk Bazaar, and it sends somebody to collect', 'escape: a captive of ours breaks out, and we must go after them', 'a wedding: two mercs of ours get married', 'a letter from home brings a merc bad news', 'our Smithy, our Shrine or our Mage Tower opens for the first time (choose one)', 'a merc is homesick, the only one of their people in the fort'],
}
ALL = [(k, s) for k, v in S.items() for s in v]; N = 4
GOODS = ', '.join(g['name'] for g in json.load(open('../../v5/src/engine/data/ledger.json'))['goods'])
EFFECTS = f'''- some of one good gained or lost, by its name on this list: {GOODS}
- gold gained or lost
- one unit, or a group, works more or less this week; or one building's output is up or down this week
- a unit gains XP
- one need (food, drink, hygiene, clothing, medicine, leisure, quarters) met for free this week, or its goods used up faster or slower
- this week's quest pays more or less; or its foes are stronger and it pays more
- a recruit, a captive or an unidentified relic comes to us; a healing potion; a lootbox
- favour up or down with a faction
- an extra quest on our board that brings one reward
- the captives in training obey sooner or later
- Morale up or down (mercs), Terror up or down (thralls), two units become friends, rivals or lovers'''
TOLD = [json.loads(l) for f in ('pairs', 'mixed', 'families') for l in open(f'table/ideas/{f}.jsonl')]
SYS = 'You write events for a fantasy RPG in which the player runs a mercenary company in a fort. The mercs are its fighters and workers; the thralls are captives it owns and puts to work. Each week one event comes up as a card: a picture, a title and a short text. The player makes no choice: the event simply happens.\n\n' + guide.text()
def part(i):
    P = ALL[i::N]
    q = (f'Write one event for each of these {len(P)} seeds. A seed only says where to look and what brings the event; the idea is yours, and it should be the plain, natural thing such people would really do there, that makes a player glad they saw it.\n' + '\n'.join(f'{n}. ({k}) {s}' for n, (k, s) in enumerate(P, 1))
     + '\n\nThe goal is the feel of a classic fantasy RPG. What brought the event is plain in the words, as its reason. A faction shows itself in its people and their manners, and is named once.\n\nFind the idea first, then read off how big it is. 1★: an ordinary day, low stakes, a slice of life in any mood (cosy, funny, hot, wry, sad, hard); most are a little everyday story, and about one in three is a moment with no story, only who is where, doing what, and how it looks. 2★: out of the ordinary. 3★: a real adventure or a real loss. 4★ and 5★: rare and huge, the kind of day a company talks about for years. In a table like this about thirteen are 1★, six 2★, four 3★, two 4★ and one or two 5★, and about six in ten are good for us. That is a guide: never bend an idea to fit it.'
     + '\n\nPlan the whole table side by side first, so that no two events share a moment, a place, an effect told the same way or a wording. Let the moods range as widely as life does: cosy, tender, funny, wry, rowdy, calm, nostalgic, beautiful, romantic, hot (safe for work), juicy, cool, proud, epic, tense, fierce, menacing, mysterious, eerie, bittersweet, grim. The thralls live in a hard world; most of their stories are hard, and a kindness is a small relief.'
     + '\n\nThese are told already; none of their moments comes again:\n' + '; '.join(e['title'] for e in TOLD) + '.\n\nOther writers have these seeds; leave their ground to them:\n' + '; '.join(s for j, (k, s) in enumerate(ALL) if j % N != i)
     + '.\n\n{A} and {B} are units of ours, used only where the story is about one or two of them; everyone else is named by what they are (the guards, a trader). About half the {A}s are women. Everyone in every event is an adult; no children anywhere. No merc dies or leaves for good. The effect is as big as the story and follows plainly from it.\n\nWhat an effect can be:\n' + EFFECTS
     + '\n\nOne JSON line an event and nothing else:\n{"n":seed number,"star":1-5,"side":"good or bad","needs":"what the company must have for this to come up, a few words","title":"two to five words, what happened","text":"20 to 40 words, two or three short sentences, the last one says what came of it (a moment with no story may simply end)","effect":"one or two from the list, a few words","mood":"one word"}')
    t, n = ask(SYS, q, 'medium'); E = [{**e, 'group': P[e['n'] - 1][0], 'seed': P[e['n'] - 1][1]} for e in lines(t)]; print('table', i, len(E), 'of', len(P), n, flush=True); return E
if __name__ == '__main__':
    assert not os.path.exists(D + 'raw.jsonl'); print(len(ALL))
    with ThreadPoolExecutor(N) as ex: E = [e for p in ex.map(part, range(N)) for e in p]
    o = {s: i for i, (k, s) in enumerate(ALL)}; E.sort(key=lambda e: o[e['seed']])
    for i, e in enumerate(E, 1): e['n'] = i
    open(D + 'raw.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in E)); g = ''
    for e in E:
        if e['group'] != g: g = e['group']; print('##', g)
        print(f'{e["n"]} | {e["star"]}★ {e["side"]} | {e["needs"]} | {e["title"]} | {e["text"]} ({len(e["text"].split())}) | {e["effect"]} | {e["mood"]}')
