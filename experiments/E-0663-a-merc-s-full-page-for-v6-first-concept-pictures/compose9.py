"""Round 12 (the designer: "it burns into ashes gradually and the ashes have the three colors"): the thrall's portrait crumbles into ash. Five crumbling edges (cut the portrait) and four drifts of loose flakes (one tinted in each colour). Black on white. Writes prompts/as-*.txt and jobs9.txt"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
B = 'A flat scan for a game artist, seen straight from the front, 16:9 landscape: crisp pure black shapes on a pure white sheet, nothing else. '
L = 'The attached picture shows only the layout: solid black at the left, empty white at the right. Do not copy its strokes. The left third of the sheet is solid black from the very top to the very bottom. From there to the right the black sheet burns away into ashes, gradually: '
R = ' It drifts to the right and a little upward, as on a light wind. The last quarter of the sheet at the right is empty white. Every flake is a small irregular, angular, slightly curled scrap of burnt paper with a crisp outline, no two alike; no round drops, no paint, no smoke, no haze.'
E = '\n\nEverything drawn is solid black, everything else is pure even white. No picture, no words.\n\nBackground: pure white, opaque.'
P = {
'as-e1': 'first thin cracks and small holes, then large flakes still almost touching each other, then smaller flakes with more and more white between them, at last only fine specks.',
'as-e2': 'its border is ragged with deep bays, out of which streams of flakes flow, large and close together at the border, smaller and rarer further out, down to fine dust.',
'as-e3': 'the sheet breaks along a net of cracks into angular pieces that slowly move apart, get smaller and turn, and end as scattered specks.',
'as-e4': 'uneven, some places crumble early and far, others stay whole for longer, so that the border swings far out and in; everywhere big flakes come first, then small ones, then dust.',
'as-e5': 'very fine and dense, thousands of small flakes, like a swarm that leaves the sheet, thick at the border and thinning evenly.',
}
D = 'The attached picture shows only the material, black on white. Do not copy its marks. Loose flakes of burnt paper and nothing solid: a crowd of flakes at the left edge that thins evenly toward the right and has ended before three quarters of the sheet; '
Q = {
'as-d1': 'mixed sizes, a few large curled scraps, many middle ones, much fine dust.',
'as-d2': 'mostly middle-sized angular flakes in long loose streams that rise gently to the right.',
'as-d3': 'mostly small flakes and fine dust, dense at the left, with a dozen larger scraps among them.',
'as-d4': 'large thin curled scraps, well apart from each other, with small flakes between them.',
}
J = []
for k, p in P.items(): open(f'prompts/{k}.txt', 'w').write(B + L + p + R + E); J.append(f'{k} raw/pics/st-edge.png\n')
for k, p in Q.items(): open(f'prompts/{k}.txt', 'w').write(B + D + p + R.replace(' The last quarter of the sheet at the right is empty white.', '') + E); J.append(f'{k} raw/pics/th-burn-a1.png\n')
open('jobs9.txt', 'w').writelines(J)
