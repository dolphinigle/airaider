# Round 13: pictures for the Dormitory's room cards: six rooms of one tier, and six rooms by the merc's best skill. Writes prompts/r13-beds-*.txt
import os
H = os.path.dirname(os.path.abspath(__file__))
S = {'tier': ('six different bedrooms of the same modest timber bunkhouse, all of warm plank walls and a plank floor', [
  'a bed with a blue patched quilt, a small square window with morning light, a clay jug on the sill', 'a bed with a red blanket under a sloping roof beam, a lantern on a hook, a round rag rug', 'a bed with a green blanket, a wooden chest with an iron lock, a shelf of folded clothes', 'a bed with a brown fur, a small iron stove with a glowing door, a stack of logs', 'a bed with a yellow quilt, a wash stand with a bowl and a round mirror, a towel on a peg', 'a bed with a grey wool blanket, a night window with stars, a candle on a stool, a pair of boots by the bed']),
 'skill': ('six bedrooms in the same timber dormitory, each made its own by the person who lives in it', [
  'an enforcer\'s room: a bed with a black and red blanket, a heavy iron chain and a spiked club on the wall, a wolf skull on the shelf, red candlelight', 'a farmer\'s room: a bed with a green quilt, pots of herbs and seedlings on the window sill, dried flowers and garlic hanging from the beam, a straw hat, sunlight', 'a smith\'s room: a bed with a leather blanket, tongs and hammers on the wall, a small anvil used as a bedside table, a glowing iron stove', 'a merchant\'s room: a bed with a purple silk cover, a writing desk with a brass scale and coin stacks, a rich patterned rug, an oil lamp', 'a miner\'s room: a bed with a brown blanket, a pickaxe on the wall, blue and green crystals and ore on the shelf, a miner\'s lantern glowing', 'an athlete\'s room: a neatly made bed with a white and blue blanket, a climbing rope and leather balls on the wall, a pair of round stone weights, a bright open window'])}
for k, (what, L) in S.items():
    open(f'{H}/prompts/r13-beds-{k}.txt', 'w').write(f"""Six small upright room pictures for a fantasy management game, in one square picture: {what}.

The attached picture shows how a dormitory room of this game is drawn: take its finish and its light, not its layout.

Layout: exactly six equal upright panels in a clean grid, three across and two down, with a straight thin flat black gutter between them and around them.

{chr(10).join(f'Panel {i + 1}: {t}.' for i, t in enumerate(L))}

Every panel is one small room seen straight from the front: the back wall with its things in the upper half, the bed low against the wall at the left, and in the right half the open floor in front, running down to the panel's bottom edge, empty, because the game stands its resident there. The shapes are few, big and cosy, so each room is told apart by its colours and its one or two big things even at 150 pixels wide. All six share the same angle, scale and finish. Nobody is in any room.

Japanese mobile RPG anime art: bold dark outlines, sharp controlled linework, clean digital colouring, hard-edged cel shadows and small hard-edged glossy highlights. Vibrant colors.

No text, letters or numbers anywhere.

Background: opaque, painted to every edge.
""")
