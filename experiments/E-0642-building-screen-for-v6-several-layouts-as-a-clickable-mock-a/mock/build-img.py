# Copies the accepted room pictures, the fort, the game's tiles, goods, skills and faces, small enough for the page. Usage: build-img.py
import os, base64, io, json
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(f'{H}/../../..'); P = f'{R}/v5/public/img'; C = f'{R}/docs/img/concept-art'
out = {}
def put(k, f, size=None, q=82):
    im = Image.open(f)
    if size: im.thumbnail(size)
    im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB'); b = io.BytesIO(); im.save(b, 'WEBP', quality=q); out[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
for k, f in {'farm': 'rooms/farm-T1', 'tavern': 'rooms/tavern-T3', 'museum': 'rooms/museum-T4', 'smithy': 'detail-2-smithy-mixed-T3', 'warehouse': 'rooms/warehouse-T2', 'broker': 'rooms/broker-T3', 'dormitory': 'rooms/dormitory-T2', 'prison': 'rooms/cells-T1', 'torture': 'rooms/torture-T4', 'pit': 'rooms/trainingpit-T1', 'embassy': 'rooms/embassy-T4', 'gate': 'rooms/gate-T3'}.items(): put(f'room/{k}', f'{C}/hold/{f}.jpg', q=84)
put('fort', f'{C}/screens/fort-4-one-row.jpg', q=84)
for b in 'farm smithy tavern museum'.split():
    for t in '1234': put(f'step/{b}{t}', f'{P}/buildings/{b}-t{t}.jpg', (150, 150), 78)
for g in 'empty vegetables grain flax fruit flowers smokeleaf mandrake'.split(): put(f't/farm/{g}', f'{P}/tiles/farm-{g}.jpg', (200, 200), 80)
for g in 'empty iron iron-tools chains cages armaments steel steel-tools armour machinery fine-armaments'.split(): put(f't/smithy/{g}', f'{P}/tiles/smithy-{g}.jpg', (200, 200), 80)
# round 8: the close-up rooms and the decorative tile icons, over the stand-ins
E = f'{H}/../raw/pics'
for b, (names, xs, ys, w, h) in {'farm': ('vegetables grain flax fruit flowers smokeleaf mandrake empty', (17, 430, 843, 1255), (38, 478), 400, 413), 'smithy': ('iron iron-tools chains cages armaments steel steel-tools armour machinery fine-armaments empty', (140, 490, 841, 1192), (7, 318, 626), 342, 303)}.items():
    put(f'room/{b}', f'{E}/' + {'farm': 'r8-room-farm-b', 'smithy': 'r11-room-smithy'}[b] + '.png', q=90); im = Image.open(f'{E}/r8-icons-{b}.png').convert('RGB'); s = min(w, h) - 14
    for i, g in enumerate(names.split()):
        cx, cy = xs[i % 4] + w / 2, ys[i // 4] + h / 2; im.crop((round(cx - s / 2), round(cy - s / 2), round(cx + s / 2), round(cy + s / 2))).resize((230, 230), Image.LANCZOS).save('/tmp/claude-1000/s/625271536857/scratchpad/t.png'); put(f't/{b}/{g}', '/tmp/claude-1000/s/625271536857/scratchpad/t.png', q=90)
put('t/smithy/chains', f'{E}/r8-icon-chains.png', (230, 230), 90)  # drawn again, too close to the cage
# round 9: every tile a little place of work (compose-tiles.py), over round 8's icons; panels sit between gutters at 0-6, 623-631, 1247-1253
for s, names in {'farm-1': 'vegetables grain flax fruit', 'farm-2': 'flowers smokeleaf mandrake empty', 'smithy-1': 'iron iron-tools chains cages', 'smithy-2': 'armaments steel steel-tools armour', 'smithy-3': 'machinery fine-armaments empty'}.items():
    im = Image.open(f'{E}/r9-tiles-{s}.png').convert('RGB')
    for i, g in enumerate(names.split()):
        x, y = 640 if i % 2 else 14, 640 if i > 1 else 14; im.crop((x, y, x + 600, y + 600)).resize((260, 260), Image.LANCZOS).save('/tmp/claude-1000/s/625271536857/scratchpad/t.png'); put(f't/{s.split("-")[0]}/{g}', '/tmp/claude-1000/s/625271536857/scratchpad/t.png', q=90)
G = 'vegetables grain flax fruit flowers smokeleaf mandrake growth-serum fertilizer acid iron iron-ore wood coal iron-tools planks chains cages armaments leather steel steel-tools armour machinery fine-armaments gloves fire-essence water milk juice grog beer wine mead liqueur mulled-wine art runestones fine-art linen rope oil hardwood frost-essence bricks clay furniture glassware hides luxury-furniture rugs stone velvet'
for g in G.split():
    f = f'{P}/goods/{g}.png'
    if os.path.exists(f): put(f'g/{g}', f, (112, 112))
    else: print('no picture', g)
for s in 'nature smithing negotiation mining intimidation athletics melee leadership lore cooking'.split(): put(f's/{s}', f'{P}/skills/{s}.png', (96, 96))
for b, d in {'warehouse': 'warehouse', 'broker': 'brokershall', 'dormitory': 'dormitory', 'prison': 'prison', 'torture': 'torturechamber', 'pit': 'trainingpit', 'embassy': 'embassy', 'warroom': 'warroom', 'gate': 'gate'}.items():
    for t in '1234': put(f'step/{b}{t}', f'{P}/buildings/{d}-t{t}.jpg', (150, 150), 78)
for g in 'hides furniture cushions velvet luxury-furniture opium bread fish meat cheese glassware stone clay herbs'.split(): put(f'g/{g}', f'{P}/goods/{g}.png', (110, 110), 82)
for r in 'equipment furniture literature drink decor curio'.split(): put(f'r/{r}', f'{P}/relics/{r}.png', (110, 110), 82)
U = json.load(open(f'{H}/units.json'))
for k, u in U.items(): put(f'u/{k}', f"{P}/units/{u['pic']}-face.webp", (144, 144), 82)
for k in 'grisa garrow ilen hesk brannoc sefa corvin kell rurik oda livia holt dorn torvi sylas rakh jaro imara'.split(): # the Dormitory's residents, standing at leisure
    im = Image.open(f"{P}/units/{U[k]['pic']}-leisure.webp").convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((400, 300), Image.LANCZOS); im.save(f'/tmp/claude-1000/s/625271536857/scratchpad/t.png'); put(f'l/{k}', '/tmp/claude-1000/s/625271536857/scratchpad/t.png', q=88)
RACES = 'northerner westerner easterner southerner elf orc wolfkin catkin dragonkin'.split() # round 14: each merc's own room and each thrall's cell, by race and gender (point 2204)
for kind in ('room', 'cell'):
    for n, s in enumerate('abc'):
        im = Image.open(f'{E}/r14-{kind}-{s}.png').convert('RGB'); w, h = im.width / 3, im.height / 2
        for i in range(6):
            x, y = i % 3 * w, i // 3 * h; im.crop((round(x + 10), round(y + 10), round(x + w - 10), round(y + h - 10))).resize((264, 402), Image.LANCZOS).save('/tmp/claude-1000/s/625271536857/scratchpad/t.png')
            put(f"{kind}/{RACES[n * 3 + i // 2]}-{('man', 'woman')[i % 2]}", '/tmp/claude-1000/s/625271536857/scratchpad/t.png', q=88)
for g in 'leather acid lightning-essence rope armaments fine-armaments ink wine jewelry'.split(): put(f'g/{g}', f'{P}/goods/{g}.png', (110, 110), 82)
for t in '1234': put(f'big/gate{t}', f'{P}/buildings/gate-t{t}.jpg', (420, 420), 80)
for f in 'jarldom kingdom empire isles woods horde tribes bazaar throne'.split(): put(f'g/{f}', f'{P}/factions/seal-{f}.webp', (120, 120), 84)
for k in ['gifts']: # the designer's pick (point 2208); round 17: four ideas for the Embassy's tiles
    im = Image.open(f'{E}/r17-emb-{k}.png').convert('RGB'); w, h = im.width / 3, im.height / 3
    for i, f in enumerate('jarldom kingdom empire isles bazaar tribes woods throne horde'.split()):
        x, y = i % 3 * w, i // 3 * h; im.crop((round(x + 9), round(y + 9), round(x + w - 9), round(y + h - 9))).resize((230, 230), Image.LANCZOS).save('/tmp/claude-1000/s/625271536857/scratchpad/t.png'); put(f'te/{k}/{f}', '/tmp/claude-1000/s/625271536857/scratchpad/t.png', q=86)
put('t/embassy/empty', f'{P}/tiles/embassy-empty.jpg', (230, 230), 82)
if os.path.exists(f'{E}/r16-room-warroom.png'): put('room/warroom', f'{E}/r16-room-warroom.png', (1600, 900), 80)
open(f'{H}/pics.js', 'w').write('window.PICS=' + json.dumps(out) + ';\nwindow.UNITS=' + json.dumps({k: {**{x: y for x, y in u.items() if x != 'pic'}, 'rg': u['pic'].split('/')[0]} for k, u in U.items()}) + ';\n'); print(len(out), 'pictures', os.path.getsize(f'{H}/pics.js') // 1024, 'KB')
