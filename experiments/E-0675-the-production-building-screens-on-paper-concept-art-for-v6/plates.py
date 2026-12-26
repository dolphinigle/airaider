"""Round 2: blank papers for the shared building frame (workers at the bottom) and one woodcut -> prompts/pl-*.txt, wc-farm.txt, raw/refs/t-*.png (the sheets' places)"""
import os
from PIL import Image, ImageDraw
os.chdir(os.path.dirname(os.path.abspath(__file__)))
T = {'main': [(1218, 72, 690, 996), (12, 756, 1192, 312), (30, 92, 372, 196)], 'emb': [(12, 72, 520, 996), (546, 592, 884, 476), (1444, 72, 464, 996)]}
for k, R in T.items():
    im = Image.new('RGB', (1920, 1080), 'black'); d = ImageDraw.Draw(im)
    for x, y, w, h in R: d.rectangle((x + 6, y + 6, x + w - 7, y + h - 7), fill=(243, 226, 196))
    im.save(f'raw/refs/t-{k}.png')
    open(f'prompts/pl-{k}.txt', 'w').write("""Three blank sheets of thick handmade paper lying flat on a pure black ground, seen straight from above, 16:9 landscape.

The first attached picture is the plan: each of its three light rectangles becomes one sheet of paper, in exactly the same place and of exactly the same width and height, straight and level. The second attached picture is a screen of a game whose papers these are: take from it only how the paper is made.

Each sheet: matte, warm light cream paper with fine visible fibres, small flecks and a gentle natural unevenness, light in its middle, a shade warmer toward its edges. The edges are deckled, soft and slightly wavy with a few loose fibres, with a narrow rim only a little darker than the sheet; the corners are a little worn. The three sheets differ slightly in tone: ivory, straw, warm sand. The paper is finely detailed and sharp.

The sheets are completely empty: nothing is printed, written or drawn on them, and nothing lies on them. Even soft light from above, without shadows on the ground.

Background: pure black, opaque.""")
open('prompts/wc-farm.txt', 'w').write("""A decoration for the background of a sheet of paper, 3:2 landscape, seen flat: a line drawing like a fine old woodcut. A strong ox draws a wooden plough across a field, long furrows behind it, a farmer's log lean-to and a scarecrow farther back. Around the edges grow wheat ears, turnip leaves and pea vines.

The ox is large and shown whole, toward the right of the sheet; the things beside it are large and simple. The plants grow along the right edge and the bottom edge and up into the upper left corner, in long elegant curves; the drawing reaches all four edges.

Clear confident lines, open and airy. Much of the sheet stays empty white, no large filled areas.

The drawing is printed with one ink, pure black, on pure white: no grey, no colour.

No words, no letters, no frame. Background: pure white, opaque.""")
W = '../../docs/img/concept-art/screens/week-1-merc-company.jpg'
open('jobs2.txt', 'w').write(f'pl-main-1 raw/refs/t-main.png {W}\npl-main-2 raw/refs/t-main.png {W}\nwc-farm ../../docs/img/concept-art/paper/woodcut-the-measure.jpg\n')
for n in (1, 2): open(f'prompts/pl-main-{n}.txt', 'w').write(open('prompts/pl-main.txt').read())
