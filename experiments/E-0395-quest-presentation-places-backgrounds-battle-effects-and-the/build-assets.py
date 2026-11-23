# E-0395: packs the game's own art into assets.js for the presentation mock (half size, webp), as E-0394's.
#   python3 build-assets.py   (from this folder)
import base64, io, json, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(HERE, '../../v5/public/img')
SCALE = 0.5

def uri(path, scale=SCALE, fmt='WEBP', q=80):
    im = Image.open(os.path.join(IMG, path))
    im = im.convert('RGBA') if fmt == 'WEBP' else im.convert('RGB')
    if scale != 1: im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, fmt, quality=q)
    return f"data:image/{fmt.lower()};base64," + base64.b64encode(b.getvalue()).decode()

A = {}
# the squad: Brann (Northerner, sword and shield, Melee, a Fire conversion), Lyse (Elf, bow, Ranged), Mira (Catkin, holy, Spirit)
SQUAD = {'brann': 'northerner-man/weapon-and-shield', 'lyse': 'elf-woman/bow', 'mira': 'catkin-woman/holy'}
for k, key in SQUAD.items():
    for fr in ('idle', 'idle-b', 'walk', 'walk-b', 'windup', 'attack', 'hurt', 'celebrate', 'work'):
        A[f'{k}-{fr}'] = uri(f'units/{key}-{fr}.webp')
    for fr in ('face', 'face-happy', 'face-shocked', 'face-serious'):
        A[f'{k}-{fr}'] = uri(f'units/{key}-{fr}.webp', 0.4)
# two bench mercs for the board's squad picker (faces and idles only)
for k, key in {'ines': 'orc-woman/weapon-and-shield', 'sela': 'wolfkin-woman/bow'}.items():
    for fr in ('idle', 'walk', 'walk-b', 'celebrate'):
        p = f'units/{key}-{fr}.webp'
        if os.path.exists(os.path.join(IMG, p)): A[f'{k}-{fr}'] = uri(p)
    A[f'{k}-face'] = uri(f'units/{key}-face.webp', 0.4)
# the prisoner the boss holds (an Unknown recruit's source, D-1103 point 177)
for fr in ('rest', 'idle'):
    A[f'prisoner-{fr}'] = uri(f'units/elf-man/thrall-athletics-{fr}.webp')
# the foes: Greenskins (E-0388's type sheet), every frame; idles and faces of the other board posters' types
# the third layout's Greenskins sample (E-0393, point 174): its kneeling injured base and battle cry are used (point 187)
L3 = '../../../experiments/E-0393-enemy-sprite-sheets-third-layout-narrow-corpse-pile-battle-c/samples/frames'
for fr in ('idle', 'idle-b', 'windup', 'attack', 'hurt', 'corpse', 'face', 'cast-windup', 'cast', 'kneel', 'cry'):
    A[f'orc-{fr}'] = uri(f'{L3}/greenskins-{fr}.webp')
for t in ('skeletons', 'cultists', 'beasts', 'bandits'):
    A[f'{t}-idle'] = uri(f'units/foes/type/{t}-idle.webp', 0.35)
    A[f'{t}-face'] = uri(f'units/foes/type/{t}-face.webp', 0.35)
# props, icons
for p in ('chest', 'chest-open'):
    A[f'prop-{p}'] = uri(f'prop-{p}.webp', 0.8)
for s in ('roguery', 'lore', 'athletics', 'melee', 'ranged', 'spirit'):
    p = f'skills/{s}.png'
    if os.path.exists(os.path.join(IMG, p)): A[f'skill-{s}'] = uri(p, 0.25)
for g in ('iron', 'hides', 'gems', 'magic-scrolls'):
    A[f'good-{g}'] = uri(f'goods/{g}.png', 0.25)
out = 'const A = ' + json.dumps(A) + ';\n'
open(os.path.join(HERE, 'assets.js'), 'w').write(out)
print('ok', len(A), 'images', round(len(out) / 1e6, 2), 'MB')
