import base64, io, json, os
from PIL import Image
IMG = '/home/irvan/airaider/v5/public/img'; T = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(T, 'hold7-art.json')))
def uri(p, size):
    im = Image.open(p).convert('RGBA'); im.thumbnail((size, size), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=86); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
F = {'sael': 'elf-woman/holy', 'maren': 'westerner-woman/fire-magic', 'garr': 'wolfkin-man/animal-companion', 'yunqiao': 'easterner-woman/cooking', 'tavi': 'catkin-man/alchemy', 'urza': 'orc-woman/two-handed-graceful', 'ilen': 'elf-man/bow', 'bjorn': 'northerner-man/weapon-and-shield', 'riyuu': 'dragonkin-man/draconic'}
D['F'] = {k: uri(f'{IMG}/units/{v}-face.webp', 128) for k, v in F.items()}
SK = ['Spirit', 'Lore', 'Doctor', 'Magic', 'Leadership', 'Animal Handling', 'Smithing', 'Mining', 'Cooking', 'Artistry', 'Alchemy', 'Melee', 'Intimidation', 'Ranged', 'Roguery', 'Athletics']
D['S'] = {k: uri(f"{IMG}/skills/{k.lower().replace(' ', '-')}.png", 64) for k in SK}
GD = ['soup', 'gruel', 'iron', 'iron tools', 'stone', 'iron ore', 'coal', 'water', 'grog', 'hides']
D['G'] = {g: uri(f"{IMG}/goods/{g.replace(' ', '-')}.png", 64) for g in GD}
json.dump(D, open(os.path.join(T, 'hold9-art.json'), 'w'))
print(round(sum(len(v) for v in D['F'].values()) / 1e3), 'KB faces;', len(D['S']), 'skills;', len(D['G']), 'goods')
