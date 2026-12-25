"""Relics in five styles, the same twelve things in each, to pick the relics' style: python3 style.py -> prompts/st-<way>-<sheet>.txt, jobs-style.txt. Then python3 api.py jobs-style.txt"""
import json, glob
CEL = json.load(open('../../v5/src/unitart/sprite-prompt.json'))['style']['rendering']  # the shared cut-out wording (decorations, curios; art.md section 2). Clean Cel B's own block came out as a soft painted render
WAY = dict(
 wood="Each is a small colour woodcut: bold carved dark brown lines, shadows cut as a few short strokes, and two or three flat matte inks printed under the lines.",  # the icons' (E-0670 ic-b)
 fine="Each is a fine colour woodcut: carved dark brown lines that swell and thin, shadows cut as close parallel strokes, and five or six matte inks printed one over another under the lines.",
 cel=CEL,
 water="Each is drawn by hand on paper: a dark brown ink line of medium weight, a little uneven, then coloured with soft watercolour in several tones that stay inside the line. A small spot of bare light on metal and glass.",  # E-0670 ic-a
 paint="Hand-painted item art, richly painterly: a crisp silhouette with a thin dark outline, warm light from the upper left, believable worn materials with real detail.")  # today's, E-0657
S = {1: ["a wide hanging woven tapestry of a stag in a forest, on a wooden rod", "a pair of red satin dancing shoes with ribbons", "a mounted boar's head trophy with tusks on a wooden shield", "one big cut ruby of deep red"],
 2: ["a bundle of folded letters tied with a red ribbon, a pressed flower tucked under it", "a cracked grey stone tablet carved with simple signs like suns and waves", "an eastern folding screen of three panels painted with cranes", "a thick grey wolf-fur mantle with a bronze chain, hanging empty"],
 3: ["one heavy gold signet ring with a plain red stone", "a big kitchen cleaver with a worn wooden handle", "a round glass bottle of old amber brandy with a wax-sealed cork", "a thick violet book with brass corners and a clasp, its cover blank"]}
def text(w, L): return f"""Four relics for a fantasy game. 1:1 square sheet, two rows of two, one relic in the middle of each quarter, all about the same size, each filling about four fifths of its quarter, with wide clear gaps between them.

{WAY[w]} All four look made by the same hand.

Top left: {L[0]}. Top right: {L[1]}. Bottom left: {L[2]}. Bottom right: {L[3]}.

Each relic is one whole object, old and used, clear in shape and still easy to know when small. No people, no hands. No lettering, no frames, no cast shadows on the ground. Everything around the objects is fully transparent."""
J = []
for w in WAY:
    for k, L in S.items(): open(f'prompts/st-{w}-{k}.txt', 'w').write(text(w, L)); J.append(f'st-{w}-{k} 1536x1536')
open('prompts/st-plate.txt', 'w').write('''The attached picture is a finished game screen. Draw the same screen again and change ONLY this: the relics are taken away, and the paper they lay on is left empty.

- The list at the left: in every one of its rows the small square picture frame stays, in its own colour, and inside it is only its soft coloured wash. No shoes, no tapestry, no boar's head, no ruby, no letters, no tablet, no folding screen.
- The big card in the middle: the large stag tapestry with its rod, cord and tassels is gone. In its place the card's paper goes on, with the same faint violet woodcut and wash as around it.
- The list at the right: the small squares that hold a grey fur mantle and a gold ring are empty paper.

Everything else stays exactly the same, at the same place and the same size: every word, name, number, star, icon, face, button, frame and band, the top bar and the dark vault behind.''')
J.append('st-plate 2048x1152 ../../docs/img/concept-art/relics/relic-page-1-relic-picked.jpg')
# clean cel, round 2 (the designer: "doesnt look like clean cel at all"): sheet 1 in three wordings, x and z with an accepted Clean Cel B illustration attached
B = json.load(open('../../v5/src/unitart/illustration-style.json'))['rendering'].replace('Style: ', '')
SHADE = "Shade every material, wood, cloth, fur, metal and stone alike, as anime cel art: one clean base colour, then one or two darker shadow shapes with crisp edges, then a few small sharp white highlights. Even, smooth colour inside each shape. Detail comes from drawn lines. Thin dark coloured outlines."
REF = "The attached picture shows the art style: copy only its line, its colouring and its hard-edged shading, none of its people or things."
PROP = "Anime cel art, like the hand-inked props of an animated film: a clean dark ink outline of even weight around every form, thinner ink lines inside. Each material has one even base colour and one darker shadow colour, meeting in a crisp edge, and shiny things get one or two small sharp white highlights. Fur, leaves, folds and wood grain are a few big simple drawn shapes. Clear bright colours."
RPG = "Japanese mobile RPG anime art, cel-shaded in two tones. Clean dark ink outlines, sharp controlled linework, smooth even colour, hard-edged cel shadows and small sharp white highlights. Fur, leaves, folds and wood grain are a few big simple drawn shapes, each with one crisp shadow."
for k, w in dict(x=B + ' ' + REF, y=B + ' ' + SHADE, z=B + ' ' + SHADE + ' ' + REF, p=PROP, q=RPG).items():
  for n in ((1, 2, 3) if k == 'q' else (1,)):  # q is the pick: all three sheets
    open(f'prompts/st-cel{k}-{n}.txt', 'w').write(text('cel', S[n]).replace(WAY['cel'], w).replace(', old and used,', ',')); J.append(f'st-cel{k}-{n} 1536x1536' + ('' if k in 'ypq' else ' raw/style/ref-cel.png'))
open('jobs-style.txt', 'w').write('\n'.join(J) + '\n')
