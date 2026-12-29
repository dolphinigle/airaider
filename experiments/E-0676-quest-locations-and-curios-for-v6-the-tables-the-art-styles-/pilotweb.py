"""E-0676: the pilot's pictures for the page -> raw/round3/art/*.webp"""
from pic import PIC
import json, os, sys, stage, check_pics as K
from PIL import Image
for i in sys.argv[1:] or json.load(open('art-table.json'))['pilot']['ids']:
    im = Image.open(PIC(f'raw/pics/{i}.png')).convert('RGBA'); o = f'raw/round3/art/{i}'
    if i[5] == 'r': b = stage.sky(*im.size).convert('RGBA'); b.alpha_composite(im); b.convert('RGB').save(o + '.webp', quality=90); continue
    K.wide(i) if i[5] == 'w' else stage.cut(i)
    for n in range(1, (3 if i[5] == 'c' else 2)):
        P = [Image.open(PIC(f'raw/cuts/{i}-{n}{x}.png')) for x in 'ab']; w, h = max(p.width for p in P) + 60, max(p.height for p in P) + 60
        for x, p in zip('ab', P): b = Image.new('RGBA', (w, h), (214, 220, 218, 255)); b.alpha_composite(p, ((w - p.width) // 2, h - 30 - p.height)); b.convert('RGB').save(f'{o}-{n}{x}.webp', quality=90)
