"""The painted book: the attached boards (raw/ref/) and the prompts, in E-0694's way: the artist gets the feel of our screens and what the page is for; layout and idea are its own.
python3 art.py -> raw/ref/*.jpg, prompts/*.txt, jobs.txt (id, size, attached pictures); then ./draw.sh <a line of jobs.txt>"""
import glob, json, os; from PIL import Image, ImageDraw, ImageFont
os.chdir(os.path.dirname(os.path.abspath(__file__))); C = '../../docs/img/concept-art/'; S = '/mnt/work/airaider/airaider-enemies-v6/splash/'; F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
b = Image.new('RGB', (1680, 946), 'white')
for i, f in enumerate(['screens/goals-3-menu', 'screens/build-2-building-tree', 'screens/start-1-story', 'merc/unit-page-1-merc']): b.paste(Image.open(C + f + '.jpg').convert('RGB').resize((836, 470), Image.LANCZOS), (i % 2 * 844, i // 2 * 476))
b.save('raw/ref/feel.jpg', quality=93); t = Image.open(C + 'screens/top-bar.jpg').convert('RGB'); print('top bar', t.size)
EN = [('Dragons', 'dragons-artillerist-boss-a'), ('Bandits', 'bandits-balanced-fighter-elite-a'), ('Beasts', 'beasts-heavyweight-boss-a'), ('Constructs', 'constructs-frontline-mage-boss-a'), ('Cultists', 'cultists-support-mage-boss-b'), ('Fae', 'fae-witch-shaman-boss-a'), ('Ghosts', 'ghosts-artillerist-boss-a'), ('Golems', 'golems-artillerist-boss-a'), ('Greenskins', 'greenskins-thrower-elite-a'), ('Insects', 'insects-heavyweight-boss-b'), ('Mermen', 'mermen-sniper-boss-a'), ('Skeletons', 'skeletons-balanced-fighter-boss-b')]
b = Image.new('RGB', (1640, 1320), 'white'); d = ImageDraw.Draw(b)
for i, (n, f) in enumerate(EN): x, y = i % 4 * 410, i // 4 * 440; b.paste(Image.open(S + f + '.png').convert('RGB').resize((400, 400), Image.LANCZOS), (x + 5, y)); d.text((x + 205, y + 404), n, 'black', F(26), 'ma')
b.save('raw/ref/enemies.jpg', quality=92)
TB = json.load(open(glob.glob('../E-0660-*/table.json')[0]))['rows']; RL = ['Loudmouth', 'The Little Army', 'The Restless Sceptre', 'Pit Prop Pepper Mill', "The Jewel Thief's Mask", "Berry Picker's Yoke", "Courier's Old Shoes", "Kraken's End", 'Heart of the Desert', 'Barn Door Shield', "Baker's First Bread Bowl"]
rs = [next(r for r in TB if r[4] == n) for n in RL]; rs += [r for r in TB[40::187] if r not in rs][:15 - len(rs)]; b = Image.new('RGB', (1500, 960), 'white')
for i, r in enumerate(rs): im = Image.open(f'/mnt/work/airaider/assets/v6/relics/{r[0]}-{r[1]}-{r[2]}.webp').convert('RGBA'); im.thumbnail((280, 300), Image.LANCZOS); b.paste(im, (i % 5 * 300 + (300 - im.width) // 2, i // 5 * 320 + (320 - im.height) // 2), im)
b.save('raw/ref/relics.jpg', quality=93); Image.open(C + 'world/world-map.jpg').convert('RGB').resize((1600, 900), Image.LANCZOS).save('raw/ref/map.jpg', quality=93)
HEAD = '''A finished, beautiful screen of a fantasy game for the PC, 16:9 landscape, 1672 x 941 pixels, seen straight on and filling the picture. In this game a ragged company of mercenaries builds a fort and rides out on quests. This screen is the company's own book: everything they have met in all their travels is kept in it, and the player leafs through it to look around and to see what is still missing.'''
IDEA = '''THE IDEA. The whole screen is an open medieval journal, handmade, thick and well travelled, that these people have filled themselves over the years. How it is made, bound, decorated and laid out is yours to design: make it a book that one wants to keep turning. It must still work as a game screen: at one glance one sees which chapter is open, what can be pressed, what is chosen and what is still unknown.'''
FEEL = '''THE FEEL. Attached picture 1 shows four other screens of this same game: this one belongs beside them, with the same light handmade paper, dark ink, colour woodcuts, matte colours and lettering. Copy none of their layouts or words.'''
END = '''WORDS. Only the words given here in quotes, spelled exactly so, each once, horizontal and large enough to read with ease. No other writing anywhere, no scribbled lines that stand for text.'''
CHAP = '''- Eleven chapters to open, each with a small colour woodcut and its name: "Map", "Enemies", "Places", "Curios", "Relics", "Events", "Goods", "Buildings", "People", "Traits", "Items". "%s" is the open one; "Relics" is still locked, with a padlock.'''
P = {'enemies-1': (['feel', 'enemies'], 'ON THE SCREEN\n' + CHAP % 'Enemies' + '''
- The chapter's name, "Enemies", with how much of it is found: "23 / 36".
- Twelve kinds of enemy, each with its picture and its name: "Dragons", "Bandits", "Beasts", "Constructs", "Cultists", "Fae", "Ghosts", "Golems", "Greenskins", "Insects", "Mermen", "Skeletons". Among them, three kinds that nobody has met yet: an empty place with a question mark.
- "Dragons" is the chosen one, so it is also shown large, with "Dragons and all who serve them: drakes, kobolds and dragonkin.", then "Resists Storm" and "Weak to Frost", each with a small woodcut of the element, and a button "See all 8".
- A way to turn to the next page and back, and a small cross to close the book.

THE PICTURES. Attached picture 2 holds the twelve enemies with their names. Use these pictures themselves, in their full colours, as pictures set into the book.''')}
T = '- A way to turn to the next page and back, and a small cross to close the book.'
P['enemies-2'] = (P['enemies-1'][0], P['enemies-1'][1], '''THE IDEA. The whole screen is an open illuminated manuscript, the grandest book in the land, made for this company by a monk with a sense of humour: painted borders full of cheeky little beasts and fighting snails, gold leaf, great painted initials, silk ribbons. How it is made, bound, decorated and laid out is yours to design: make it a book that one wants to keep turning. It must still work as a game screen: at one glance one sees which chapter is open, what can be pressed, what is chosen and what is still unknown.''')
P['map-1'] = (['feel', 'map'], 'ON THE SCREEN\n' + (CHAP % 'Map').replace('"Relics" is still locked', '"Items" is still locked') + '''
- The world map, very large: it is what this chapter is for. The player drags it and moves closer.
- The nine kingdoms to choose from, each with its own little flag and its name: "Wolfkin Tribes", "Northern Jarldom", "Elven Woods", "Western Kingdom", "Dragon Throne", "Eastern Empire", "Orc Horde", "Southern Isles", "Catfolk Bazaar".
- The company's own fort, marked on the map with a small red flag.
- Closer, further, and a small cross to close the book.

THE MAP. Attached picture 2 is the world map. Use this map itself, whole, in its own colours and with its coasts, mountains and borders as they are, set into the book; no names are written on it.''')
P['relics-1'] = (['feel', 'relics'], 'ON THE SCREEN\n' + (CHAP % 'Relics').replace('"Relics" is still locked', '"People" is still locked') + '''
- The chapter's name, "Relics", with how much of it is found: "220 / 2,112".
- Fifteen relics that were found, as pictures without names, and among them five places for relics still unknown, each with a question mark. Every relic shows how rare it is by a coloured mark: green, blue, purple or gold.
- One relic is the chosen one, the talking lock at the top left of attached picture 2, so it is also shown large, with its name "Loudmouth", four gold stars, and "It shouts for help when anyone tries to pick it. A burglar offered it gold to keep quiet, and it shouted out the amount."
''' + T + '''

THE PICTURES. Attached picture 2 holds the fifteen relics. Use these pictures themselves, in their full colours, as pictures set into the book.''')
jobs = []
for i, (ref, body, *idea) in P.items(): open(f'prompts/{i}.txt', 'w').write('\n\n'.join((HEAD, *(idea or [IDEA]), body, FEEL, END)) + '\n'); jobs.append(' '.join([i, '1672x941'] + [f'raw/ref/{r}.jpg' for r in ref]))
open('jobs.txt', 'w').write('\n'.join(jobs) + '\n'); print(len(jobs), 'prompts')
# Round 5: the mock's own screen painted over (relics-2; its prompt stays in prompts/). Turned down: not enough of a book.
# Round 6: a real book. Two equal pages, the picture about three quarters of the height with its text under it, the chapters as page marks, no title, back goes one level up.
SP = {(r[1], r[2]): r for r in TB if r[0] == 'spirit'}; b = Image.new('RGB', (1640, 860), 'white'); d = ImageDraw.Draw(b)
for r in range(4):
    for c in range(8):
        x, y = c * 205 + 7, r * 215 + 7
        if (r + 2, c + 1) in ((2, 7), (4, 2), (5, 6)): d.rectangle((x, y, x + 190, y + 200), '#d8c8a4'); d.text((x + 95, y + 100), '?', '#6b5a3c', F(90), 'mm'); continue
        im = Image.open(f'/mnt/work/airaider/assets/v6/relics/spirit-{r + 2}-{c + 1}.webp').convert('RGBA'); im.thumbnail((190, 200), Image.LANCZOS); b.paste(im, (x + (190 - im.width) // 2, y + (200 - im.height) // 2), im)
b.save('raw/ref/spirit.jpg', quality=93); im = Image.open('/mnt/work/airaider/assets/v6/relics/spirit-5-4.webp').convert('RGBA'); b = Image.new('RGB', im.size, 'white'); b.paste(im, (0, 0), im); b.save('raw/ref/crown.jpg', quality=94)
from sys import path; path.append('mock'); W = json.load(open(glob.glob('../E-0670-*/where.json')[0])); im = Image.open(glob.glob('../E-0670-*')[0] + f"/raw/cut/{W['Skills and attributes / Spirit']}.webp").convert('RGBA'); b = Image.new('RGB', im.size, 'white'); b.paste(im, (0, 0), im); b.save('raw/ref/icon.jpg', quality=94)
BOOK = '''A finished, beautiful screen of a fantasy game for the PC, 16:9 landscape, 1672 x 941 pixels, seen straight on. In this game a ragged company of mercenaries builds a fort and rides out on quests. This screen is the company's own journal: everything they have met is kept in it, and the player leafs through it.

THE BOOK. One big open medieval journal fills the whole picture, from the top edge to the bottom edge: thick, handmade, well travelled. It is plainly a real book lying open: the spine in the middle, two pages of the same width curving down into it, the edges of many more pages stacked at both sides, a leather cover showing around them. Everything on the screen belongs to the book: ink, paper slips, ribbons, stitches, seals.

THE CHAPTERS are the book's page marks: %s Each has a small colour woodcut and its name, written level: "Map", "Enemies", "Places", "Curios", "Relics", "Events", "Goods", "Buildings", "Portraits", "Traits", "Items". "Relics" is the open one: its mark is red and longer than the others.

THE LEFT PAGE. At the top a small ribbon with an arrow pointing left and "Relics", which leads back; beside it the page's heading "Spirit" in large letters, with the winged halo of attached picture 4. Under it the relics of attached picture 2: four rows of eight, in the same order, the same pictures in full colour, a "?" in the places where picture 2 has one. Each row begins with its stars: two, three, four, five. The crown in the bottom row is the chosen one, ringed in red ink.

THE RIGHT PAGE belongs to the chosen relic alone. The crown of attached picture 3 is very large, about three quarters of the page's height, in full colour, drawn straight onto the paper. Under it, in the last quarter: "Crown of Broken Chains", five gold stars, and "A priestess enslaved in the salt mines prayed until every shackle burst, then led nine hundred people home. They forged her this crown from their chains."

IN THE MARGINS a paper slip with a magnifying glass and "Find", a paper slip with "Newest" and a red wax seal with "12", and a small cross to close the book.

THE FEEL. Attached picture 1 is an earlier painting of this same journal: the same paper, ink, colour woodcuts, matte colours and lettering. Its layout is not this one.

WORDS. Only the words given here in quotes, spelled exactly so, each once, horizontal and large enough to read with ease. The page marks keep clear of the words on the pages.'''
for i, t in (('book-1', 'eleven leather and cloth tabs sewn to the pages, sticking out one below the other from the outer edge of the right page.'), ('book-2', 'eleven cloth ribbons and paper tabs sticking up side by side out of the top edge of the pages, across both pages.')):
    open(f'prompts/{i}.txt', 'w').write(BOOK % t + '\n'); open('jobs.txt', 'a').write(f'{i} 1672x941 raw/pics/enemies-1.png raw/ref/spirit.jpg raw/ref/crown.jpg raw/ref/icon.jpg\n')
# Round 6b: the crown was 43% of the height, not 75%. The page is laid out here (right page cleared, crown and text at their true size) and painted over.
TX = ['A priestess enslaved in the salt mines prayed until every', 'shackle burst, then led nine hundred people home.', 'They forged her this crown from their chains.']; SF = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', n)
for i, (o, x0, y0, x1, y1, w, ts) in {'book-3': ('book-1', 812, 12, 1416, 876, 596, 17), 'book-4': ('book-2', 884, 118, 1592, 878, 690, 20)}.items():
    b = Image.open(f'raw/pics/{o}.png').convert('RGB'); px = b.crop((x0 + 40, y0 + 110, x1 - 40, y0 + 135)).resize((1, 1), Image.BOX).getpixel((0, 0)); m = Image.new('L', b.size, 0); ImageDraw.Draw(m).rectangle((x0, y0, x1, y1), fill=255); b.paste((240, 224, 188), (0, 0), m)
    c = Image.open('/mnt/work/airaider/assets/v6/relics/spirit-5-4.webp').convert('RGBA'); c = c.crop(c.getchannel('A').getbbox()); H = round((y1 - y0) * .75); s = min(w / c.width, H / c.height); c = c.resize((round(c.width * s), round(c.height * s)), Image.LANCZOS); cx = (x0 + x1) // 2; b.paste(c, (cx - c.width // 2, y0 + 8 + (H - c.height) // 2), c)
    d = ImageDraw.Draw(b); y = y0 + H + 14; d.text((cx, y), 'Crown of Broken Chains', '#2f2015', SF(ts + 13), 'ma'); y += ts + 22; d.text((cx, y), '\u2605' * 5, '#c08a1e', F(ts + 8), 'ma'); y += ts + 16
    for t in TX: d.text((cx, y), t, '#2f2015', SF(ts), 'ma'); y += round(ts * 1.42)
    b.save(f'raw/ref/lay-{i}.png'); print(i, 'crown', c.size, 'of page', x1 - x0, y1 - y0, 'text ends', y)
    open(f'prompts/{i}.txt', 'w').write('''Attached picture 1 is a painted game screen, an open medieval journal, on which the right page has been wiped clean and laid out anew: a crown pasted in and plain type under it. Finish the painting: the same picture, 1672 x 941, with the right page painted again in the hand of the rest of the book.

THE RIGHT PAGE. The crown stays exactly as large as it is in picture 1, almost as wide as the page, and in the same place: it is the great woodcut of the page, printed in full colour straight onto the old paper, with fine golden rays behind it that reach up to the top of the page. The words under it stay in their place and at their size, in the book's own lettering: "Crown of Broken Chains", five gold stars, "A priestess enslaved in the salt mines prayed until every shackle burst, then led nine hundred people home. They forged her this crown from their chains." The paper is old and curves down into the spine like the left page, with a thin ink ornament at its edges only.

THE LEFT PAGE stays as it is, except: the relics stand straight on the paper with no boxes around them, the chosen crown ringed in red ink. In the margin at the top right of this page hang two paper slips, apart from each other: one with a magnifying glass and "Find", one with "Newest" and beside the word a red wax seal with "12".

THE CHAPTERS keep their places, as cloth and leather page marks sewn to the pages, with their pictures and names; "Relics" is red and longer than the others. A small cross in the top right corner of the book closes it.

WORDS. Only the words that are already there, each once, spelled the same.
'''); open('jobs.txt', 'a').write(f'{i} 1672x941 raw/ref/lay-{i}.png\n')
