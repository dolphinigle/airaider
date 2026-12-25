"""The AI painter's brief (FT-120), third try. A screenshot as reference pulled the game's sprites into the painting; so the painter gets only the fort's plan drawn by code (raw/refs/sec-8.png) and its rooms in words, floor by floor: the game can make both from any fort. Writes prompts/a8d..f.txt, s8 with the same rooms, jobs7.txt"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
ROWS = '''Fourth floor, 2 rooms: an armoury, a small observatory with a brass telescope.
Third floor, 6 rooms: a dormitory with bunks, a library, a map room with a great table, an alchemy lab, a tailor's room with a loom, a guest bedroom.
Second floor, 9 rooms: a dormitory with bunks, a kitchen with a hearth, a mess hall with long tables, a second mess hall, a trophy room, an infirmary with beds, a study with a desk, a music room, a laundry.
Ground floor, 10 rooms with the open Gate passage in the middle: a stable, a smithy with a glowing forge, a workshop with a bench, a carpenter's room, a storeroom with sacks, then the Gate, then a tavern, a training room with straw dummies, a tannery, a potter's room, a barn with hay.
First cellar row, 7 rooms: a prison with iron bars, a coal store, a wine cellar, a brewery with vats, a food cellar, a bathhouse, a mine face with ore.
Second cellar row, 4 rooms: a treasure vault, a crypt, a potion store, a root cellar.'''
A = '''A realistic oil painting of a mercenary company's stone fort, made for its own great hall by a master painter of the nineteenth century. The attached picture is only the plan of the fort in vertical cross-section: pale boxes are rooms, brown-grey bands the cut floors and walls, dark red triangles the thin cut roofs with an open attic in each, blue is sky, green the grass line, brown the solid earth. Keep every floor, wall, room and roof where the plan has it; nothing of the plan's flat colours stays.

The painting is a true cross-section, as if one straight vertical saw cut had gone through the whole house and the hill it stands on, and the near half had been taken away. We look level and straight at the cut. Every room is a deep, full, open box with floor, back wall and ceiling beams; the cut floors and walls are solid grey stone and oak, straight and unbroken, each carried by the one below, down to the foundations. The roofs of blue-grey slate are cut as well, so that we look into the attics between the rafters. The cellars are dug into dark, solid soil with stones and roots, cut by the same line. No gable wall, front wall, arch or tower stands before the cut.

The rooms, each from left to right, a solid wall between every two:
''' + ROWS + '''

Everything is painted from life: worn stone, oak, iron, slate, straw and cloth with real weight, soft edges, true light falling from the lamps, hearths and windows and fading into shadow, deep dim corners, air and distance in the land behind. The people are ordinary grown men and women of every age, painted as real people with natural heads, bodies and hands, in full plain working clothes, small in their rooms, and busy: they carry, cook, hammer, mend, laugh, sleep. Muted, natural earth colours. '''
E = ''' Thick, visible brushstrokes, canvas grain. No outlines, no cartoon or game look. No words, no letters, no numbers, no signs, no signature, no picture frame. Flags are plain. No cross shapes.

Background: opaque, painted to every edge.'''
T = {'a8d': 'Autumn, late golden light under dark clouds, a cart coming up the road; a great oak at the far left, a stream at the far right, forest hills behind.',
 'a8e': 'Night after a storm: hearths and candles glow out of the rooms against a deep blue sky, the wet grass shines, a few torches wait at the gate; a great oak at the far left, a stream at the far right, forest hills behind.',
 'a8f': 'A quiet snowy winter morning, pale sun through mist, smoke from the chimneys, the rooms warm inside; a great bare oak at the far left, a frozen stream at the far right, forest hills behind.'}
for k, t in T.items(): open(f'prompts/{k}.txt', 'w').write(A + t + E)
open('jobs7.txt', 'w').write(''.join(f'{k} raw/refs/sec-8.png\n' for k in T) + 's8 raw/refs/sec-8.png raw/refs/look-T3x.jpg\n')
p = open('prompts/s8.txt').read(); a = p.index('The other rooms are the company'); b = p.index(' small people, grown'); b = p.rindex('. ', a, b) + 2; c = p.index('In the earth:'); d = p.index('Around it a believable')
open('prompts/s8.txt', 'w').write(p[:a] + 'The rooms, each from left to right:\n' + ROWS + '\n' + p[b:c] + p[d:])
