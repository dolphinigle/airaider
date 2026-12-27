"""blind.py <painting>: numbered crops at each landmark's place, 24 a sheet -> raw/pics/blind-1.png, -2.png; the key in raw/plan/blind.json"""
import json, random, sys
from PIL import Image, ImageDraw, ImageFont
from areas import MARKS
w = json.load(open('raw/plan/world.json')); im = Image.open(sys.argv[1]).convert('RGB').resize((1672, 941)); K = 1672 / 160; found = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else {}; ps = list(MARKS); random.Random(8).shuffle(ps); F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26); R = 62
for s in (0, 1):
    sh = Image.new('RGB', (6 * 262, 4 * 292), 'white'); d = ImageDraw.Draw(sh)
    for i, p in enumerate(ps[s * 24:s * 24 + 24]): x, y = found.get(MARKS[p][0]) or w['spots'][str(p)]; x, y = min(max(x * K, R), 1672 - R), min(max(y * K, R), 941 - R); c = im.crop((int(x - R), int(y - R), int(x + R), int(y + R))).resize((256, 256), Image.LANCZOS); a, b = i % 6 * 262, i // 6 * 292; sh.paste(c, (a, b + 32)); d.text((a + 4, b + 1), str(s * 24 + i + 1), font=F, fill='black')
    sh.save(f'raw/pics/blind-{s + 1}.png')
json.dump({i + 1: MARKS[p][0] for i, p in enumerate(ps)}, open('raw/plan/blind.json', 'w'), indent=0)
