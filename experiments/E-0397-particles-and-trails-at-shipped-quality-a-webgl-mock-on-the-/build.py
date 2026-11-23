# E-0397: builds vfx.html (the artifact) from vfx.src.html: the game's frames (half size), E-0396's anchors and clean frames,
# E-0395's places module, vfx.js.   python3 build.py   (from this folder)
import base64, io, json, os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); IMG = os.path.join(H, '../../v5/public/img/units')
E6 = os.path.join(H, '../E-0396-effects-on-few-frame-sprites-anchor-points-particles-and-sou')
L3 = os.path.join(H, '../E-0393-enemy-sprite-sheets-third-layout-narrow-corpse-pile-battle-c/samples/frames')
def uri(p, s=.5):
    im = Image.open(p).convert('RGBA'); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=84); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
A = {}
for k, key in {'brann': 'northerner-man/weapon-and-shield', 'lyse': 'elf-woman/bow', 'mira': 'catkin-woman/holy'}.items():
    for fr in ('idle', 'windup', 'attack', 'hurt'):
        A[f'{k}-{fr}'] = uri(os.path.join(IMG, f'{key}-{fr}.webp'))
for k in ('brann', 'lyse'): A[f'{k}-attack'] = uri(os.path.join(E6, 'frames', f'{k}-attack-clean.png'))  # the painted swoosh removed (E-0396)
for fr in ('idle', 'windup', 'attack', 'hurt', 'kneel'):
    A[f'orc-{fr}'] = uri(os.path.join(L3, f'greenskins-{fr}.webp'))
r = lambda f: open(os.path.join(H, f)).read()
page = r('vfx.src.html')
for k, v in {'/*PLACES*/': r('../E-0395-quest-presentation-places-backgrounds-battle-effects-and-the/places.js'), '/*ASSETS*/': 'const A = ' + json.dumps(A) + ';',
             '/*ANCHORS*/': 'const ANCH = ' + open(os.path.join(E6, 'anchors.json')).read() + ';', '/*VFX*/': r('vfx.js')}.items():
    assert k in page, k; page = page.replace(k, v, 1)
open(os.path.join(H, 'vfx.html'), 'w').write(page); print('ok', round(len(page) / 1e6, 2), 'MB')
