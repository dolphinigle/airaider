# Copies the game's faces, celebrate sprites, goods, skills, buildings and the fort painting into img/, small enough for the page. Usage: build-img.py
import os, re, glob
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(f'{H}/../../..'); P = f'{R}/v5/public/img'; t = open(f'{H}/sim.js').read()
def save(src, dst, size, q=84):
    im = Image.open(src); im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB'); im.thumbnail(size); os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, quality=q)
units = [(n, r, s, 'thrall' if th else '') for n, r, s, th in re.findall(r"U\('(\w+)', '([\w-]+)', '([\w-]+)', \d+, [\d.]+, '\w+'(, 1)?", t)] + [(n, r, s, '') for n, r, s in re.findall(r"\['(\w+)', '([\w-]+)', '([\w-]+)', \d+, [\d.]+\]", t)]
for n, r, s, th in units:
    k = ('thrall-' if th else '') + s
    save(f'{P}/units/{r}/{k}-face.webp', f'{H}/img/u/{n.lower()}.webp', (192, 192)); save(f'{P}/units/{r}/{k}-celebrate.webp', f'{H}/img/c/{n.lower()}.webp', (420, 420))
for g in 'grain bread beer hides boots iron-ore iron-tools soap wood'.split(): save(f'{P}/goods/{g}.png', f'{H}/img/g/{g}.webp', (112, 112))
for s in 'magic melee nature cooking alchemy survival tailoring mining smithing crafting artistry'.split(): save(f'{P}/skills/{s}.png', f'{H}/img/s/{s}.webp', (72, 72))
for b in 'farm kitchen brewery hunterslodge tailor mine smithy alchemylab workyard atelier dormitory'.split():
    f = next((x for x in (f'{P}/buildings/{b}-t3.jpg', f'{P}/buildings/{b}.jpg') if os.path.exists(x)), None); print('MISSING' if not f else '', b) if not f else save(f, f'{H}/img/b/{b}.webp', (360, 360), 80)
save(f'{R}/docs/img/concept-art/hold/final/mixed-T3.jpg', f'{H}/img/fort.webp', (1672, 941), 80); print(len(units), 'units')
import base64, json # pics.js: every small picture in one file, so the page publishes as six files (the fort painting stays its own)
out = {os.path.relpath(f, H): 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in sorted(glob.glob(f'{H}/img/*/*.webp'))}
open(f'{H}/pics.js', 'w').write('window.PICS = {\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(v)}' for k, v in out.items()) + '\n};\n'); print(len(out), 'pictures')
