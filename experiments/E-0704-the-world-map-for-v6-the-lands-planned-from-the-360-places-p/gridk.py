"""gridk.py <picture> <kingdom>: a painting cut in four gridded parts for reading boxes off it -> raw/look-r/<picture>-g1..4.png, and the list of its landmarks -> raw/look-r/<kingdom>-list.txt"""
import sys, json, os
from PIL import Image, ImageDraw, ImageFont
from areas import *
from kin import WORD
from whole import TOWN
pic, k = sys.argv[1:]; os.makedirs('raw/look-r', exist_ok=True); f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
im = Image.open(f'raw/pics/{pic}.png').convert('RGB')
for i, (x0, y0) in enumerate([(0, 0), (772, 0), (0, 421), (772, 421)]):
    q = im.crop((x0, y0, x0 + 900, y0 + 520)).resize((1800, 1040), Image.LANCZOS); d = ImageDraw.Draw(q)
    for v in range(0, 1700, 50):
        c = (255, 0, 255) if v % 100 == 0 else (0, 220, 255)
        if x0 <= v <= x0 + 900: d.line([((v - x0) * 2, 0), ((v - x0) * 2, 1040)], fill=c); v % 100 == 0 and d.text(((v - x0) * 2 + 3, 2), str(v), font=f, fill='yellow', stroke_width=3, stroke_fill='black')
        if y0 <= v <= y0 + 520: d.line([(0, (v - y0) * 2), (1800, (v - y0) * 2)], fill=c); v % 100 == 0 and d.text((3, (v - y0) * 2 + 2), str(v), font=f, fill='yellow', stroke_width=3, stroke_fill='black')
    q.save(f'raw/look-r/{pic}-g{i + 1}.png')
at = json.load(open(f'raw/plan/{"woods-3" if k == "woods" else k + "-1"}.json'))['at']
open(f'raw/look-r/{k}-list.txt', 'w').write('\n'.join([f'{p} | {FL.MARK[int(p)]}: {WORD.get(int(p)) or LOOK[int(p)]} | planned near {a[0]},{a[1]}' for p, a in at.items()] + [f'CITY-{l["key"]} | the whole city {TOWN[l["key"]][0]}: {TOWN[l["key"]][1]} | -' for l in LANDS if l['key'] in CITY and l['owner'] == k]) + '\n')
