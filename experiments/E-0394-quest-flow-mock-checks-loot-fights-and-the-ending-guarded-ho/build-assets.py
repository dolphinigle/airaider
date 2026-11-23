# E-0394: packs the game's own art into assets.js for the quest flow mock (half size, webp; the ground and props as they are).
#   python3 build-assets.py   (from this folder)
import base64, io, json, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(HERE, '../../v5/public/img')
SCALE = 0.5

def uri(path, scale=SCALE, fmt='WEBP', q=82):
    im = Image.open(os.path.join(IMG, path))
    im = im.convert('RGBA') if fmt == 'WEBP' else im.convert('RGB')
    if scale != 1: im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, fmt, quality=q)
    return f"data:image/{fmt.lower()};base64," + base64.b64encode(b.getvalue()).decode()

A = {}
# the squad: Brann (Northerner, sword and shield, front), Mira (Catkin, Roguery), Lyse (Elf, bow)
SQUAD = {'brann': 'northerner-man/weapon-and-shield', 'mira': 'catkin-woman/roguery', 'lyse': 'elf-woman/bow'}
for k, key in SQUAD.items():
    for fr in ('idle', 'idle-b', 'walk', 'walk-b', 'windup', 'attack', 'hurt', 'celebrate', 'work'):
        A[f'{k}-{fr}'] = uri(f'units/{key}-{fr}.webp')
    for fr in ('face', 'face-happy', 'face-shocked', 'face-serious'):
        A[f'{k}-{fr}'] = uri(f'units/{key}-{fr}.webp', 0.4)
# the prisoner the boss holds (an Unknown recruit's source, D-1103 point 177): a captive's art, seated and bound, then standing
for fr in ('rest', 'idle'):
    A[f'prisoner-{fr}'] = uri(f'units/elf-man/thrall-athletics-{fr}.webp')
# the foes: Greenskins (E-0388's type sheet)
for fr in ('idle', 'idle-b', 'windup', 'attack', 'hurt', 'corpse', 'face'):
    A[f'orc-{fr}'] = uri(f'units/foes/type/greenskins-{fr}.webp')
# the stage and its props
A['ground'] = uri('ground.jpg', 1, 'JPEG', 80)
for p in ('chest', 'chest-open', 'trap', 'stone'):
    A[f'prop-{p}'] = uri(f'prop-{p}.webp', 0.8)
# icons: the skills, the goods in the loot
for s in ('roguery', 'lore', 'athletics'):
    A[f'skill-{s}'] = uri(f'skills/{s}.png', 0.25)
for g in ('iron', 'hides', 'magic-scrolls', 'gems', 'potion'):
    A[f'good-{g}'] = uri(f'goods/{g}.png', 0.25)
out = 'const A = ' + json.dumps(A) + ';\n'
open(os.path.join(HERE, 'assets.js'), 'w').write(out)
print('ok', len(A), 'images', round(len(out) / 1e6, 2), 'MB')
