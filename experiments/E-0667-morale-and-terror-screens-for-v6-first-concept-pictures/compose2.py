"""Round 2: the two drawings behind the paper screens, one black ink on white (docs/design/art-on-paper.md). Writes prompts/dr-*.txt and jobs2.txt"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
END = '''

The drawing reaches all four edges. Clear confident lines, open and airy: much of the sheet stays empty white between them, no large filled areas, no dense hatching.

The drawing is printed with one ink, pure black, on pure white: no grey, no shading, no colour.

No words, no letters, no signs, no frame. Background: pure white, opaque.'''
P = dict(tavern='A decoration for the background of a wide sheet of paper, 16:9 landscape, seen flat: a line drawing like a fine old woodcut, of a merry evening in a tavern. A long table runs across the lower part with mugs, bread and a roast; grown men and women of a mercenary company sit and stand along it, laughing, raising mugs, one plays a lute. Big barrels stand at the left, a wide hearth with a fire is at the right, hop vines and hanging lamps swing along the top edge in long elegant curves. The people are large and few, seven or eight, their faces clear and simple.' + END,
 yard='A decoration for the background of a wide sheet of paper, 16:9 landscape, seen flat: a line drawing like a fine old woodcut, of a prison yard. A high stone wall runs across the sheet with a watchtower at the right, an archer standing on it; in the wall a big barred gate. In the yard a few grown men and women in plain work clothes carry logs and break stones, upright and calm, large and few, five or six, their faces clear and simple; nobody is hurt. Heavy iron chains of big links hang along the top edge in long curves, ravens sit on them, thorn branches grow in from the lower corners.' + END)
for k, t in P.items(): open(f'prompts/dr-{k}.txt', 'w').write(t)
open('jobs2.txt', 'w').writelines(f'dr-{k}\n' for k in P)
