# Round 17: four ideas for the Embassy's tiles, each for the nine factions (point 2207). Writes prompts/r17-emb-*.txt
import json, os
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(f'{H}/../..'); SP = json.load(open(f'{R}/v5/src/unitart/sprite-prompt.json'))['style']
F = [('Northern sailors and shield warriors', 'slate grey and white'), ('Western knights and royalty', 'royal navy blue and gold'), ('an Eastern empire', 'crimson red and black'), ('Southern tropical islanders', 'warm orange-yellow and teal'), ('desert Catfolk merchants', 'deep purple and gold'), ('Wolfkin forest hunters', 'earth brown and cream'), ('forest Elves', 'leaf green and pale silver'), ('mountain Dragonkin', 'black and burning orange'), ('Orc war camps', 'iron grey-green and blood red')]
S = {
 'table': ('an envoy\'s meeting table', 'cream marble floor', 'one round or square table with a cloth in the people\'s colours, two empty chairs facing each other across it, and one or two big gifts of that people on the cloth', ['a silver drinking horn and a small round shield', 'a golden crown on a cushion and a goblet', 'a red tea pot with two cups', 'a pile of pineapples and a pink shell', 'a brass lamp and a heap of gold coins', 'a wolf pelt and a bone necklace', 'a small harp and a white flower', 'a glowing orange fire crystal on a bronze stand', 'a huge roast on a plate with an axe stuck beside it']),
 'house': ('a tiny embassy house', 'short green grass with a little stone path', 'one small toy-like house of that people, seen from above at an angle so its roof and front both show, with a flag in the people\'s colours', ['a log longhouse with snow on its roof and shields along the side', 'a little white castle with a blue pointed tower', 'a red-pillared pagoda with a curved black roof', 'a bamboo hut on stilts with a palm leaf roof beside a palm tree', 'a purple domed desert pavilion with gold stripes', 'a round hide tent with crossed poles and a campfire', 'a white treehouse grown into a round green tree', 'a black stone temple with a glowing orange doorway and bronze horns', 'a spiked iron and hide war tent with red banners']),
 'desk': ('an envoy\'s writing desk', 'cream marble floor', 'one stout desk with a big unrolled letter with a round wax seal in the people\'s colours, a quill in an ink pot, and one big keepsake of that people', ['a carved longship', 'a knight\'s helmet with a blue plume', 'a folding fan and an ink brush', 'a carved wooden mask', 'a brass star lamp', 'a wolf skull with feathers', 'a leafy branch in a glass vase', 'a bronze dragon statue', 'a pair of great tusks']),
 'gifts': ('a wagon of gifts ready to be sent', 'pale cobblestones', 'one small wooden cart with big wheels, its cover or cloth in the people\'s colours, heaped with a few big gifts that people love', ['barrels, furs and an axe', 'a golden crown, wine bottles and blue cloth', 'red silk rolls and a tea chest', 'fruit, shells and flowers', 'coins, spices in open sacks and a rug', 'hams, bones and furs', 'potted flowers, books and a harp', 'glowing ore and golden treasure', 'weapons, a drum and a huge ham'])}
W = [f'{a} {b}' for a in ('Top', 'Middle', 'Bottom') for b in ('left', 'centre', 'right')]
for k, (what, ground, body, L) in S.items():
    open(f'{H}/prompts/r17-emb-{k}.txt', 'w').write(f"""Nine separate square tiles for a fantasy management game's Embassy, one for each people it wins over, in one square picture. Every tile is {what}.

The attached picture shows the game's earlier tiles: take from it the view from above and the cute, toy-like way each tile is a little place of work. Draw new ones, richer and crisper.

Layout: exactly nine equal square panels in a clean 3 x 3 grid, with a straight thin flat black gutter between them and around them.
View: every panel is seen from above, a small patch of {ground}, running to every edge of its panel, holding {body}, filling the panel. No walls, no frame inside a panel.

{chr(10).join(f'{W[i]}, for {F[i][0]}: colours {F[i][1]}; {L[i]}.' for i in range(9))}

The colours of each people cover the biggest shape of its panel, so the nine are told apart by colour alone even at 70 pixels wide. The shapes are few, big, round and chunky. All nine share the same angle, scale and light. No people and no animals.

{SP['rendering']} Bright warm light, cheerful.

No text, letters or numbers anywhere: letters and flags carry plain shapes only.

Background: opaque, painted to every edge.
""")
