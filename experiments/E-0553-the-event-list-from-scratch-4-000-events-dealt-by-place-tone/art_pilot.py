# E-0553, point 1750's phase 3 pilot: one card drawn three ways (the designer, 2026-12-18).
#   A: the art director row (moment, place, people, mood, hour and weather, view)
#   B: the card text alone
#   C: the card text with the row's people, mood, hour and weather, view (no moment, no place)
#   D: C plus a generic place ("a big castle kitchen"), never the place list's specific look
# The framing line and the style line are the same in all three. python3 art_pilot.py -> prompts/ap-*.txt
import json, os
from prompts import STYLE, PEOPLE, BEASTS, BEAST
here = os.path.dirname(os.path.abspath(__file__))
P = {x['id']: x for x in map(json.loads, open(f'{here}/places.jsonl'))}
FRAME = "A wide landscape event illustration (3:2, wider than tall) for a fantasy mercenary-company management game, shown on the event's card: one clear moment, read at a glance, the main action in the middle third."
CARDS = {  # phase 1's variation and phase 2's row; {A} and {B} named for the text-only prompts
    '11': dict(title='Sat in the Soup', names={'A': 'Tobin'}, roles={'the clumsy cook': 'Tobin'},
               text="{A}, who is clumsy, tripped while carrying the soup pot and sat down in it. He served dinner with his trousers soaked in soup, and the men laughed all evening.",
               moment="The clumsy cook sits in a big spilled soup pot on the kitchen floor, soup up to his waist and soaking his trousers, a ladle still in his hand; the two other men are doubled over laughing at him.",
               place='kitchen-1', people=[('the clumsy cook', 'catfolk', 'man', 'lean'), ('one laughing man', 'orc', 'man', 'burly'), ('the other laughing man', 'northerner', 'man', 'chubby')],
               mood='funny', hour='night, the kitchen lit by the glowing ovens', view='full figures, the place around them'),
    '33': dict(title='Skipping Meals to Win', names={'A': 'Garrick', 'B': 'Mira'}, roles={'the first rival': 'Garrick', 'the second rival': 'Mira'},
               text="{B} laughed at how slow her rival {A} is. He has worked through his meals to prove her wrong, and she skips hers to stay ahead. The others bet on who tires first.",
               moment="Two rivals race to stack charcoal baskets, glaring at each other, sweaty and tired, their untouched lunch bowls left on a stump; two onlookers sit nearby trading coins on their bet.",
               place='around-54', people=[('the first rival', 'southerner', 'man', 'burly'), ('the second rival', 'westerner', 'woman', 'athletic'), ('one onlooker', 'wolfkin', 'man', 'chubby'), ('the other onlooker', 'easterner', 'woman', 'curvy')],
               mood='rowdy', hour='bright noon sun', view='the whole place, people small in it'),
    '04': dict(title='Head Under the Water', names={'A': 'Sela'}, roles={'the thrall at the basin': 'Sela'}, ev='0004 · 1★ good · a thrall works at the Laundry + summer · row 37: her Terror down · variation 4 ({A} a woman, the rest mixed)',
               text="It was the hottest day of summer, and {A} was rinsing sheets at the cold wash basin. When the guard looked away, she put her whole head under the water and came up smiling.",
               moment="A thrall woman kneels at a long stone washing basin and has plunged her whole head under the cold water, her shoulders loose with relief, a wet sheet in her hands; behind her the guard has turned his back and squints at the sky; a second thrall scrubbing a sheet beside her glances over with a small smile.",
               place='laundry-2', people=[('the thrall at the basin', 'catfolk', 'woman', 'slender', 'a thrall in worn rags and an iron collar'), ('the guard', 'orc', 'man', 'burly', ''), ('the other thrall', 'northerner', 'woman', 'thick', 'a thrall in worn rags and an iron collar')],
               mood='hopeful', hour='bright noon sun, summer heat', view='waist up'),
    '05': dict(title='Double or Nothing', names={'A': 'Dunmar'}, roles={'the greedy merc': 'Dunmar'}, ev='0005 · 2★ bad · a Greedy merc · row 32: company gold lost (6% of a week) · variation 1 (all men)',
               text="{A} is greedy, and he was sure he could double his pay at dice in town. He lost it all, then bet the company's purse to win it back, and lost that too.",
               moment="At a long table in a smoky hall the greedy merc slumps with his head in his hands, an empty coin purse and two dice in front of him; across the table two men laugh and rake a big heap of silver coins toward themselves.",
               place='town-26', people=[('the greedy merc', 'westerner', 'man', 'chubby', ''), ('one winner', 'dragonkin', 'man', 'muscular', ''), ('the other winner', 'easterner', 'man', 'lean', '')],
               mood='rowdy', hour='night, firelight', view='close on the faces'),
    '06': dict(title='The Autumn Stag', names={'A': 'Ysolde'}, roles={'the hunter': 'Ysolde'}, ev='0006 · 2★ good · a Hunter merc or thrall + autumn · row 1: Meat (6% of a week) · variation 2 (all women)',
               text="{A} grew up a hunter, and in autumn the stags come down from the hills. She tracked one for two days and carried it home across her shoulders. There is meat for weeks.",
               moment="On a misty forest path under golden autumn birches, the hunter strides home with a big dead stag across her shoulders, its antlers framing her proud, tired face; a second woman walks beside her carrying both their bows.",
               place='near-1', people=[('the hunter', 'wolfkin', 'woman', 'athletic', ''), ('her companion', 'southerner', 'woman', 'muscular', '')],
               mood='proud', hour='golden late afternoon, autumn', view='full figures, the place around them'),
    '07': dict(title='A Night at the Springs', names={'A': 'Nerys', 'B': 'Brok'}, roles={'she': 'Nerys', 'he': 'Brok'}, ev='0007 · 1★ good · {A} and {B} are lovers + spring · row 36: Morale for both · variation 4 ({A} a woman, {B} a man)',
               text="On the first warm night of spring, {A} and {B} slipped away to the hot springs past the wall. They came back at dawn with wet hair and would not stop smiling.",
               moment="Two lovers sit close together in a steaming turquoise pool, bare shoulders above the water, her head resting on his shoulder, both smiling with their eyes half closed; their clothes lie folded on a flat rock at the edge.",
               place='near-4', people=[('she', 'elf', 'woman', 'curvy', ''), ('he', 'orc', 'man', 'hunk', '')],
               mood='tender', hour='night, moonlight, thick steam', view='over one figure\'s shoulder'),
    '08': dict(title='Split Water Skins', names={}, roles={}, ev='0008 · 3★ bad · summer + this week\'s quest is in the desert · row 13: the squad starts the quest at 75% health · variation 3 (mixed)',
               text="The squad's water skins split in the summer heat on the way to the quest. They walked the last day with nothing to drink and arrived burned and dizzy.",
               moment="Four sweating, sunburned fighters trudge single file through a narrow red canyon, squinting and swaying; the one in front holds a split water skin upside down and not a drop falls out.",
               place='waste-4', people=[('the one in front', 'dragonkin', 'man', 'beefy', ''), ('the second', 'southerner', 'woman', 'athletic', ''), ('the third', 'elf', 'man', 'lean', ''), ('the last', 'northerner', 'woman', 'voluptuous', '')],
               mood='tense', hour='white-hot noon sun', view='the whole place, people small in it'),
    '09': dict(title='Hail on the Fields', names={}, roles={}, ev='0009 · 2★ bad · the Farm stands + spring · row 3: the Farm\'s output -40% for two weeks · nobody in the picture, plain variation 1',
               text="A hailstorm swept over the fort in the night and beat the Farm's crops flat. The fields will give little for the next two weeks.",
               moment="A broad field of blue flax beaten flat into the mud, white hailstones heaped between the broken stems, the scarecrow knocked crooked, a beehive tipped on its side, the dark storm clouds moving away.",
               place='farm-2', people=[], mood='grim', hour='grey morning after the storm', view='the whole place'),
    '10': dict(title='Digging the Ditch', names={'A': 'Harl', 'B': 'Tam'}, roles={'the cruel merc': 'Harl', 'the thrall': 'Tam'}, ev='0010 · 1★ good · a Cruel merc + a Defiant thrall · row 5: {B} works +30% this week; row 37: {B}\'s Terror up · variation 1 (all men)',
               text="{B} is defiant and spat at {A}'s boots. {A} is cruel, so he made {B} dig the fort's ditch in chains from dawn to dark and stood over him all day. {B} works without a word now.",
               moment="Down in a deep earth ditch a thrall in chains swings a pickaxe, sweating and glaring up; on the edge above him the cruel merc stands with his arms folded and a coiled whip at his belt, looking down with a cold smile.",
               place='around-10', people=[('the cruel merc', 'northerner', 'man', 'muscular', ''), ('the thrall', 'catfolk', 'man', 'lean', 'a thrall in worn rags, an iron collar and ankle chains')],
               mood='menacing', hour='red dusk', view='from below'),
    '12': dict(title='Silver From Home', names={'A': 'Renn'}, roles={'the noble merc': 'Renn'}, ev='0011 · 2★ good · a Noble merc · row 2: gold (6% of a week) · variation 3 ({A} a man, the rest mixed)',
               text="{A} comes from a noble family, and his mother still worries about him. Her rider brought a chest of silver and a letter begging him to come home. He kept the silver and stayed.",
               moment="At the fort's open gate a young noble merc kneels by an open chest of silver coins, reading a letter with an embarrassed smile; behind him a woman rider in a travel cloak holds her horse's reins, and the gatekeeper leans on his spear, grinning.",
               place='fort-1', people=[('the noble merc', 'easterner', 'man', 'slender', ''), ('the rider', 'westerner', 'woman', 'athletic', ''), ('the gatekeeper', 'wolfkin', 'man', 'burly', '')],
               mood='warm', hour='clear cold morning', view='through a doorway, window or gap'),
}
SEEN = {'northerner': 'a fair-skinned northern {g}', 'easterner': 'an East Asian {g}', 'southerner': 'a dark brown-skinned {g}', 'westerner': 'an olive-skinned, brown-haired {g}',
        'elf': 'an elf {g} with long pointed ears', 'orc': 'an orc {g} with green skin and small tusks'}  # BRIEF.md "The races as seen"
def who(p, named):
    role, race, g, build, *x = p
    return f"{named.get(role, role)}: {BEAST[g].get(race) or SEEN[race].format(g=g)}, {build} build" + (f", {x[0]}" if x and x[0] else '')
def people(c, named={}):
    if not c['people']: return 'No people and no animals anywhere in the picture: the place alone. '
    return 'The people: ' + '; '.join(who(p, named) for p in c['people']) + '. ' + PEOPLE + (BEASTS if any(p[1] in BEAST['man'] for p in c['people']) else '')
def text(c):
    t = c['text']
    for k, v in c['names'].items(): t = t.replace('{' + k + '}', v)
    return f"The event: \"{c['title']}\". {t}"
def look(c):
    return f"The view: {c['view']}. The mood of the place and the light is {c['mood']}. The hour and weather: {c['hour']}."
# D (the designer, 2026-12-18: "C vs C given the place. ... the place desc should be generic, not specific"): C plus a generic place line
GENERIC = {'11': 'a big castle kitchen', '33': "a charcoal burners' clearing in the woods", '04': "a fort's laundry", '05': 'a smoky town tavern', '06': 'a birch forest in autumn', '07': 'hot springs in the hills outside a fort', '08': 'a narrow red-rock canyon in the desert', '09': "a farm field outside a fort's walls", '10': "the dry ditch below a fort's wall", '12': "a fort's main gate"}
import sys
for k, c in CARDS.items():
    if len(sys.argv) > 1 and k not in sys.argv[1:]: continue
    pl = P[c['place']]
    v = {'A': [FRAME, c['moment'], f"The place: {pl['name'][4:]}: {pl['look']}", people(c) + look(c), STYLE],
         'B': [FRAME, text(c), STYLE],
         'C': [FRAME, text(c), people(c, c['roles']) + look(c), STYLE],
         'D': [FRAME, text(c), f"The place: {GENERIC[k]}.", people(c, c['roles']) + look(c), STYLE]}
    for x, parts in v.items():
        open(f'{here}/prompts/ap-{k}{x}.txt', 'w').write('\n\n'.join(parts) + '\n')
