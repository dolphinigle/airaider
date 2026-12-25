"""Round 9 (point 2428): many splotches. For each kind a pattern of its own (merc: broad brush strokes; thrall: stiff scraped bars; captive: splatter and blots): four edges and four sheets of small marks. Black on white, tinted by the page. Writes prompts/sp-*.txt and jobs6.txt"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
B = 'A flat scan of paint work for a game artist, seen straight from above, 16:9 landscape: pure black gouache on a pure white sheet, nothing else. '
L = 'The attached picture shows only the layout: solid black at the left, empty white at the right. Do not copy its strokes. '
E = '\n\nEverything painted is black and grey, everything unpainted is pure even white. No picture, no words.\n\nBackground: pure white, opaque.'
EDGE = 'The left part of the sheet, from the left edge to the middle of the sheet, is solid black from the very top to the very bottom, without any gap. '; EM = ' The whole right half of the sheet is empty white.'
MARK = ' Each mark stands alone with much white around it; the marks lie scattered over the whole sheet, and four fifths of the sheet stay empty white.'
P = {
'm-e1': EDGE + 'Its right side ends in four very broad flat-brush strokes, one under another, each about a quarter of the sheet high, pulled out to the right by different lengths, with fine bristle lines and dry broken tips.' + EM,
'm-e2': EDGE + 'Its right side ends in seven broad brush strokes that all slant upward to the right, like tall grass in wind, overlapping, of different lengths, with visible bristle lines and tapering dry tips.' + EM,
'm-e3': EDGE + 'Its right side ends in round, curling strokes of a big soft round brush, five wide curves that turn back on themselves like waves, wet and smooth, with a few dry streaks at the ends.' + EM,
'm-a1': 'Seven quick confident dabs of a broad flat brush, each short, with visible bristle lines and a dry tail, of different sizes and directions.' + MARK,
'm-a2': 'Four slim sweeping brush strokes, each a single light curved flick that thins into dry bristle lines, and a few small round drops beside them.' + MARK,
'm-a3': 'Six small comma-shaped strokes of a soft round brush, thick at one end and tapering at the other, and three tiny dots.' + MARK,
'm-a4': 'Three crossed pairs of short dry-brush strokes, thin and scratchy, and five little round drops.' + MARK,
't-e1': EDGE + 'Its right side ends in eleven stiff straight horizontal bars, one under another, scraped with a flat palette knife: each bar has a blunt square end, straight parallel sides and thin scraped lines along it, and they end at different lengths like uneven planks.' + EM,
't-e2': EDGE + 'Its right side is dragged out with a wide hard rubber blade: long straight horizontal scrape lines, very thin and exactly parallel, dense near the black and sparse further out, with a few blunt square patches among them.' + EM,
't-e3': EDGE + 'Its right side ends in broad straight charcoal bars, rubbed with the flat side of the stick, slanted all at the same steep angle, side by side, grainy, with blunt ends of different lengths.' + EM,
't-e4': EDGE + 'Its right side ends in a rough stack of square blocks printed with a worn dry roller: hard corners, straight sides, the paint patchy and speckled inside each block.' + EM,
't-a1': 'Five short stiff horizontal bars scraped with a flat palette knife, blunt square ends, thin scraped lines along each.' + MARK,
't-a2': 'Six groups of four short straight charcoal lines, parallel and evenly spaced, hard and grainy.' + MARK,
't-a3': 'Five worn rectangular patches printed with a dry roller, hard corners, speckled and patchy inside, of different sizes.' + MARK,
't-a4': 'Four long very thin straight scrape lines, all horizontal, and four small square patches beside them.' + MARK,
'c-e1': EDGE + 'Its right side bursts into a rough splash of thrown ink: ragged pointed splinters of ink, round drops of many sizes that get smaller and rarer further out.' + EM,
'c-e2': EDGE + 'Its right side ends in big soft round blots of spilled ink that run into one another, with smooth lobed outlines like puddles, a few loose round blots just past them.' + EM,
'c-e3': EDGE + 'Its right side is smeared outward with a dirty rag: uneven cloudy smudges with a coarse cloth weave pressed into them, ragged and patchy.' + EM,
'c-e4': EDGE + 'Its right side is torn and crackled like old dried tar: a jagged broken outline, fine cracks, small loose flakes just past it.' + EM,
# after the first look: the rag smear (c-e3) was muddy, the thralls too alike
'm-e4': EDGE + 'Its right side ends in one row of large loose crossing brush strokes, some going up to the right and some down to the right, like an open fan, crisp, with visible bristle lines and dry tips.' + EM,
't-e5': EDGE + 'Its right side ends in five very large solid sawteeth, sharp straight-sided triangles pointing right, cut as if with a stencil, of different lengths, with thin scraped lines inside them.' + EM,
't-e6': EDGE + 'Its right side opens into a coarse lattice: thick straight strips crossing at right angles like the bars of an iron grille, crisp edges, blunt broken ends of different lengths.' + EM,
'c-e5': EDGE + 'Its right side ends in long thin flicked lines of ink, thrown outward in a fan from the black, each ending in a small round drop, crisp and sharp, solid black.' + EM,
'c-e6': EDGE + 'Its right side is eaten away by many round holes of all sizes, like foam or moth-eaten cloth, crisp round white holes near the edge and round black islands further out.' + EM,
'c-a1': 'Five ink splashes, each a small round blot with thin splinters and tiny drops around it, of different sizes.' + MARK,
'c-a2': 'A fine spray of small round ink drops in three loose clouds, and two larger smooth blots.' + MARK,
'c-a3': 'Five patchy smudges rubbed with a coarse rag, the cloth weave visible in them.' + MARK,
'c-a4': 'Three ring-shaped stains left by the wet foot of a round cup, uneven and broken, and four small blots.' + MARK,
}
for k, p in P.items(): open(f'prompts/sp-{k}.txt', 'w').write(B + (L if '-e' in k else 'The attached picture shows only the material, black paint on white. Do not copy its marks. ') + p + E)
open('jobs6.txt', 'w').write(''.join(f'sp-{k} raw/pics/st-{"edge" if "-e" in k else "three"}.png\n' for k in P)); print(len(P))
