"""The room prompt, whole: code pastes the AI's rows (concepts.txt, picture.txt) between the lines every room shares. python3 prompt.py -> raw/concepts/prompts/<room>.txt"""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)); ST = json.load(open(H + '/../../v5/src/unitart/illustration-style.json'))
def rows(f): return [[x.strip() for x in l.strip().lstrip('= ').split('|')] + [l[0] == '='] for l in open(f'{H}/{f}') if l.strip() and l[0] != '#']
CON = {}; b = None
for r in rows('concepts.txt'):
    if r[-1]: b = r[0]
    else: CON[b, r[0]] = r[1]
OPEN = {'Captive Yard'}
# the outdoors is cut out for the game's own panorama (points 2258, 2263, 2498); E-0651's wording, open.py cuts it
MAG = {False: 'Wherever the outdoors would show through a window or an opening, paint flat, even magenta, #FF00FF, instead.', True: 'There is no back wall, and the sky and all the land beyond the railing are gone: flat, even magenta, #FF00FF, fills their whole place.'}
# each part: (whose words: the row's, the fixed lines', or a fixed line with the row's words in it; text)
def parts(b, head, n, r):
    what, guests, front = head; _, needs, mood, props = r; op = b in OPEN; c = CON[b, n]; pl = 'yard' if op else 'room'; *a, z = [x.strip() for x in props.split(',')]
    return [('fixed', 'Scenery for a medieval fantasy game seen from the side, 3072 × 2048 pixels (3:2)' + ('.' if op else '; the room is open towards us, as if its front wall were taken away.')),
      ('row', f'{what}: {c[0].lower() + c[1:]} {mood}'),
      ('mix', f"Make it richly detailed and full of things that belong there; {', '.join(a)} and {z} are only a few of them."),
      ('mix', "The attached picture only shows how big our people are, and roughly where five of them will stand later. " + ('' if needs == '-' else needs + ' ') + f"Build the {pl} to their size; furniture and things may stand right behind and beside them. Leave the five out, with everything they hold or work at. " + ('Nobody is in the picture.' if guests == 'nobody' else guests)),
      ('fixed', '\n'.join(ST[k] for k in ('rendering', 'setting', 'lighting', 'constraints'))),
      ('fixed', f"{MAG[op]} Bright, vibrant and clearly lit. The {'ground' if op else 'floor'} runs level to the bottom edge" + ('.' if op else '; the back wall is one very tall storey that fills the whole top edge.'))]
def every():
    h = None
    for r in rows('picture.txt'):
        if r[-1]: b, h = r[0], r[1:4]
        else: yield b, r[0], parts(b, h, r[0], r[1:5])
if __name__ == '__main__':
    D = H + '/raw/concepts/prompts'; os.makedirs(D, exist_ok=True)
    for b, n, p in every():
        t = '\n\n'.join(x for _, x in p) + '\n'; open(f"{D}/{re.sub('[^a-z]+', '-', n.lower())}.txt", 'w').write(t); print(len(t.split()), n)
