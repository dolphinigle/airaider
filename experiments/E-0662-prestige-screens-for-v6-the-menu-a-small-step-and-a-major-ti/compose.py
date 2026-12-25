"""Round 1: the Prestige menu in four ways, a small step in two, a new tier in four. Writes prompts/p1-*.txt and jobs.txt"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__))); D = '../../docs/img/concept-art/'
END = ' All lettering is horizontal, sharp and easy to read. Stars are plain plump gold five-pointed stars. Every person is a grown adult with a mature face. Cloth, banners and shields are plain, without a sign or a letter. No cross shapes, no mouse pointer.\n\nBackground: opaque, painted to every edge.'
GAME = 'A screenshot of a finished desktop game, 16:9 landscape. A fantasy mercenary company management game, painted as richly detailed Japanese mobile RPG anime art. '
CARD = 'small upright loot cards of clean cream parchment, taller than wide, each with a broad matte painted border band in its rarity colour, a watercolour wash of the same colour behind its picture and its gold stars at the foot'
ROAD = '''- "160": a purple card with a cage half draped with a cloth, four stars, taken;
- "169": a green card with a closed bronze-bound chest, two stars, taken;
- "178": a blue card with a red healing potion, two and a half stars, taken;
- "189": a green card with a closed chest, two stars: the next one, a little larger than the others and softly lit;
- "200": a green card with a milky blue glass orb, two stars;
- "212": two cards side by side, a purple one with a relic wrapped in linen and cord, four stars, and a blue one with a green book with a sword on its cover, two and a half stars.'''
TAKEN = 'A card already taken is dim, with a small round green tick on its corner; a card still ahead is bright.'
SRC = 'the gate "70", the library "48", the exhibition hall "42", the guild hall "18" and a small shelf of relics "8"'
SQ = 'the three mercenaries of the {} attached picture, the same faces, hair and clothes'
P = {}
P['p1-menu-a'] = ([D + 'screens/building-10-museum.jpg', 'raw/refs/road.png', D + 'screens/fort-1-busy.jpg'], GAME + f'''This is the screen that opens when the player clicks the company's fame, called Prestige: how far it has come, what each next step gives, and where it comes from.

The first attached picture is a finished screen of the same game: take its finish, its dark see-through panels with a thin warm gold edge line, its bold serif lettering, its violet gem and its glossy painted icons. The third attached picture is the fort, the game's home screen: here it lies behind everything, dark and out of focus. At the top right a round close button.

Top left, large: a big violet gem with a very big "186", beside it a green up arrow "4", and further right, smaller, "48 free".

Across the whole middle runs the road of fame, the heart of the screen, as in the second attached picture, which is its plan: one long gold-edged bar, filled with glowing violet from the left to between the third and the fourth step, and at the end of the fill a small bright violet gem standing on the bar. Over it stand {CARD}. Under each step its number. From left to right:
{ROAD}
{TAKEN}
The first step and the last one begin a new rank, and each is a tall gold milestone standing out from the bar, with a large carved nameplate over its cards: over "160" the plate "Reputable", under it a small sealed quest paper "Lv 8" and two small heads "14"; over "212" the plate "Respected", grander, still dark but gold-rimmed, under it a small sealed quest paper "Lv 9" and two small heads "15". The bar runs on past the right edge of the screen, with a round arrow button at each end of the road.

Along the bottom, five wide low picture tiles side by side, each a painting of one place in the fort with a violet gem and its number: {SRC}.

No headings, no explanations. The only words and numbers are the ones in quotation marks here, each exactly once.''')
P['p1-menu-b'] = ([D + 'screens/building-10-museum.jpg', 'raw/refs/road.png', D + 'hold/final/mixed-T3.jpg'], GAME + f'''This is the screen that opens when the player clicks the company's fame, called Prestige: a mountain the company climbs.

The whole screen is one great painting: a high mountain in golden evening light, a pale stone road winding up it from the bottom to the clouds. The road passes broad stone terraces, one for each rank of fame. On the lowest terrace, in the lower part of the picture, stands the company's own stone fort, small, the one of the third attached picture, with a few tiny adult mercenaries on the road before it, and by it a large carved stone nameplate in gold letters, "Reputable", with a small sealed quest paper "Lv 8" and two small heads "14". On the terrace above it, past the middle of the picture, a grand gateway with a larger nameplate, "Respected", a small sealed quest paper "Lv 9" and two small heads "15". Far above in the clouds, small and pale, a palace terrace with the plate "Popular", and shining peaks beyond it.

Along the road between the terraces stand the steps, {CARD}, large enough to read, each beside a small milestone with its number; the second attached picture is the plan of these cards. From the bottom up:
{ROAD}
{TAKEN} The road is lit with a warm violet glow from the bottom to just before "189", where a bright violet gem hovers over it.

Down the right side, one slim dark see-through panel with a thin warm gold edge line, in the finish of the first attached picture: at the top a big violet gem with a very big "186", a green up arrow "4", and under it "48 free"; below, five small paintings of places in the fort, one under another, each with a violet gem and its number: {SRC}. At the top right corner a round close button.

No headings, no explanations. The only words and numbers are the ones in quotation marks here, each exactly once.''')
P['p1-menu-c'] = ([D + 'screens/building-10-museum.jpg', 'raw/refs/road.png', D + 'loot/quest-end.jpg'], GAME + f'''This is the screen that opens when the player clicks the company's fame, called Prestige: a gallery, where every rank of fame is a painting of how the world treats the company now.

A dark panelled wall of the company's own hall, warmly lit. On it hang two very large paintings in heavy carved gold frames, filling the upper two thirds of the screen side by side. The left one, bright and finished: a busy inn, where the innkeeper himself brings his best wine to {SQ.format('third')}, at the best table, while the other guests look up; on its frame the carved gold plate "Reputable". The right one is half hidden under a heavy violet cloth that has slipped down from one corner, so that only part of the painting shows, a snowy market street where people take off their hats; on its frame the plate "Respected", dim. Under the left plate a small sealed quest paper "Lv 8" and two small heads "14"; under the right plate a small sealed quest paper "Lv 9" and two small heads "15".

Under the paintings, across the whole width, runs one long gold-edged bar, filled with glowing violet from the left to between the third and the fourth step, with a small bright violet gem at the end of the fill. On it stand {CARD}, as in the second attached picture, which is their plan; under each step its number. From left to right:
{ROAD}
{TAKEN}

Top left over the frames, a violet gem with a big "186", a green up arrow "4" and, smaller, "48 free". Along the very bottom a slim dark strip in the finish of the first attached picture with five small paintings of places in the fort, each with a violet gem and its number: {SRC}. At the top right a round close button.

No headings, no explanations. The only words and numbers are the ones in quotation marks here, each exactly once.''')
P['p1-menu-d'] = ([D + 'screens/fort-5-data-view.jpg', 'raw/refs/road.png', D + 'screens/building-10-museum.jpg'], GAME + f'''This is what opens when the player clicks the company's fame, called Prestige: the fort itself shows where the fame comes from, and the road of fame runs below it.

The upper two thirds: the company's stone fort of the first attached picture, side-on, its rooms open, the autumn sky behind it. Every room is dark and quiet but the ones that earn fame: those shine in violet light with drifting violet sparks, each with a large violet gem and a big white number over it: the open gate in the middle of the ground floor "70", the library "48", the exhibition hall "42", the guild hall "18"; and small violet gems glitter by the relics on the walls of a few other rooms, with one gem and "8" by them. No other room has a number, a name or a colour. The top bar, the menus, the goods column and the unit cards of that picture are gone.

Top left on a soft dark shade: a big violet gem with a very big "186", beside it a green up arrow "4", and, smaller, "48 free". Top right a round close button.

The lower third, on a dark see-through shade with a thin warm gold edge line, in the finish of the third attached picture: the road of fame, as in the second attached picture, which is its plan: one long gold-edged bar across the whole width, filled with glowing violet from the left to between the third and the fourth step, with a small bright violet gem at the end of the fill. Over it stand {CARD}. Under each step its number. From left to right:
{ROAD}
{TAKEN}
The first step and the last one begin a new rank: over "160" a carved gold plate "Reputable", beside it a small sealed quest paper "Lv 8" and two small heads "14"; over "212" a grander plate "Respected", beside it a small sealed quest paper "Lv 9" and two small heads "15". The bar runs on past the right edge.

No headings, no explanations. The only words and numbers are the ones in quotation marks here, each exactly once.''')
P['p1-step-a'] = ([D + 'screens/week-1-merc-company.jpg', 'raw/refs/step.png', D + 'lootbox/open-6-end.jpg'], f'''Edit the first attached picture, a finished full game screen, 16:9: the end of a week in a fantasy mercenary company management game. The company's fame, the violet gem, has just reached its next step, and the prize springs out of its bar. Change only the panel with the violet gem in the left column and what rises out of it; everything else stays exactly as it is, pixel for pixel.

In that panel the numbers now read "126 / 133" and the green up arrow "5.1" stays. The violet bar has just run full: it blazes with violet light from end to end, with a burst of violet and gold sparks at its right end. Out of that burst a loot card has sprung up: it hangs large and bright over the panel's right part and reaches out over the panel's edge, tilted a little, about twice as tall as the panel's bar and graph together: a green card with a closed chest and exactly two gold stars, as in the second attached picture, in the finish of the cards in the third: clean cream parchment, a broad matte painted border band, a green watercolour wash behind the chest, and its name, "Lootbox". Soft green rays behind it. At the end of the bar, where the treasure chest and the hourglass stood, stands a very small blue card with a red potion, the next prize.

No button, no window, no other new words.''')
P['p1-step-b'] = ([D + 'screens/fort-1-busy.jpg', 'raw/refs/step.png', D + 'lootbox/open-6-end.jpg'], f'''Edit the first attached picture, a finished full game screen, 16:9: the fort, the home screen of a fantasy mercenary company management game. The week has just opened and the company's fame, the violet gem in the top bar, has reached its next step; the prize drops out of it. Everything else stays exactly as it is, bright and sharp, pixel for pixel: the fort, the top bar, the goods, the unit cards.

The violet gem in the top bar flares up with violet light and small sparks, and its slim gauge is full and blazing. From it a short trail of violet and gold sparks falls to a loot card that hangs right under it over the upper part of the fort, clearly readable, about a fifth of the screen's height, tilted a little: a green card with a closed chest and exactly two gold stars, as in the second attached picture, in the finish of the cards in the third: clean cream parchment, a broad matte painted border band, a green watercolour wash behind the chest, and its name, "Lootbox". Soft green rays behind it, and beside it a small violet gem with the number "189".

No button, no window, the fort is not darkened, no other new words.''')
NEW = '''Right under the name, side by side, quite large and clear: a small sealed quest paper with "Lv 8", a gold arrow and "Lv 9"; and two small heads with "14", a gold arrow and "15". At the bottom right one gold-edged dark button, "Onward". No headings, no window, no other panels. The only words and numbers are "Respected", "Lv 8", "Lv 9", "14", "15" and "Onward".'''
WHY = 'The great moment of the whole game: the company has just become so famous that it reaches a new rank, "Respected". It fills the whole screen. '
P['p1-tier-a'] = ([D + 'hold/rooms/gate-T3.jpg', D + 'hold/final/mixed-T3.jpg', D + 'loot/quest-end.jpg'], GAME + WHY + f'''The people have come to the company's gate.

We stand outside, before the company's own stone fort at dusk, the stone of the first two attached pictures: a great round-arched gate with its doors wide open and warm light pouring out, and over it a battlement. On the road before the gate a crowd of many kinds of grown men and women, seen mostly from behind and the side, some small in the distance: farmers, traders, soldiers, wolf-eared and cat-eared folk, elves, an orc, a dragonkin. They cheer, take off their hats, throw petals and lift lanterns. High on the battlement over the arch, lit from below, stand {SQ.format('third')}, waving down, one a little embarrassed.

Across the upper part of the picture, very large, in heavy carved gold letters lit from within: "Respected". Petals and gold sparks drift through the whole air.

{NEW}''')
P['p1-tier-b'] = ([D + 'loot/quest-end.jpg', D + 'lootbox/open-6-end.jpg'], GAME + WHY + f'''Each rank has its own great painting of how the world treats the company now; this is the one for "Respected".

A winter market in a snowy town, late sun between tall timber houses. {SQ.format('first')[0].upper() + SQ.format('first')[1:]}, walk side by side down the middle of the street toward us, large, their breath in the cold air. The whole crowd has stepped back to let them through: grown traders, hunters, a town guard and wolf-eared, cat-eared and elven folk line both sides and take off their hats; at one stall the trader pushes the woman's coin back across the counter with a smile and a bow. The three carry it each in their own way: proud, amused, a bit shy. A calm, warm, dignified picture with deep space and golden light.

Across the lower third, very large, in heavy carved gold letters, "Respected", with a soft dark shade behind it so that it reads at once. Gold sparks drift up past it.

{NEW}''')
P['p1-tier-c'] = ([D + 'hold/final/mixed-T3.jpg', '../../v5/public/img/map/world.jpg', D + 'screens/quest-1-selection.jpg'], GAME + WHY + f'''The name travels over the land.

The world of the second attached picture, seen from high in the air as a living painted land in the last light, not as paper: forests, snowy mountains, rivers, a coast with ships, small towns. In the middle of it, small but bright, the company's own stone fort of the first attached picture on its hill. From it a great ring of golden light has just rolled out over the land: inside the ring every town, camp and harbour has lit its lamps and fires and shines warm gold, roads glow like threads between them, and tiny riders and ships carry the news outward; outside the ring the land still lies in blue dusk, and at its edge the next towns are just lighting up.

Across the upper part, very large, in heavy carved gold letters lit from within: "Respected".

{NEW}''')
P['p1-tier-d'] = ([D + 'opening/foyer-T3.jpg', D + 'loot/quest-end.jpg'], GAME + WHY + f'''The company hangs its new rank in its own hall.

The hall of the first attached picture, the company's own stone foyer, at night with every lamp and candle lit. From high under the roof a huge woven tapestry has just rolled open down the back wall and still swings, dust and gold sparks flying off it: it shows, woven in rich wool, {SQ.format('second')}, riding through a town whose people take off their hats, and across its top, very large, woven in shining gold thread, "Respected". At its left and right hang the smaller, older tapestries of the ranks before it, half in shadow, with no words. On the hall's floor, running down to the bottom edge of the picture, the company itself celebrates before it, seen from the side and behind: about ten grown mercenaries of many kinds, humans, a wolf-eared man, an elf woman, an orc, a dragonkin, lifting tankards, one on another's shoulders, some pointing up at the tapestry; the three of the second attached picture stand in front, clear and large, in the same super-deformed drawing style with bold dark outlines.

{NEW.replace('Right under the name', 'On a soft dark shade under the tapestry')}''')
for k, (r, t) in P.items(): open(f'prompts/{k}.txt', 'w').write(t + END)
open('jobs.txt', 'w').write('\n'.join(' '.join([k, *r]) for k, (r, _) in P.items()) + '\n')
import itertools; [print('missing', f) for r, _ in P.values() for f in r if not os.path.exists(f)]
