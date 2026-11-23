# E-0396: builds lab.html (the effects lab artifact) from lab.src.html: the frames (half size), anchors.json, the E-0395 places module, lab.js.
#   python3 build-lab.py   (from this folder)
import base64, io, json, os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); IMG = os.path.join(H, '../../v5/public/img/units')
L3 = os.path.join(H, '../E-0393-enemy-sprite-sheets-third-layout-narrow-corpse-pile-battle-c/samples/frames')
def uri(p, s=.5):
    im = Image.open(p).convert('RGBA'); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=82); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
A = {}
for k, key in {'brann': 'northerner-man/weapon-and-shield', 'lyse': 'elf-woman/bow', 'mira': 'catkin-woman/holy'}.items():
    for fr in ('idle', 'idle-b', 'windup', 'attack', 'hurt', 'walk', 'walk-b', 'celebrate', 'work'):
        A[f'{k}-{fr}'] = uri(os.path.join(IMG, f'{key}-{fr}.webp'))
    A[f'{k}-face'] = uri(os.path.join(IMG, f'{key}-face.webp'), .3)
for k in ('brann', 'lyse'): A[f'{k}-attack-clean'] = uri(os.path.join(H, 'frames', f'{k}-attack-clean.png'))
for fr in ('idle', 'idle-b', 'windup', 'attack', 'hurt', 'kneel', 'corpse'):
    A[f'orc-{fr}'] = uri(os.path.join(L3, f'greenskins-{fr}.webp'))
A['chest'] = uri(os.path.join(H, '../../v5/public/img/prop-chest.webp'), .6); A['chest-open'] = uri(os.path.join(H, '../../v5/public/img/prop-chest-open.webp'), .6)
r = lambda f: open(os.path.join(H, f)).read()
page = r('lab.src.html')
for k, v in {'/*PLACES*/': r('../E-0395-quest-presentation-places-backgrounds-battle-effects-and-the/places.js'), '/*ASSETS*/': 'const A = ' + json.dumps(A) + ';',
             '/*ANCHORS*/': 'const ANCH = ' + r('anchors.json') + ';', '/*LAB*/': r('lab.js'), '/*PLAN*/': r('lab-plan.html') if os.path.exists(os.path.join(H, 'lab-plan.html')) else ''}.items():
    assert k in page, k; page = page.replace(k, v, 1)
open(os.path.join(H, 'lab.html'), 'w').write(page); print('ok', round(len(page) / 1e6, 2), 'MB')
