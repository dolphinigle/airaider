# Copies the game's faces, celebrate sprites, goods, skills, buildings and the fort painting into img/, small enough for the page. Usage: build-img.py
import os, glob
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(f'{H}/../../..'); P = f'{R}/v5/public/img'
from concurrent.futures import ProcessPoolExecutor
JOBS = []
def save(*a): JOBS.append(a)
def make(src, dst, size, q=84):
    im = Image.open(src); im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB'); im.thumbnail(size); os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, quality=q)
import json, subprocess
def node(js): return json.loads(subprocess.run(['node', '-e', f"global.window=undefined;const S=require('{H}/sim.js');global.window={{}};require('{H}/lines.js');process.stdout.write(JSON.stringify({js}))"], capture_output=True, text=True, check=True).stdout)
units = {u['id']: (u['race'], ('thrall-' if u['thrall'] else '') + u['skill']) for u in node('S.CAST')}; caps = {u['id'] for u in node('S.CAST.slice(-10)')}
for i, (r, k) in units.items():
    save(f'{P}/units/{r}/{k}-face.webp', f'{H}/img/u/{i}.webp', (160, 160), 80)
    if i in caps: continue
    for m in ('happy', 'serious'): save(f'{P}/units/{r}/{k}-face-{m}.webp', f'{H}/img/u/{i}-{m}.webp', (112, 112), 78)
    save(f'{P}/units/{r}/{k}-celebrate.webp', f'{H}/img/c/{i}.webp', (330, 330), 78)
for e in node('window.NEWS'): # the paper's small news: E-0553's finished pictures
    save(glob.glob(f'{R}/experiments/E-0553*/raw/pics/sn-{e["n"]}.png')[0], f'{H}/img/n/sn-{e["n"]}.webp', (960, 640), 76)
for g in 'grain bread beer hides boots iron-ore iron-tools soap wood gruel rags lye'.split(): save(f'{P}/goods/{g}.png', f'{H}/img/g/{g}.webp', (112, 112))
for s in 'magic melee nature cooking alchemy survival tailoring mining smithing crafting artistry intimidation athletics leadership lore doctor roguery negotiation animal-handling spirit'.split(): save(f'{P}/skills/{s}.png', f'{H}/img/s/{s}.webp', (72, 72))
for b in 'farm kitchen brewery hunterslodge tailor mine smithy alchemylab workyard atelier bathhouse workshop tavern watchtower disciplineyard thrallmess captiveyard'.split(): save(f'{P}/buildings/{b}-t3.jpg', f'{H}/img/b/{b}.webp', (200, 200), 78)
for k, f in {'crypt': 'crypt/crypt-4-fight-melee', 'woods': 'robbers-woods/robbers-woods-4-fight-melee', 'snow': 'snow-wastes/snow-wastes-6-fight-melee'}.items(): save(f'{R}/docs/img/concept-art/quest/{f}.jpg', f'{H}/img/q/{k}.webp', (480, 300), 80)
save(f'{R}/docs/img/concept-art/hold/final/mixed-T3.jpg', f'{H}/img/fort.webp', (1672, 941), 80); print(len(units), 'units')
with ProcessPoolExecutor(3) as ex: [f.result() for f in [ex.submit(make, *a) for a in JOBS]]
import base64 # pics.js: every small picture in one file, so the page publishes as six files (the fort painting stays its own)
out = {os.path.relpath(f, H): 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in sorted(glob.glob(f'{H}/img/*/*.webp'))}
open(f'{H}/pics.js', 'w').write('window.PICS = {\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(v)}' for k, v in out.items()) + '\n};\n'); print(len(out), 'pictures')
