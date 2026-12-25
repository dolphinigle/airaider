"""Round 13 (the designer on the ashes: "its bad. how about whip marks ... whip marks, chains, etc?"): the thrall's marks, four ideas, for each two edges (cut the portrait) and two sheets of loose marks (tinted). Tall sheets, so that one drawing fills the page's whole height unsqueezed. Black on white. Writes prompts/wm-*.txt and jobs10.txt"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
B = 'A flat scan of ink work for a game artist, seen straight from the front, 9:16 portrait, a tall sheet: crisp pure black on pure white, bold, beautiful and confident, made by a master of ink. '
L = 'The left half of the sheet is solid black from the very top to the very bottom, without any gap. At its right side, '
D = 'Loose marks and nothing solid, spread over the whole height of the sheet, most of them in its left two thirds, the right quarter nearly empty: '
E = '\n\nEverything drawn is solid black with a little dry grain, everything else is pure even white. No figure, no picture, no words. The attached picture shows only the material, black on white; do not copy its shapes.\n\nBackground: pure white, opaque.'
P = {
'whip-e1': L + 'the black is torn open by long whip lashes: eight or nine long, slim, curved slashes that cross the edge at a slant, start in the black and shoot out to the right, thick in the middle and hair-fine at the end, each with a fine spray of tiny drops along one side.',
'whip-e2': L + 'the edge is a row of fast curved lash strokes of very different lengths, all swung from the upper right to the lower left as by one arm, some crossing, with white slashes cut back into the black between them.',
'whip-d1': D + 'nine long whip lashes, each one single fast curved stroke across the sheet at a slant, thick in the middle, tapering to a hair at both ends, a few crossing each other, with a fine spray of tiny drops along them.',
'whip-d2': D + 'six long whip lashes in pairs side by side, sweeping in wide arcs, broken here and there where the lash jumped, with dry bristle grain and a few drops.',
'chain-e1': L + 'heavy iron chains hang out of the black: five or six chains with big clear oval links that leave the edge at different heights, sag in loose curves to the right and return into the black or end in an open link. Every link is a clean silhouette with its hole white.',
'chain-e2': L + 'the edge itself is one thick chain that runs from the top to the bottom in slow curves, big clear oval links, their holes white, and three thinner chains swing out from it to the right.',
'chain-d1': D + 'three long chains printed in ink, running down the sheet from top to bottom in loose curves, big clear oval links with white holes, the print a little worn and broken in places.',
'chain-d2': D + 'two chains crossing the sheet at a slant, one with thick links, one with thin links, and one short broken end with an open link, printed in ink, a little worn.',
'rope-e1': L + 'frayed ropes come out of the black: six thick twisted ropes that leave the edge at different heights, bend to the right and end in loose frayed strands, the twist shown by white lines.',
'rope-e2': L + 'one thick twisted rope is wound along the edge from top to bottom, its twist shown by white lines, with two knots and several loose frayed ends that hang out to the right.',
'rope-d1': D + 'three long twisted ropes printed in ink running down the sheet in loose curves, the twist shown by white lines, one with a big knot, one with a frayed end.',
'rope-d2': D + 'loose frayed rope ends and single curling strands, and one long rope at a slant, printed in ink.',
'tally-e1': L + 'the black is scratched open by a nail as on a cell wall: groups of upright scratches with one slanting scratch across them, the way days are counted, cut white into the black near the edge and black on the white just past it, uneven, by hand; the edge itself is rough and chipped like old plaster.',
'tally-e2': L + 'the edge is rough and chipped like an old plaster wall, with long nail scratches running out of it to the right, and three groups of counted days, four upright scratches crossed by a fifth.',
'tally-d1': D + 'counted days scratched with a nail: eleven groups of four upright strokes crossed by a fifth, of different sizes, uneven, thin and hard, in loose rows.',
'tally-d2': D + 'counted days scratched with a nail: a few large groups of four upright strokes crossed by a fifth, some begun and not finished, and a few long stray scratches.',
# after the second look: three full sheets over each other read as one wash. One mark, one colour: single chains, and lashes that never touch
'chain-s1': 'ONE single chain and nothing else, running down the whole sheet from the top edge to the bottom edge, in the middle third of the sheet, in one loose slow S-curve: about sixteen big heavy oval links, each clearly hooked into the next, seen turn by turn from the front and from the side, clean silhouettes with white holes, like a bold linocut print.',
'chain-s2': 'ONE single chain and nothing else, running down the whole sheet from the top edge to the bottom edge, in the middle third of the sheet, hanging almost straight with one slack loop in its lower half: about eighteen big oval links, each clearly hooked into the next, seen turn by turn from the front and from the side, clean silhouettes with white holes, like a bold linocut print.',
'chain-s3': 'ONE single chain and nothing else, running down the whole sheet from the top edge to the bottom edge, in the middle third of the sheet, broken in the middle: the upper part ends in one bent, torn-open link, the lower part begins a little below it and curves away to the left; about fourteen big oval links, clean silhouettes with white holes, like a bold linocut print.',
'whip-d3': 'Seven separate whip lashes and nothing else, one below another over the whole height of the sheet, none touching another, wide white between them: each one long, slim, fast, curved stroke at a slant from the upper right to the lower left, sharp as a cut, thick in the middle and hair-fine at both ends, with a few tiny drops beside it.',
}
for k, p in P.items(): open(f'prompts/wm-{k}.txt', 'w').write(B + p + E)
open('jobs10.txt', 'w').writelines(f'wm-{k} raw/pics/{"st-one" if "whip" in k else "th-burn-a1"}.png\n' for k in P)
