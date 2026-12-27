"""The far forest with a short prompt (round 18): python3 short.py  -> raw/earth/bl-taiga-short.png (two flat shapes only) and prompts bl-taiga-shortP{1,2} (with the plan), shortW{1,2} (words only)"""
import numpy as np, strips as S, forest as F, blocks_plan as B; from PIL import Image; from scipy import ndimage as N
top = F.outline(); shore = 286+F.roll(90, 3, 1); low = 296+F.roll(90, 5, 3); im = np.full((724, 2172, 3), B.MAG, 'uint8'); im[(F.Y >= top) & (F.Y < low)] = (24, 62, 78); im[(F.Y >= shore) & (F.Y < low)] = (120, 160, 80); Image.fromarray(im).save(f'{S.H}/raw/earth/bl-taiga-short.png')
WHAT = 'A distant spruce forest on the far shore of a northern lake. It is a background layer of a side-on fantasy game, seen small, far behind the trees and the fort in front.'
LOOK = 'Calm and simple, so it reads as one beautiful deep blue-green forest from afar, with soft summer sunlight on some of the crowns. Japanese mobile RPG anime background art, smooth digital colouring, hard-edged cel shadows.'
P = f"""{WHAT}

The attached plan gives its outline: forest inside the dark shape, a low grassy shore inside the green one. The flat magenta (#FF00FF) stays empty.

{LOOK}
"""
W = f"""{WHAT}

A very wide strip, three times as wide as high. The forest and its low grassy shore run level from the left edge to the right edge as one narrow band, about a sixth of the picture's height, across the middle. Above and below it only flat magenta, #FF00FF: no sky, no water.

{LOOK}
"""
[open(f'{S.H}/prompts/bl-taiga-short{k}{v}.txt', 'w').write(t) for k, t in (('P', P), ('W', W)) for v in '12']; print(len(P.split()), len(W.split()), 'words')
