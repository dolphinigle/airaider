"""My read of the four-variant pilot: small rewrites, effects in the one form, ties of the star readers go to the writer. four-events + four-cards -> four-final.jsonl (an event a line, its four cards inside).
python3 four_fix.py [read]: the readers once more, nothing mended"""
import json, re, sys, collections
import four_check as K
from full import told
rd = lambda f: [json.loads(l) for l in open(f'table/p100/four-{f}.jsonl')]
E = {e['n']: e for e in rd('events')}; C = {(c['n'], c['v']): c for c in rd('cards')}; W = {s['n']: s for s in json.load(open('table/p100/four-deal.json'))}; PLAN = {p['n']: p['star'] for p in rd('plan')}
E[47]['general'] = '{A} has no work this week, and helps out in the Kitchen.'
E[49]['effect'] = "the Brewery's output is almost nothing this week; - a lot of beer"; E[65]['effect'] = '- a huge amount of grain; - a huge amount of bread'
FIX = {
 (53, 3): dict(text='{A}, our server, bought a cheap roast from a stranger for the Mess Hall. It was werewolf meat. For three nights the whole company howled on the walls, and now they are too tired to work.'),
 (58, 2): dict(text='The sacred fire of the Dragon Throne went out, and the only other flame like it burns beyond the icy mountains. They trusted only us to fetch it. Their smiths thanked us with a hoard of fine arms.'),
 (62, 2): dict(title='We Guarded His Castle', text='The King of the Western Kingdom went abroad and asked us to guard his castle, because he trusts us more than his own nobles. Nothing was missing when he came home, and he gave us a relic.', concept='Women mercs stand guard on the steps of a royal castle as the King rides home and greets them.'),
 (67, 1): dict(text='A dragon promised gold and a relic to anyone whose question it could not answer. {A} asked what was sitting on its head. It could not see the little bird, and he brought home a fortune and the relic.'),
 (68, 1): dict(text='An old ferryman was rowing our mercs across a river when a monster attacked, and killed it with one oar. This was a hero of the old songs, tired of a quiet life, who has joined us now.'),
 (76, 4): dict(title='The Job Nobody Wants', text='The overseer had run out of punishments for {A}, a thrall who enjoys pain. So he sent her to the quarry, the job that everybody hates most. She sings while she breaks the stone, and gets more done than anyone.', concept='A smiling thrall woman in an iron collar swings a pickaxe in a dusty quarry while an overseer stares, puzzled.', sprites={'A': 'work'}, mood='wry'),
 (92, 3): dict(text='At the opening of our new Embassy, we offered the envoy of the Wolfkin Tribes our jerky. He shook his head sadly, sent his warriors out to hunt, and gave us plenty of fresh meat.'),
 (4, 1): dict(text='{A} sneezed once at breakfast. {B}, a thrall obsessed with him, feared that it was the dust, and beat every blanket in the building clean. Now {B} is washing all the curtains too.'),
 (9, 2): dict(title='She Played Dead', text='{B}, a scheming thrall, played dead, so that we would carry her out. {A}, once a jailer, knew that trick and called the gravedigger. {B} sat up at once, and now all the thralls fear {A}.', concept='A thrall woman on a stretcher sits up in shock as a merc woman calmly points a gravedigger with a shovel towards her.', sprites={'A': 'serious', 'B': 'rest'}),
 (13, 2): dict(text='Guests kept dying at an inn, so patient {A} watched it every night for a week. At last she saw somebody drop poison into a cup, and reckless {B} crashed in through the window. The poisoner is our captive now.'),
 (17, 4): dict(title='Somebody Is Humming', text='Cruel {A} makes {B} sleep on the stone floor outside her door. The resentful thrall hums all night, so softly that she cannot tell where it comes from. She is worn out, and gets little work done this week.', concept='A tired merc woman sits up in bed with a candle, listening, while outside her door a thrall man lies on the stone floor, humming.'),
 (41, 4): dict(text='Our client, a rich old man, told a nasty lie about a lady. {A} was a knight before she joined us, so she slapped him with her glove. He was offended, and paid us less.'),
 (53, 4): dict(text='Two lords at war both stopped here for the night, and {A}, our server, seated them side by side at supper. Their knights drew swords, and the Mess Hall became a battlefield. Nearly all our mercs were hurt.'),
 (61, 2): dict(title='Two Feasts, One Evening', text='The Elven Woods and their enemies in the trade war both invited us to a feast, on the same evening. Our mercs went where the cook was better, and that was the enemy. The elves are angry with us.', concept='Merc women feast happily at a rich merchant table, while an elven emissary stares coldly at them from the doorway.', sprites={'all': 'leisure'}, mood='wry'),
 (62, 4): dict(text='The King of the Western Kingdom honours us so highly that he knighted our whole company at once, even the cook. He also gave us a relic that only his knights may carry.'),
 (63, 4): dict(title='The God of Thieves', text='{A} met a ragged old man who said that he was the god of thieves, and she laughed at him. That night every lock in our fort opened by itself, and in the morning a fortune in gold was gone.', concept='A merc woman stares at rows of open, empty chests while a ragged old man walks away laughing.', sprites={'A': 'serious'}, mood='eerie'),
 (65, 1): dict(text='Locusts came over the hills like a black cloud, and ate the whole land bare. We shut every door, but they got in through the roof. Most of our stored grain and bread is gone.'),
 (65, 2): dict(text='It has not rained anywhere for a whole year. The rivers are dry, the fields are dust, and no farmer has anything to sell. We have eaten most of our stored grain and bread.'),
 (65, 4): dict(text='A great war burned down four cities, and thousands of hungry people came to our gate. We could not send them away. They are alive, but most of our grain and bread is gone.'),
 (67, 4): dict(text='Two giants had fought over one mountain for a hundred years. {A} climbed up and talked them into sharing it, one in summer and the other in winter. They thanked her with a fortune and a relic.'),
 (68, 3): dict(text="A masked fighter won the emperor's great tournament. The emperor wanted the champion for his own guard, but the champion chose us. Under the mask was a hero whom everybody had thought dead for years."),
 (80, 1): dict(title='Falling Apart', text="A monastery's old books were falling apart. Our Scriptorium put a strong buckle on each one, so now they stay shut and whole. The monks had no money, and paid us with a few of their books.", concept='A happy old monk hands our scribe a small stack of books beside a table full of old volumes with shiny new buckles.', sprites={'all': 'work'}, mood='warm'),
 (80, 4): dict(title='The Book That Bites', text="A wizard's old book kept flying open and biting people. Our Scriptorium put a strong buckle on it, and now it is quiet. He thanked us with some ordinary books.", concept='Two mercs hold down a snapping spellbook with teeth while a scribe pulls a leather strap and buckle tight around it.', sprites={'all': 'work'}, mood='funny'),
 (81, 1): dict(text='The thralls at the forge had burned their hands, and could hardly hold a hammer. The healer tied cooling compresses around them. By noon they were all back at work, instead of days later.'),
 (84, 1): dict(text="{A}, a catfolk, liked a farmer's grain at the autumn market, but not the price. He sat down and waited until dark clouds came. The farmer wanted to get home dry, and sold it to him for half."),
 (84, 2): dict(text='In autumn the mice come into the barns, and a farmer was losing his harvest to them. {A}, a catfolk, offered to catch them for a few sacks of grain. By morning she had every mouse, and he paid gladly.'),
 (87, 3): dict(text='{A} saw traders of the Eastern Empire selling hides for almost nothing, only to ruin the traders of the Northern Jarldom at the next stall. A trade war may start soon. He bought a good stack.'),
 (97, 3): dict(text='The Elder of the Elven Woods has waited years for what we owe, and elves can wait a long time. Today even her patience ended, and she sent her soldiers. We must fight them off, or they will collect.'),
 (46, 2): dict(title='The Dropped Purse'),
 (50, 4): dict(text='{A}, our tailor, measures the mercs with a string full of knots. It had got wet and shrunk, and she did not notice. She cut every linen shirt far too small, and all that linen was wasted.'),
 (57, 4): dict(text='Guards at the border were looking for a red-bearded spy of the Northern Jarldom, on his way to its allies. Our mercs dyed his beard black and took him across. The Jarldom thinks better of us now.', title='The Red Beard', concept='A merc man brushes black dye into the huge red beard of an unhappy northern spy, while a merc woman holds a mirror.'),
 (58, 4): dict(text='We stood with the Dragon Throne in its worst battle, and now it has named us Shield of the Mountain, a title no outsider ever held. Every proud house sent us fine arms from its own hall.'),
 (67, 1): dict(text='A dragon was so proud of its wisdom that it promised gold and a relic to anyone whose question it could not answer. {A} asked what was sitting on its head, and brought home a fortune and the relic.'),
 (79, 1): dict(text='Somebody left the gate wide open, and {A}, a thrall, stood right beside it. He is content here, so he only closed it. The captives in training saw that he does not want to leave, and obey sooner now.'),
 (80, 1): dict(title='Pages in the Wind', text="A monastery's old books kept falling open, and the wind blew pages away. Our Scriptorium put a strong buckle on each one. The monks had no money, and paid us with a few of their books."),
 (81, 1): dict(text='The thralls at the forge had small burns all over their hands, and could hardly hold a hammer. The healer tied cooling compresses around them. By noon they were all back at work.'),
 (87, 1): dict(text="The Eastern Empire's inspectors now seize everything that comes from the Northern Jarldom. {A} saw a nervous trader scratching the Jarldom's mark off his hides. The trader was glad to sell {A} the hides cheaply before they came."),
 (88, 1): dict(text='A man of the Northern Jarldom paid {A} good coin for his old wolf pelt. Later {A} saw him wearing it, on his way to spy on the Wolfkin Tribes as one of them. {A} has his coin.'),
 (97, 1): dict(title='They Took the Horses First', text='We owe the Elven Woods, and have not paid. Last night their people led all our horses out of the pasture, so that we cannot bring anything away. They will collect the debt, unless we fight them off.', concept='At night elves in green cloaks quietly lead a line of horses out of a moonlit pasture near our fort.', sprites={}),
 (68, 3): dict(text='One of our mercs lost to a masked fighter in the great tournament, and shared a drink with the winner afterwards. Under the mask was a hero of the last war, tired of fighting alone. The hero has joined us.', concept='A battered merc and a masked champion clink cups at a tavern table as the champion lifts off a golden mask.'),
 (76, 4): dict(text='Nobody wants to work in the quarry, where the stones cut your hands. {A}, a thrall who enjoys pain, asked to go there. She sings while she breaks the stone, and gets more done than anyone.'),
 (80, 4): dict(title='A Buckle for a Buckle', text='A nobleman loves shiny buckles, but he never reads. He wanted the ones that our Scriptorium makes, and offered a whole shelf of his books for a handful of them. We were glad to swap.', concept='A richly dressed nobleman admires a handful of shiny buckles while our mercs carry a tall stack of his books away.', sprites={'all': 'walk'}, mood='wry'),
}
for k, f in FIX.items(): C[k].update(f, left=[])
import os
if os.path.exists('table/p100/four-stars.json'):  # the stars the last blind read settled on
    for n, x in json.load(open('table/p100/four-stars.json')).items(): E[int(n)]['star'] = x
def eff(x):
    x = x.replace('a fortune in gold gained', '+ a fortune in gold').replace('a fortune in gold lost', '- a fortune in gold')
    x = re.sub(r'(^|; |, )(?:some |a little |a |good )?(a fortune in |a lot of |much of our )?([a-z ]+?) (gained|lost)( cheaply)?(?=$|;|,)', lambda m: f"{m[1]}{'+' if m[4] == 'gained' else '-'} {(m[2] or '').replace('much of our ', 'a lot of ')}{m[3]}", x); return x.replace(' and a fortune in gold', '; + a fortune in gold')
for e in E.values(): e['effect'] = eff(e['effect'])
E[80]['effect'] = '+ books'; E[67]['effect'] = 'an unidentified relic; + a fortune in gold'; E[60]['effect'] = "the mercs' food is met for free this week; + feast"
out = lambda: open('table/p100/four-final.jsonl', 'w').write(''.join(json.dumps({**E[n], 'cards': [C[n, v] for v in range(1, 5)]}, ensure_ascii=False) + '\n' for n in sorted(E)))
if __name__ == '__main__':
    L = [C[k] for k in sorted(C)]; a, b = told('four'); K.OLD = a + b; T = collections.Counter(c['title'].lower() for c in L); old = {e['title'].lower() for e in K.OLD}; out()
    for c in L:
        if o := [x for x in K.code(c, W[c['n']], E[c['n']], old, T) if 'good on the list' not in x]: print('code', c['n'], c['v'], c['title'], o)
    print(collections.Counter(e['effect'] for e in E.values()).most_common(70))
    if 'read' in sys.argv:
        if 'few' in sys.argv: L = [C[k] for k in FIX]; W = {n: W[n] for n, _ in FIX}
        R, Q, X, Z = K.readers(L, W, E); import statistics as st
        for n, e in [] if 'few' in sys.argv else E.items():
            z = [q.get(n * 10 + v, e['star']) for q in Z for v in range(1, 5)]; m = st.median(z); s = PLAN[n] if abs(m - PLAN[n]) <= .5 else round(m)
            if W[n].get('pick') == 'any star' and s != e['star']: print('star', n, e['star'], '->', s, z, e['general']); e['star'] = s
        out(); print(*(f'{k} {sum(r[k] >= 4 for r in R.values())}' for k in ('clear', 'sense', 'fun')), 'of', len(R))
        for k, r in sorted(R.items()):
            if min(r['clear'], r['sense']) < 4: print(k, C[k // 10, k % 10]['title'], r['clear'], r['sense'], r['fault'])
        print('one story twice in an event:', [q for q in Q.values() if q.get('same') or q.get('off')]); print('retold:', X)
        json.dump({n: E[n]['star'] for n in E}, open('table/p100/four-stars.json' if 'few' not in sys.argv else os.devnull, 'w'))
    print(sorted(collections.Counter(e['star'] for e in E.values() if e['kind'] == 'drawn').items()), collections.Counter(e['side'] for e in E.values() if e['kind'] == 'drawn'))
