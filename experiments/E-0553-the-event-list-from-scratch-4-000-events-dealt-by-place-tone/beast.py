"""The events of the 39th background, Beast Handler (the designer, 2026-12-28; FT-167, D-1103 points 3361, 3369, 3374): 36 events, four stories each. The writers and checks of the full run (six.py, six_check.py) and the readers of lands.py; only the deal is given here.
EVD=table/run/ RUN=1 python3 beast.py deal | plan | show | read | refill IDS.. | cards
 deal  table/run/b01-deal.json   plan  the 36 ideas, six incidents each, in one call -> b01-plan.jsonl   read  fresh readers: sense, alike, told already in the whole list
 refill  out goes what they struck out, new ones in -> b01-plan2.jsonl   cards  the stories and the checks -> b01-raw, -cards, -events"""
import collections, json, os, re, sys
import lands as L
D = L.D; L.NAME = NAME = 'b01'; rd = L.rd
ROWS = [('Two units', 'Two mercs, any mix that makes a good story', 20, '{A} a merc, {B} a merc', 'Two mercs: one of the two was a beast handler before joining us; choose one thing about the other from the lists (a personality, a past, a people, a body) that makes a story when these two meet.'),
        ('Two units', 'A merc and a thrall, any mix', 7, '{A} a merc, {B} a thrall', 'A merc and a thrall: one of the two was a beast handler before; choose one thing about the other from the lists that makes a story when these two meet.'),
        ('Two units', 'Two thralls, any mix', 3, '{A} a thrall, {B} a thrall', 'Two thralls: one of the two was a beast handler before; choose one thing about the other from the lists that makes a story when these two meet.'),
        ("One unit's own nature", 'Two traits together', 3, '{A} a merc', 'One merc who was a beast handler before, and is one more thing (choose it from the lists: a personality, a people, a body); the two together make the story.'),
        ("One unit's own nature", 'What they were before', 3, '{A} a merc', 'A merc who was a beast handler before joining us. That alone is the cause.')]
IS = 'A beast handler is somebody who lived by handling animals: a herder or drover, a horse breaker, a breeder, a kennel master, a falconer, a mule driver, the keeper of a lord\'s menagerie, the tamer of a travelling show, a trainer of war beasts. They know how an animal thinks, and they are used to its dirt, noise, teeth and bad moods. In the text they are "once a beast handler", "a beast handler before", "who used to tame beasts for a living", "who handled beasts all their life" and the like, always so plain that a player knows the background.'
L.LOOK = {'a beast handler': IS}
def deal():
    S = [dict(kind='drawn', cat=c, row=r, star=1, side='good', cast=who, seed=seed, pick='any star', own='', thing='Beast Handler') for c, r, n, who, seed in ROWS for _ in range(n)]
    order = sorted(range(len(S)), key=lambda i: (i * 23) % 37); S = [{**S[i], 'n': k} for k, i in enumerate(order, 1)]; assert len(S) == 36
    json.dump(S, open(f'{D}{NAME}-deal.json', 'w'), indent=0, ensure_ascii=False); print(collections.Counter(s['row'] for s in S))
AN = re.compile(r'\b(horses?|dogs?|hounds?|wolves|beasts?|cows?|sheep|goats?|pigs?|oxen|ox|bull|mules?|donkeys?|hawk|falcon|bears?|cattle|pony|mare|stallion|lion|griffin|boars?|cat|geese|goose|hens?|parrots?|elephant|camels?)\b', re.I)
def before(name):
    """in place of full.before: every story of the list that is about an animal, whole"""
    O = [e for e in rd('table/final/four.jsonl') if not e['src'].startswith('beast') and sum(bool(AN.search(c['title'] + ' ' + c['text'])) for c in e["cards"]) >= 3]
    return '\n\nThe game tells these stories about animals already. Yours are other ones: none of these moments comes again. A loose likeness is no fault, and a plain natural story is worth more than an unusual one.\n' + '\n'.join(f"[{e['needs']}] [{e['star']}★ {e['side']}, {e['effect']}] " + ' / '.join(f"{c['title']}: {c['text']}" for c in e['cards'] if AN.search(c['title'] + ' ' + c['text'])) for e in O)
LORE = ('\n\nEvery event of this table has one unit who was a beast handler before. ' + IS
    + '\nThat past is the cause: they do, know, want or feel what somebody has from years with animals, and a farmer, a hunter or a nomad in their place would make it another story. It is a whole life, so look at all of it: what they can do with an animal nobody else dares to touch; what the work did to them (scars, a loud voice, the smell, sleeping light, no fear of teeth, not much practice with people); how they treat people the way they treated animals, for good and bad; what they miss, what they are proud of, whom they still know from the trade; what they see in a fighter, a drunk or a frightened thrall that others miss. About half of the stories have an animal in them, the other half are about the person among people. In fights they are mercs like the others.'
    + '\nWhich animal: common ones of a fantasy land (horses, mules, dogs, oxen, boars, bears, hawks, rats, geese), now and then a griffin, a wyvern or a war beast; the same animal in at most three events, and the four stories of an event have different animals or none.'
    + '\nWho the other one is: across the table each personality, past, people or body stands in at most two events, spread over all four kinds and over good and bad ones; the people of the beast handler is part of the trigger in two or three events at most.'
    + '\nThe mix, as a guide for the whole table: about 20 events of 1★, 13 of 2★, 2 of 3★ and 1 of 4★; about two in three are good. At most seven of the 36 are Morale or a friendship alone; the others bring or cost goods, gold, work, XP, a need, the quest\'s pay, a recruit, a captive, an item. No effect comes more than three times, and beasts as the reward at most three times.'
    + '\nThe trigger is only who they are: no building, no season, no land. We may have no stable, no pasture and no beasts of our own, so an animal of a story comes from outside or belongs to somebody else, or is a plain riding horse or mule of ours. No young animals, no children, no animal is hurt for a joke, and nothing and nobody we could be fond of dies. Nobody has more than a passing word with an animal: it never understands speech, and nobody "speaks its language".')
def setup():
    import full, six, six_check, four_check as K
    S = json.load(open(f'{D}{NAME}-deal.json')); full.before = before; six.WHAT = six_check.WHAT = six.WHAT + LORE
    for m in (six, six_check, K):
        if hasattr(m, 'before'): m.before = before
    return S, {s['n']: s for s in S}, six, six_check, K
def plan(): L.setup = setup; L.make_plan()
def show(f='plan'):
    P = rd(f'{D}{NAME}-{f}.jsonl'); W = {s['n']: s for s in json.load(open(f'{D}{NAME}-deal.json'))}
    print(collections.Counter(p['star'] for p in P), collections.Counter(p['side'] for p in P), collections.Counter(p['effect'] for p in P).most_common())
    for p in P: print(f"\n{p['n']}. [{p['needs']}] {p['star']}★ {p['side']} [{p['effect']}] {p['general']}\n" + '\n'.join(f"   {'abcdef'[i]}. {x}" for i, x in enumerate(p['i'][:6])))
def cards():
    S, W, six, six_check, K = setup(); f = f'{D}{NAME}-plan2.jsonl'
    if os.path.exists(f) and not os.path.exists(f'{D}{NAME}-plan1.jsonl'): os.rename(f'{D}{NAME}-plan.jsonl', f'{D}{NAME}-plan1.jsonl'); open(f'{D}{NAME}-plan.jsonl', 'w').write(open(f).read())
    six.run(NAME, 4); K.run(NAME, 2)
if __name__ == '__main__':
    L.setup = setup; a = sys.argv[1]; dict(deal=deal, plan=plan, show=lambda: show(*sys.argv[2:]), read=L.read, refill=lambda: L.refill(' '.join(sys.argv[2:])), reread=L.reread, cards=cards)[a]()
