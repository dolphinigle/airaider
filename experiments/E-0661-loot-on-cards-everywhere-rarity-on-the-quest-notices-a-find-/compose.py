"""Round 1: rarity on the quest notices in three styles, the assignment screen, a find on a quest, the quest's end in two ways, a prize outside a quest. Writes prompts/n1-*.txt and jobs.txt"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__))); D = '../../docs/img/concept-art/'; X = '../E-0647-reveals-loot-chests-and-tickets-first-concept-drafts/raw/pics/'
END = ' All lettering is horizontal, sharp and easy to read. Stars are plain plump gold five-pointed stars. Every person is a grown adult with a mature face. No cross shapes, no mouse pointer.\n\nBackground: opaque, painted to every edge.'
STY = dict(
 a='a small upright card of clean cream parchment, taller than wide, with a broad matte painted border band in its rarity colour, a watercolour wash of the same colour behind its picture, the picture large, and its count or its gold stars at the card\'s foot',
 b='a square tile of clean cream parchment with a very broad matte painted border band in its rarity colour and a watercolour wash of the same colour behind its picture, the picture filling it, and its count or its gold stars on a small plate of the same colour that hangs over the tile\'s bottom edge',
 c='no frame at all: its picture stands large on a strong round glow of its rarity colour, painted straight onto the notice\'s paper, and across its foot runs a small cloth ribbon of the same colour that carries its count or its gold stars')
ROWS = '''- "Robbers' Woods": the coin "120"; grey, a sack of grain, "20"; green, a cage half draped with a cloth with a captive hidden in it, two stars.
- "The Crypt": the coin "210"; green, a green book with a sword on its cover, two stars; blue, a closed chest of dark wood with blue enamel, three stars.
- "Snow Wastes": the coin "340"; grey, a bundle of hides, "12"; purple, a figure wholly hidden under a long hooded cloak, the face only shadow, four stars.
- "Sunken Mill": the coin "320"; grey, a pile of logs, "40"; blue, a relic wrapped in linen and cord, three stars.
- "Ember Lair": the coin "800"; amber gold, a massive gold chest with dragons at its corners, five stars.
- "Raid on the Hold": only the coin "90", as it is.
- "Thrall Escape": the runaway's face, as it is, now in the same dress as the others, grey, one star.'''
P = {}
for s, t in STY.items():
    P[f'n1-board-{s}'] = (f'''Edit the first attached picture, a finished full game screen, 16:9: the weekly quest board of a fantasy mercenary company management game. Change only one thing: the row of rewards at the bottom of each of the seven quest notices. Everything else stays exactly as it is, pixel for pixel: the header, the notices' papers, banners, pictures, stamps, hearts, names, icons and routes, the "Choose Squad" button, the small notes at the right and the map.

In every rewards row the gold coin with its number stays first and plain, with no frame. Every other reward now shows its rarity by colour. Each is {t}. The second attached picture is the plan of these rewards, notice by notice: take from it the pictures, the colours, the numbers and the stars; paint them as a finished part of the screen. They are clearly larger than the old reward icons, as large as the row allows, about one and a half times its height, so they may reach a little over the notice's bottom edge; the colours are the first thing the eye catches in the row. Nothing of the route above them is covered.

The rewards, by notice:
{ROWS}

The old reward icons and their numbers are gone. The rarity colours: grey, green, blue, purple, amber gold.{END}''', [D + 'screens/quest-1-selection.jpg', f'raw/refs/sheet-{s}.png'])
P['n1-assign'] = (f'''Edit the first attached picture, a finished full game screen, 16:9: choosing the squad for a quest in a fantasy mercenary company management game. Change only two spots; everything else stays exactly as it is, pixel for pixel.

1. On the quest's tall notice at the left, "Snow Wastes", the row of rewards at its bottom: the gold coin "340" stays first and plain; the other rewards there are replaced by exactly two, much larger than before, each {STY['a']}: a grey one with a bundle of hides, "12"; and a purple one with a figure wholly hidden under a long hooded cloak, the face only shadow, four gold stars. The colours are the first thing the eye catches.
2. In the dark summary strip at the bottom of the middle, right beside the gold coin "340", the same two cards again, smaller, with the same pictures, "12" and four stars.

The second attached picture is the plan of such cards, notice by notice: take the "Snow Wastes" row from it, its pictures, colours, number and stars; paint them as a finished part of the screen.{END}''', [D + 'screens/quest-2-assignment.jpg', 'raw/refs/sheet-a.png'])
CARD = 'The cards are the game\'s own loot cards, as in the {n} attached picture: clean cream parchment, a broad matte painted border band in the rarity colour, a watercolour wash of the same colour behind the picture, the name and the gold stars at the foot.'
BOX = 'a closed chest of dark wood with blue enamel panels and steel corners'
P['n1-find'] = (f'''A screenshot of a finished desktop game, 16:9 landscape: a prize is found in the middle of a quest, in a fantasy mercenary company management game.

The first attached picture is this very screen a few moments earlier, in a fight. Keep its place, its drawing style, its three mercenaries with the same faces and clothes, the quest's title and route at the top, the controls at the top right, the two small icons at the top left and the strip along the bottom with the three merc cards and the round "Win" gauge. The enemies are gone.

In the middle of the crypt an old stone niche stands open, warm blue light still pouring out of it and dust falling. What was in it has risen into the air before it as one large loot card, about half the screen's height, turned to the viewer: blue band and wash, {BOX}, the name "Lootbox" and exactly three gold stars. Clean blue rays behind it, blue sparks falling from its edges. {CARD.format(n='second')} The three mercenaries stand at the left and look up at it, glad, one with a raised fist.

At the right end of the bottom strip, in place of the old loot icons: the gold coin with "184", and beside it two small upright loot cards of the same kind: a green one with a green book with a sword on its cover and two stars, still faded and dim because it is not won yet; and an empty blue card frame, softly glowing, waiting for the big card, to which a thin curved trail of blue sparks leads.

The only new word is "Lootbox"; the title, names and numbers of the first picture stay as they are.{END}''', [D + 'screens/midquest-1-fight.jpg', D + 'lootbox/open-6-end.jpg', X + 'l3-star-3.png'])
THREE = f'''at the left a grey card with a heap of gold coins, "+246", no stars; in the middle a green card with a green book with a sword on its cover, "Melee XP", exactly two gold stars; at the right, a little larger, with soft blue rays behind it, a blue card with {BOX}, "Lootbox", exactly three gold stars'''
GATE = 'The place is the open gate of the company\'s own stone fort at dusk, seen side-on: a wide stone arch, warm lanterns, the road and a red evening sky behind, the paved floor running down to the bottom edge. Any cloth is plain, without a sign.'
SQ = 'The three mercenaries of the second attached picture, the same faces, hair and clothes, in the same super-deformed drawing style, bold dark outlines, adult faces'
P['n1-end-a'] = (f'''A screenshot of a finished desktop game, 16:9 landscape: a quest is won and the squad is home; this is what it brought. A fantasy mercenary company management game.

The first attached picture is a finished screen of the same game, the cards of an opened lootbox: take its cards, their size and their finish. {GATE}

Across the upper middle, large, float exactly three loot cards side by side: {THREE}. {CARD.format(n='first')}

Under and before them on the floor of the gate, facing the viewer's right, big and clear: {SQ}, just home and glad: the woman in the middle throws a fist up, one laughs, one leans tired on a weapon with a bandaged arm. Nothing covers them, and they do not cover the cards. By the head of one a cream speech bubble: "Told you it was down there."

At the bottom right one gold-edged dark button, "Continue". No headings, no chest on the floor, no back arrow. The only words and numbers are "+246", "Melee XP", "Lootbox", "Told you it was down there." and "Continue".{END}''', [D + 'lootbox/open-6-end.jpg', D + 'screens/midquest-1-fight.jpg', X + 'l3-star-3.png', D + 'hold/rooms/gate-T3.jpg'])
P['n1-end-b'] = (f'''A screenshot of a finished desktop game, 16:9 landscape: a quest is won and the squad is home; one screen shows what it brought and how each of them did. A fantasy mercenary company management game.

The first attached picture is a finished screen of the same game, the cards of an opened lootbox: take its cards and their finish. {GATE} It is dimmed a little behind the interface.

The left half: {SQ}, standing side by side on the floor, big, glad. Over each floats a narrow dark see-through plate with a thin warm gold edge: the name, then a row of two icon-number pairs, a skull and a plain upright sword, then a green "+38" beside a small gold star of experience. From the left "Hesk", "3", "318"; "Tamsin", "2", "212", with a small gold tag "MVP" on top of the plate; "Maren", "0", "40".

The right half: exactly three loot cards side by side, large, their tops level, standing out bright: {THREE}. {CARD.format(n='first')}

At the bottom right one gold-edged dark button, "Continue". No headings, no chest on the floor, no back arrow. The only words and numbers are the ones in quotation marks here.{END}''', [D + 'lootbox/open-6-end.jpg', D + 'screens/midquest-1-fight.jpg', X + 'l3-star-3.png', D + 'hold/rooms/gate-T3.jpg'])
P['n1-prize'] = (f'''A screenshot of a finished desktop game, 16:9 landscape: the company has grown famous enough to be given a prize. A fantasy mercenary company management game.

The first attached picture is the game's home screen, the fort. Keep it exactly, but dark and out of focus, as when something opens over it. In the middle, large and bright, hangs exactly one loot card: a blue card with a red healing potion, "Healing Potion", exactly three gold stars, clean blue rays behind it, blue sparks falling. The second attached picture shows such cards: clean cream parchment, a broad matte painted border band in the rarity colour, a watercolour wash of the same colour behind the picture, the name and the gold stars at the foot. Right above the card, where it came from: a plump gold laurel wreath with the big gold number "120" in it. Under the card one gold-edged dark button, "Take".

No headings, no panel or window behind the card. The only new words and numbers are "Healing Potion", "120" and "Take".{END}''', [D + 'screens/fort-1-busy.jpg', D + 'lootbox/open-6-end.jpg'])
if __name__ != '__main__': P = {}
os.makedirs('prompts', exist_ok=True)
if P:
  with open('jobs.txt', 'w') as J:
    for i, (t, r) in P.items(): open(f'prompts/{i}.txt', 'w').write(t); J.write(' '.join([i, *r]) + '\n'); [open(x).close() for x in r]

