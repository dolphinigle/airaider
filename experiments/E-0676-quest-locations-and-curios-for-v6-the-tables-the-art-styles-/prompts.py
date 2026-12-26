#!/usr/bin/env python3
"""E-0676: a row of the tables -> an image prompt. python3 prompts.py  writes every prompt of the three samples: prompts/<place>-r<N>.txt (rooms 1-8) and prompts/<place>-c<N>.txt
(the curio sheet of room N, two curios, each closed and opened) and, for a person curio, prompts/<place>-p<N>.txt (a man and a woman, each closed and opened).
The style lines are the game's own shared files (art.md section 2)."""
import json, os, re
from places import PLACES
V = '../../v5/src/unitart/'
I = json.load(open(V + 'illustration-style.json')); S = json.load(open(V + 'sprite-prompt.json'))['style']

def room(p, r):
    out = r['roof'] != 'indoors'; n = p['rooms'].index(r)
    mark = f"Far behind, above everything else, stands the landmark of this place, whole, with clear sky above it: {p['landmark']}." if out and r['use'] != 'boss' else ''
    sign = f"The people who hold it have left their mark: {p['signs'][n % 2]}." if n in (1, 4) or r['use'] == 'boss' else ''
    ground = p['ground'] if out else 'the floor of this place'
    return '\n\n'.join(x for x in [
      'Draw one 1920 × 1080 landscape background painting for a 2D fantasy game: one stop on a journey through a single place. It stands empty, waiting for the game to put its small characters on it.',
      f"The place: {r['look']} It is part of {p['name'][0].lower() + p['name'][1:]}: {p['look'][0].lower() + p['look'][1:]} {mark}\nIn it, among much else: {r['things']}. {sign}\nMood: {r['mood']}.",
      f"The view: level and from the side, as in a side-scrolling game. The ground is {ground}, open, flat and level. It fills the whole bottom quarter of the picture, from the left edge to the right edge and down to the bottom edge. Everything that stands in this place stands behind it, further back; water, steps, pits and drops are further back too.\nSize: a grown person standing on that ground would be nearly half of the picture's height. Doors, furniture and trees are true to that size, and tall things run up out of the picture.",
      'There are no people and no animals in the picture.',
      '\n'.join([I['rendering'], I['setting'], 'Lighting: Layered light and shadow, clear rim lighting. ' + ('Bright, plain daylight.' if out else 'Clear and bright enough to see every corner, with strong colours.')]),
      ('Every part of the sky is left fully transparent, with crisp clean edges and no haze, clouds or fading: the sky is empty, and the land and buildings are fully solid.' if out else 'Background: opaque, painted edge to edge.'),
      'No text, letters or numbers anywhere; every sign and board is blank.'] if x)

SIZE = {'medium': 'about as big as a person', 'large': 'a little taller and wider than a person', 'small': 'knee-high'}
def sheet(rows, person):
    cells = '\n'.join(f"{w} row, {c['name'].lower()}, {SIZE[c['size']]}. Left: {a}. Right: {b}." for w, (c, a, b) in zip(('Top', 'Bottom'), rows))
    return '\n\n'.join(x for x in [
      'Draw four separate game props on one square sheet, in two rows of two. The two in a row are the same thing at the same size, from the same side: on the left as it is found, on the right after a hero has dealt with it.',
      cells,
      'Each is seen level and from the side, standing on its own base, with its front turned towards the left. Each is drawn as one single joined piece with a clean outer edge and wide empty space all around it, and none touches another or the edge of the sheet.',
      f"Style: {S['rendering']}" + (f"\nPeople: {S['proportions']} Every person is a grown adult, attractive in the way of a popular fantasy gacha game: a man broad and muscular, a woman curvy and fit; dressed, tasteful." if person else ''),
      'No text, letters or numbers anywhere.',
      'Background: fully transparent, with no ground and no shadow under the props.'] if x)
pick = lambda t, i: re.sub(r'\{(\w+)\|(\w+)\}', lambda m: m[1 + i], t)

if __name__ == '__main__':
    os.makedirs('prompts', exist_ok=True)
    for p in PLACES:
        for n, r in enumerate(p['rooms'], 1):
            open(f"prompts/{p['id']}-r{n}.txt", 'w').write(room(p, r))
            if not r['prize']: continue
            both = [r['prize'], r['hazard']]
            open(f"prompts/{p['id']}-c{n}.txt", 'w').write(sheet([(c, pick(c['look'], 0), pick(c['opened'], 0)) for c in both], any(c['who'] == 'person' for c in both)))
            for c in both:
                if c['who'] == 'person': open(f"prompts/{p['id']}-p{n}.txt", 'w').write(sheet([(c, pick(c['look'], i), pick(c['opened'], i)) for i in (0, 1)], True))
