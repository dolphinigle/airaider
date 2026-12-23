# Round 14: each merc's own room and each thrall's own cell, one per race and gender (point 2204): six sheets of six panels. Writes prompts/r14-{room,cell}-{a,b,c}.txt
import os
H = os.path.dirname(os.path.abspath(__file__))
R = {'a': [
 'a northern man\'s room: pale pine logs, a bed under a thick white bear fur, a round painted shield and a drinking horn on the wall, snow and blue light in the window',
 'a northern woman\'s room: the same pale pine logs, a bed under a red and white woven blanket, skis and a pair of crossed oars on the wall, a tiled stove with a small fire, snow in the window',
 'a western man\'s room: white plaster with dark timber beams, a bed with a deep blue blanket, a knight\'s helmet on a shelf, a red banner with a plain gold lion, a brass candlestick',
 'a western woman\'s room: the same white plaster and dark beams, a bed with a wine red cover and a wooden headboard, a tall window with diamond panes, a writing table with a quill and books, a vase of sunflowers',
 'an eastern man\'s room: straw mats, sliding paper screens, a low futon bed with an indigo cover, a hanging ink painting of a mountain, a sword rack with one curved sword, a bonsai',
 'an eastern woman\'s room: straw mats, sliding paper screens painted with red maple leaves, a low futon bed with a vermilion cover, a tea set on a low black lacquer table, a red paper lantern'],
 'b': [
 'a southern man\'s room: woven bamboo walls, a bed with a turquoise and orange patterned cloth, a carved wooden mask and a fishing spear on the wall, big green palm leaves in a sunny window',
 'a southern woman\'s room: woven bamboo walls, a hammock-like bed with a yellow and pink patterned cloth, strings of shells and hibiscus flowers, a parrot perch with nobody on it, a basket of fruit, the sea in the window',
 'an elven man\'s room: smooth silver-white wood grown into arches, a bed with a leaf green cover, a longbow on the wall, a hanging lamp of blue glass, ivy round a tall pointed window',
 'an elven woman\'s room: the same silver-white arches, a bed with a pale violet cover, a small harp, a shelf of glass bottles glowing softly, white flowers climbing the wall, moonlight in a round window',
 'an orc man\'s room: rough black timber and iron plates, a heavy bed with a dark red hide, a huge battle axe and a pair of great tusks on the wall, a barrel, an iron brazier with orange fire',
 'an orc woman\'s room: the same black timber and iron plates, a heavy bed with a striped orange hide, a war drum, a row of iron helmets as trophies, a punching bag of patched hide, orange firelight'],
 'c': [
 'a wolfkin man\'s room: a round hide tent room of wooden poles, a low bed heaped with grey furs, a bone spear and strings of teeth and beads on the wall, a campfire bowl, a full moon in the opening',
 'a wolfkin woman\'s room: the same hide tent of poles, a low bed with a red and brown woven blanket, a dreamcatcher with feathers, a painted hand drum, bundles of herbs drying, dusk light',
 'a catfolk man\'s room: sand-coloured walls with a pointed arch, a low round bed piled with purple and gold cushions, a curved sabre on the wall, a brass tray of dates, a patterned carpet, a brass star lamp',
 'a catfolk woman\'s room: the same sand walls and pointed arch, a round bed with a canopy of teal silk, strings of little gold bells, a mosaic lamp in many colours, a tall mirror, a patterned carpet',
 'a dragonkin man\'s room: old red stone with bronze columns, a stone bed with a crimson cover, a bronze shield with scale pattern on the wall, a pile of gold coins in a chest, a bronze fire bowl',
 'a dragonkin woman\'s room: old jade green stone with bronze columns, a stone bed with a white and gold cover, a bronze dragon statue holding a glowing pearl, a silk scroll with clouds, steam from a hot bath at the back']}
C = {'a': [
 'a northern man\'s cell: grey stone with frost in the corners, a plank bunk with a worn brown fur, a small carved wooden bear on a ledge, snow behind the bars',
 'a northern woman\'s cell: grey stone, a plank bunk with a patched red and white blanket, a small carved wooden boat on a ledge, a snowy pine behind the bars',
 'a western man\'s cell: brown brick, a plank bunk with a faded blue blanket, tally marks scratched on the wall, a tin cup and plate on a stool, a shaft of sun from the bars',
 'a western woman\'s cell: brown brick, a plank bunk with a faded wine blanket, one sunflower in a cracked jug on the ledge, a stack of two old books, a shaft of sun from the bars',
 'an eastern man\'s cell: dark timber bars and grey plaster, a straw mat with an indigo blanket, a brush drawing of a mountain on the wall, a rice bowl with chopsticks',
 'an eastern woman\'s cell: dark timber bars and grey plaster, a straw mat with a faded vermilion blanket, a row of folded paper cranes on the ledge, a small teapot'],
 'b': [
 'a southern man\'s cell: warm yellow stone, a rope hammock, a small wooden mask on the wall, a coconut bowl, a palm leaf behind the bars',
 'a southern woman\'s cell: warm yellow stone, a rope hammock with a faded pink cloth, a string of shells on a nail, a clay pot with a green sprout, the sea behind the bars',
 'an elven man\'s cell: pale stone with ivy creeping in at the bars, a bunk with a thin green blanket, a small wooden flute on the ledge, soft green light',
 'an elven woman\'s cell: pale stone with white flowers creeping in at the bars, a bunk with a thin violet blanket, a small glass bottle with a glowing drop on the ledge, moonlight',
 'an orc man\'s cell: black stone and heavy iron plates, a broad iron bunk with a torn red hide, a dented iron ball on a thick chain, claw marks on the wall, torchlight',
 'an orc woman\'s cell: black stone and heavy iron plates, a broad iron bunk with a striped hide, a stack of heavy stones used as weights, fist marks in the wall, torchlight'],
 'c': [
 'a wolfkin man\'s cell: a den cut in brown rock, a heap of straw and grey fur, a gnawed bone, a thick chain on a wall ring, a full moon behind the bars',
 'a wolfkin woman\'s cell: a den cut in brown rock, a heap of straw with a woven brown blanket, a small feather charm on a nail, paw prints painted on the wall, dusk behind the bars',
 'a catfolk man\'s cell: sandstone with a pointed barred window, a round straw bed with an old purple cushion, claw-scratched wooden post, a brass bowl',
 'a catfolk woman\'s cell: sandstone with a pointed barred window, a round straw bed with an old teal cushion, a string of three little bells, a ball of yarn, a brass bowl',
 'a dragonkin man\'s cell: scorched red stone, a stone slab bed with a singed crimson cloth, thick bronze chains on the wall, glowing embers in a crack, three gold coins hidden in a corner',
 'a dragonkin woman\'s cell: scorched green stone, a stone slab bed with a singed white cloth, a chipped bronze dragon figure on the ledge, thick bronze chains on the wall, warm steam from a floor grate']}
for kind, D in {'room': R, 'cell': C}.items():
    for k, L in D.items():
        head = ('Six small upright bedroom pictures for a fantasy management game, in one square picture: the private rooms of six mercenaries in one fort, each furnished in the way of its owner\'s people.' if kind == 'room' else
                'Six small upright prison cell pictures for a fantasy management game, in one square picture: the private cells of six prisoners in one fort, each with a few small belongings from its owner\'s people. They are plain and a bit bleak, yet each has its own colour and charm.')
        low = 'the bed low against the wall at the left' if kind == 'room' else 'the sleeping place low against the wall at the left, a small barred window high in the wall'
        open(f'{H}/prompts/r14-{kind}-{k}.txt', 'w').write(f"""{head}

The attached picture shows how a room of this game is drawn: take its finish and its light, not its layout.

Layout: the whole picture is square, 1:1. Exactly six equal upright panels, each half again as tall as it is wide, in a clean grid, three across and two down, with a straight thin flat black gutter between them and around them. Panels 1 to 3 are the top row, panels 4 to 6 the bottom row.

{chr(10).join(f'Panel {i + 1}: {t}.' for i, t in enumerate(L))}

Every panel is one small room seen straight from the front: the back wall with its things in the upper half, {low}, and in the right half the open floor in front, running down to the panel's bottom edge, empty, because the game stands its owner there. The shapes are few and big, so each room is told apart by its colours and its one or two big things even at 150 pixels wide. All six share the same angle, scale and finish. Nobody is in any room.

Japanese mobile RPG anime art: bold dark outlines, sharp controlled linework, clean digital colouring, hard-edged cel shadows and small hard-edged glossy highlights. Vibrant colors.

No text, letters or numbers anywhere.

Background: opaque, painted to every edge.
""")
