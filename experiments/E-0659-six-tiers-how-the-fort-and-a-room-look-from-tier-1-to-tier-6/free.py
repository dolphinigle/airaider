"""Round 3 (the designer): every tier of a room is a drawing of its own; no other tier's picture is attached and nothing is asked to match one. Only the measure goes along, for the people's size.
  python3 free.py -> prompts/free/<room>-T#.txt, jobs3.txt"""
import pathlib
H = pathlib.Path(__file__).resolve().parent; (H/'prompts/free').mkdir(parents=True, exist_ok=True)
T = """{name} in a fantasy mercenary company's fort, {who}. It is built of {mat}. Invent the room yourself: its shape, its layout and everything that stands in it are yours to choose, whatever {such} would really have.

Mood: {mood}

{people}

The scenery of a side-view game, seen straight on, as if the front wall were taken away. The top edge of the picture cuts straight through the back wall, below any ceiling. The room's own floor, level and dry, fills the bottom to its very edge, open and empty across the whole front.

The attached picture is only a measure: a bare wall, a bare floor and five of the company's people standing in a line. Build the room to their scale, so that each of them could stand on its floor exactly there, at exactly that size, and leave these five out. Wherever the outdoors would show through a window or an opening, paint flat, even magenta, #FF00FF, instead.

Style: Richly detailed Japanese mobile RPG anime art in vibrant colour. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows. The whole room is brightly and clearly lit, its colours strong and clean. No text, letters or numbers anywhere.
"""
TAV = {1: ("a poor new company's first: homemade, makeshift and half empty", 'rough logs and planks', 'a makeshift frontier drinking den', 'Cheerful and scrappy, lit warm by an open fire.'),
 2: ('in its second of six stages: well made and well kept', 'plaster, honey-coloured timber and terracotta', 'a cosy country alehouse', 'Friendly and warm, full of golden light.'),
 4: ("in its fourth of six stages: a rich lord's, the finest in the land", 'carved pale stone, dark polished wood and gold', 'the most expensive tavern of a great city', 'Lively and splendid, glowing with candlelight.'),
 5: ('in its fifth of six stages: fit for a king', 'white marble and gold with royal blue velvet', "a king's own banquet tavern", 'Glittering and merry, bright as day.'),
 6: ('in its sixth and last stage: a wonder out of legend, enchanted, its magic plain to see', 'green marble, silver, crystal and glowing pale-blue light', 'a tavern in a fairy tale', 'Joyful, dazzling and full of wonder, bright and colourful in every corner.')}
TOR = {1: ("a poor new company's first: crude, homemade and half empty", 'bare earth, rock and raw wood', 'a pit dug by hand and used in secret', 'Dread, raw and savage, lit fiercely by an open fire.'),
 2: ('in its second of six stages: well made, everything in working order', 'red brick, tarred timber and black iron', "a professional torturer's workshop", 'Dread, hot and close, a red glow into every corner.'),
 3: ('in its third of six stages: solid and well equipped', 'cold grey stone and forged iron', 'an old castle dungeon', 'Dread, cold and merciless, hard light on bare stone against the red of hot iron.'),
 5: ("in its fifth of six stages: a king's, cruelly elegant", 'black marble, polished brass and gold with crimson velvet', 'the private torture chamber of a tyrant who loves beautiful things', 'Dread behind luxury, everything gleaming, clearly lit by many flames.'),
 6: ('in its sixth and last stage: a nightmare out of legend, enchanted, its magic plain to see', 'dark enchanted marble, silver and crystal with ghostly blue fire', "a dark sorcerer's torture chamber", 'Dread, unearthly, the whole room lit bright by blue and violet fire.')}
GUESTS = 'A handful of guests sit and stand at the back, small in the distance, about half as tall as the people on the measure: grown men and women between thirty and sixty, humans, orcs and elves, fully dressed, drinking and laughing.'
J = []
for k, name, D, who in (('tavern', 'The tavern', TAV, GUESTS), ('torture', 'The torture chamber', TOR, 'Nobody is in the room. It is scrubbed clean, waiting.')):
    for n, (a, m, s, mood) in D.items(): (H/f'prompts/free/{k}-T{n}.txt').write_text(T.format(name=name, who=a, mat=m, such=s, mood=mood, people=who)); J.append(f'free/{k}-T{n} raw/ref/measure.png')
(H/'jobs3.txt').write_text('\n'.join(J)+'\n'); print(len(J))
# round 4: "invent the room" alone fell back to one layout (thing left, fire middle, thing right; Haiku 4 and 6 of 10 different), so each tier says in one line what KIND of place it is
PLACE = {('tavern', 2): ('a tall country alehouse on two floors: a wide staircase climbs to a gallery full of drinkers, and the bar is tucked in under it', 'the gallery and the plaster of the back wall'),
 ('tavern', 5): ("a royal pleasure pavilion: a row of white columns open to the palace gardens behind, and a great round golden bar standing by itself in the middle at the back", 'the columns and the open air between them'),
 ('torture', 1): ('a natural cave used in secret: stakes driven into the mud, hooks and ropes hung from the bare rock, a black pool and a bonfire', 'the bare rock'),
 ('torture', 2): ('a brick kiln cellar: a whole row of roaring round oven mouths along the back, with irons heating in every one, as bright as a forge', 'the brick of the ovens'),
 ('torture', 3): ('the drowned cistern of an old castle: rows of thick stone pillars going far back over dark water, a great water wheel, cages lowered into the water, torches on every pillar', 'the pillars'),
 ('torture', 5): ('a private theatre: a raised stage with crimson curtains and one splendid machine on it like the star of the show, gilded boxes and velvet armchairs for those who come to watch', 'the curtains and the gilded boxes'),
 ('torture', 6): ('an island of dark marble before a bottomless chasm of blue fire: broken stone slabs float in the air, chains move by themselves like snakes, and a giant hand of black crystal rises from the deep', 'the open chasm and its glowing far wall')}
J = []
for (k, n), (place, top) in PLACE.items():
    a, m, s, mood = (TAV if k == 'tavern' else TOR)[n]; t = T.format(name='The tavern' if k == 'tavern' else 'The torture chamber', who=a, mat=m, such=s, mood=mood, people=GUESTS if k == 'tavern' else 'Nobody is in the room. It is scrubbed clean, waiting.')
    x, y = t.index('Invent the room yourself'), t.index('\n\nMood'); t = t[:x]+f'It is {place}. Everything else about it is yours to invent.'+t[y:]
    t = t.replace('The top edge of the picture cuts straight through the back wall, below any ceiling.', f'The top edge of the picture cuts straight through {top}.').replace('The attached picture is only a measure: a bare wall, a bare floor and', 'The attached picture is only a measure of size, not of layout:')
    if (k, n) == ('torture', 3): t = t.replace('hard light on bare stone against the red of hot iron', 'torchlight glittering on the water')
    (H/f'prompts/free/{k}-T{n}b.txt').write_text(t); J.append(f'free/{k}-T{n}b raw/ref/measure.png')
(H/'jobs4.txt').write_text('\n'.join(J)+'\n'); print(len(J))
# round 5: the ceilings painted out of four finished pictures (an edit of the same picture, never of another tier), and Tavern 4 in a place of its own
EDIT = """Edit the attached picture of a game room. At its top edge a ceiling shows: {bad}. Take it away and let {wall} run straight on up to the very top edge of the picture, from side to side, as if the camera simply saw no higher. Things that hang down hang from above the picture. Everything else stays exactly as it is: the room, every thing in it, the people if there are any, the floor, the light, the colours, the drawing style, and the flat magenta where the outdoors shows.
"""
J = []
for i, bad, wall in (('tavern-T2b', 'a row of wooden beams and rafters', 'the plaster and timber posts of the back wall'), ('torture-T1b', 'a cave roof with stalactites, and wooden beams in the corners', 'the bare rock wall'), ('torture-T2b', 'a row of heavy wooden beams', 'the brick wall above the ovens'), ('torture-T3b', 'stone vaults and a crossing iron beam', 'the tall stone pillars and the dim distance between them')):
    o = i[:-1]+'c'; (H/f'prompts/free/{o}.txt').write_text(EDIT.format(bad=bad, wall=wall)); J.append(f'free/{o} raw/pics/free/{i}.png')
a, m, s, mood = TAV[4]; t = T.format(name='The tavern', who=a, mat=m, such=s, mood=mood, people=GUESTS); x, y = t.index('Invent the room yourself'), t.index('\n\nMood')
t = t[:x]+'It is a wine lounge for nobles and rich captains: private booths behind heavy green curtains, a small stage with a harp and a grand organ, walls of wine bottles behind gilded lattice, and a long bar at the right carved like the prow of a ship. Everything else about it is yours to invent.'+t[y:]
t = t.replace('The top edge of the picture cuts straight through the back wall, below any ceiling.', 'The top edge of the picture cuts straight through the wine racks and the organ pipes.').replace('The attached picture is only a measure: a bare wall, a bare floor and', 'The attached picture is only a measure of size, not of layout:'); (H/'prompts/free/tavern-T4b.txt').write_text(t); J.append('free/tavern-T4b raw/ref/measure.png')
(H/'jobs5.txt').write_text('\n'.join(J)+'\n')
