"""Pieces of the two plans -> mock/i/ (git-ignored): the accepted squad and Warehouse screens, E-0690's paper and font, E-0678's strip, E-0648's room, E-0670's icons. python3 mock/assets.py"""
import glob, json, os, shutil; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'mock/i/'; S = '../../docs/img/concept-art/screens/'
W = json.load(open(X('0670') + 'where.json')); os.makedirs(O, exist_ok=True)
shutil.copy(X('0690') + 'mock/play/mw.woff2', 'mock/'); shutil.copy(X('0690') + 'mock/play/i/ground.webp', O); shutil.copy(S + 'quest-2-assignment.jpg', O + 'squad.jpg'); shutil.copy(S + 'building-5-warehouse.jpg', O + 'house.jpg'); shutil.copy(X('0678') + 'raw/strips/arsenal-t3.webp', O)
Image.open(X('0648') + 'raw/concepts/t/supply-room.webp').convert('RGB').resize((1920, 1080), Image.LANCZOS).save(O + 'room.webp', quality=90)
B, M, G, Q = 'Battle items / ', 'Quest and elite mods / ', 'Goods / ', 'Company numbers / '
N = {**{k: B + n for k, n in dict(rope='Climbing rope', whetstone='Whetstone', jack='Padded jack', map='Map', draught='Healing draught', salts='Smelling salts', venom='Venom coating', corrosive='Corrosive coating', soulbane='Soulbane coating', melting='Melting coating', withering='Withering rite', nullward='Null ward', vigil='Vigil charm', wfire='Fire ward scroll', wfrost='Frost ward scroll', wstorm='Storm ward scroll', bshrap='Shrapnel Bomb', bspirit='Spirit Bomb', bdark='Dark Bomb', undead='Turn undead scroll', elixir='Chilling elixir', smoke='Blinding smoke').items()},
     **{'m-' + n.lower(): M + n for n in 'Vampiric Thorns Ethereal Regenerating Mirrored Ambush Fire-touched Frost-touched Storm-touched Iron-skinned Hex-skinned Radiant-skinned Undying Ironclad Frenzied Herculean'.split()},
     **{'g-' + n.lower().replace(' ', '-'): G + n for n in ('Rope', 'Stone', 'Hides', 'Parchment', 'Salve', 'Salt', 'Acid', 'Charms', 'Magic scrolls', 'Bombs', 'Spirit essence', 'Fire essence', 'Frost essence', 'Dark essence', 'Elixir', 'Steel', 'Glassware', 'Bricks', 'Iron')},
     'gold': Q + 'Gold', 'effect': Q + 'Effectiveness', 'damage': Q + 'Damage', 'hp': Q + 'HP', 'items': 'Menus and layers / Items', 'goods': 'Menus and layers / Goods', 'ups': 'Parts of the build menu and tabs / Upgrades', 'lock': 'States of things and buildings / Locked', 'down': 'Marks in a fight / Knocked out', 'everyone': 'Buttons / Everyone', 'hurt': 'Quest and route / Injury chance', 'mercs': 'What a unit is or does / Merc',
     **{n.lower(): 'Skills and attributes / ' + n for n in ('Melee', 'Ranged', 'Magic', 'Spirit')}}
for k, n in N.items():
    if n not in W: print('no icon', n, [x for x in W if n.split(' / ')[1].lower()[:6] in x.lower()][:6]); continue
    Image.open(X('0670') + f'raw/cut/{W[n]}.webp').convert('RGBA').resize((200, 200), Image.LANCZOS).save(f'{O}{k}.webp', quality=90)
E = X('0690') + 'mock/play/i/'
for f in ('bar', 'q-snow'): shutil.copy(E + f + '.webp', O)
shutil.copy(X('0678') + 'raw/strips/warroom-t3.webp', O)
# the merc whose item is picked: their portrait on the accepted squad screen
im = Image.open(O + 'squad.jpg'); print(im.size); im.crop((1078, 658, 1230, 828)).save(O + 'sigrid.png')
im.crop((790, 665, 929, 822)).save(O + 'rusk.png'); im.crop((1582, 303, 1694, 396)).save(O + 'mira.png')
if os.path.exists('raw/pics/squad-final.png'): Image.open('raw/pics/squad-final.png').save(O + 'squad2.png') # round 3's ground
