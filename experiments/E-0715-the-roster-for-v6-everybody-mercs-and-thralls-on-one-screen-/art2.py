"""Round 5: the accepted-in-content mock goes to the painter, with our interface's concept; the look is the painter's (D-1103, the designer: "make it artistic and beter ui overall, let them try").
free-1 had the mock attached and stayed its table; free-2 gets the same facts in words only.
python3 art2.py -> raw/ref/r5-*.jpg, prompts/free-*.txt, jobs2.txt; then ./draw.sh <a line of jobs2.txt>"""
import json, os, re; from PIL import Image, ImageDraw, ImageFont
os.chdir(os.path.dirname(os.path.abspath(__file__))); C = '../../docs/img/concept-art/'; F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
s = open('raw/page/data.js').read(); D = json.loads(s[s.index('{'):s.rindex('}') + 1]); L = sorted(D['U'], key=lambda u: (-(u['lv'] + u['r'] / 10), -u['lv']))[:10]; T = L[0]; I = 'raw/page/i/'; slug = lambda k: k.lower().replace(' ', '-').replace("'", '')
Image.open('raw/look/rows.png').convert('RGB').resize((1672, 941), Image.LANCZOS).save('raw/ref/r5-mock.jpg', quality=95)
Image.open(f"{I}s{T['i']}.webp").convert('RGB').save('raw/ref/r5-splash.jpg', quality=94)
def board(fs, out):
    b = Image.new('RGB', (1680, 950), 'white')
    for i, f in enumerate(fs): b.paste(Image.open(C + f + '.jpg').convert('RGB').resize((836, 471), Image.LANCZOS), (i % 2 * 844, i // 2 * 479))
    b.save(f'raw/ref/{out}.jpg', quality=93)
board(['screens/jobs-1-main', 'merc/unit-page-1-merc', 'screens/mood-1-morale', 'screens/build-2-building-tree'], 'r5-feel-a'); board(['inventory-guide/01-page', 'screens/quest-2-assignment', 'screens/journal-1-portraits', 'screens/start-3-create'], 'r5-feel-b')
b = Image.new('RGB', (5 * 300, 2 * 350), 'white'); d = ImageDraw.Draw(b)   # the ten faces, large
for i, u in enumerate(L): m = Image.open(f"{I}f{u['i']}.webp").convert('RGBA').resize((280, 280), Image.LANCZOS); x, y = i % 5 * 300 + 10, i // 5 * 350 + 6; b.paste(m, (x, y), m); d.text((x + 140, y + 290), u['n'], 'black', F(30), 'ma')
b.save('raw/ref/r5-faces.jpg', quality=93)
K = [(k, 'sk-' + slug(k)) for k in dict.fromkeys(z[0] for u in L for z in u['sk'])] + [(n, 'at-' + k) for n, k in (('Strength', 'str'), ('Dexterity', 'dex'), ('Intelligence', 'int'), ('Charisma', 'cha'), ('Constitution', 'con'))] + [('Morale', 'morale'), ('Terror', 'terror')] + [(j, 'b-' + slug(j)) for j in dict.fromkeys(u['job'] for u in L if u['job'])]
w = 8; b = Image.new('RGB', (w * 200, -(-len(K) // w) * 190), 'white'); d = ImageDraw.Draw(b)
for i, (n, k) in enumerate(K): m = Image.open(f'{I}{k}.webp').convert('RGBA'); m = m.resize([round(v * 140 / max(m.size)) for v in m.size], Image.LANCZOS); x, y = i % w * 200, i // w * 190; b.paste(m, (x + (200 - m.width) // 2, y + 4), m); d.text((x + 100, y + 150), n, 'black', F(20), 'ma')
t = Image.open('raw/ref/r5-faces.jpg'); o = Image.new('RGB', (b.width, t.height + b.height), 'white'); o.paste(t, ((b.width - t.width) // 2, 0)); o.paste(b, (0, t.height)); o.save('raw/ref/r5-people-icons.jpg', quality=93)   # the tool takes five pictures at most
tot = lambda a: a[0] + a[1]; sp = lambda a, b: f"{a}{'+' if b > 0 else '−'}{abs(b)}" if b else str(a); stars = lambda n: f"{n:g} gold star{'s' * (n != 1)}"; who = lambda u: f"{u['race']} {u['g']}"
rows = '\n'.join(f"{i}. \"{u['n']}\", level \"{u['lv']}\", {who(u)}, {'thrall' if u['t'] else 'merc'}, works at \"{u['job'] or 'No job'}\". Attributes {', '.join(str(tot(a)) for a in u['at'])}. Skills: {', '.join(f'{z[0]} {z[2] + z[3]} with {stars(z[1])}' + (', at its cap' if z[4] else '') for z in u['sk'])}. {len(u['tr'])} traits. {'Terror' if u['t'] else 'Morale'} {u['mo']}.{' Hurt.' if u['hurt'] else ''}" for i, u in enumerate(L, 1))
card = f'''"{T['n']}", level "{T['lv']}", {stars(T['r'])}, "{T['race'].title()} {T['g']}", works at "{T['job'] or 'No job'}", {'Terror' if T['t'] else 'Morale'} "{T['mo']}". Attributes: {', '.join(f'{n} "{sp(*a)}"' for n, a in zip(('Strength', 'Dexterity', 'Intelligence', 'Charisma', 'Constitution'), T['at']))}. Skills: {', '.join(f'{z[0]} "{sp(z[2], z[3])}" with {stars(z[1])}' for z in T['sk'])}. Traits, each a small picture with its word: {', '.join(f'"{t[1]}"' for t in T['tr'])}. Her relic, and a button "Open".'''
open('prompts/free-1.txt', 'w').write(f'''The Roster screen of a finished, beautiful fantasy management game for the PC, 16:9 landscape, 1672 x 941 pixels, seen straight on and filling the picture. In this game the player leads a ragged company of mercs and thralls, builds their fort room by room and sends them on quests. The Roster is the screen the player opens most: everybody in the company, compared at a glance, and the one they have picked shown large.

YOUR JOB. Attached picture 1 is our plain working version of this screen. Its facts are right; its looks are dull, a table with boxes. Redesign it as the game's best artist and interface designer would: more beautiful, more alive, easier to read and a joy to use. The shapes, spacing, grouping, ornament, lettering, colour, and how a level, a star, a skill, an attribute or a trait is shown are all yours to invent.

WHAT STAYS
- People as rows on the left, one under the other, so the same fact stands in the same column and is easy to compare. At least eight whole rows, large enough to read.
- On the right the picked person, the first row, with the painting of attached picture 2 large: her face and figure whole, unchanged, nothing lying over her face.
- Each row: face, level, name, race and gender, workplace, five attributes, every skill with its number and stars, traits as small pictures, Morale or Terror, the relic. A skill at its cap is red, and nothing else is red.
- Over the rows, quiet: nine small filters, "48 of 48", one sort button. The bar along the top edge of picture 1 stays as it is. A cross to close.

OUR INTERFACE, IN SHORT
- Paper and ink. Facts lie on light handmade paper in dark ink, everything matte: no metal, glass, glow or glossy badges.
- Pictures first, few words. The eye goes first to people, then to the numbers that matter; what matters less is smaller and quieter.
- It plays like a game and never looks like a spreadsheet: things look like objects one can pick up and press.
- Icons are little colour woodcuts: bold carved lines, a few matte inks.
- People are painted in full colour. A person's rank is a colour: grey, green, blue, purple, gold. A narrow carved wooden strip in that colour stands beside a person's picture: laurel for mercs, chain for thralls.
- Ornament is late medieval woodcut, free on the paper, only where there is room, never under a word or a number.

THE OTHER PICTURES. Pictures 3 and 4 show eight other screens of this same game: this one belongs beside them; copy none of their layouts, people or words. Picture 5 shows, at the top, the faces of the ten people, large, and under them our icons; use these faces and icons. The names under the icons are only for you.

THE PICKED PERSON. {card}

THE ROWS, in this order; the attributes are Strength, Dexterity, Intelligence, Charisma, Constitution:
{rows}

WORDS. Only the names, workplaces, traits and words given here in quotes, spelled exactly so, and the numbers; a sturdy book serif, horizontal, large enough to read with ease. No headings over columns, no other writing, no scribbles that stand for text. Everybody is a grown adult with a mature face.
''')
sk8 = lambda u: ', '.join(f"{z[0]} {z[2] + z[3]} with {stars(z[1])}" + (', capped' if z[4] else '') for z in u['sk'])
rows8 = '\n'.join(f"{i}. \"{u['n']}\", level \"{u['lv']}\", {who(u)}, {'thrall' if u['t'] else 'merc'}, \"{u['job'] or 'No job'}\", rank {('grey', 'green', 'blue', 'purple', 'gold')[int(u['r']) - 1]}. Attributes {', '.join(str(tot(a)) for a in u['at'])}. Skills: {sk8(u)}. {len(u['tr'])} traits. {'Terror' if u['t'] else 'Morale'} {u['mo']}.{' Hurt.' if u['hurt'] else ''}" for i, u in enumerate(L[:8], 1))
card2 = card.replace('Skills: ' + card.split('Skills: ')[1].split('. Traits')[0], 'Skills: ' + ', '.join(f'{z[0]} "{sp(z[2], z[3])}" with {stars(z[1])}' + (', capped' if z[4] else '') for z in T['sk']))
open('prompts/free-2.txt', 'w').write(f"""The Roster screen of a finished, beautiful fantasy management game for the PC, 16:9 landscape, 1672 x 941 pixels, seen straight on and filling the picture. In this game the player leads a ragged company of mercs and thralls, builds their fort room by room and sends them on quests. The Roster is the screen the player opens most: here they are proud of their people, compare them at a glance and find who is best at what.

YOUR JOB. Invent this screen as the game's best artist and interface designer. Start from one strong idea of what the Roster is as a thing in the game's world, and let everything on it follow from that idea. The plain answer, a table whose every row is a line of small boxes, is what we have already and want to leave behind. A person's row should feel like that person: the face large, the best skill the first thing one reads, the rest calmer beside it.

THE LAYOUT
- Left, about two thirds: eight people, one under the other, each a wide low piece of its own. The same fact stands in the same place on each, so people compare easily.
- Right, about one third: the picked person, who is the first of the eight, with the painting of attached picture 1 large, whole from head to boots, unchanged, nothing lying over it. Her facts stand under or beside it.
- Along the top edge the game's bar, thin, as on the screens in pictures 2 and 3. Under it, small and quiet: nine round filters, "48 of 48", one button for the order, a cross to close.

ON EACH PERSON: face, level, name, race and gender as small signs, workplace with its picture, five attributes, every skill as its picture with number and gold stars, traits as small pictures without words, Morale or Terror, the relic. Stars and trait pictures are large enough to count and recognise. A capped skill has its number in red; nothing else is red. Somebody hurt wears a small bandage sign.

OUR INTERFACE, IN SHORT
- Paper and ink. Facts lie on light handmade paper in dark ink, everything matte: no metal, glass, glow or glossy badges.
- Pictures first, few words. The eye goes first to people, then to the numbers that matter; what matters less is smaller and quieter.
- It plays like a game and never looks like a spreadsheet: things look like objects one can pick up and press.
- Icons are little colour woodcuts: bold carved lines, a few matte inks, standing free on the paper without a box.
- People are painted in full colour. A person's rank is a colour: grey, green, blue, purple, gold. A narrow carved wooden strip in that colour stands beside their picture: laurel for mercs, chain for thralls.
- Ornament is late medieval woodcut, free on the paper, only where there is room, never under a word or a number.

THE OTHER PICTURES. Pictures 2 and 3 show eight other screens of this same game: this one belongs beside them; copy none of their layouts, people or words. Picture 4 shows, at the top, the faces of the people, and under them our icons; use these faces and icons. The names under the icons are only for you.

THE PICKED PERSON. {card2}

THE EIGHT, in this order; the attributes are Strength, Dexterity, Intelligence, Charisma, Constitution:
{rows8}

WORDS. Only the names, workplaces, traits and words given here in quotes, spelled exactly so, and the numbers; a sturdy book serif, horizontal, large enough to read with ease. No headings, no other writing, no scribbles that stand for text. Everybody is a grown adult with a mature face.
""")
J = lambda i, r: f'{i} 1672x941 ' + ' '.join(f'raw/ref/r5-{x}.jpg' for x in r) + '\n'
open('jobs2.txt', 'w').write(J('free-1', ('mock', 'splash', 'feel-a', 'feel-b', 'people-icons')) + J('free-2', ('splash', 'feel-a', 'feel-b', 'people-icons')))
# free-1b: free-1 corrected (the designer: traits in one column on every row; the name on the mock's dark see-through band)
m = Image.open('raw/look/rows.png').convert('RGB'); m.crop((1340, 48, 1920, 812)).save('raw/ref/r5-name-band.jpg', quality=94)
open('prompts/free-1b.txt', 'w').write(f"""Edit attached picture 1, a finished game screen, 1672 x 941 pixels, 16:9 landscape. Keep its whole design: the paper, frames, lettering, icons, colours, top bar, filters, rows, right card and every place and size not named here. Change only this:

1. THE TRAITS IN ONE COLUMN. On the left, the small trait pictures begin right after a person's last skill, so they start at another place on every row. Give them a column of their own: on all ten rows the trait pictures begin at exactly the same distance from the left edge, right of the place where a seventh skill ends, four side by side and the rest in a second line under them, all the same size, filled from the left. The skills also begin at one same line and have one same width on every row; a person with fewer skills has plain empty paper between the last skill and the traits. Morale or Terror and the relic stay in their own columns at the right end of the row.

2. THE NAME ON THE PICTURE. On the right card, take away the paper name plate, the ornament and the level badge that cover the lower part of the painting. Show the woman's painting as in attached picture 2, whole down to her boots. Her name, level, gold stars, race and gender lie over the bottom of the painting on a see-through black band, as in picture 2: light letters, the painting still visible through the band.

3. SMALL CORRECTIONS. In the third row, Dorot has a sixth skill, Athletics, "9" with one gold star. The narrow carved strip at the left end of a row shows laurel for the mercs, and chain for the two thralls, Ichie in row 2 and Burkloz in row 8; the colours of the strips stay. Thessa, Ichie, Krogg and Mardan are hurt: a small bandaged heart at the corner of their face.

THE ROWS, to keep every number right; the attributes are Strength, Dexterity, Intelligence, Charisma, Constitution:
{rows}

Attached picture 3 shows the ten faces and our icons, for the exact drawing. No new words, no other changes.
""")
open('jobs2.txt', 'a').write('free-1b 1672x941 raw/pics/free-1.png ' + ' '.join(f'raw/ref/r5-{x}.jpg' for x in ('name-band', 'people-icons')) + '\n')
# free-1c: free-1b lost the card's attributes, skills and workplace; put back from free-1's own card
m = Image.open('raw/pics/free-1.png').convert('RGB'); m.crop((1150, 40, 1672, 941)).resize((1044, 1802), Image.LANCZOS).save('raw/ref/r5-card-1.jpg', quality=94)
rk = lambda u: ('grey', 'green', 'blue', 'purple', 'gold')[int(u['r']) - 1]
open('prompts/free-1c.txt', 'w').write(f"""Edit attached picture 1, a finished game screen, 1672 x 941 pixels, 16:9 landscape. The left two thirds with the ten rows are right: keep every row, number, star and place exactly as it is, but for the two small corrections in 2. Change only this:

1. THE RIGHT CARD GETS ITS FACTS BACK. The painting is too tall and has pushed them out. Make the painting smaller, still whole from the horns to the boots and not stretched, with the same see-through dark band over its bottom that holds "{T['name'] if 'name' in T else T['n']}", "{T['lv']}", five gold stars and "Dragonkin woman"; take away the shield and the dragon sign on the band. In the room this gives under the painting stand her facts, in the same drawing, lettering and sizes as on the card in attached picture 2, in this order: one line of five attributes; two lines of skill tiles; two lines of trait tags; a last line with Morale, the relic, the workplace and the button.
{card2}
A capped skill has a red tile.

2. IN THE ROWS. The narrow carved strips: row 1 gold; {'; '.join(f"{u['n']} {rk(u)}" for u in L[1:])}. In row 1, Thessa's eight trait pictures are the same eight, in the same order, as on her trait tags on the card in attached picture 2.

Attached picture 2 is the card as it was before; take its facts and their look, never its paper name plate over the painting. Attached picture 3 is the painting itself. No new words, no other changes.
""")
open('jobs2.txt', 'a').write('free-1c 1672x941 raw/pics/free-1b.png raw/ref/r5-card-1.jpg raw/ref/r5-splash.jpg raw/ref/r5-people-icons.jpg\n')
