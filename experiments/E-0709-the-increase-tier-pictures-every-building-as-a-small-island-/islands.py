#!/usr/bin/env python3
"""The "increase tier" pictures (FT-136, point 2641): one square sheet a building, its tiers 1 to 4 as small islands, in the words of the accepted sheets (E-0675 tu-smithy-1, tu-c-2; E-0678 tu-tavern).
What stands in each tier: the accepted rooms' own rows (E-0691 layouts.txt). Materials: place-art.md "The six tiers".   python3 islands.py [id ..] -> prompts/tu-<id>.txt"""
import sys, glob, os
H = os.path.dirname(os.path.abspath(__file__)); G = lambda p: glob.glob(f'{H}/../{p}')[0]; sys.path.insert(0, G('E-0691-*'))
REF = {'farm': G('E-0675-*/raw/pics/tu-c-2.png'), 'smithy': G('E-0675-*/raw/pics/tu-smithy-1.png')}
HOUSE = 'a building whose front wall is left open, so that the room inside is seen large and clear under its roof, with a little of its yard'
# id: building, what it is called, what is seen, from and to, the noun of the material line, style reference
B = {'brewery': ('Brewery', 'brewery', HOUSE, 'one plank shed to a splendid palace of brewing', 'brewhouse', 'smithy')}
MAT = ['a small, humble {} of logs and planks', 'a sturdy {} of rough brown stone and timber with a red clay tile roof', 'a proud {} of neat grey stone blocks with a dark slate roof', 'a splendid {} of whitish brick, dark polished hardwood and blue slate']
POS = ['Top left', 'Top right', 'Bottom left', 'Bottom right']
T = {'brewery': ['a big wooden fruit press, golden apple juice running from it into a tub; baskets of red apples and green pears.',
                 'one giant timber vat bound with bright copper hoops; honey pots, sugar sacks.',
                 'a tall copper kettle steaming over its fire on a raised floor; oak barrels lying in rows on both sides.',
                 'a big shining copper still with curling pipes climbing out through the roof; casks with carved fronts stacked along the back, a row of tall windows.']}   # from the rooms' rows: the main things, no more than three
def prompt(i):
    n, call, see, grow, noun, ref = B[i]; rows = '\n'.join(f'{p}: {m.format(noun)}; {t}' for p, m, t in zip(POS, MAT, T[i]))
    return f'''The same {call} at four steps of its growth, from {grow}: four pictures for the upgrade screen of a fantasy game whose whole interface looks like paper and ink. Square sheet, two rows of two, all four exactly the same size with even gaps of bare paper between them. Each is a colour woodcut by an old master: bold carved dark brown lines, shadows cut as short strokes, four or five flat matte inks printed under the lines, rich but clear. All four are made by the same hand, and each is plainly grander, larger and richer than the one before.

Each is the whole {call} as one small island of land cut out and standing free on the paper with no frame, seen from above at an angle like a beautiful model: {see}.

The attached picture is a {ref} made the same way: take its style of drawing, its inks and its paper, and the way each island stands.

{rows}

Each picture has two or three large things, easy to know at a glance when the picture is small. No people, no words, no letters, no numbers. Everything outside the four pictures is plain even cream paper, opaque.
'''
if __name__ == '__main__':
    for i in sys.argv[1:] or B: open(f'{H}/prompts/tu-{i}.txt', 'w').write(prompt(i)); print(f'tu-{i}', REF[B[i][5]])
