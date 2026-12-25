"""The drawings behind the paper screens, one black ink on white, in the words of E-0667's compose2.py. Writes prompts/dr-*.txt and jobs.txt"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
END = '''

The drawing reaches all four edges. Clear confident lines, open and airy: much of the sheet stays empty white between them, no large filled areas, no dense hatching.

The drawing is printed with one ink, pure black, on pure white: no grey, no shading, no colour.

No words, no letters, no signs, no frame. Background: pure white, opaque.'''
P = dict(week='A decoration for the background of a wide sheet of paper, 16:9 landscape, seen flat: a line drawing like a fine old woodcut, of an evening at the end of a working week at a hill fort. At the right a stone fort with round towers and lit windows stands on a hill; a road winds down from its open gate across the whole sheet. On the road, at the lower left and in the middle, grown men and women of a mercenary company walk home, large and few, six or seven: two carry a deer on a pole, one leads a horse with a cart of sacks and barrels, one carries a long spear over the shoulder, two talk. Their faces are clear and simple. The low sun with long rays and long curling clouds fill the top edge, a few birds fly home, tall grass and ears of wheat grow in from the lower edge.' + END,
 goods='A decoration for the background of a sheet of paper, 1:1 square, seen flat: a line drawing like a fine old woodcut, of the storehouse of a fort. Thick wooden beams run along the top edge with hams, bunches of herbs and coils of rope hanging from them; tall shelves with jars, folded cloth and boxes stand at the left; barrels, full sacks and crates are stacked along the lower edge; a grown man and a grown woman in work clothes, large, carry a chest between them at the right, their faces clear and simple; a cat sleeps on a sack.' + END)
for k, t in P.items(): open(f'prompts/dr-{k}.txt', 'w').write(t)
open('jobs.txt', 'w').writelines(f'dr-{k}\n' for k in P)
