# Copies the game's faces, celebrate sprites, goods, skills, buildings and the fort painting into img/, small enough for the page. Usage: build-img.py
import os, glob
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(f'{H}/../../..'); P = f'{R}/v5/public/img'
def save(src, dst, size, q=84):
    im = Image.open(src); im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB'); im.thumbnail(size); os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, quality=q)
import json, subprocess
def node(js): return json.loads(subprocess.run(['node', '-e', f"global.window=undefined;const S=require('{H}/sim.js');global.window={{}};require('{H}/lines.js');process.stdout.write(JSON.stringify({js}))"], capture_output=True, text=True, check=True).stdout)
units = {u['id']: (u['race'], ('thrall-' if u['thrall'] else '') + u['skill']) for u in node('S.CAST')}; caps = {u['id'] for u in node('S.CAST.slice(-10)')}
for i, (r, k) in units.items():
    save(f'{P}/units/{r}/{k}-face.webp', f'{H}/img/u/{i}.webp', (160, 160), 80)
    if i in caps: continue
    for m in ('happy', 'serious'): save(f'{P}/units/{r}/{k}-face-{m}.webp', f'{H}/img/u/{i}-{m}.webp', (112, 112), 78)
    save(f'{P}/units/{r}/{k}-celebrate.webp', f'{H}/img/c/{i}.webp', (330, 330), 78)
for e in node('window.NEWS'): # the paper's small news: E-0553's finished pictures and the sprites that stand in them
    save(glob.glob(f'{R}/experiments/E-0553*/raw/pics/sn-{e["n"]}.png')[0], f'{H}/img/n/sn-{e["n"]}.webp', (960, 640), 76)
    for c in e.get('cast', {}).values():
        for i, pose in zip(c, e['pose']): save(f'{P}/units/{units[i][0]}/{units[i][1]}-{pose}.webp', f'{H}/img/p/{i}-{pose}.webp', (420, 420), 80)
for g in 'grain bread beer hides boots iron-ore iron-tools soap wood gruel rags lye'.split(): save(f'{P}/goods/{g}.png', f'{H}/img/g/{g}.webp', (112, 112))
for s in 'magic melee nature cooking alchemy survival tailoring mining smithing crafting artistry intimidation'.split(): save(f'{P}/skills/{s}.png', f'{H}/img/s/{s}.webp', (72, 72))
save(f'{R}/docs/img/concept-art/hold/final/mixed-T3.jpg', f'{H}/img/fort.webp', (1672, 941), 80); print(len(units), 'units')
import base64 # pics.js: every small picture in one file, so the page publishes as six files (the fort painting stays its own)
out = {os.path.relpath(f, H): 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in sorted(glob.glob(f'{H}/img/*/*.webp'))}
open(f'{H}/pics.js', 'w').write('window.PICS = {\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(v)}' for k, v in out.items()) + '\n};\n'); print(len(out), 'pictures')
