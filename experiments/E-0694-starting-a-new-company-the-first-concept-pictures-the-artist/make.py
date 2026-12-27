"""E-0694: the attached boards (raw/ref/) and the prompts. The artist gets the feel of our screens and what the player does here; the layout and the idea are its own.
python3 make.py -> raw/ref/*.jpg, prompts/*.txt, jobs.txt (id, then its attached pictures)"""
import os, glob
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); C = H + '/../../docs/img/concept-art/'; P = glob.glob(H + '/../E-0693*')[0] + '/raw/page/p/'; os.makedirs(H + '/raw/ref', exist_ok=True)
b = Image.new('RGB', (1672, 941), '#2a221a')
for i, f in enumerate(('merc/unit-page-1-merc', 'screens/build-1-it-stands', 'screens/end-week-2-calm', 'screens/jobs-1-main')): b.paste(Image.open(C + f + '.jpg').convert('RGB').resize((832, 468), Image.LANCZOS), (i % 2 * 840, i // 2 * 473))
b.save(H + '/raw/ref/feel.jpg', quality=93)
WHO = dict(start=(49, 30, 11), roll=(36,), make=(24,), comp=(60, 30, 11))  # E-0693 people.json numbers: you first, then the cook, the leader
for k, l in WHO.items():
    t = Image.new('RGB', (len(l) * 430 - 10, 560), 'white')
    for i, n in enumerate(l): t.paste(Image.open(f'{P}{n}.webp').convert('RGB'), (i * 430, 0))
    t.save(f'{H}/raw/ref/{k}.jpg', quality=93)

HEAD = 'One whole screen of a finished, beautiful fantasy management game for the PC, 16:9 landscape, 1672 x 941 pixels, seen straight on and filling the picture. In this game the player leads a company of mercenaries, grown men and women of nine peoples, and builds their fort room by room.'
PAPER = 'Let the screen be made of the game\'s paper and print.'
SCENE = 'Let the screen be a place in the game\'s world, painted richly from edge to edge: what the player chooses are things standing and lying in it, and the few words lie on paper.'
FREE = 'YOURS TO INVENT. The layout and the one big idea that makes this screen a joy to look at and to touch. {n} Pictures first, very few words. It must feel like playing, never like filling in a form.'
FEEL = 'THE FEEL. Attached picture 1 shows four other screens of this same game. This screen belongs beside them: cream paper with dark ink, vivid colour woodcuts with bold carved lines and matte inks, small colour woodcut icons, narrow carved wooden strips, people painted in full colour with crisp outlines on cards edged in the colour of their rank, everything matte. Copy none of their layouts, people or words.'
MAN = 'Attached picture 2 shows the {w} to use: keep {t}, painted the same way. '
END = 'WORDS. Only the words given here in quotes, spelled exactly so, in a sturdy book serif, dark on light, horizontal, large enough to read with ease; small numbers where they are asked for. Every person is a grown adult with a mature face.'
S = dict(
 start=('the {w3}', '''THIS SCREEN is the very first of a new game. Everything on it is already filled in, so one press begins; but each thing can be changed right here.

ON IT
- The story to play: "A Free Company".
- How hard: "Easy", "Normal", "Hard"; Hard is chosen.
- You: the woman at the left of picture 2, the largest of the people, "Captain Isolde", with a sword icon and four gold stars.
- Two companions, the other two of picture 2: "Bram" with a cooking pot icon and three gold stars, "Maren" with a banner icon and two. Beside each a die, to roll somebody else.
- Home: a piece of the painted map with the spot where the fort will stand.
- The company's name, "The Iron Larks", and its own flag: a pale lark on a cloth of two colours.
- One great button: "Begin".'''),
 roll=('man', '''THIS SCREEN is where the player rolls who they are. Every roll of the die shows a whole new person at once. It is free, and a player may roll fifty times, so the die is the star of the screen and the person it brings is seen at one glance.

ON IT
- The person just rolled, the man of picture 2, large: "Torsten", with four gold stars.
- What he can do, each an icon with gold stars: a lute with four, a fist with two, a cooking pot with two.
- Five numbers: "STR 9", "DEX 12", "INT 13", "CHA 14", "CON 10".
- What he is like: "Brave", "Proud", "Nimble".
- A great die: "Roll".
- Two wishes that every roll keeps: a man or a woman, and which of nine peoples, shown as small painted heads: four kinds of human, wolfkin, catfolk, elf, dragonkin, orc.
- A button to take him: "This is me".
- A quieter way over to the other method: "Create from scratch".'''),
 make=('woman', '''THIS SCREEN is where the player makes themselves from nothing, with only 40 points. Points buy skills, strength and good traits; flaws give points back. A master with the sword has little left for anything else, so the whole screen asks one question: what will you be great at, and what do you give up for it?

ON IT
- The person being made, the woman of picture 2, large: "Captain Isolde".
- The points still left, the one big number: "6". The points are real things one can see, take and lay down; invent what they are.
- About twenty skills to choose from, each known by its picture alone. Two are bought: the sword with four gold stars for 19 points, the campfire with two gold stars for 5.
- Five numbers: "STR 9", "DEX 12", "INT 10", "CHA 10", "CON 10". The 12 has cost 10 points, the 9 has given 2 back.
- What she is like: "Brave" for 5 points, and the flaw "Pessimist", which gives 3 back. More traits wait to be picked.
- Free to choose: a man or a woman, one of nine peoples, the voice.
- A button when done: "This is me".
- A quieter way over to the other method: "Roll".'''),
 comp=('three people', '''THIS SCREEN is where the player meets the first two companions who will set out with them. The player does not choose them one by one: a die beside each brings somebody else, as often as wished.

ON IT
- The player's own mercenary, already settled, the man at the left of picture 2: "Captain Corvin".
- The first companion, the man in the middle of picture 2, who can always cook: "Bram", a cooking pot with three gold stars, a leaf with two, "Kind", "Lazy".
- The second companion, the woman at the right of picture 2, who can always lead: "Maren", a banner with two gold stars, a bow with three, "Brave", "Quiet".
- Beside each companion a die, "Roll", and two small wishes that every roll keeps: a man or a woman, and which of nine peoples.
- A button to go on: "We ride together".'''),
 home=(None, '''THIS SCREEN is where the player picks the spot on the map where their fort will stand for the whole game. A good spot is already picked; a press anywhere else moves it.

ON IT
- A great painted map of one country, the heart of the screen: mountains, forests, hills, plains, marsh, desert, snow, rivers and coast, so rich that one wants to live there. Nine peoples each hold a part of it, with their own little town and pennant: four kinds of human, wolfkin, catfolk, elves, dragonkin, orcs.
- The picked spot, in a forest by a river: a tiny wooden fort with a flag, clearly the most important thing on the map.
- What this spot means: "Forest", timber with a green "+10%", grain with a red "-10%", and the crest of the people whose country it is, "Elven Woods".
- A button: "Build here".'''),
 flag=(None, '''THIS SCREEN is where the player gives the company its name and makes its flag.

ON IT
- The flag, large and proud, its cloth waving: a pale lark with a dark outline on a cloth of deep blue and gold.
- The company's name: "The Iron Larks", with a small die for another name.
- About a hundred patterns for the cloth to choose from, such as stripes, quarters, a cross, a chevron, rays, checks, waves; a part of them is seen, one is chosen.
- About a hundred emblems to choose from, such as a boar, a key, a tower, an axe, an anchor, a rose, a skull, a bear; a part of them is seen, the lark is chosen.
- Colours to choose from as pots of dye or cloth: two for the cloth, one for the emblem.
- A die that makes a whole new flag at once.
- A button: "Fly it".'''),
 scen=(None, '''THIS SCREEN opens a new game: the player picks the story they will live and how hard it will be.

ON IT
- The story, shown as the grandest picture of the screen: "A Free Company", a band of mercenaries at the gate of their first small wooden fort at the edge of wild country. It is the only story so far; more will come one day.
- How hard: "Easy", "Normal", "Hard". The harder, the more food, drink and comfort the company uses up each week: one can see at a glance that Easy is little, Normal more, Hard the most. Hard is chosen.
- A button: "Next".'''))
TAKES = [('start-paper', PAPER), ('start-scene', SCENE), ('make-paper', PAPER), ('make-scene', SCENE), ('make-person', 'Let the person herself be the screen: all she can do and all she is gathers on and around her figure.'), ('roll-paper', PAPER), ('roll-scene', SCENE), ('comp-paper', PAPER), ('comp-scene', SCENE), ('home-paper', PAPER), ('home-scene', SCENE), ('flag-paper', PAPER), ('flag-scene', SCENE), ('scen-paper', PAPER), ('scen-scene', SCENE)]
os.makedirs(H + '/prompts', exist_ok=True); jobs = []
for i, n in TAKES:
    k = i.split('-')[0]; w, body = S[k]; ref = ['raw/ref/feel.jpg'] + ([f'raw/ref/{k}.jpg'] if k in WHO else [])
    who = {'start': MAN.format(w='three people', t='their faces, hair, clothes and colours'), 'comp': MAN.format(w='three people', t='their faces, hair, clothes and colours'), 'roll': MAN.format(w='man', t='his face, fur, clothes and colours'), 'make': MAN.format(w='woman', t='her face, hair, clothes and colours')}.get(k, '')
    open(f'{H}/prompts/{i}.txt', 'w').write('\n\n'.join((HEAD, body, FREE.format(n=n), FEEL + (' ' + who.strip() if who else ''), END)) + '\n'); jobs.append(' '.join([i] + ref))
open(H + '/jobs.txt', 'w').write('\n'.join(jobs) + '\n'); print(len(jobs))
