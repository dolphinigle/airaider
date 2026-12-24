# Round 33, small faults mended: the finished picture goes back in and only the named spots change; patch33.py then lays only those spots over the first drawing
W = 'Edit the attached picture, a finished 16:9 game screen. Everything stays exactly as it is, every person, cloak, light, plate and word in the same place; change only this:\n\n'
E = '\n\nThe new parts are painted just like their neighbours, the same size and finish. No other change. No new text.'
B = 'Over the heads of the five covered people in the back row hover small rows of gold five-pointed stars. From the left the rows have exactly: three stars, two stars, two stars, two stars, one star. {} Each row is centred over its person\'s hood, whole, nothing in front of it.'
P = {'before': B.format('The first now has four: take one away. The third, over the white fur hood, now has three: take one away.'),
 'opened': B.format('The first now has two: add one. The third, over the white fur hood, now has three: take one away.'),
 'sum-stand': '1. Vashti, the dragonkin woman in the front row, the third from the left, has a green outline of light and a green pool of light on the floor: both become clear blue, exactly the blue of Renji\'s beside her.\n2. On the plate of Silvan, the wolf man at the far right, the small skill icon becomes a black hooded thief\'s mask over two crossed daggers.'}
import os
H = os.path.dirname(os.path.abspath(__file__))
for k, t in P.items(): open(f'{H}/prompts/c33-{k}-b.txt', 'w').write(W + t + E + '\n')
open(H + '/jobs33b.txt', 'w').write(''.join(f'c33-{k}-b raw/pics/c33-{k}.png\n' for k in P))
