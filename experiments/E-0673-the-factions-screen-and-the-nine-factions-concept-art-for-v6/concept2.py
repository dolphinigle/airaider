"""Round 8: bar C slimmed, after Stellaris' top bar; the nine's column without boxes -> prompts/bar-<d|e>.txt, col-<d|e>.txt; run-concept2.sh"""
BAR = """The top bar of a fantasy company game's screen, drawn large, 3:2 landscape on a pure white ground. The bar is very long and very slim, so it is shown cut into two halves: the upper strip is its LEFT HALF, the lower strip is its RIGHT HALF, which continues it.

The first attached picture is the exact plan: each strip runs from the left edge of the picture to its right edge and is exactly as slim as there, 86 pixels high in a picture of 1536 x 1024. Keep this height. The second attached picture is an earlier drawing of this bar: keep its hand, its paper, its inks and its large woodcut icons, but this new one is much slimmer, calmer and has far fewer things.

One sheet of plain warm cream paper, cut straight, with one thin dark printed line along its lower edge. Everything is printed straight onto the paper: NO boxes, NO plates, NO frames, NO labels around anything, and no gauges. It reads like the resource bar of a grand strategy game: a small strong colour woodcut icon, its number close to its right in big dark old-style digits, and close after that this week's change in smaller green or red digits. All icons have one height, three quarters of the strip's height, and stay fully inside the strip; all big digits have one height, half the strip's height, from the first to the last; nothing gets smaller toward the end. The things of one group stand close together; between two groups is a wide empty gap.

{what}

All words and numbers exactly as given, each once; no other text. Matte inks, no glow, no gloss, no bevel, no shadow. Background: pure white, opaque."""
D = """LEFT HALF, from left to right:
- at the far left end a purple shield with a big white "3" hangs from the top edge and reaches below the bar, as in the plan, like a flag
- first group: a gold coin, "1,240", small green "+85"; then a purple gem, "46", small green "+6"
- wide gap
- second group: a yellow smiling face, "7.5", small green "+0.3"; then two small people side by side, "16/18"
- the rest of the strip is empty paper
- under the strip near its right end hang three small round red seals in a row, as in the plan, each with one cream sign and a small cream number: crossed swords "2", a bandage "2", a sad face "1"
RIGHT HALF, from left to right:
- third group, at its left: an iron chain, "5.6", small red "-0.2"; then a grey round shield, "12/9"
- a long stretch of empty paper
- at the right end: an autumn maple leaf with "Week 14"; then a red carved button "End Week" with cream words, a little lower than the strip; then a small gear"""
E = """LEFT HALF, from left to right:
- an autumn maple leaf with "Week 14"
- wide gap
- first group: a purple shield with a white "3"; a gold coin, "1,240", small green "+85"; then a purple gem, "46", small green "+6"
- wide gap
- second group: a yellow smiling face, "7.5", small green "+0.3"; then two small people side by side, "16/18"
RIGHT HALF, from left to right:
- third group, at its left: an iron chain, "5.6", small red "-0.2"; then a grey round shield, "12/9"
- wide gap
- fourth group, in red ink: crossed swords with "2 weeks"; a bandage with "2"; a sad face with "1"
- a stretch of empty paper
- at the right end: a red carved button "End Week" with cream words, a little lower than the strip; then a small gear"""
for k, v in dict(d=D, e=E).items(): open(f'prompts/bar-{k}.txt', 'w').write(BAR.format(what=v))
COL = open('prompts/col-b.txt').read(); i = COL.index('THE LOOK: '); j = COL.index('\n\nEach people has its mark'); tail = COL[j:]
L = dict(d="""one slim upright strip of plain warm cream paper, cut straight, with one thin dark printed line along its right edge. The nine marks are printed straight onto the paper, large, each in its own colour and with its own silhouette, one under another with even gaps. NO boxes, NO plates, NO rings, NO tags, NO frames and no ornaments anywhere. The digits are printed straight on too: strong dark old-style digits that overlap the mark's upper right, and smaller green or red ones that overlap its lower right, each digit with a thin cream outline so that it stays clear on the mark. The opened line is the same plain paper reaching out to the right, with only a thin dark line around its outside.""",
 e="""one slim upright strip of dark walnut wood, printed flat and quiet, with one thin cream line along its right edge. The nine marks are carved straight into it, large, in cream and their own colour, one under another with even gaps. NO boxes, NO plates, NO rings, NO tags, NO frames and no ornaments anywhere. The digits are printed straight on too: strong cream old-style digits that overlap the mark's upper right, and smaller light green or light red ones that overlap its lower right, each digit with a thin dark outline so that it stays clear on the mark. The opened line is plain cream paper reaching out to the right from the wood, with only a thin dark line around its outside, its words and digits dark.""")
for k, v in L.items(): open(f'prompts/col-{k}.txt', 'w').write(COL[:i] + 'THE LOOK: ' + v + tail)
