"""patch.py cut|merge: the few places of the joined map that cutting cannot put right (patches.json: name, middle in map units, what to do, the lines in units that are marked red, how far round them the edit is taken). cut -> raw/pics/patch-<name>.png, raw/plan/patch-<name>.png (red marks), prompts/patch-<name>e.txt; draw with ./draw.sh patch-<name>e 1672x941 raw/pics/patch-<name>.png raw/plan/patch-<name>.png; merge -> raw/pics/world-2.png: only the marked ground and a rim whose edge runs where both pictures are most alike."""
import sys, json, os, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
PW, PH = 1672, 941; S = json.load(open('patches.json')); B = json.load(open('raw/plan/boxes.json')); T = {k: [(x * B[k.split('/')[2]][2] + B[k.split('/')[2]][0], y * B[k.split('/')[2]][3] + B[k.split('/')[2]][1]) for x, y in o] for k, o in json.load(open('raw/plan/trace.json')).items()}
def lines(s):
    o = [[(x, y) for x, y in l] for l in s.get('lines', [])]
    for t in s.get('trace', []): o.append([(x, y) for x, y in T[t[0]] if t[1] <= x <= t[3] and t[2] <= y <= t[4]])
    return o
def at(s): return int(np.clip(s['at'][0] * 25 - PW / 2, 0, 4000 - PW)), int(np.clip(s['at'][1] * 25 - PH / 2, 0, 2250 - PH))
def marks(s, w):
    x, y = at(s); m = Image.new('L', (PW, PH)); d = ImageDraw.Draw(m)
    for l in lines(s): d.line([(a * 25 - x, b * 25 - y) for a, b in l], fill=255, width=w, joint='curve')
    return np.array(m) > 0
R2 = [q for q in S if q.get('round') == 2]; ROUND = 2 if '2' in sys.argv[2:] else 1; J = Image.open('raw/pics/world-2.png' if ROUND == 2 else 'raw/pics/joined.png').convert('RGB'); S = R2 if ROUND == 2 else [q for q in S if q not in R2]   # round 2 is painted on what round 1 gave (patch.py cut 2, merge 2 -> world-3.png)
if sys.argv[1] == 'cut':
    for s in S:
        x, y = at(s); c = J.crop((x, y, x + PW, y + PH)); n = s['name']; c.save(f'raw/pics/patch-{n}.png'); a = np.array(c); a[marks(s, 14)] = (255, 0, 0); Image.fromarray(a).save(f'raw/plan/patch-{n}.png')
        open(f'prompts/patch-{n}e.txt', 'w').write(f"""Edit the first picture, a part of a painted fantasy world map. Give back the whole picture, 1672 x 941 pixels, the same in every place except the one change.

THE CHANGE
{s['do']}

The second picture is the same part with red lines on it. They only show where the change is. No red in the result.

KEEP
Everything else exactly where it is and as it is: every building, creature, tree, mountain, coast, other river, colour, outline and the way it is painted. The new ground is painted in the same hand: small, crisp, bold dark outlines, hard-edged cel shadows, the same scale as the ground beside it.
"""); print(n, (x, y))
else:
    O = np.array(J, dtype='float32')
    for s in S:
        n = s['name']; f = f'raw/pics/patch-{n}e.png'
        if not os.path.exists(f): print(n, 'no edit yet'); continue
        x, y = at(s); b = np.array(Image.open(f).convert('RGB').resize((PW, PH), Image.LANCZOS), dtype='float32'); a = O[y:y + PH, x:x + PW]; d = nd.distance_transform_edt(~marks(s, 3)) / 25; near, far_ = s.get('take', [.9, 2.4]); dif = nd.gaussian_filter(np.abs(a - b).mean(2), 1.2); mk = np.where(d < near, 2, np.where(d > far_, 1, 0)).astype('int32'); m = nd.watershed_ift(np.clip(255 - dif * 3, 0, 255).astype('uint8'), mk) == 2; m = nd.gaussian_filter(m.astype('float32'), 1.6)[..., None]; O[y:y + PH, x:x + PW] = a * (1 - m) + b * m; e = (m[..., 0] > .2) & (m[..., 0] < .8); print(n, 'taken', round(float(m.mean() * 100), 1), '%; the two differ on the rim by', round(float(dif[e].mean()), 1), 'elsewhere', round(float(dif[d > far_].mean()), 1))
    Image.fromarray(O.clip(0, 255).round().astype('uint8')).save(f'raw/pics/world-{ROUND + 1}.png')
