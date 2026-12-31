"""The Roster painted three ways: the attached boards (raw/ref/) and the prompts, in E-0708's way: the artist gets our people, the feel of our screens and what the page is for; the layout is its own.
python3 art.py -> raw/ref/*.jpg, prompts/*.txt, jobs.txt; then ./draw.sh <a line of jobs.txt>"""
import webp_open   # a finished picture may be WebP only
import glob, json, os, re, sys; from PIL import Image, ImageDraw, ImageFont
os.chdir(os.path.dirname(os.path.abspath(__file__))); C = '../../docs/img/concept-art/'; F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
sys.path.append(glob.glob('../E-0687-*/mock')[0]); from people import M
KEY = '/mnt/work/airaider/airaider-splash-v6/keyed/'; W = json.load(open(glob.glob('../E-0670-*/where.json')[0])); CUT = glob.glob('../E-0670-*')[0] + '/raw/cut/'
RC = ['#a9a8a5', '#1a7f28', '#1a6cc4', '#85249a', '#dc9800']
# twelve more, so the company is as large as it gets (D-1271): 48 people, 32 mercs and 16 thralls
MORE = '''gorm orc-man 1 1 1 Athletics:7 work-yard
ivar northerner-man 1 2 2 Mining:9 mine
zelda easterner-woman 1 2 2 Tailoring:8 tailor
petra westerner-woman 1 3 3 Cooking:9 kitchen
kasim southerner-man 1 1 1.5 Nature:6 farm
elske elf-woman 1 2 2 Alchemy:7 apothecary
roan wolfkin-man 1 3 3 Smithing:9 smithy
mina catkin-woman 1 2 2 Lore:6 atelier
stellan westerner-man 1 1 1 Crafting:5 workshop
noor southerner-woman 0 4 4 Leadership:12,Lore:8 guild-hall
tariq easterner-man 0 3 3 Survival:9 hunter-s-lodge
hild northerner-woman 0 3 3 Athletics:10 work-yard'''
P = []
for l in (M + '\n' + MORE).split('\n'):
    i, g, t, r, st, sk, *p = l.split(); s = [(a.split(':')[0].replace('_', ' '), int(a.split(':')[1])) for a in sk.split(',')]; p, _, x = (p[0] if p else '').partition('/')
    P.append(dict(n=i.title(), g=g, t=int(t), r=int(r), st=float(st), sk=s, p=p, x=x))
P.sort(key=lambda u: (u['t'], -u['sk'][0][1])); ME, TH = [u for u in P if not u['t']], [u for u in P if u['t']]; print(len(ME), 'mercs', len(TH), 'thralls')
seen = {}
def face(u, s):
    k = f"{u['g']}/{'thrall-' * u['t']}{u['sk'][0][0].lower().replace(' ', '-')}"; seen[k] = seen.get(k, 0) + 1; f = f'{KEY}{k}-{seen[k]}.webp'
    im = Image.open(f).convert('RGBA'); w = im.width; a = im.crop((w * 3 // 4 + 14, 6, w - 4, w // 4 - 6)); a = a.crop(a.getbbox()); a.thumbnail((s, s), Image.LANCZOS); u['f'] = f; return a
def pic(k, s): im = Image.open(f'{CUT}{W[k]}.webp').convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((s, s), Image.LANCZOS); return im
BI = {k.split(' / ')[1].lower().replace("'", '-').replace(' ', '-'): k for k in W if k.startswith('Buildings / ')}; BI['broker-s-hall'] = 'Buildings / Contracts Office'
def cards(us, cols, f):   # upright cards as on our screens: the rarity's border, the face, the level, the workplace
    b = Image.new('RGB', (cols * 168 + 8, -(-len(us) // cols) * 208 + 8), 'white'); d = ImageDraw.Draw(b)
    for i, u in enumerate(us):
        x, y = i % cols * 168 + 8, i // cols * 208 + 8; c = RC[u['r'] - 1]; d.rounded_rectangle((x, y, x + 158, y + 198), 10, '#efe3c8', c, 8); a = u['a'] = face(u, 142); b.paste(a, (x + 8 + (142 - a.width) // 2, y + 8 + 142 - a.height), a)
        d.rectangle((x + 8, y + 150, x + 150, y + 190), '#fbf4e2'); d.text((x + 16, y + 153), str(u['sk'][0][1]), '#2a2018', F(30))
        if u['p'] in BI: m = pic(BI[u['p']], 40); b.paste(m, (x + 106, y + 150), m)
    b.save(f'raw/ref/{f}.jpg', quality=93); print(f, b.size)
cards(ME, 8, 'mercs'); cards(TH, 8, 'thralls')
H = next(u for u in P if u['n'] == 'Hesk'); im = Image.open(H['f'].replace('/keyed/', '/pics/').replace('.webp', '.png')).convert('RGB'); im.crop((0, 0, im.width * 3 // 4 - 6, im.height)).save('raw/ref/hesk.jpg', quality=94)
b = Image.new('RGB', (1680, 946), 'white')
for i, f in enumerate(['screens/mood-1-morale', 'screens/quest-2-assignment', 'screens/build-2-building-tree', 'merc/unit-page-1-merc']): b.paste(Image.open(C + f + '.jpg').convert('RGB').resize((836, 470), Image.LANCZOS), (i % 2 * 844, i // 2 * 476))
b.save('raw/ref/feel.jpg', quality=93)
SK = ['Smithing', 'Mining', 'Cooking', 'Nature', 'Tailoring', 'Survival', 'Doctor', 'Lore', 'Athletics', 'Leadership', 'Melee', 'Magic']; b = Image.new('RGB', (1200, 640), 'white'); d = ImageDraw.Draw(b)
for i, (n, k) in enumerate([(s, 'Skills and attributes / ' + s) for s in SK] + [('Morale', 'Company numbers / Morale'), ('Terror', 'Company numbers / Terror'), ('Injuries', 'Company numbers / Injuries')]): m = pic(k, 130); x = i % 5 * 240; y = i // 5 * 212; b.paste(m, (x + (240 - m.width) // 2, y + 8), m); d.text((x + 120, y + 146), n, 'black', F(26), 'ma')
b.save('raw/ref/icons.jpg', quality=93)
# the yard: the same people as small figures
b = Image.new('RGB', (12 * 190, 4 * 250), 'white'); d = ImageDraw.Draw(b)
for i, u in enumerate(P):
    q = f"../../v5/public/img/units/{u['g']}/{'thrall-' * u['t']}{u['sk'][0][0].lower().replace(' ', '-')}-idle.webp"; m = Image.open(q).convert('RGBA'); m = m.crop(m.getbbox()); m.thumbnail((186, 214), Image.LANCZOS); x, y = i % 12 * 190, i // 12 * 250; b.paste(m, (x + (190 - m.width) // 2, y + 216 - m.height), m); d.text((x + 95, y + 220), u['n'], 'black', F(22), 'ma')
b.save('raw/ref/yard.jpg', quality=93)
HEAD = '''A finished, beautiful screen of a fantasy game for the PC, 16:9 landscape, 1672 x 941 pixels, seen straight on and filling the picture. In this game a ragged company of mercenaries builds a fort and rides out on quests. This screen is the Roster: everybody in the company at one glance, 32 mercs and 16 thralls. The player comes here to find who is best at something, and to see who is unhappy, hurt or without work.'''
FEEL = '''THE FEEL. Attached picture 1 shows four other screens of this same game: this one belongs beside them, with the same light handmade paper, dark ink, colour woodcuts, matte colours and lettering. Copy none of their layouts or words.'''
WORDS = '''WORDS. Only the words given here in quotes, spelled exactly so, and the numbers; horizontal and large enough to read with ease. No other writing anywhere, no scribbled lines that stand for text.'''
BAR = '''- The top 42 pixels, over the full width, are an empty strip of plain paper: the game lays its own bar there.'''
TOOLS = '''- Ways to see fewer people, each a small woodcut that is pressed in or out: "Mercs", "Thralls", "No job", "Hurt", "Away".
- What they are put in order by: a row of the skill woodcuts of attached picture %d with "Smithing" picked, then "Level" and "Morale".'''
HESK = '''- Hesk is the picked one, so he is also shown large, as in attached picture %d, unchanged and uncut, with "Hesk", "Level 12", four gold stars, his skills with their woodcuts "Smithing 12" and "Mining 6", the face for Morale with a bar and "64", where he works, "Smithy", and a button "Open".'''
P3 = {
 'cards-1': (['feel', 'mercs', 'thralls', 'hesk', 'icons'], '''THE IDEA. A collection of characters that one is proud of. Everybody has an upright card with their face, and all 48 cards are on the screen together, large enough that the faces are the first thing one sees. How it is arranged and decorated is yours to design. It must work as a game screen: one sees at a glance what is picked, what can be pressed, who is a merc and who is a thrall.

ON THE SCREEN
''' + BAR + '''
- The 32 mercs under "Mercs 32" and the 16 thralls under "Thralls 16", as two groups that look different.
- Each card: the face, a border in the colour of its rarity, the level as a number, the building where they work as a small woodcut. No names on the cards. Three carry a small red mark for a wound, two look unhappy with a small sad face, three have no building.
''' + TOOLS % 5 + '\n' + HESK % 4 + '''
- A small cross to close.

THE PEOPLE. Attached picture 2 holds the 32 mercs and attached picture 3 the 16 thralls, each with their level, border and building. Use these people and their faces, in this order.'''),
 'roll-1': (['feel', 'mercs', 'thralls', 'icons'], '''THE IDEA. The company's muster roll, hung open: one row a person, so that they can be compared like with like by running an eye down the sheet. It is a proud, handmade thing, never a spreadsheet: pictures, stars and bars speak, words are few. How it is made, arranged and decorated is yours to design. It must work as a game screen: one sees at a glance what is picked, what can be pressed, who is a merc and who is a thrall.

ON THE SCREEN
''' + BAR + '''
- Two sheets side by side, "Mercs 32" and "Thralls 16", twelve rows visible on each, with a way to run further down.
- Each row: a small carved strip in the colour of their rarity at its left end, the face, the name, the level, their stars, their three best skills as woodcuts with a number, a bar for Morale (for a thrall, Terror), and the building where they work as a small woodcut. Two rows have a red mark for a wound, two have a low red bar, two have no building.
''' + TOOLS % 4 + '''
- The skill picked, Smithing, stands out in every row that has it; the best smith, "Hesk", is at the top and is the picked row, with a button "Open".
- A small cross to close.

THE PEOPLE. Attached picture 2 holds the mercs and attached picture 3 the thralls, each with their level, rarity and building. Use these faces.
Names of the mercs, from the top: "Hesk", "Dagny", "Brannoc", "Kesh", "Rurik", "Liss", "Kell", "Yuna", "Noor", "Marek", "Thea", "Hild". Names of the thralls: "Roan", "Dorn", "Sylas", "Rakh", "Ivar", "Petra", "Torvi", "Zelda", "Gorm", "Elske", "Kasim", "Jaro".'''),
 'yard-1': (['feel', 'yard', 'hesk', 'icons'], '''THE IDEA. The whole company has been called out into the yard of its fort and stands there, everybody at once, as at a muster or for a group portrait: one looks at one's people themselves, not at a list of them. How the yard, the ranks and the signs of the game are arranged is yours to design. It must work as a game screen: one sees at a glance what is picked, what can be pressed, who is a merc and who is a thrall, and every figure can be told apart and pressed.

ON THE SCREEN
''' + BAR + '''
- The painted yard of a timber and stone fort on a clear autumn morning, with room for ranks on steps or boards.
- The 32 mercs under a hanging sign "Mercs 32", the 16 thralls, in rags, under a hanging sign "Thralls 16". They stand in ranks by how good they are at the skill picked, the best in front. At the feet of each a small paper tag with their number for it, and their stars.
- Two hold a bandaged arm, two sulk, three idle without a tool; a small mark over their heads says so.
''' + TOOLS % 4 + '\n' + HESK % 3 + ''' He also stands out in the front rank.
- A small cross to close.

THE PEOPLE. Attached picture 2 holds all 48 as small figures, first the mercs, then the thralls. Use these figures in this same drawing style, whole and at one scale.''')}
jobs = []
for i, (ref, body) in P3.items(): open(f'prompts/{i}.txt', 'w').write('\n\n'.join((HEAD, body, FEEL, WORDS)) + '\n'); jobs.append(' '.join([i, '1672x941'] + [f'raw/ref/{r}.jpg' for r in ref]))
open('jobs.txt', 'w').write('\n'.join(jobs) + '\n'); print(jobs)
