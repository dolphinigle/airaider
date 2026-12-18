# E-0553, point 1750's phase 3 pilot: one card drawn three ways (the designer, 2026-12-18).
#   A: the art director row (moment, place, people, mood, hour and weather, view)
#   B: the card text alone
#   C: the card text with the row's people, mood, hour and weather, view (no moment, no place)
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
}
SEEN = {'northerner': 'a fair-skinned northern {g}', 'easterner': 'an East Asian {g}', 'southerner': 'a dark brown-skinned {g}', 'westerner': 'an olive-skinned, brown-haired {g}',
        'elf': 'an elf {g} with long pointed ears', 'orc': 'an orc {g} with green skin and small tusks'}  # BRIEF.md "The races as seen"
def who(p, named):
    role, race, g, build = p
    return f"{named.get(role, role)}: {BEAST[g].get(race) or SEEN[race].format(g=g)}, {build} build"
def people(c, named={}):
    return 'The people: ' + '; '.join(who(p, named) for p in c['people']) + '. ' + PEOPLE + (BEASTS if any(p[1] in BEAST['man'] for p in c['people']) else '')
def text(c):
    t = c['text']
    for k, v in c['names'].items(): t = t.replace('{' + k + '}', v)
    return f"The event: \"{c['title']}\". {t}"
def look(c):
    return f"The view: {c['view']}. The mood of the place and the light is {c['mood']}. The hour and weather: {c['hour']}."
for k, c in CARDS.items():
    pl = P[c['place']]
    v = {'A': [FRAME, c['moment'], f"The place: {pl['name'][4:]}: {pl['look']}", people(c) + look(c), STYLE],
         'B': [FRAME, text(c), STYLE],
         'C': [FRAME, text(c), people(c, c['roles']) + look(c), STYLE]}
    for x, parts in v.items():
        open(f'{here}/prompts/ap-{k}{x}.txt', 'w').write('\n\n'.join(parts) + '\n')
