"""Round 12: the whole top bar drawn by the AI as concept art, made pretty, with the Terror screen's tug of war (E-0667 band.png) for Control against Defiance -> prompts/bar-p.txt, bar-q.txt, raw/pics/plan-bar-p.png; run-concept3.sh"""
from PIL import Image, ImageDraw
im = Image.new('RGB', (1536, 1024), 'white'); d = ImageDraw.Draw(im)
for y in (240, 640): d.rectangle((0, y, 1535, y + 95), fill=(240, 228, 200)); d.rectangle((0, y + 92, 1535, y + 95), fill=(60, 42, 28))
im.save('raw/pics/plan-bar-p.png')
T = """The top bar of a beautiful fantasy company game's screen, drawn large, 3:2 landscape on a pure white ground. The bar is very long and slim, so it is shown cut into two halves: the upper strip is its LEFT HALF, the lower strip is its RIGHT HALF, which continues it.

The first attached picture is the plan: two strips from the left edge of the picture to its right edge, each 96 pixels high in a picture of 1536 x 1024. Keep exactly this height; everything stays inside the strips. The second attached picture is an earlier drawing of this bar: keep its hand, its warm paper and its big colour woodcut icons, each with its own silhouette and colour. The third attached picture is a tug of war from another screen of the same game: draw it again, small and simple, inside this bar.

{look}

It must be PRETTY, the handsome crafted header of a finished game, and read at one glance: big dark old-style digits, all of one height, half the strip's height; the week's change right after its number in smaller green or red digits; nothing gets smaller toward the end; clear room between the groups. No frames or plates round single things, no gauges. Matte printed inks, no glow, no gloss.

LEFT HALF, from left to right:
- an autumn maple leaf, "Week 14"
- a purple shield with a white "3"; a gold coin, "1,240"; a purple gem, "46", small green "+6"
- a yellow smiling sun face, "7.5", small green "+0.3"; two small people side by side, "16/18"
RIGHT HALF, from left to right:
- an iron chain, "5.6", small red "-0.2"; a small barred cage, simple and bold, "3/4"
- the tug of war, the widest thing of the bar: "12" at its left end, then three grown guards in leather and steel leaning back and pulling one long thick chain to the left, a round iron ring at the chain's middle standing a little toward the guards' side, then four grown men and women in plain work clothes leaning back and pulling to the right, then "9" at its right end; the figures are nearly as high as the strip, few lines, bold flat colours
- in red ink: crossed swords, "2 weeks"; a bandage, "2"; a sad face, "1"
- a small gear
- at the very right end one big carved red button that fills the strip from its top edge to its bottom edge and runs to the picture's right edge, with "End Week" in large cream letters

All words and numbers exactly as given, each once; no other text. Background around the strips: pure white, opaque."""
L = dict(p="THE LOOK: one long sheet of warm cream paper with a fine printed ornament line along its lower edge, thin dark lines with a small carved leaf in them between the groups. The rest of the paper is plain and calm, so that the icons and the tug of war shine.",
 q="THE LOOK: one long colour woodcut frieze. The things stand on one printed ground line that runs along the whole bar, as if they were set out along a road, and very faintly behind them, in the paper's own slightly darker tone, runs a low printed landscape of hills, fir trees and small towers. The landscape stays so pale that every digit is as clear as on plain paper.")
for k, v in L.items(): open(f'prompts/bar-{k}.txt', 'w').write(T.format(look=v))
