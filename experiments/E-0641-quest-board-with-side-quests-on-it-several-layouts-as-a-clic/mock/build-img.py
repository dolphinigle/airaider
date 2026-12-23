# Cuts the accepted posters out of the final quest boards and copies the game's faces, goods and icons, small enough for the page. Usage: build-img.py
import os, base64, io, json
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(f'{H}/../../..'); P = f'{R}/v5/public/img'; S = f'{R}/docs/img/concept-art/screens'
out = {}
def put(k, im, size=None, q=84):
    if size: im.thumbnail(size)
    im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB'); b = io.BytesIO(); im.save(b, 'WEBP', quality=q); out[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
Q1, Q3, Q4 = (Image.open(f'{S}/{n}.jpg').convert('RGB') for n in ('quest-1-selection', 'quest-3-early-board', 'quest-4-complications'))
# posters: (picture, box), the gaps found by code (dark board between the papers)
POST = {'robbers': (Q1, (8, 64, 338, 500)), 'crypt': (Q1, (347, 64, 672, 500)), 'mill': (Q1, (8, 512, 339, 862)), 'ember': (Q1, (347, 512, 671, 866)),
        'frost': (Q4, (7, 60, 353, 532)), 'ash': (Q4, (7, 543, 349, 932)), 'pearl': (Q4, (358, 543, 707, 934))}
size = {}
for k, (im, b) in POST.items():
    c = im.crop(b); size[k] = c.size; put(f'p/{k}', c, q=88)
    w, h = c.size; put(f't/{k}', c.crop((int(w * .30), int(h * .245), int(w * .72), int(h * .415))), (150, 90))
put('assign', Image.open(f'{S}/quest-2-assignment.jpg').convert('RGB'), q=86) # the accepted squad assignment screen
put('snowp', Q1.crop((677, 64, 1012, 470)), q=88)
put('lodge', Image.open(f'{P}/buildings/hunterslodge-t3.jpg').convert('RGB'), (900, 900), 80)
put('board', Q3.crop((10, 640, 1050, 930)), q=80)
put('world', Image.open(f'{P}/map/world.jpg').convert('RGB'), (1800, 1200), 82)
U = {'nia': 'elf-woman/elemental-magic', 'torv': 'wolfkin-man/polearm', 'sigrid': 'northerner-woman/weapon-and-shield', 'sten': 'northerner-man/survival', 'rusk': 'wolfkin-man/survival', 'odo': 'westerner-man/tailoring', 'kell': 'southerner-man/mining',
     'hesk': 'orc-man/smithing', 'mira': 'easterner-woman/alchemy', 'bram': 'westerner-man/crafting', 'mags': 'orc-woman/thrall-cooking', 'mako': 'southerner-man/thrall-cooking', 'dorn': 'orc-man/thrall-mining', 'grond': 'orc-man/thrall-melee', 'ama': 'southerner-woman/nature', 'garrow': 'northerner-man/nature'}
for k, f in U.items(): put(f'u/{k}', Image.open(f'{P}/units/{f}-face.webp'), (128, 128), 82)
for g in 'beer iron-tools wood armaments'.split(): put(f'g/{g}', Image.open(f'{P}/goods/{g}.png'), (128, 128))
for s in 'survival cooking melee nature'.split(): put(f's/{s}', Image.open(f'{P}/skills/{s}.png'), (96, 96))
put('r/orc', Image.open(f'{P}/traits/race-orc.png'), (96, 96))
for f in 'isles tribes woods'.split(): put(f'f/{f}', Image.open(f'{P}/factions/seal-{f}.webp'), (96, 96))
for b in 'contractsoffice brokershall'.split(): put(f'b/{b}', Image.open(f'{P}/buildings/{b}-t3.jpg'), (160, 160), 80)
open(f'{H}/pics.js', 'w').write('window.PICS=' + json.dumps(out) + ';\nwindow.PSIZE=' + json.dumps(size) + ';\n'); print(len(out), 'pictures', os.path.getsize(f'{H}/pics.js') // 1024, 'KB', size)
