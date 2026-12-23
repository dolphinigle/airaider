# E-0636 round 7: the drawn pictures for the mock page's Pictures tab and the record's samples. Usage: page-r7.py
import os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); os.makedirs(f'{H}/mock/img/art', exist_ok=True)
for k in ('R7M', 'R7M2', 'R7T'):
    p = f'{H}/raw/pics/{k}.png'
    if not os.path.exists(p): print('MISSING', k); continue
    im = Image.open(p).convert('RGB'); im.save(f'{H}/mock/img/art/{k}.jpg', quality=90); im.save(f'{H}/samples/{k}.jpg', quality=86); print(k, im.size)
