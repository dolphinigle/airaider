# Round 18 repairs: the screens whose people came out as other people, with their real portraits attached. Writes prompts/r18-*-fixed.txt, raw/refs/r18/cast-*.png
import json, os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); U = json.load(open(f'{H}/mock/units.json')); V = f'{H}/../../v5/public/img/units'
CAST = {'broker': ['grisa', 'ulf', 'varro', 'skarn', 'bjarn', 'fenn', 'tarek', 'grukka'], 'prison': ['livia', 'holt', 'dorn', 'torvi', 'sylas', 'rakh', 'jaro', 'imara', 'varro', 'skarn', 'bjarn', 'fenn', 'tarek', 'grukka'], 'museum': ['kell'], 'embassy': ['corvin', 'nahir', 'sefa']}
KIND = {'northerner': 'northern human', 'westerner': 'western human', 'easterner': 'eastern human', 'southerner': 'southern human', 'elf': 'elf', 'orc': 'orc', 'wolfkin': 'wolf', 'catkin': 'cat', 'dragonkin': 'dragon'}
def kind(k):
    r, g = U[k]['pic'].split('/')[0].split('-'); n = KIND[r]
    return f'{U[k]["n"]}, a furry {n} man with a {n}\'s head, muzzle and fur all over' if r in ('wolfkin', 'catkin') and g == 'man' else f'{U[k]["n"]}, a scaled dragon man with a dragon\'s head, horns and snout' if r == 'dragonkin' and g == 'man' else f'{U[k]["n"]}, {"an" if n[0] in "aeo" else "a"} {n} {g}'
for s, L in CAST.items():
    c = min(len(L), 5); im = Image.new('RGB', (c * 300, -(-len(L) // c) * 300), (241, 228, 198))
    for i, k in enumerate(L): f = Image.open(f"{V}/{U[k]['pic']}-face.webp").convert('RGBA').resize((290, 290), Image.LANCZOS); im.paste(f, (i % c * 300 + 5, i // c * 300 + 5), f)
    im.save(f'{H}/raw/refs/r18/cast-{s}.png')
    t = open(f'{H}/prompts/r18-{s}.txt').read()
    people = f"""The last attached picture is the portraits of the people on this screen, {'in rows of ' + str(c) + ' from the top left' if len(L) > c else 'from left to right'}: {'; '.join(kind(k) for k in L)}. Wherever a name stands, on a card, a row or a portrait, it is exactly that face, the same being, skin, fur or scales, hair and marks."""
    a = 'Everyone in the room stands clear'; assert t.count(a) == 1
    if s == 'museum': t = t.replace('where Kell, the man on the card, dusts a statue', 'where Kell, the man of the portrait and the card, dusts a statue; he is the only person in the room, the mockup\'s other people are gone')
    if s == 'embassy': t = t.replace('receive guests and write letters', 'write letters and pack gifts; they are the only people in the room'); t = t.replace('navy blue for the western,', 'navy blue with a gold lion for the western,').replace('with the people\'s round seal in the top left corner.', 'with the people\'s round seal in the top left corner, exactly the mockup\'s seals; the western seal is a gold lion on navy.')
    if s == 'broker': t = t.replace('at work with the waiting captives', 'on guard beside a few waiting captives')
    open(f'{H}/prompts/r18-{s}-fixed.txt', 'w').write(t.replace(a, people + '\n\n' + a))
open(f'{H}/prompts/r18-warroom-edit.txt', 'w').write("""Edit the first attached picture, a finished screen of a desktop game. Change only this, and keep every other thing exactly as it is, in the same place and size, to the last detail:

At the bottom right, in the row "Do not drop", the last small button, the one marked "−80%", shows a stack of planks. A thick bright red diagonal bar now crosses out the planks, from the button's lower left to its upper right, as in the second attached picture.

The result is the same picture, 16:9 landscape, 1920 x 1080.
""")
