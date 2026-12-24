# Copies the drawn screens for the page: look/final-<building>.jpg, look/ups-<building>.jpg (another tab). Usage: build-final.py
import os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); D = f'{H}/../raw/pics'
N = {'farm-ups': 'ups-farm', 'dormitory-rooms': 'ups-dormitory'}
for k in 'farm farm-ups smithy tavern warehouse broker dormitory dormitory-rooms prison museum torture pit embassy warroom gate'.split():
    f = next((x for x in (f'{D}/r18-{k}-fixed.png', f'{D}/r18-{k}.png') if os.path.exists(x)), None)
    if f: Image.open(f).convert('RGB').save(f"{H}/look/{N.get(k, 'final-' + k)}.jpg", quality=90); print(k, os.path.basename(f))
    else: print(k, 'MISSING')
