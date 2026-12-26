"""The building icons (FT-136): one sheet a building, its six tiers as small islands, in the words of the accepted ones (E-0675 tu-smithy-1, E-0678 tu-tavern). What stands in each tier: E-0648 tiers.txt; materials: place-art.md "The six tiers". python3 islands.py -> prompts/tu-<id>.txt, jobs.txt"""
import re, glob
T = open(glob.glob('../E-0648-*/tiers.txt')[0]).read(); F, S = [glob.glob(p)[0] for p in ('../E-0675-*/raw/pics/tu-c-2.png', '../E-0675-*/raw/pics/tu-smithy-1.png')]
HOUSE = 'a building whose front wall is left open, so that the room inside is seen large and clear under its roof, with a little of its yard'
# id: name in tiers.txt, what it is called, what is seen, what it grows from and to, the noun of each tier's material line, style reference
B = {
 'quarry': ('Quarry', 'quarry and mine', 'a rocky hill whose side is cut open, so that the tunnel and the work inside are seen large and clear, with a little of the ground on top', 'one short tunnel to a deep mine of treasures', 'hill', F),
 'pasture': ('Pasture', 'pasture', 'a barn with its front left open beside its small fenced meadow, the animals seen large and clear', 'one log barn to an enchanted ranch', 'barn', F),
 'cookhouse': ('Cookhouse', 'kitchen', HOUSE, 'one cooking shed to a tall palace kitchen', 'cookhouse', S),
 'woodshop': ('Woodshop', 'carpenter\'s workshop', HOUSE, 'one plank shed to a tall palace of crafts', 'workshop', S),
 'alchemy': ('Alchemy Lab', 'alchemy laboratory', HOUSE, 'one plank shed to a tall palace of wonders', 'laboratory', S),
 'library': ('Reading Room', 'library', HOUSE, 'one cabin of books to a tall palace of learning', 'library', S),
 'garden': ('Garden', 'garden', 'an open garden with its beds and paths, seen large and clear, with a glass house standing at its back', 'a few herb beds to an enchanted park', 'garden with a glass house', F),
 'dormitory': ('Dormitory', 'dormitory, where the company\'s soldiers sleep', HOUSE, 'one bunk cabin to a tall palace of rest', 'dormitory', S),
 'torture': ('Torture Room', 'torture room of a dark castle', 'a squat dungeon tower whose front wall is left open, so that the grim empty room inside is seen large and clear', 'one dirt cellar under a shed to a tall palace of nightmares', 'dungeon', S),
 'arena': ('Arena', 'arena', 'a round fighting ring open to the sky, its near side low, so that the empty sand is seen large and clear', 'one fenced ring to a towering colosseum', 'arena', F)}
MAT = ['a small, humble {} of logs and planks', 'a sturdy {} of rough brown stone and timber with red clay tiles', 'a proud {} of neat grey stone blocks and dark slate', 'a splendid {} of whitish brick, dark polished hardwood and blue slate', 'a royal {} of white marble and gold', 'a legendary {} of pale stone with emerald-green marble and pale blue silver']
POS = ['Top left', 'Top middle', 'Top right', 'Bottom left', 'Bottom middle', 'Bottom right']
for i, (n, call, see, grow, noun, ref) in B.items():
    m = re.search(rf'^1 {n} \|.*(?:\n[2-6] .*){{5}}', T, re.M)[0].split('\n'); L = [x.split('|')[1].strip() for x in m]; kind = 'hill, its props and buildings' if i == 'quarry' else noun
    rows = '\n'.join(f'{p}: {M.format(kind)}. {t}' for p, M, t in zip(POS, MAT, L))
    a = 'farm' if ref is F else 'smithy'
    open(f'prompts/tu-{i}.txt', 'w').write(f'''The same {call}, at six steps of its growth, from {grow}: six pictures for the upgrade screen of a fantasy game whose whole interface looks like paper and ink. 3:2 landscape sheet, two rows of three, all six exactly the same size with even gaps of bare paper between them. Each is a colour woodcut by an old master: bold carved dark brown lines, shadows cut as short strokes, four or five flat matte inks printed under the lines, rich but clear. All six are made by the same hand, and each is plainly grander, larger and richer than the one before.

Each is the whole place as one small island of land cut out and standing free on the paper with no frame, seen from above at an angle like a beautiful model: {see}.

The attached picture is a {a} made the same way: take its style of drawing, its inks and its paper, and the way each island stands.

{rows}

Each picture has two or three large things, easy to know at a glance when the picture is small. No people, no words, no letters, no numbers. Everything outside the six pictures is plain even cream paper, opaque.
''')
open('jobs.txt', 'w').write(''.join(f'tu-{i} {b[5]}\n' for i, b in B.items()))
