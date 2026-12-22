"""My read of the new pilot of 100 (D-1103 point 2048): small mends, five.jsonl -> five-final.jsonl. python3 five_fix.py"""
import json, collections, full_check as K
from full import told
E = {e['n']: e for e in map(json.loads, open('table/p100/five.jsonl'))}; W = {s['n']: s for s in json.load(open('table/p100/five-deal.json'))}
FIX = {
 6: dict(text='A great block of stone lay outside the gate, too heavy to move. {B}, a clever thrall, laid round logs under it. Then {A}, the strongest thrall, pushed it into our store alone.', effect='+ stone'),
 23: dict(sprites={'A': 'surprised'}), 26: dict(sprites={'A': 'talk'}), 40: dict(sprites={'A': 'rest'}),
 32: dict(title='A Dragon in the River', text='A dragon as big as a hill has lain down in the great river to sleep, and its body holds back the water. Every mill and field below is dry. We have to carry our water from far away.', concept='A dragon as big as a hill sleeps across a great river while the riverbed below it lies dry and cracked', effect='- a huge amount of water; everybody works less this week', sprites={'all': 'work'}),
 34: dict(effect='- a huge amount of medicines'),
 50: dict(text='The Northern Jarldom and the Eastern Empire trade together from this week. The whole eastern court ordered northern furs, far more than the north had. The Jarldom hired our mercs to hunt for the rest, and paid very well.', effect='+ a lot of gold'),
 52: dict(text='One of our mercs bought a crate of fruit from a Southern Isles trader and found a secret letter to the Orc Horde at the bottom. The trader snatched it all back and ran, with the money too.', sprites={'all': 'surprised'}),
 53: dict(needs='a military alliance may soon start between the Western Kingdom and the Dragon Throne', text="Western Kingdom knights were getting their horses used to the Dragon Throne's dragons, and our mercs stopped to watch. The two armies may soon fight side by side. One horse bolted and knocked a merc down.", effect='a merc works less this week', sprites={'all': 'surprised'}),
 55: dict(needs='our new Prison opens; we hold captives'),
 68: dict(text='Our Mine is built. The whole fort came out to the hillside to see the first cart pushed out. There was only plain grey stone in it, and everybody cheered anyway.'),
 71: dict(needs='{A} is a merc; {B} is a thrall; {A} discovers that {B} is her brother'),
 85: dict(title='Eyes in the Dark', text='Last night our guards saw hundreds of eyes shining in the dark outside the walls. The wild beasts will reach our fort this week. It is our last chance to fight them off.'),
 90: dict(text='{A} is so good at Athletics that he was lent out for a week, to run messages up and down a mountain. He came home today, and ran up the stairs without breathing hard.'),
 96: dict(text='Winter is here, and nothing will grow until spring. Somebody carried the scarecrow inside, out of the snow, and gave it a chair by the fire.'),
 56: dict(needs='our new Embassy opens; the Northern Jarldom comes first'),
 57: dict(effect='the raid is on our quest board: fight them off this week'), 58: dict(effect='the raid is on our quest board: fight them off this week'),
 64: dict(effect='the fight is on our quest board: fight them off or they take what we owe'),
 65: dict(effect='{A} is gone; the hunt is on our quest board'),
 66: dict(text='The guard fell asleep against the bars, and {A}, our captive, reached through and took his keys. He unlocked the cell, climbed the woodpile and jumped over the wall. Now we must hunt him down.', effect='{A} is gone; the hunt is on our quest board'),
}
for n, f in FIX.items(): E[n].update(f, left=[])
a, b = told('five'); old = {e['title'].lower() for e in a + b}
for e in E.values():
    if o := K.code(e, W[e['n']], old): print(e['n'], e['title'], o)
for e in map(json.loads, open('table/p100/ones-final.jsonl')):  # two of the 342 fame events, the one kind the dealer leaves out
    if e['cat'] == 'We become more famous': E[e['n'] + 86] = dict(e, n=e['n'] + 86, **({'title': 'Peace with the Ice Dragon', 'text': 'An ice dragon wanted peace with the people who matter in these mountains. That includes us now, so she flew down and sat outside our gate to talk. We agreed, and she sealed the peace with a relic.', 'concept': 'A huge ice dragon sits politely in the snow outside our gate and talks peace with the captain.'} if 'Frost Giant' in e['title'] else {}))
open('table/p100/five-final.jsonl', 'w').write(''.join(json.dumps(E[n], ensure_ascii=False) + '\n' for n in sorted(E)))
d = [e for e in E.values() if e['kind'] == 'drawn']; print(len(E), len({(e['kind'], e['cat']) for e in E.values()}), 'categories; drawn stars', sorted(collections.Counter(e['star'] for e in d).items()), collections.Counter(e['side'] for e in d), 'no trigger:', [e['title'] for e in d if not e['needs']])
