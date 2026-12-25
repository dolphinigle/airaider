"""Round 1: a merc's page in four ways, the second half of it (the people and memories) in two. Writes prompts/m1-*.txt and jobs.txt; mock/facts.py first"""
import glob, os
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); D = '../../docs/img/concept-art/'; A = glob.glob('../E-0650*/mock/art')[0] + '/'; R = 'raw/refs/'
Image.open(glob.glob('../E-0642*/raw/pics/r14-room-b.png')[0]).convert('RGB').crop((2, 630, 416, 1252)).resize((828, 1244), Image.LANCZOS).save(R + 'room.png')
Image.open(A + 'elf-woman--bow-4-s.jpg').convert('RGB').save(R + 'splash.png')
s = Image.open(A + 'elf-woman--bow-4-0.webp').convert('RGBA'); w = Image.new('RGBA', s.size, 'white'); w.alpha_composite(s); w.convert('RGB').resize((s.width * 2, s.height * 2), Image.LANCZOS).save(R + 'sprite.png')
GAME = 'A screenshot of a finished desktop game, 16:9 landscape: the page of one mercenary, in a fantasy mercenary company management game, painted as richly detailed Japanese mobile RPG anime art. '
WHO = 'The {} attached picture is her portrait: Ilyra, an elf woman, an archer. Keep her exactly: the same face, hair, clothes, bow and build, a grown woman. '
FACT = 'The {} attached picture is a plain sheet of the facts of this screen: copy every word, number, star, icon and face from it, but not its layout or its look. '
FIN = 'The {} attached picture is another finished screen of the same game: take its finish from it, the dark panels with a thin warm gold line, the bold serif names, the clear lettering, the glossy painted icons. Do not copy its layout, people or words. '
END = '''Everything in quotation marks here and every fact of the sheet appears once, no other words or numbers. Generous sizes, everything easy to read from a chair, no crowding. All lettering is horizontal and sharp. Stars are plain gold five-pointed stars. No headings, no explanations, no mouse pointer. Every person is a grown adult with a mature face. Cloth and shields are plain, without a sign or a letter.

Background: opaque, painted to every edge.'''
NAME = 'a round gold-rimmed badge with "11", the name "Ilyra" in very large serif letters and four large gold stars'
TAGS = 'her people and gender as two small icons, then small rounded tags with icons: "Straight", "Hunter", "Zealous", "Chaste", "Greedy", "Bow"'
BODY = 'a red heart "268 / 302", a gold coin "2", a bandage with "Torn Muscle" and two small stars, and the small picture of the lodge she works in, "Hunter\'s Lodge"'
ATT = 'the five attributes in one row, each a big icon with its number: "9.9" in soft red, "11.2" lit in gold, "9", "10.5", "9.7"'
SKL = 'her four skills, one wide bar under another, each with its icon, name, stars, a slim gold progress line, the big number at the right and a small green up-arrow button: "Ranged" four stars "11 + 0.6", the largest and lit in gold; "Nature" three stars "8 + 0.3"; "Survival" two stars "7 + 0.6"; "Artistry" one star "4 + 0.6"'
ATK = 'her attack, with a bow icon: "Weaken", "53 every 2s", "26 a second", and the tag "Executioner"'
REL = 'the relic she carries, a small cream parchment card with a painted blue border band, on it a white feathered mask, three stars, "White Feathered Mask", and a green chip with the dexterity icon "+0.7"'
MOR = 'her Morale: a smiling face, "48 → 50 / 52" over a long teal gauge that is nearly full with a small gold tick where "12" begins, and under it where it comes from, one short line each with its icon and a green number: "My love +3" with Renji\'s face, "A good song +2", in red "Beside a rival −1" with Silvan\'s face, then "Food +13", "Drink +8", "Baths +7", "Fun +7", "Clothes +6", "Room +5", each with the little pictures of its goods'
BTN = 'three round dark buttons with gold rims and only an icon: a practice target, a speech bubble, a paintbrush'
STRIP = 'one row of small square portraits of the whole company, about eighteen of them, each with a small level number, hers with a bright gold frame, a few thralls among them with steel-blue frames, an arrow at each end, as in the {} attached picture'
TABS = 'three tab buttons with only an icon, crossed swords (lit), a heart, a feather'
B = 'a round dark back arrow at the top left'
P = {}
P['m1-a'] = ([R + 'core.png', R + 'splash.png', D + 'opening/stays-1-recruit.jpg', R + 'people.png'], GAME + '\n\n' + FACT.format('first') + WHO.format('second') + FIN.format('third') + f'''

Layout, one calm screen with everything on it. Behind, very dark and out of focus, a warm timber room of the company's fort at night.
At the left, a third of the width and nearly the whole height, her portrait in a broad matte painted border band of deep purple with a fine inner line. On its lower part, over a soft shade, {NAME}. {B[0].upper() + B[1:]}.
In the middle column, from the top: a line with {TAGS}; a line with {BODY}; {ATT}; {SKL}.
In the right column, from the top: {MOR}; under it side by side {ATK}, and {REL}.
At the top right corner {BTN}; beside them {TABS}.
Along the bottom edge {STRIP.format('fourth')}.

''' + END)
P['m1-b'] = ([R + 'core.png', R + 'splash.png', R + 'room.png', D + 'opening/stays-1-recruit.jpg', R + 'people.png'], GAME + '\n\n' + FACT.format('first') + WHO.format('second') + 'The third attached picture is her own room in the company\'s house. ' + FIN.format('fourth') + f'''

The page is a visit to her own room. The whole screen is that room, painted wide and richly, evening light, warm and lived in: the silver-white wooden arches, the bed with the pale violet cover, the harp, the softly glowing bottles, the white flowers, the round window with the moon. In the middle of the room she stands at full height, large, from head to boots, relaxed, looking at us; her feet are on the floor, and the floor runs on to the bottom edge. Her things are part of the room: her bow leans by the bed; on a small shelf at the right stands the white feathered mask, her relic; on the wall at the right hang four small framed portraits of the people she knows, Renji, Gurda, Vashti and Silvan, with a tiny pink heart, two green ones and a red crack on the frames; on the night table lies a thick closed diary.
Over the room float only a few dark see-through panels with a thin warm gold line, all at the left and right edges, so that she and the middle stay free.
Left side, from the top: {B}; {NAME}; {TAGS}; {BODY}; {ATT}; {SKL}.
Right side, from the top: {MOR}; {ATK}; by the mask on its shelf a small plate with "White Feathered Mask", three stars and the dexterity icon "+0.7".
At the bottom right {BTN}.
Along the bottom edge, low and slim, {STRIP.format('fifth')}.

''' + END)
P['m1-c'] = ([R + 'core.png', R + 'splash.png', D + 'opening/stays-1-recruit.jpg', R + 'people.png'], GAME + '\n\n' + FACT.format('first') + WHO.format('second') + FIN.format('third') + f'''

She fills the screen. The whole screen is one great painting of her, in the style of her portrait: she stands large, from the head to below the knees, left of the middle, bow in hand, in an old forest at golden hour with long light between the trunks and leaves in the air; the painting reaches every edge and goes calm and dark toward the right. The facts lie straight on the painting, without boxes, on soft dark shades, held apart by thin gold lines.
At the lower left, across her, {NAME} in huge letters, under them {TAGS}. {B[0].upper() + B[1:]}.
The right half holds the facts in two airy columns. First column, from the top: {ATT}, set as a five-pointed gold star chart with an icon and a number at each point; {SKL}; {ATK}. Second column, from the top: {MOR}; {REL}; {BODY}.
Down the far right edge {TABS}, and below them {BTN}.
Along the bottom edge, small and slim, {STRIP.format('fourth')}.

''' + END)
P['m1-d'] = ([R + 'core.png', R + 'splash.png', D + 'rarity/rarity-card-six-words.jpg', D + 'loot/quest-end.jpg', R + 'people.png'], GAME + '\n\n' + FACT.format('first') + WHO.format('second') + 'The third attached picture shows the game\'s approved cards: clean, even cream parchment, a matte painted border band in the rarity\'s colour with a fine inked inner line, a soft watercolour wash of the same colour behind the picture, dark ink lettering; paper and paint, not glossy, not metal. Every card in this screen is made exactly like them. Do not copy its words or people. The fourth attached picture is another finished screen of the same game, for the finish. ' + f'''

Everything about her is a card, laid out by hand on a big dark oak table in lamp light, seen straight from above. The cards lie straight, never turned, with clear gaps between them.
In the middle, by far the largest, her own card with a deep purple band: her portrait large, under it {NAME.replace('a round gold-rimmed badge', 'a round badge')}, {TAGS}, and {ATT}.
At the left, a column of four wide cards, one for each skill, the band in the colour of its stars (purple, blue, green, warm grey): {SKL}.
At the right, from the top: one large teal-banded card with {MOR}. Below it two cards side by side: {ATK}, on a card with a purple band and a painted bow and arrow; and {REL}.
Under her card a small strip of paper with {BODY}.
At the top left {B}, at the top right {BTN}.
Along the bottom edge {STRIP.format('fifth')}, as small cards.

''' + END)
LIFE = 'five people: "Renji", "Lover", "+74", framed in pink; "Gurda", "Good friend", "+46", in green; "Vashti", "Friend", "+24", in a paler green; "Silvan", "Rival", "−31", in red; "Faelyn", "Brother", in blue, without a number'
MEM = 'her memories, newest first, each a short line with its season and its colour from the sheet: "Winter": "Fell in love with Renji.", "Beat the Bone King at the Old Crypt."; "Autumn": "Became rivals with Silvan.", "Won 6 quests with Renji and Silvan.", "Became good friends with Gurda."; "Summer": "Ranged reached 4 stars."; "Spring": "Joined the company."'
STO = '"A hunter from the deep forest. The trees she grew up under were sold for ships, so she took her bow and left."'
P['m1-e'] = ([R + 'life.png', R + 'sprite.png', D + 'opening/stays-1-recruit.jpg', R + 'people.png'], GAME + 'It is the second side of her page: the people she knows and what she remembers.\n\n' + FACT.format('first') + 'The second attached picture is her small game figure, Ilyra, an elf woman, an archer; keep it exactly. ' + FIN.format('third') + f'''

Behind everything, dark and softly out of focus, the company's common room in the evening with a low fire.
The left two thirds are her circle of people: in the middle stands her small figure on a round soft light, over her head a cream speech bubble, "I restrung my bow. Nobody touch it.". Around her at different distances hang {LIFE}. Each is a large round portrait in its coloured ring, the face exactly as on the sheet, with a small dark plate for the name, the word and the number. A line runs from her to each, in the same colour: the pink one glowing and thick with a small heart, the green ones calm, the red one jagged. The closer the person is to her heart, the nearer they hang.
The right third is one tall dark panel with {MEM}. On top of it, in slanted small letters, her story: {STO}
At the top left {B} and beside it "Ilyra" with four gold stars; at the top right three tab buttons with only an icon, crossed swords, a heart (lit), a feather.
Along the bottom edge {STRIP.format('fourth')}.

''' + END)
P['m1-f'] = ([R + 'life.png', R + 'splash.png', R + 'room.png', D + 'opening/stays-1-recruit.jpg'], GAME + 'It is the second side of her page: her diary, with the people she knows and what she remembers.\n\n' + FACT.format('first') + WHO.format('second') + 'The third attached picture is her own room in the company\'s house. ' + FIN.format('fourth') + f'''

A thick old diary lies open on the pale violet cover of her bed, seen from above, filling almost the whole screen; round it a few of her things in moonlight and lamp light: arrow feathers, a small glass bottle that glows softly, a white flower.
The left page: at the top "Ilyra" in large ink letters with four gold stars; under it, in neat dark ink, her story: {STO} Below, stuck in like small painted portraits with a paper corner, {LIFE}. The faces are exactly those of the sheet; the lover's portrait is the largest, with a pressed pink flower beside it; the rival's has a scratch of red ink across its corner.
The right page: {MEM}. The seasons are small painted headings, a snowy branch, a red leaf, a sun, a green shoot, each beside its word; each memory is one line in large clear dark ink with a painted dot in its colour; next to the two purple ones a small watercolour sketch: two hands holding, and a skull with a crown.
At the top left of the screen {B}; at the right edge of the book three cloth bookmarks with only an icon, crossed swords, a heart (pulled out, lit), a feather.

''' + END)
J = []
for k, (r, t) in P.items(): open(f'prompts/{k}.txt', 'w').write(t + '\n'); assert all(os.path.exists(x) for x in r), r; J.append(' '.join([k] + r))
open('jobs.txt', 'w').write('\n'.join(J) + '\n'); print(len(J))
