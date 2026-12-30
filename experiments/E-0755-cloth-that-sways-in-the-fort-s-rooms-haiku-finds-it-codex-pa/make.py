"""Step 2. The prompt for the same room without its cloth, from step 1's list: python3 -B make.py ROOM.. -> prompts/<room>.txt, table.json (for the art gate). Rows of `skip.json` {"room": [n, ..]} stay in the picture (they do not sway)."""
import sys, os, json, collections; H = os.path.dirname(os.path.abspath(__file__)); SK = json.load(open(H + '/skip.json')) if os.path.exists(H + '/skip.json') else {}
from rooms import W, HH, SET
def where(b): x = (b[0] + b[2]) / 2 / W; return 'far left' if x < .2 else 'left' if x < .4 else 'middle' if x < .6 else 'right' if x < .8 else 'far right'
def rows(r): return [o for o in json.load(open(f'{H}/raw/find/{r}.json')) if o['n'] not in SK.get(r, [])]
def prompt(r):
    R = rows(r); return f'''Edit the attached picture, a {'place' if SET == 'quest' else 'room'} in a 2D side-view fantasy game. Paint the very same {'place' if SET == 'quest' else 'room'} with some cloth taken down.

Taken away: {'; '.join(f"the {o['name']} ({where(o['box'])})" for o in R)}. Nothing hangs in their place. The poles, lines, racks, hooks and rings they hung from stay.

Where they hung one now sees the {'place' if SET == 'quest' else 'room'} itself, painted on in the same style and light: {'; '.join(dict.fromkeys(o['behind'] for o in R))}.

What stays: every other thing keeps its place, size, shape and colors, the light stays as bright and as warm as it is, and the picture has the same framing and the same size, {W} × {HH} pixels, filled edge to edge. Flat magenta, #FF00FF, stands for the outdoors: it stays one flat, even magenta. Nobody is in it.

Style: Richly detailed Japanese mobile RPG anime art. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows and glossy highlights. No text, letters or numbers.
'''
if __name__ == '__main__':
    T = json.load(open(H + '/table.json')) if os.path.exists(H + '/table.json') else []
    for r in sys.argv[1:]: open(f'{H}/prompts/{r}.txt', 'w').write(prompt(r)); T = [t for t in T if t['id'] != r] + [dict(id=r, concept=f'{r}, as accepted, its hanging cloth taken down', artConcept='; '.join(o['name'] for o in rows(r)) + ' gone; behind: ' + '; '.join(dict.fromkeys(o['behind'] for o in rows(r))))]
    json.dump(T, open(H + '/table.json', 'w'), indent=1); print(len(T), 'rows')
