# Residents and captives already held, their faces, splashes, rooms: mock/choose-data.json and the art names pk-*. Usage: choose_art.py
import json, os, random
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); U = os.path.abspath(H + '/../../v5/public/img/units'); A = H + '/mock/art/'; E = H + '/../E-0642-building-screen-for-v6-several-layouts-as-a-clickable-mock-a/raw/pics/'
S = lambda t: [[p.split()[0], int(p.split()[1]), int(p.split()[2])] for p in t.split(', ')]
# id, picture, name, skills "skill stars level", attributes STR DEX INT CHA CON, trait
MERC = [('grisa', 'westerner-woman/intimidation', 'Grisa', 'intimidation 4 10, melee 2 5, cooking 1 2', (12, 9, 8, 13, 11), 'Proud'),
 ('garrow', 'northerner-man/nature', 'Garrow', 'nature 2 7, survival 2 3, cooking 1 4', (13, 8, 9, 8, 12), 'Patient'),
 ('ilen', 'elf-man/nature', 'Ilen', 'nature 4 11, negotiation 3 5, lore 2 3', (8, 12, 13, 11, 8), 'Quiet'),
 ('hesk', 'orc-man/smithing', 'Hesk', 'smithing 5 15, mining 3 6, melee 2 4', (15, 7, 9, 7, 14), 'Stubborn'),
 ('brannoc', 'northerner-man/smithing', 'Brannoc', 'smithing 4 13, athletics 2 6, crafting 2 3', (14, 8, 10, 9, 13), 'Calm'),
 ('sefa', 'southerner-woman/negotiation', 'Sefa', 'negotiation 2 6, tailoring 2 5, roguery 1 2', (7, 12, 11, 14, 8), 'Kind'),
 ('corvin', 'westerner-man/lore', 'Osric', 'lore 3 9, doctor 2 6, alchemy 2 4', (7, 9, 14, 10, 8), 'Humble'),
 ('kell', 'southerner-man/mining', 'Kell', 'mining 3 13, ranged 2 6, animal-handling 1 3', (13, 10, 7, 9, 13), 'Reckless'),
 ('rurik', 'wolfkin-man/smithing', 'Rurik', 'smithing 2 6, survival 2 5, roguery 2 3', (12, 11, 8, 8, 11), 'Craven'),
 ('oda', 'easterner-man/athletics', 'Oda', 'athletics 3 8, melee 3 7, cooking 1 1', (12, 13, 8, 9, 11), 'Diligent'),
 ('tilda', 'westerner-woman/mining', 'Tilda', 'mining 1 5, artistry 1 2, animal-handling 1 1', (10, 8, 8, 9, 10), 'Lazy'),
 ('wren', 'wolfkin-woman/bow', 'Wren', 'ranged 2 6, nature 2 5, artistry 1 3', (9, 13, 9, 9, 9), 'Honest')]
MORE = [('dagny', 'northerner-woman/smithing', 'Dagny'), ('zorai', 'dragonkin-man/smithing', 'Zorai'), ('kesh', 'southerner-man/smithing', 'Kesh'), ('liss', 'westerner-woman/tailoring', 'Liss'), ('yuna', 'easterner-woman/negotiation', 'Yuna'), ('ulf', 'northerner-man/intimidation', 'Ulf'), ('marek', 'westerner-man/leadership', 'Marek'), ('nahir', 'catkin-man/negotiation', 'Nahir'), ('ama', 'southerner-woman/nature', 'Ama'), ('pavo', 'easterner-man/nature', 'Pavo'), ('brida', 'orc-woman/athletics', 'Brida'), ('tomas', 'westerner-man/cooking', 'Tomas'), ('selka', 'catkin-woman/roguery', 'Selka'), ('hana', 'easterner-woman/doctor', 'Hana'), ('drogo', 'orc-man/animal-handling', 'Drogo'), ('elsin', 'elf-woman/lore', 'Elsin'), ('signe', 'northerner-woman/survival', 'Signe'), ('kaveh', 'southerner-man/alchemy', 'Kaveh'), ('vesna', 'westerner-woman/artistry', 'Vesna'), ('ryo', 'easterner-man/melee', 'Ryo'), ('tarn', 'wolfkin-man/mining', 'Tarn'), ('nyx', 'dragonkin-woman/crafting', 'Nyra'), ('bao', 'easterner-man/crafting', 'Bao'), ('ruta', 'northerner-woman/cooking', 'Ruta'), ('fio', 'catkin-woman/athletics', 'Fio'), ('galen', 'elf-man/spirit', 'Galen')]
CAP = [('varro', 'westerner-man/thrall-melee', 'Varro', 'melee 2 1, mining 2 1, athletics 1 1', 100), ('skarn', 'orc-man/thrall-melee', 'Skarn', 'melee 3 1, intimidation 2 1, smithing 1 1', 40), ('bjarn', 'northerner-man/thrall-mining', 'Bjarn', 'mining 4 1, survival 2 1, cooking 2 1', 0), ('fenn', 'wolfkin-man/thrall-tailoring', 'Fenn', 'tailoring 2 1, roguery 2 1, nature 1 1', 20), ('tarek', 'southerner-man/thrall-smithing', 'Tarek', 'smithing 4 1, lore 2 1, athletics 2 1', 0), ('livia', 'westerner-woman/thrall-leadership', 'Livia', 'leadership 1 1, artistry 1 1, tailoring 1 1', 60), ('sylas', 'elf-man/thrall-artistry', 'Sylas', 'artistry 2 1, magic 2 1, lore 1 1', 0), ('torvi', 'northerner-woman/thrall-athletics', 'Torvi', 'athletics 3 1, melee 2 1, animal-handling 2 1', 0)]
SK = 'alchemy animal-handling artistry athletics cooking crafting doctor intimidation leadership lore magic melee mining nature negotiation ranged roguery smithing spirit survival tailoring'.split(); PER = 'Brave Calm Humble Proud Patient Gregarious Quiet Kind Stubborn Honest Diligent Lazy'.split()
R = random.Random(7); out = {'merc': [], 'captive': []}
def pics(i, pic, small):
    f = pic
    if not os.path.exists(f'{U}/{f}-face.webp'): g = {'melee': 'two-handed-graceful', 'spirit': 'faith'}.get(pic.split('/')[1]); f = f"{pic.split('/')[0]}/{g}"
    im = Image.open(f'{U}/{f}-face.webp').convert('RGBA'); im.thumbnail((150, 150), Image.LANCZOS); im.save(f'{A}pk-{i}-f.webp', quality=84)
    if small: return
    im = Image.open(f'{U}/{f}-splash.webp').convert('RGBA'); im.thumbnail((440, 600), Image.LANCZOS); g = Image.radial_gradient('L').resize(im.size); b = Image.composite(Image.new('RGB', im.size, (176, 146, 102)), Image.new('RGB', im.size, (240, 226, 194)), g); b.paste(im, (0, 0), im); b.save(f'{A}pk-{i}-s.webp', quality=86)  # some splashes are cut out: paper behind them
    im = Image.open(f'{U}/{f}-leisure.webp').convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((340, 300), Image.LANCZOS); im.save(f'{A}pk-{i}-l.webp', quality=86)
for i, p, n, s, a, t in MERC: pics(i, p, 0); k = S(s); out['merc'].append({'id': i, 'n': n, 'rg': p.split('/')[0], 'c': max(x[1] for x in k), 'sk': k, 'at': a, 't': t})
for i, p, n in MORE:
    pics(i, p, 1); m = p.split('/')[1]; c = R.choice([1, 2, 2, 3, 3, 3, 4, 4, 5]); k = [[m, c, R.randint(c * 2, c * 3 + 1)]] + [[s, max(1, c - R.choice([1, 1, 2])), R.randint(1, c * 2)] for s in R.sample([x for x in SK if x != m], R.choice([2, 2, 3]))]
    out['merc'].append({'id': i, 'n': n, 'rg': p.split('/')[0], 'c': c, 'sk': k, 'at': [R.randint(6, 14) for _ in range(5)], 't': R.choice(PER), 'few': 1})
for i, p, n, s, ob in CAP: pics(i, p, 0); k = S(s); out['captive'].append({'id': i, 'n': n, 'rg': p.split('/')[0], 'c': max(x[1] for x in k), 'sk': k, 'at': [R.randint(6, 14) for _ in range(5)], 't': R.choice(PER), 'ob': ob})
RACES = 'northerner westerner easterner southerner elf orc wolfkin catkin dragonkin'.split()
for n, s in enumerate('abc'):
    im = Image.open(f'{E}r14-room-{s}.png').convert('RGB'); w, h = im.width / 3, im.height / 2
    for i in range(6): x, y = i % 3 * w, i // 3 * h; im.crop((round(x + 10), round(y + 10), round(x + w - 10), round(y + h - 10))).resize((264, 402), Image.LANCZOS).save(f"{A}pk-room-{RACES[n * 3 + i // 2]}-{('man', 'woman')[i % 2]}.webp", quality=84)
json.dump(out, open(H + '/mock/choose-data.json', 'w'), ensure_ascii=False); print({k: len(v) for k, v in out.items()}, sum(os.path.getsize(A + f) for f in os.listdir(A) if f.startswith('pk-')) // 1024, 'KB')
