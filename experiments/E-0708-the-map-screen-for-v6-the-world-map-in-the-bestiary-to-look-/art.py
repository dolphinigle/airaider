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
# Round 5: the mock's layout in the painted journal's look. The mock's own screen is attached picture 1 (raw/look/<page>.png), the painted journal picture 2.
LAY = '''A finished, beautiful screen of a fantasy game for the PC, 16:9 landscape, 1672 x 941 pixels, seen straight on and filling the picture.

Attached picture 1 is the plain working mock of this screen. Attached picture 2 is a painted page of the same book. Make the screen of picture 1 in the look of picture 2.

FROM PICTURE 1, the layout: every part in its place and at its size, the same words, numbers, small pictures and icons. %s

FROM PICTURE 2, the look: the handmade medieval journal, its leather, worn page edges, bookmarks, stitching, dark ink, little marginal drawings, hand-drawn frames and lettering. Everything one can press belongs to the book: a bookmark, a paper slip, a stamp, a ribbon, a wax seal, never a plain computer button. The marginal drawings stay in the empty margins and off the words and pictures.

WORDS. Only the words and numbers of picture 1, spelled exactly so, horizontal and easy to read. No other writing.'''
P5 = {'relics-2': ('relics-3_2', 'The left page is one effect, "Spirit", with its woodcut icon beside the name: four rows of eight relics, a row for each number of stars, a question mark in every place still missing, one relic chosen. The right page shows the chosen relic large.')}
for i, (shot, t) in P5.items():
    open(f'prompts/{i}.txt', 'w').write(LAY % t + '\n'); Image.open(f'raw/look/{shot}.png').convert('RGB').resize((1672, 941), Image.LANCZOS).save(f'raw/ref/mock-{i}.png'); open('jobs.txt', 'a').write(f'{i} 1672x941 raw/ref/mock-{i}.png raw/pics/enemies-1.png\n')
