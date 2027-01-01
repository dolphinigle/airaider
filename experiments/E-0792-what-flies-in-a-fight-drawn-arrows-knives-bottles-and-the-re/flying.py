"""E-0792: the hard things that fly at an enemy (docs/design/particles.md "What flies at the enemy"), one small picture each, lying to the right. Magic that flies is particles, not a picture.
Writes prompts/a.txt and b.txt, twelve each; cut/<word>[-n].webp after cut_key.py and name.py."""
import json, pathlib
S = json.load(open('../../v5/src/unitart/sprite-prompt.json'))['style']['rendering']
A = {'arrow': 'a wooden arrow with an iron head and white feathers, long and thin', 'bolt': 'a short heavy crossbow bolt with a steel head and leather fins', 'spear': 'a throwing spear with a leaf-shaped steel head',
     'knife': 'a throwing knife with a wrapped grip', 'axe': 'a throwing axe', 'hammer': 'a throwing hammer', 'star': 'a four-pointed steel throwing star', 'disc': 'a round steel chakram ring, seen a little from the side',
     'stone': 'a rough grey stone', 'card': 'a plain cream playing card without any sign on it, a little bent', 'bottle': 'a round green glass flask with a cork, half full', 'bomb': 'a round black iron bomb with a short burning fuse'}
B = {'bullet': 'a round lead ball with a bright hot edge', 'net': 'a rope net with small weights, spread open in flight', 'egg': 'a white egg', 'pan': 'an iron frying pan', 'apple': 'a red apple', 'boot': 'an old leather boot',
     'lantern': 'a small iron lantern with its flame lit', 'coins': 'a small burst of five gold coins', 'plate': 'a clay plate, seen a little from the side', 'hand': 'a clawed hand made of pale grey mist, its fingers spread, reaching to the right',
     'wolf': 'a wolf made of pale grey mist, leaping to the right', 'bird': 'a hawk made of pale grey mist, diving to the right'}
for k, part in (('a', A), ('b', B)):
    pathlib.Path(f'prompts/{k}.txt').write_text(f'''A sheet of twelve separate small pictures for a finished 2D fantasy game: things that are thrown or shot at an enemy, drawn in exactly the art of the weapons the fighters hold in the attached picture. {S} Short, broad and chunky shapes that read at a glance when small, strong solid near-black outlines, thickest round the outside, flat opaque colours with one step of hard shadow.

''' + '\n'.join(f'{i}. {w[0].upper() + w[1:]}.' for i, w in enumerate(part.values(), 1)) + '''

Three rows of four, in that order, evenly spaced, each about 260 pixels long, with wide empty space between them: nothing touches anything else or the edge. Everything with a front points exactly to the right and lies level. Each thing is whole. The ground is one flat, even, pure magenta, #FF00FF, edge to edge, also in every gap that shows through a thing: no glow, no shadow, no motion lines on it. No people, no words.
''')
json.dump([list(A), list(B)], open('words.json', 'w'))
