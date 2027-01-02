"""E-0792: what a flying thing looks like at the moment it lands (D-1103 point 4455: "two variations: travel and on hit"), coming from the left. Writes prompts/c.txt; words in words-hit.json."""
import json, pathlib
S = json.load(open('../../v5/src/unitart/sprite-prompt.json'))['style']['rendering']
C = {'arrow': 'the back half of the wooden arrow: white feathers on the left, the shaft cut off straight on the right, no head', 'bolt': 'the back half of the crossbow bolt: leather fins on the left, the thick shaft cut off straight on the right, no head',
     'spear': 'the back two thirds of the throwing spear: the plain shaft, cut off straight on the right, no head', 'knife': 'the throwing knife with only its wrapped grip, guard and a short piece of blade, the blade cut off straight on the right',
     'axe': 'the throwing axe stuck in by its edge: the handle slants up to the left, the front of the axe head on the right is cut off straight', 'star': 'the left half of the four-pointed steel throwing star, cut off straight on the right',
     'disc': 'the left half of the steel chakram ring, cut off straight on the right', 'net': 'the rope net with its small weights, pulled tight into a round empty bag',
     'egg': 'the white egg smashed flat: a splat of yolk and broken shell, running down', 'hand': 'the clawed hand of pale grey mist, seen from the side, its fingers shut hard in a grip, the wrist trailing off to the left',
     'wolf': 'the wolf of pale grey mist biting: only its head, neck and shoulders, jaws clamped shut to the right, teeth bared, ears flat, the back of it trailing off to the left', 'bird': 'the hawk of pale grey mist striking: wings thrown up and back, both open talons thrust out to the right'}
pathlib.Path('prompts/c.txt').write_text(f'''A sheet of twelve separate small pictures for a finished 2D fantasy game. The two attached sheets show things in flight; this sheet shows the same things at the moment they hit, in exactly the same art, colours, size and thickness of line. {S} Strong solid near-black outlines, thickest round the outside, flat opaque colours with one step of hard shadow.

''' + '\n'.join(f'{i}. {w[0].upper() + w[1:]}.' for i, w in enumerate(C.values(), 1)) + '''

Where a thing is cut off, its front has gone into the target, which is not drawn. Three rows of four, in that order, evenly spaced, with wide empty space between them: nothing touches anything else or the edge. Things with a shaft lie level. The ground is one flat, even, pure magenta, #FF00FF, edge to edge, also in every gap that shows through a thing: no glow, no shadow, no motion lines, no blood on it. No people, no words.
''')
json.dump(list(C), open('words-hit.json', 'w'))
