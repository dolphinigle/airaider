"""E-0600: the Gate's pictures into the game (v5/public/img/hold is the assets repo's folder).   python3 cut.py rooms | icons
rooms: each raw/room-t<n>.png cropped to 16:9 about its centre -> rooms/gate-above-t<n>.webp at 1520x855 (E-0430's size); ref/rooms.png the four for the icon sheet
icons: each room's middle square -> chibi/gate-t<n>.webp (480) and img/buildings/gate-t<n>.jpg (512)"""
import os, sys
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(H, '..', '..', 'v5', 'public', 'img'); L = Image.LANCZOS
if sys.argv[1] == 'rooms':
    out = []
    for t in range(1, 5):
        im = Image.open(f'{H}/raw/room-t{t}.png').convert('RGB'); w, h = im.size; W = min(w, round(h * 16 / 9)); Hh = min(h, round(w * 9 / 16)); x, y = (w - W) // 2, (h - Hh) // 2
        im = im.crop((x, y, x + W, y + Hh)).resize((1520, 855), L); im.save(f'{V}/hold/rooms/gate-above-t{t}.webp', quality=88, method=4); im.resize((760, 428), L).save(f'{H}/samples/room-t{t}.jpg', quality=85); out.append(im); print(t, (w, h), 'crop', (W, Hh))
    s = Image.new('RGB', (1536, 864)); [s.paste(i.resize((768, 432), L), ((k % 2) * 768, (k // 2) * 432)) for k, i in enumerate(out)]; s.save(f'{H}/ref/rooms.png')
else:  # the drawn icon sheet gave tiers 2 and 4 blue and gold doors the rooms do not have: the icons are the rooms' own middles, arch and doors
    for t in range(1, 5):
        c = Image.open(f'{V}/hold/rooms/gate-above-t{t}.webp').convert('RGB').crop((365, 0, 1155, 790))
        c.resize((480, 480), L).save(f'{V}/hold/chibi/gate-t{t}.webp', quality=88, method=4); c.resize((512, 512), L).save(f'{V}/buildings/gate-t{t}.jpg', quality=88); c.resize((240, 240), L).save(f'{H}/samples/icon-t{t}.jpg', quality=85)
