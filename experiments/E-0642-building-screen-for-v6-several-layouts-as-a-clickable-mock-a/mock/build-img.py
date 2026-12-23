# Copies the accepted room pictures, the fort, the game's tiles, goods, skills and faces, small enough for the page. Usage: build-img.py
import os, base64, io, json
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(f'{H}/../../..'); P = f'{R}/v5/public/img'; C = f'{R}/docs/img/concept-art'
out = {}
def put(k, f, size=None, q=82):
    im = Image.open(f)
    if size: im.thumbnail(size)
    im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB'); b = io.BytesIO(); im.save(b, 'WEBP', quality=q); out[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
for k, f in {'farm': 'rooms/farm-T1', 'tavern': 'rooms/tavern-T3', 'museum': 'rooms/museum-T4', 'smithy': 'detail-2-smithy-mixed-T3'}.items(): put(f'room/{k}', f'{C}/hold/{f}.jpg', q=84)
put('fort', f'{C}/screens/fort-4-one-row.jpg', q=84)
for b in 'farm smithy tavern museum'.split():
    for t in '1234': put(f'step/{b}{t}', f'{P}/buildings/{b}-t{t}.jpg', (150, 150), 78)
for g in 'empty vegetables grain flax fruit flowers smokeleaf mandrake'.split(): put(f't/farm/{g}', f'{P}/tiles/farm-{g}.jpg', (200, 200), 80)
for g in 'empty iron iron-tools chains cages armaments steel steel-tools armour machinery fine-armaments'.split(): put(f't/smithy/{g}', f'{P}/tiles/smithy-{g}.jpg', (200, 200), 80)
G = 'vegetables grain flax fruit flowers smokeleaf mandrake growth-serum fertilizer acid iron iron-ore wood coal iron-tools planks chains cages armaments leather steel steel-tools armour machinery fine-armaments gloves fire-essence water milk juice grog beer wine mead liqueur mulled-wine art runestones fine-art linen rope oil hardwood frost-essence bricks clay furniture glassware hides luxury-furniture rugs stone velvet'
for g in G.split():
    f = f'{P}/goods/{g}.png'
    if os.path.exists(f): put(f'g/{g}', f, (112, 112))
    else: print('no picture', g)
for s in 'nature smithing negotiation mining'.split(): put(f's/{s}', f'{P}/skills/{s}.png', (96, 96))
U = json.load(open(f'{H}/units.json'))
for k, u in U.items(): put(f'u/{k}', f"{P}/units/{u['pic']}-face.webp", (144, 144), 82)
open(f'{H}/pics.js', 'w').write('window.PICS=' + json.dumps(out) + ';\nwindow.UNITS=' + json.dumps({k: {x: y for x, y in u.items() if x != 'pic'} for k, u in U.items()}) + ';\n'); print(len(out), 'pictures', os.path.getsize(f'{H}/pics.js') // 1024, 'KB')
