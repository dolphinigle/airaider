"""Last week's quest: a room background of its location with our squad's walk sprites in front, at the stage's own floor line and size (room.ts). -> raw/pics/sn-9.png"""
import json
from PIL import Image, ImageDraw, ImageFilter
R = '/home/irvan/airaider/4/v5/'; W, H = 1824, 1024; FOOT, UH = H * .865, H * .4; CM = json.load(open(R + 'src/web/unit-art.json'))['v3']
im = Image.open(R + 'public/loc/ruins/ghosts/cut/room-bell-street.png').convert('RGBA').resize((W, H))
sky = Image.new('RGBA', (1, H)); [sky.putpixel((0, y), tuple(round(a + (b - a) * min(1, y / (H * .6))) for a, b in zip((52, 62, 92), (150, 158, 172))) + (255,)) for y in range(H)]; sky = sky.resize((W, H)); sky.alpha_composite(im); im = sky  # the room's sky is see-through; the game draws it
for x, k, p in ((560, 'elf-woman/bow', 'walk-b'), (860, 'southerner-man/two-handed-graceful', 'walk'), (1180, 'orc-man/polearm', 'walk')):
    d = json.load(open(f'{R}public/img/units/{k}.fx.json'))['frames']; b = d['idle']['box']; s = UH * CM[k]['cm'] / 180 / (b[3] - b[1]); f = Image.open(f'{R}public/img/units/{k}-{p}.webp').convert('RGBA')
    f = f.resize((round(f.width * s), round(f.height * s)), Image.LANCZOS); g, y = d[p]['points']['ground'][0] * s, d[p]['box'][3] * s
    sh = Image.new('RGBA', (W, H)); ImageDraw.Draw(sh).ellipse((x - 95, FOOT - 14, x + 95, FOOT + 14), fill=(0, 0, 0, 130)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(7))); im.alpha_composite(f, (round(x - g), round(FOOT - y)))
im.crop((90, 0, 90 + 1536, H)).convert('RGB').save('raw/pics/sn-9.png')
