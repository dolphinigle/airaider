#!/usr/bin/env python3
"""E-0427 v5 (all buildings): copy the game's own art, downsized, beside the page. usage: assets.py <out dir>  (writes <out>/a/*)"""
import os, sys
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../../v5/public/img'))
OUT = os.path.join(sys.argv[1], 'a'); os.makedirs(OUT, exist_ok=True)
BLD = {'farm': 2, 'pasture': 1, 'hunterslodge': 1, 'workyard': 2, 'mine': 2, 'kitchen': 2, 'tailor': 1, 'workshop': 2, 'smithy': 2, 'brewery': 1, 'apothecary': 1,
       'messhall': 2, 'tavern': 1, 'bathhouse': 1, 'laundry': 1, 'infirmary': 1, 'commonroom': 1, 'dormitory': 2, 'library': 2, 'garden': 1, 'armory': 1,
       'inn': 1, 'trainingground': 1, 'reliquary': 1, 'torturechamber': 1,
       'alchemylab': 3, 'shrine': 3, 'laboratory': 3, 'scriptorium': 3, 'atelier': 3, 'colosseum': 3, 'salon': 3, 'museum': 3, 'zoo': 3, 'guildhall': 3, 'captivemarket': 3, 'trainingpit': 3, 'embassy': 3}
GOODS = 'vegetables grain flax eggs milk herbs hides wood water clay stone iron-ore coal soup gruel linen rags planks furniture iron iron-tools juice grog bandages smokeleaf fruit oil lye soap charms candles incense magic-scrolls parchment ink books games instruments art'.split()
SKILLS = 'nature animal-handling survival athletics mining cooking tailoring crafting smithing roguery doctor lore artistry leadership intimidation melee ranged spirit alchemy magic negotiation'.split()
FACES = {'garlak': 'orc-man/two-handed-heavy', 'awaz': 'southerner-man/athletics', 'bruzzog': 'orc-man/lore', 'mahdokht': 'southerner-woman/crafting', 'eadhun': 'westerner-man/tailoring',
         'yunqiao': 'easterner-woman/cooking', 'ithilaren': 'elf-woman/bow', 'gust': 'northerner-man/nature', 'lysa': 'northerner-woman/doctor', 'brann': 'wolfkin-man/mining',
         'mirela': 'catkin-woman/tailoring', 'kael': 'dragonkin-man/leadership', 'qianyun': 'easterner-man/roguery', 'dorn': 'orc-man/thrall-mining', 'pell': 'elf-woman/thrall-nature',
         'thessaly': 'westerner-woman/alchemy', 'korvin': 'northerner-man/smithing', 'nimue': 'elf-woman/lore', 'rashid': 'southerner-man/negotiation', 'hana': 'easterner-woman/artistry', 'ulf': 'wolfkin-man/intimidation',
         'seraphine': 'westerner-woman/faith', 'zhou': 'easterner-man/elemental-magic', 'grisha': 'orc-woman/animal-handling', 'talia': 'catkin-woman/roguery', 'drogan': 'dragonkin-man/weapon-and-shield', 'imre': 'elf-man/survival',
         'vesna': 'northerner-woman/cooking', 'brask': 'orc-man/thrall-melee', 'wren': 'northerner-woman/thrall-cooking', 'odo': 'westerner-man/thrall-athletics', 'sil': 'catkin-man/thrall-crafting'}
def save(src, dst, size, fmt, **kw):
    im = Image.open(os.path.join(ROOT, src)); im = im.convert('RGBA' if fmt == 'WEBP' else 'RGB'); im.thumbnail((size, size), Image.LANCZOS); im.save(os.path.join(OUT, dst), fmt, **kw)
n = 0
for b, t in BLD.items(): save(f'buildings/{b}-t{t}.jpg', f'b-{b}.jpg', 448, 'JPEG', quality=82); n += 1
for g in GOODS: save(f'goods/{g}.png', f'g-{g}.webp', 128, 'WEBP', quality=88); n += 1
for s in SKILLS: save(f'skills/{s}.png', f's-{s}.webp', 128, 'WEBP', quality=88); n += 1
for u, f in FACES.items(): save(f'units/{f}-face.webp', f'f-{u}.webp', 192, 'WEBP', quality=86); n += 1
print(n, 'files', sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)) // 1024, 'KB')
