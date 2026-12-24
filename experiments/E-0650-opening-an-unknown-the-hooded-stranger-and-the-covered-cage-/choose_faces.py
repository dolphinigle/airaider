# Face crops of the people who wait, cut from their splashes. choose_faces.py sheets <out>: nine labelled tries each; choose_faces.py cut '{"id": "B2", ...}': the picked ones as pk-<id>-f.webp
import json, sys
from PIL import Image, ImageDraw, ImageFont
P = json.load(open('mock/people.json')); W = [P['recruit'][i]['id'] for i in (0, 4, 6, 7, 8, 9)] + [P['captive'][i]['id'] for i in (0, 2, 4, 7)]
def crop(i, k): im = Image.open(f'mock/art/{i}-s.jpg').convert('RGB'); w, h = im.size; s = w * .42; cx = w * (.34, .5, .66)['ABC'.index(k[0])]; cy = h * (.14, .24, .34)[int(k[1]) - 1]; x = min(max(0, cx - s / 2), w - s); y = max(0, cy - s / 2); return im.crop((round(x), round(y), round(x + s), round(y + s)))
if sys.argv[1] == 'sheets':
    F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 40)
    for i in W:
        o = Image.new('RGB', (960, 960)); d = ImageDraw.Draw(o)
        for a in range(3):
            for b in range(3): k = 'ABC'[a] + str(b + 1); o.paste(crop(i, k).resize((310, 310), Image.LANCZOS), (a * 320 + 5, b * 320 + 5)); d.text((a * 320 + 12, b * 320 + 8), k, font=F, fill='white', stroke_width=4, stroke_fill='black')
        o.save(f'{sys.argv[2]}/{i}.png')
else:
    for i, k in json.loads(sys.argv[2]).items(): crop(i, k).resize((150, 150), Image.LANCZOS).save(f'mock/art/pk-{i}-f.webp', quality=86)
