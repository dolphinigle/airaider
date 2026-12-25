"""The drawings behind the paper screens, one black ink on white, in the words of E-0667's compose2.py. Writes prompts/dr-*.txt and jobs.txt"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
END = '''

The drawing reaches all four edges. Clear confident lines, open and airy: much of the sheet stays empty white between them, no large filled areas, no dense hatching.

The drawing is printed with one ink, pure black, on pure white: no grey, no shading, no colour.

No words, no letters, no signs, no frame. Background: pure white, opaque.'''
P = dict(week='A decoration for the background of a wide sheet of paper, 16:9 landscape, seen flat: a line drawing like a fine old woodcut, of an evening at the end of a working week at a hill fort. At the right a stone fort with round towers and lit windows stands on a hill; a road winds down from its open gate across the whole sheet. On the road, at the lower left and in the middle, grown men and women of a mercenary company walk home, large and few, six or seven: two carry a deer on a pole, one leads a horse with a cart of sacks and barrels, one carries a long spear over the shoulder, two talk. Their faces are clear and simple. The low sun with long rays and long curling clouds fill the top edge, a few birds fly home, tall grass and ears of wheat grow in from the lower edge.' + END,
 goods='A decoration for the background of a sheet of paper, 1:1 square, seen flat: a line drawing like a fine old woodcut, of the storehouse of a fort. Thick wooden beams run along the top edge with hams, bunches of herbs and coils of rope hanging from them; tall shelves with jars, folded cloth and boxes stand at the left; barrels, full sacks and crates are stacked along the lower edge; a grown man and a grown woman in work clothes, large, carry a chest between them at the right, their faces clear and simple; a cat sleeps on a sack.' + END)
# the small Prestige step's own sheets (the designer, 2026-12-25: "you need a new paper pattern etc for this"): three to choose from
STEP = '''

The sheet of paper is the whole picture: it is seen flat from straight above and its printed edge runs right along all four edges of the picture, the same width on every side. The middle of the sheet, two thirds of its width and two thirds of its height, stays plain light paper with nothing drawn on it, because writing goes there later.

Hand-printed with carved wooden blocks: crisp carved shapes, small uneven spots in the ink, flat colours, no shine, no shadow, no glow.

No words, no letters, no numbers, no coat of arms, no seal, no figures.'''
P.update({'step-a': 'A sheet of fine paper for good news in a medieval fantasy fort, 1:1 square. Warm ivory paper with fine fibres. Around it runs a broad printed edge: thick laurel branches with large leaves and round berries, deep violet leaves with ochre gold berries, growing along all four sides and meeting in the corners, between two thin violet lines.' + STEP,
 'step-b': 'A sheet of fine decorated paper for good news in a medieval fantasy fort, 1:1 square. The paper is dyed a pale lilac. Around it runs a broad printed edge of deep violet with a dense regular pattern on it, like old printed cloth: rows of large four-petalled flowers in ochre gold and pale lilac with small diamonds between them. A narrow band of ochre gold closes the pattern towards the middle.' + STEP,
 'step-c': 'A sheet of fine paper for good news in a medieval fantasy fort, 1:1 square. Warm cream paper. Printed on it like an old woodcut, in deep violet, dull rose and ochre gold: along the lower edge the towers and walls of a stone fort on its hill, low and wide; up both sides tall poles with long plain pennants blowing in the wind; along the top edge curling clouds, with the wide rays of a rising sun behind them.' + STEP})
# one sheet for each Prestige tier (the designer, 2026-12-25: "i think you want one art per prestige rung"): name, paper, printed edge; None = one of the three above
TIER = [('Unknown', 'Coarse grey-brown paper with bits of straw in it.', 'bare thin twigs and dry grass tied loosely together, in dark brown and grey'),
 ('Obscure', 'Rough oatmeal-coloured paper with coarse fibres.', 'round field stones of many sizes with cushions of moss and small ferns between them, in slate grey and moss green'),
 ('Noticed', 'Rough cream paper.', 'a rough wooden palisade of pointed logs along the lower edge, and thin young trees with their first small leaves growing up both sides and meeting along the top, in bark brown and fresh green'),
 ('Mentioned', 'Cream paper with fine fibres.', 'thin branches on which many small sparrows and swallows sit and flutter, beaks open, some in flight, in slate blue and brown'),
 ('Familiar', 'Warm straw-coloured paper.', 'thick ears of wheat with poppies and cornflowers between them, in ochre, dull red and dull blue'),
 ('Recognized', 'Cream paper.', 'thick oak branches with large lobed leaves and many acorns, in deep green and nut brown'),
 ('Well-Known', 'Pale green-white paper.', 'a road that winds all the way around the sheet through low round hills, past milestones, small bridges, windmills and farmhouses, in leaf green, ochre and brown'),
 ('Reputable', 'Warm cream paper.', 'a town street of tall timber-framed houses with steep roofs, chimneys and lit windows along the lower edge, and up both sides and along the top ropes with hanging round lanterns, in brick red, dark blue and ochre'),
 ('Respected', 'Pale grey-white paper with fine fibres.', 'heavy oak planks held by large forged iron hinges with curling ends and rows of big round nails, in blue-black and oak brown'),
 ('Popular', 'b'),
 ('Admired', 'Very pale rose paper.', 'climbing roses in full bloom with many buds, leaves and thorns, dense and rich, in dull rose, deep wine red and dark green'),
 ('Prominent', 'Pale blue-grey paper.', 'a mighty castle wall that runs around all four sides, with battlements turned outward, a tall round tower at each corner and small lit windows, in slate blue and ochre gold'),
 ('Renowned', 'a'), ('Famous', 'c'),
 ('Celebrated', 'Warm ivory paper.', 'long straight brass trumpets crossed at the corners, with wide ribbons curling along all four sides and bursts of small sparks between them, in deep crimson and ochre gold'),
 ('Acclaimed', 'Pale sea-green paper.', 'large peacock feathers laid close side by side, their round eyes in rows, in deep teal, green and ochre gold'),
 ('Illustrious', 'Pale silver-blue paper.', 'a broad band of deep midnight blue night sky with rows of gold stars, comets with long tails and the moon in all its phases, closed towards the middle by a thin gold line'),
 ('World-Famous', 'Pale sand-coloured paper like an old sea chart.', 'tall sailing ships with full plain sails on high curling waves along the lower edge, leaping whales and great fish in the waves up both sides, and wind clouds along the top, in deep sea blue and ochre gold'),
 ('Fabled', 'Pale jade-coloured paper.', 'one enormous long dragon whose scaled body winds around all four sides through curling clouds, its head with horns and whiskers at the upper right corner, its tail at the lower left, in deep jade green and gold'),
 ('Legendary', 'Pale gold paper with fine gold fibres.', 'two great phoenixes that rise from the lower corners, their long tail feathers filling the lower edge, their raised wings filling both sides up to a blazing sun with long rays along the top, in deep crimson, violet and rich gold')]
for i, t in enumerate(TIER, 1):
    if len(t) == 3: P[f'step-{i:02}'] = f'A sheet of fine paper for good news in a medieval fantasy fort, 1:1 square. {t[1]} Around it runs a broad printed edge: {t[2]}. The edge is rich and carefully composed, different at each corner and yet balanced.' + STEP.replace('no figures', 'no people')
if __name__ == '__main__':
    for k, t in P.items(): open(f'prompts/dr-{k}.txt', 'w').write(t)
    open('jobs.txt', 'w').writelines(f'dr-{k}\n' for k in P)
