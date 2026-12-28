#!/usr/bin/env python3
"""The increase-tier pictures as picked (points 3233, 3235): a room as an open box in the accepted woodcut, the tier's color on its walls and nowhere else, drawn from scratch.
What is in each room comes from the accepted rooms' own table (E-0691 layouts.txt: its space, its big things, its small ones); only the table's wall color gives way to the tier's.
  python3 rooms_box.py Brewery ..  -> prompts/room-<id>.txt        ./draw.sh room-<id> 1024x1024 <E-0675 tu-smithy-1.png>, attached for the style only"""
import sys, os, re, glob
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H+'/../E-0691-*')[0])
import icon_rows as I, from_row as F
WALL = ['brown: plain brown logs and planks', 'green: rough brown stone below, leaf-green painted plaster above between thick timber posts', 'blue: neat grey stone blocks below, deep blue painted plaster above', 'purple: white brick below, rich purple painted plaster above, dark polished hardwood posts and thin gold trim']
BOX = ("Each is one room, cut out like an open box and standing free on the paper, seen from above at an angle like a doll's house: a floor and two back walls meeting in a corner. Nothing in front, no roof, no ground around it. The upper half of the walls is one large plain area of the step's own color, brown, green, blue, purple, so that the four are told apart at a glance; the floor and the things keep their natural colors.", 'These are single rooms, not houses.')
KIND = {   # places that are no plain room: how the box is cut, its walls
 'Farm': (("Each is one square piece of farmland, cut out like an open box and standing free on the paper, seen from above at an angle like a beautiful model: the ground, and along its two back edges a fence or wall as high as a man's chest, meeting in a corner. Nothing in front, no sky, only bare paper behind and above. The fence is one large plain area of the step's own color, brown, green, blue, purple, so that the four are told apart at a glance; the crops and the things keep their natural colors.", 'These are pieces of land, not houses.'),
   ['Fence brown: plain brown planks', 'Fence green: broad boards painted leaf green on a low foot of rough brown stone', 'Fence blue: broad panels painted deep blue between neat grey stone posts', 'Fence purple: smooth panels painted rich purple between white brick posts with thin gold caps']),
 'Port': (("Each is one piece of a sea cave, cut out like an open box and standing free on the paper, seen from above at an angle like a beautiful model: a floor of water and landing place, and two back walls of rock meeting in a corner, the wide cave mouth with the bright sea in one of them. Nothing in front, no roof. The upper half of the rock is one large plain area of the step's own color, brown, green, blue, purple, so that the four are told apart at a glance; the water, the ship and the things keep their natural colors.", 'These are pieces of a cave, not houses.'),
   ['Rock brown, with log props', 'Rock leaf green, with rough brown stone at its foot', 'Rock deep blue, with neat grey stone at its foot', 'Rock rich purple, with white brick and thin gold trim at its foot']),
 'Prison': (("Each is one prison cell, cut out and standing free on the paper, seen from above at an angle like a doll's house: a floor, two back walls meeting in a corner, and along both front edges a strong wall of upright bars with a locked gate, as high as the back walls. The whole room is the cell, shut on every side: we look in through the bars and over their tops, and the slim bars stand wide enough apart that everything inside is seen clearly. No roof, no ground around it. The upper half of the back walls is one large plain area of the step's own color, brown, green, blue, purple, so that the four are told apart at a glance; the bars, the floor and the things keep their natural colors. Hard, bare and grim, never cozy: each stronger and harder to escape than the one before.", 'These are single prison cells, not houses.'),
   ['Back walls brown: plain rough brown planks, iron shackles hanging on them', 'Back walls green: rough brown stone below, the upper half painted dull leaf green, iron shackles hanging on them', 'Back walls blue: cold grey stone blocks below, the upper half painted dull deep blue, chains hanging on them', 'Back walls purple: thick rough grey stone blocks below, the upper half painted dull dark purple']),
 'Gate': (("Each is one gate hall, cut out like an open box and standing free on the paper, seen from above at an angle like a beautiful model: a floor and two back walls meeting in a corner, one of them almost filled by the huge open gateway, only bare paper seen through it. Nothing in front, no roof, no road, no ground around it. The walls beside and above the gateway are one large plain area of the step's own color, brown, green, blue, purple, so that the four are told apart at a glance; the gateway and the floor keep their natural colors.", 'These are single gate halls, not houses.'), ['Walls '+w for w in WALL]),
 'Mine': (("Each is one piece of a mine under the ground, cut out like an open box and standing free on the paper, seen from above at an angle like a beautiful model: a rock floor and two back walls of rock meeting in a corner. Nothing in front, no roof, no daylight, no grass. The upper half of the rock is one large plain area of the step's own color, brown, green, blue, purple, so that the four are told apart at a glance; the ore, the machines and the things keep their natural colors.", 'These are pieces of a mine, not houses.'),
   ['Rock brown, like dug earth', 'Rock leaf green, with rough brown stone at its foot', 'Rock deep blue, cut smooth', 'Rock rich purple, sparkling'])}
POS = ['Top left', 'Top right', 'Bottom left', 'Bottom right']
slug = lambda b: re.sub('[^a-z]+', '-', b.lower()).strip('-'); low = lambda s: s[0].lower()+s[1:]
def room(b, t):
    if (b, t) in I.ROW: return f"{I.ROW[b, t]} {KIND[b][1][t-1] if b in KIND else 'Walls '+WALL[t-1]}."   # the icon's own row
    r = F.row(b, t, False)
    if b == 'Prison': return f"{', '.join(r['front'].split(', ')[:2]).capitalize()}. {'. '.join(r['big'].split(' ; '))}. Small things: {', '.join(x for x in r['things'].split(', ') if re.search('bucket|chain|lock|iron|tally|jug', x))}. {KIND[b][1][t-1]}."   # the whole room is the cell: its bars and gate are the table's front piece (point 3206; the designer: "check how we do the rooms")
    big = '. '.join(r['big'].split(' ; ')); small = [x for x in r['things'].split(', ') if x != 'none'][:3]; return f"{r['space']}. {big}."+(f" Small things: {', '.join(small)}." if small else '')+f" {KIND[b][1][t-1] if b in KIND else 'Walls '+WALL[t-1]}."
def prompt(b):
    shape, no = KIND[b][0] if b in KIND else BOX; call = slug(b).replace('-', ' '); rows = '\n'.join(f'{p}: {room(b, t)}' for p, t in zip(POS, (1, 2, 3, 4)))
    people = I.PEOPLE.get(b, 'No people, no flags or banners, no words, no letters, no numbers.')
    return f'''A sheet of four colour woodcuts by an old master, for the upgrade screen of a fantasy game whose whole interface looks like paper and ink: the same {call} at four steps of its growth, from humble to splendid. Square sheet, two rows of two, all the same size, with even gaps of bare cream paper between them.

The attached picture shows smithies made by the same hand: take only its style of drawing, its inks and its paper: bold carved dark brown lines, shadows cut as short strokes, four or five flat matte inks printed under the lines, rich but clear. {no}

{shape}

{rows}

The big things are large in the picture, easy to know when it is small. Nothing lies on the floor that is not named here. Each is plainly grander and richer than the one before. {people} Everything outside the four pictures is plain even cream paper, opaque.
'''
if __name__ == '__main__':
    for b in sys.argv[1:]: open(f'{H}/prompts/room-{slug(b)}.txt', 'w').write(prompt(b)); print('room-'+slug(b))
