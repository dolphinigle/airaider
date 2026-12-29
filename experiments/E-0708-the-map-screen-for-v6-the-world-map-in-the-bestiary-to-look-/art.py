"""The painted book: the attached boards (raw/ref/) and the prompts, in E-0694's way: the artist gets the feel of our screens and what the page is for; layout and idea are its own.
python3 art.py -> raw/ref/*.jpg, prompts/*.txt, jobs.txt (id, size, attached pictures); then ./draw.sh <a line of jobs.txt>"""
import glob, json, os; from PIL import Image, ImageDraw, ImageFont
import webp_open   # a finished picture may be WebP only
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
# Round 7: a merc instead of a relic. A splash is 3:4, so it stands at 75% of the screen's height (530 x 706) and the right page is only as wide as it needs. Laid out here at true size, painted by the artist.
PX = '/mnt/work/airaider/airaider-splash-v6/pics/wolfkin-man/'; IC = glob.glob('../E-0670-*')[0] + '/raw/cut/'
def ico(n, s): im = Image.open(IC + W[n] + '.webp').convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); im.thumbnail((s, s), Image.LANCZOS); return im
def art(n, w, h): im = Image.open(f'{PX}{n}.png').convert('RGB').crop((0, 0, 936, 1248)); return im.resize((w, h), Image.LANCZOS)
SKL = ['Melee', 'Ranged', 'Magic', 'Spirit', 'Athletics', 'Alchemy', 'Animal Handling', 'Artistry', 'Cooking', 'Crafting', 'Doctor', 'Intimidation', 'Leadership', 'Lore', 'Mining', 'Nature', 'Negotiation', 'Roguery', 'Smithing', 'Survival', 'Tailoring']
LOOK = ['weapon-and-shield-1', 'weapon-and-shield-2', 'weapon-and-shield-4', None, 'polearm-1', 'polearm-3', 'polearm-2', 'single-weapon-1', 'single-weapon-3', 'two-handed-graceful-4', 'two-handed-graceful-1', 'two-handed-graceful-3', 'two-handed-heavy-3', 'two-handed-heavy-2', None, 'dual-wield-4', 'single-weapon-4', 'melee-unorthodox-4', 'melee-unorthodox-1', 'weapon-and-shield-3']
CHI = dict(zip(NAMES := ['Map', 'Enemies', 'Places', 'Curios', 'Relics', 'Events', 'Goods', 'Buildings', 'Portraits', 'Traits', 'Items'], ['o-map', 'b-colosseum', 'b-tournament-grounds', 'o-unknowns', 'relics', 'events', 'goods', 'build', 'people', 'b-armory', 'items']))
PAP, INK = '#efdfba', '#2f2015'; SER = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', n)
def lay(i, L, Rp, cols, top):   # L, Rp: the boxes of the two pages
    b = Image.new('RGB', (1672, 941), '#3b2416'); d = ImageDraw.Draw(b); put = lambda im, x, y: b.paste(im, (round(x - im.width / 2), round(y - im.height / 2)), im if im.mode == 'RGBA' else None)
    for k in (12, 8, 4): d.rectangle((L[0] - k, L[1] + k, Rp[2] + k, Rp[3] + k), '#d9c394', '#8a6a3c')
    for k, n in enumerate(NAMES):
        on = n == 'Portraits'; f = glob.glob(f'raw/page/i/{CHI[n]}.webp'); im = Image.open(f[0]).convert('RGBA'); im.thumbnail((40, 40))
        if top: w = (Rp[2] - L[0] - 20) / 11; x = L[0] + 10 + k * w; d.rectangle((x + 3, 6, x + w - 3, L[1] + (46 if on else 4)), '#a3241c' if on else '#cdb684', INK, 2); put(im, x + 26, 34); d.text((x + 46, 34), n, '#fff3d8' if on else INK, SER(15), 'lm')
        elif top is None: y = 40 + k * 78; x = L[0] + (34 if on else 0); d.rectangle((8, y, x, y + 62), '#a3241c' if on else '#cdb684', INK, 2); put(im, 34, y + 31); d.text((62, y + 31), n, '#fff3d8' if on else INK, SER(20), 'lm')
        else: y = 50 + k * 76; x = Rp[2] - (34 if on else 0); d.rectangle((x, y, 1664, y + 62), '#a3241c' if on else '#cdb684', INK, 2); put(im, x + 36, y + 31); d.text((x + 66, y + 31), n, '#fff3d8' if on else INK, SER(20), 'lm')
    d.rectangle(L, PAP); d.rectangle(Rp, PAP)
    if top is None: y = 40 + 8 * 78; d.rectangle((L[0] - 6, y, L[0] + 12, y + 62), '#a3241c')
    d.line((L[2] + 1, L[1], L[2] + 1, L[3]), '#8a6a3c', 5)
    if top: k = 8; w = (Rp[2] - L[0] - 20) / 11; x = L[0] + 10 + k * w; d.polygon([(x + 3, L[1] - 4), (x + w - 3, L[1] - 4), (x + w - 3, L[1] + 40), (x + w / 2, L[1] + 26), (x + 3, L[1] + 40)], '#a3241c')
    # left page: back ribbon, heading, slips, index, pictures, page turner
    y = L[1] + 44; d.polygon([(L[0] + 14, y), (L[0] + 34, y - 20), (L[0] + 168, y - 20), (L[0] + 168, y + 20), (L[0] + 34, y + 20)], '#a3241c'); d.text((L[0] + 40, y), 'Portraits', '#fff3d8', SER(20), 'lm'); d.text((L[0] + 190, y), 'Wolfkin men', INK, SER(32), 'lm')
    x = L[2] - 24; d.rectangle((x - 128, y - 19, x, y + 19), '#fbf2d9', INK, 2); d.text((x - 118, y), 'Newest', INK, SER(18), 'lm'); d.ellipse((x - 38, y - 18, x - 2, y + 18), '#b3241c'); d.text((x - 20, y), '12', '#fff3d8', SER(15), 'mm'); d.rectangle((x - 226, y - 19, x - 142, y + 19), '#fbf2d9', INK, 2); d.text((x - 214, y), 'Find', INK, SER(18), 'lm')
    y0 = L[1] + 84; H = L[3] - 22 - y0; h = H / 21
    for k, n in enumerate(SKL):
        y = y0 + h * k
        if not k: d.rectangle((L[0] + 14, y, L[0] + 192, y + h), '#a3241c')
        put(ico('Skills and attributes / ' + n, 30), L[0] + 34, y + h / 2); d.text((L[0] + 56, y + h / 2), n, '#fff3d8' if not k else INK, SER(15), 'lm')
    gx = L[0] + 206; W0 = L[2] - 24 - gx; gh = (H - 48 - 3 * 8) // 4; gw = min(round(gh * .75), (W0 - (cols - 1) * 8) // cols); gh = round(gw / .75); px = (W0 - cols * gw) // (cols - 1) if cols > 1 else 0
    for k, n in enumerate(LOOK[:cols * 4]):
        x, y = gx + k % cols * (gw + px), y0 + k // cols * (gh + 8)
        if n: b.paste(art(n, gw, gh), (x, y)); d.rectangle((x, y, x + gw, y + gh), None, INK, 2)
        else: d.rectangle((x, y, x + gw, y + gh), '#d9c597', '#8a6a3c', 2); d.text((x + gw / 2, y + gh / 2), '?', '#6b5a3c', SER(60), 'mm')
        if n == 'two-handed-graceful-4': d.rectangle((x - 4, y - 4, x + gw + 4, y + gh + 4), None, '#d3281a', 5)
    y = L[3] - 34; x = gx + W0 / 2; d.text((x, y), '\u25c0    1 / 3    \u25b6', INK, F(24), 'mm')
    # right page: the splash at 75% of the screen's height, its text under it
    c = (Rp[0] + Rp[2]) // 2; ph = 706; pw = 530; x, y = c - pw // 2, Rp[1] + 22; b.paste(art('two-handed-graceful-4', pw, ph), (x, y)); d.rectangle((x - 3, y - 3, x + pw + 3, y + ph + 3), None, INK, 4); d.text((Rp[2] - 18, Rp[1] + 16), '\u2715', '#a3241c', F(26), 'mm')
    y += ph + 12; d.text((c, y), 'Longsword Night Commander', INK, SER(26), 'ma'); y += 38
    for t in ('A calm wolfkin commander who leads and fights with', 'a longsword without ever raising his voice.'): d.text((c, y), t, INK, SER(17), 'ma'); y += 24
    b.save(f'raw/ref/lay-{i}.png'); print(i, 'grid tile', gw, gh, 'right page', Rp[2] - Rp[0], 'text ends', y, 'of', Rp[3])
lay('merc-side', (24, 14, 862, 922), (866, 14, 1456, 922), 4, False); lay('merc-top', (24, 66, 1056, 926), (1060, 66, 1648, 926), 5, True); lay('merc-left', (212, 14, 1054, 922), (1058, 14, 1648, 922), 4, None)
for i, o, t in (('merc-side', 'book-3', 'down the outer edge of the right page, one below the other: strips of coloured cloth and leather sewn to the page edges, sticking out of the book like real bookmarks, each a different length by a finger or so. "Portraits" is the open chapter: a long red ribbon that comes from under the page.'), ('merc-top', 'book-4', 'along the top edge of both pages, side by side: strips of coloured cloth and leather tucked between the pages, sticking up out of the book like real bookmarks. "Portraits" is the open chapter: a long red ribbon that hangs down onto the page.'), ('merc-left', 'book-3', 'down the outer edge of the left page, one below the other: strips of coloured cloth and leather sewn to the page edges, sticking out of the book to the left like real bookmarks, each a different length by a finger or so. "Portraits" is the open chapter: a red ribbon, longer than the others, that is sewn onto the page itself. The right side of the book has no bookmarks, only its cover and page edges.')):
    open(f'prompts/{i}.txt', 'w').write(f'''A finished, beautiful screen of a fantasy game for the PC, 16:9 landscape, 1672 x 941 pixels, seen straight on: a mercenary company's own journal, lying open and filling the whole picture.

Attached picture 1 is the flat layout of this screen: where everything stands and how large it is. Attached picture 2 is a painting of the same journal, open at another chapter: how it looks. Paint the screen of picture 1 as the book of picture 2.

THE BOOK, from picture 2: a real, thick, handmade, well travelled medieval journal lying open; old paper that curves down into the spine, the edges of many more pages stacked at the sides, a worn leather cover showing around them, dark ink, small woodcut ornaments in the empty margins, hand-drawn lettering. The spine stands where picture 1 has it: the left page is the wider one, the right page is as wide as its picture needs.

THE LAYOUT, from picture 1: every part at its place and at its size, with the same pictures, icons, words and numbers. The left page has the small ribbon that leads back, the heading, two paper slips, the list of skills with "Melee" chosen, the small portraits in rows with one ringed in red ink and a "?" in the two places still missing, and the page number between two arrows.

THE RIGHT PAGE. The large picture keeps exactly the size and shape it has in picture 1, three quarters of the screen's height; it is the same painting of the same wolf man, unchanged, set into the page in a thin inked frame. Its name and two lines of text stand under it.

THE CHAPTERS are bookmarks {t} Each keeps its small picture and its name, written level.

WORDS. Only the words and numbers of picture 1, spelled exactly so, horizontal and easy to read.
'''); open('jobs.txt', 'a').write(f'{i} 1672x941 raw/ref/lay-{i}.png raw/pics/{o}.png\n')
