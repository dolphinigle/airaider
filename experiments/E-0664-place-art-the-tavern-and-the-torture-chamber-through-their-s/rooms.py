"""The Tavern and the Torture Chamber at tiers 1 to 6: prompts from the agreed concepts (E-0648 tiers.txt), the tier's materials named once (place-art.md, The six tiers), a mood, and the measure picture; no other reference.  python3 rooms.py -> prompts/<room>-T<n>.txt (a, b: two takes of the same text)"""
import sys, pathlib; H = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(next(H.parent.glob('E-0648-*'))))
from blind_names import load
B = {b['now']: b for b in load()}
UP = {1: 'logs and planks', 2: 'rough brown stone and timber', 3: 'neat grey castle stone and oak', 4: 'white-ish brick and dark polished hardwood', 5: 'white marble and gold, with a few accents of black granite', 6: 'pale stone, with emerald-green marble and silver-blue mithril as accents'}
DOWN = {1: 'bare dug earth, with upright timber posts against the wall', 2: 'rough brown fieldstone and timber', 3: 'dark blue-grey stone and iron', 4: 'whitewashed stone, dark hardwood and steel', 5: 'polished black marble edged with gold', 6: 'grey stone with silver-blue mithril'}
PLACE = {1: 'handmade and humble', 2: 'small, plain and sturdy', 3: 'proud and well built', 4: 'rich and luxurious', 5: 'royal and splendid', 6: 'legendary, the finest in the world'}
DREAD = {1: 'a crude cellar', 2: 'a rough, heavy dungeon', 3: 'a strict, cold dungeon', 4: 'a dungeon run with skill and order', 5: 'a cold, perfect, royal dungeon', 6: 'a dungeon out of a nightmare'}
FIRE = {1: 'The fire pit and the lamp', 2: 'The hearth', 3: 'The braziers', 4: 'The coals', 5: 'The bright lamp and gilded candle stands', 6: 'The cold blue fire'}
VERB = {1: 'light', 2: 'lights', 3: 'light', 4: 'light', 5: 'light', 6: 'lights'}
TOP = ('The back wall is very tall: that wall alone, of {m}, fills the whole top edge of the picture from left to right, and the edge cuts straight through its chimney and its windows.', 'The back wall is very tall: that wall alone, of {m}, fills the whole top edge of the picture from left to right. Whatever hangs comes down on chains from above the picture.')
GUEST = "Background people: at the tables at the back sit and stand a handful of guests, small in the distance: grown men and women between forty and sixty, weathered humans, bearded dwarves, burly orcs and tall elves, fully dressed, drinking, laughing and telling stories, busy with one another. They have the same chibi build as the people on the measure, about half as tall.\n\n"
A = """{name}, a room in a fantasy mercenary company's fort. {concept}{bar}

{guest}It is {place}, built of {mat}. Mood: {mood} Design it yourself, as beautiful as you can.

The scenery of a side-view game, seen straight on, as if the front wall were taken away. {top} The room's own floor, level and dry, fills the bottom to its very edge, open across the whole front.

The attached picture is only a measure: a bare wall, a bare floor, and five of the company's people standing in a line. Build the room to their scale, so that each of them could stand on its floor exactly there, at exactly that size. {who}Leave these five out, and keep the floor at the front empty for them.

Style: Richly detailed Japanese mobile RPG anime art in vibrant colour. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows. The whole room is brightly and clearly lit, its colours strong and clean. No text, letters or numbers anywhere.
"""
def save(i, t): [(H/f'prompts/{i}{v}.txt').write_text(t) for v in 'ab']
if __name__ == '__main__':
  for n in range(1, 7):
      name, c = B['Tavern']['t'][n-1]
      save(f'tavern-T{n}', A.format(name=name, concept=c, bar=' The bar stands at the left, nearest the viewer, as wide as a third of the picture and hip high to a person, with floor behind it.', guest=GUEST, place=PLACE[n], mat=UP[n], mood='loud, merry and warm, an evening after a good day.', top=TOP[0].format(m=UP[n].split(',')[0]), who='The one at the left is the barkeep, who stands behind the bar. '))
      name, c = B['Torture Chamber']['t'][n-1]
      save(f'torture-T{n}', A.format(name=name, concept=c, bar=' All of it stands along the back wall.', guest='', place=DREAD[n]+' below the ground, without windows', mat=DOWN[n], mood=f'dread; this room exists to frighten whoever is brought in. {FIRE[n]} {VERB[n]} every cruel thing in it plainly. The room is empty of people and scrubbed clean, waiting.', top=TOP[1].format(m=DOWN[n].split(',')[0]), who=''))
