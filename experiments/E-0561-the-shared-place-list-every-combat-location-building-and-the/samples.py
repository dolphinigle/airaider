# E-0561 round 2: a few event pictures and merc splashes set at places from docs/design/places.json, to see what writing style a place line needs.
# A/B pairs: 'a' = the written look line, 'b' = the raw concept (line; signs). Everything else in a pair is the same.
#   python3 samples.py   -> prompts/*.txt ; then ./draw.sh ID
import json, os, sys, glob
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + '/../..')
sys.path.insert(0, glob.glob(ROOT + '/experiments/E-0559-*')[0]); from write2 import prompt, G
P = {p['id']: p for p in json.load(open(ROOT + '/docs/design/places.json'))['places']}
look = lambda i: P[i]['look'].rstrip('.')
raw = lambda i: f"{P[i]['concept']['line']}; {P[i]['concept']['signs']}"
name = lambda i: P[i]['name'][0].lower() + P[i]['name'][1:]

FRAME = 'A wide landscape event illustration, 1536 × 1024 pixels (3:2, wider than tall), for a fantasy mercenary-company management game, shown on the event\'s card: one clear moment, read at a glance, the main action in the middle third.'
PEOPLE = 'The only people in the picture are the ones described above; the rest of the place is empty. They are striking, attractive adults, drawn as appealingly as the heroes of a popular fantasy gacha game, dressed for the weather and the work, and every face shows plainly what that person feels about what is happening to them at this very moment.'
DARK = 'Staged as dark fantasy: a bold, dynamic pose, deep shadows, one hard light cutting the figures out of the dark, real danger in the air.'
def event(scene_place, scene, mood, dark=False):
    return f"{FRAME}\n\n{scene_place} {scene}\n\n{PEOPLE} The mood of the place and the light is {mood}." + (f' {DARK}' if dark else '') + f"\n\n{G}"

E = {}
w = 'quest/wilderness/insects'
act1 = ('A lean, pale-skinned Western woman merc in a hooded green wool cloak has one boot braced on a silk-wrapped trunk and is hacking with a short sword at a thick cocoon of white silk; '
        'half out of it, a broad-shouldered, dark-skinned Southern man merc in a torn linen shirt smeared with sticky threads, his face just free of the silk, gasps for air and shoves at the cocoon with one freed arm.')
E['e1a'] = event(f'At sunrise through thin mist, the first sun cutting between the trunks, in {name(w)}: {look(w)}.', act1, 'cold and frightened', dark=True)
E['e1b'] = event(f'At sunrise through thin mist, the first sun cutting between the trunks, in {name(w)}: {raw(w)}.', act1, 'cold and frightened', dark=True)
f = 'ev/workyard-4'
E['e2'] = event(f'At noon under a white sky, at the fort\'s lime kilns: {look(f)}.',
    'A muscular orc woman thrall in a torn sackcloth shift and an iron collar, her bare arms white with lime dust, heaves a loaded barrow up a plank ramp toward a kiln mouth just as a slaking pit beside her bursts into a cloud of hissing steam; her face half turned from the steam, eyes squeezed, teeth gritted, she keeps pushing.',
    'hot, choking and stubborn')
g = 'ev/near-15'
E['e3'] = event(f'At dusk with the tide coming in, at {name(g)}: {look(g)}.',
    'Two mercs haul an iron-bound chest out of the sucking mud by its rope handles: a stocky dwarf man, mud to the knees, and a tall elf woman in a soaked linen shirt, each gripping one rope handle and both pulling the same way, toward the viewer, as the first wave swirls round their boots.',
    'urgent')
h = 'ev/town-14'
E['e4'] = event(f'On a bright market morning, on {name(h)}: {look(h)}.',
    'A wiry catgirl thief, ears pricked, a stolen purse in her teeth, leaps from one overhanging upper floor to the next across a gap above the river, while a burly, pale, red-bearded Northern man merc lunges out of a window behind her and catches only the trailing end of her long red scarf.',
    'quick and playful')

M = {}
d = 'quest/wilderness/demons'
base = dict(out='a scorched black breastplate over a bare muscular midriff, crimson scale skirt, iron greaves, a torn red half-cape',
    kit='a long two-handed flame-notched greatsword', view='',
    sub='A dragonkin man, a fully scaled anthro with a crested horned head, dark bronze scales and amber eyes, a heavy muscular hunk build.',
    pose='planted wide on cracked ground, the greatsword held angled low behind him in both hands, fully inside the panel, ready to cleave, the head turned toward the viewer with a fierce grin',
    f=['steady, jaw set', 'a wide toothy grin', 'snarling, crest raised', 'eyes wide, mouth open, crest flattened'])
M['m1a'] = prompt({**base, 'set': f'At night, in {name(d)}: {look(d)}. The red rift and the burning trees light him from below and behind.'})
M['m1b'] = prompt({**base, 'set': f'At night, in {name(d)}: {raw(d)}. The red rift and the burning trees light him from below and behind.'})
e = 'home/woods'
M['m2'] = prompt(dict(out='a fitted moss-green leather jerkin laced at the sides, a short pale grey wrap skirt over leggings, soft knee boots, silver vambraces',
    kit='a tall white-wood longbow and a quiver of grey-fletched arrows', view='',
    sub='An elf woman, long silver-blonde hair in a loose braid, green eyes, a slender athletic build.',
    pose='drawing the longbow halfway on a high branch walkway, the whole bow inside the panel, the arrow aimed past the viewer\'s left, the face calm and intent',
    f=['calm, faintly amused', 'a bright open smile', 'narrowed eyes, lips pressed thin', 'eyes wide, cheeks flushed, mouth open'],
    set=f'In soft morning light, in {name(e)}: {look(e)}.'))
a = 'venue/assay-office'
M['m3'] = prompt(dict(out='a deep blue silk coat with wide sleeves over a cream blouse open at the throat, a dark sash, slim trousers, low boots',
    kit='a brass balance scale in one hand and a heavy coin purse at the hip', view='',
    sub='An Eastern woman, black hair pinned up with two lacquered sticks, dark eyes, a curvy voluptuous build.',
    pose='leaning one hip on a heavy table, holding the balance scale out to her side at chest height, a gold coin in one pan, one eyebrow raised at the viewer',
    f=['cool and appraising', 'a sly pleased smile', 'a hard flat stare', 'eyes wide, mouth open, a flush on her cheeks'],
    set=f'{look(a)}.'))

os.makedirs(HERE + '/prompts', exist_ok=True)
for k, v in {**E, **M}.items(): open(f'{HERE}/prompts/{k}.txt', 'w').write(v + '\n')
print(sorted({**E, **M}))

# Round 3 (D-1103 point 1709): contrast between the figure and the place, allowed when needed, not always.
CONTRAST_U = 'Make him stand out clearly from the background: separate figure and scene by value and colour, a cool pale rim light tracing his outline against the warm fire, the scene behind him a step darker and softer than he is.'
CONTRAST_E = 'Make the people stand out clearly from the place: separate them from it by value and colour, a rim of light along their outlines, the place behind them a step darker and softer than they are.'
R3 = {}
R3['m1c'] = prompt({**base, 'set': f'At night, in {name(d)}: {look(d)}. The red rift and the burning trees light him from below and behind. {CONTRAST_U}'})
R3['m1d'] = prompt({**base, 'out': 'a polished steel breastplate over a bare muscular midriff, a pale blue-grey scale skirt, steel greaves, a torn white half-cape',
                    'sub': base['sub'].replace('dark bronze scales', 'pale silver-green scales'),
                    'set': f'At night, in {name(d)}: {look(d)}. The red rift and the burning trees light him from below and behind.'})
R3['e1c'] = E['e1a'].replace(f'\n\n{G}', f' {CONTRAST_E}\n\n{G}')
for k, v in R3.items(): open(f'{HERE}/prompts/{k}.txt', 'w').write(v + '\n')
print(sorted(R3))
