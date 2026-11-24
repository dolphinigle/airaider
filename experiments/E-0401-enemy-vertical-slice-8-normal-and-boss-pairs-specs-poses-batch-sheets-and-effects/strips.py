# E-0401: one strip of a foe's ten cut frames for the gallery (300 px tall, transparent, 16 px apart).
#   python3 strips.py <frames dir> <out dir> <slug>[=<name>] ...   (e.g. sample/frames2 gallery/sheets gs-warchief sl-longspitter=sl-longspitter-a)
import os, sys
from PIL import Image
ROLES = ['idle', 'idle-b', 'hurt', 'cry', 'kneel', 'windup', 'attack', 'corpse', 'cast-windup', 'cast']
src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
for arg in sys.argv[3:]:
    slug, name = (arg.split('=') + [arg])[:2]
    ims = [Image.open(os.path.join(src, f'{slug}-{r}.webp')).convert('RGBA') for r in ROLES]
    s = 300 / max(i.height for i in ims)
    ims = [i.resize((max(1, round(i.width * s)), max(1, round(i.height * s))), Image.LANCZOS) for i in ims]
    strip = Image.new('RGBA', (sum(i.width for i in ims) + 16 * (len(ims) - 1), 300), (0, 0, 0, 0)); x = 0
    for i in ims: strip.paste(i, (x, 300 - i.height), i); x += i.width + 16
    strip.save(os.path.join(out, f'{name}.webp'), 'WEBP', quality=88); print(name, strip.size)
