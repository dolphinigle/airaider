"""The try-out's people and voices, from the finished v6 looks (E-0564 rows, the keyed splashes) and the accepted lines (E-0684 final/).
python3 gather.py -> raw/page/p/<n>.webp, raw/page/people.json, raw/page/voices.json. Only looks that have a sprite sheet (pose10): the ones an avatar could wear today."""
import glob, json, os, random
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); X = H + '/..'; O = H + '/raw/page'; os.makedirs(O + '/p', exist_ok=True)
T = glob.glob(X + '/E-0564*/tables')[0]; F = glob.glob(X + '/E-0684*/final')[0]; S = '/mnt/work/airaider/airaider-splash-v6/keyed'
OUT = {os.path.basename(f)[:-4] for f in glob.glob('/mnt/work/airaider/airaider-splash/pages/pose10/out/*.png')}
RACE = dict(northerner='Northern human', westerner='Western human', easterner='Eastern human', southerner='Southern human', wolfkin='Wolfkin', catkin='Catfolk', elf='Elf', dragonkin='Dragonkin', orc='Orc')
NEAR = {'stoic warrior': 'stoic', 'cool guy': 'cool-guy', 'strict perfectionist': 'perfectionist', 'ancient sage': 'ancient-one', 'sly rogue': 'trickster', 'lazy slacker': 'laid-back', 'hot-blooded hero': 'hotblooded', 'innocent sweetheart': 'innocent', 'golden himbo': 'himbo', 'brat': 'brat', 'gruff grump': 'grump'}
random.seed(693); fin = {os.path.basename(f)[:-5] for f in glob.glob(F + '/*.json')}
slug = lambda t: t.lower().replace(' / ', '-').replace(' ', '-').replace("'", '')
P = []
for r in RACE:
    for g in ('woman', 'man'):
        rows = [x for f in glob.glob(f'{T}/{r}-{g}/rows/*.json') if 'thrall' not in f for x in json.load(open(f)) if f'{r}-{g}--{x["id"]}' in OUT]
        rows.sort(key=lambda x: x['id']); fight = [x for x in rows if 'fighting style' in x['job']]; work = [x for x in rows if 'work skill' in x['job']]
        for x in random.sample(fight, 2) + random.sample(work, 2):
            a = x['archetypeFamily']; v = slug(a) if slug(a) in fin else NEAR.get(a); v = v if v in fin else None
            job = x['job'].split(' (')[0]; sk = x['job'].split('(')[1].split(' ')[0] if 'fighting' in x['job'] else job
            n = len(P); im = Image.open(f'{S}/{r}-{g}/{x["id"]}.webp').convert('RGBA'); k = np.asarray(im)[..., 3]; w = next(i for i in range(600, im.width) if (k[:, i] > 40).mean() < .97)  # the sheet: the splash, then its four faces cut out at the right
            im = im.crop((0, 0, w, im.height)).convert('RGB'); h = min(im.height, round(w * 560 / 420)); W = round(h * 420 / 560); im.crop(((w - W) // 2, (im.height - h) // 2, (w - W) // 2 + W, (im.height - h) // 2 + h)).resize((420, 560), Image.LANCZOS).save(f'{O}/p/{n}.webp', quality=88); print(n, w, end=' ')
            P.append(dict(n=n, race=RACE[r], g=g, what=x['name'], skill=sk, style=job if sk != job else '', voice=v, body=x['body'], cm=x['heightCm']))
json.dump(P, open(O + '/people.json', 'w'), ensure_ascii=False)
V, SAY = {}, ('out/A plain job', 'after/Won | Nothing special happened', 'week/Raised spirits', 'prestige/Tier 2 | Almost nobody knows them yet')  # lines that fit a leader with any skill
for f in sorted(glob.glob(F + '/*.json')):
    l = json.load(open(f))['lines']; k = os.path.basename(f)[:-5]
    r = {g: [l[s][g][0] for s in SAY if s in l and l[s].get(g)] for g in ('man', 'woman')}; r = {g: v for g, v in r.items() if len(v) > 2}
    if r and 'thrall' not in k: V[k] = r
json.dump(V, open(O + '/voices.json', 'w'), ensure_ascii=False)
os.makedirs(O + '/s', exist_ok=True)
for f in glob.glob(X + '/../v5/public/img/skills/*.png'): im = Image.open(f).convert('RGBA'); im.thumbnail((72, 72)); im.save(f'{O}/s/{os.path.basename(f)[:-4]}.webp', quality=88)
open(O + '/data.js', 'w').write('const PEOPLE=' + json.dumps(P, ensure_ascii=False) + ',VOICES=' + json.dumps(V, ensure_ascii=False) + ';')
print(len(P), len(V), [p['voice'] for p in P if not p['voice']].__len__(), 'without a voice;', sorted({p['skill'] for p in P}))
# sheets for the page: eight people a race (people n = 8 x race + place), and all skill icons in one row
os.makedirs(O + '/sheet', exist_ok=True)
for r in range(9):
    t = Image.new('RGB', (8 * 420, 560))
    for i in range(8): im = Image.open(f'{O}/p/{r * 8 + i}.webp'); t.paste(im, (i * 420, 0))
    t.save(f'{O}/sheet/r{r}.webp', quality=86)
S = sorted(glob.glob(O + '/s/*.webp')); t = Image.new('RGBA', (72 * len(S), 72))
for i, f in enumerate(S): im = Image.open(f); t.paste(im, (i * 72 + (72 - im.width) // 2, (72 - im.height) // 2))
t.save(O + '/sheet/skills.webp', quality=90); open(O + '/data.js', 'a').write('const ICONS=' + json.dumps([os.path.basename(f)[:-5] for f in S]) + ';')
