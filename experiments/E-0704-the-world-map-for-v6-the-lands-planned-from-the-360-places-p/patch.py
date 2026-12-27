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
    for l in s.get('area', []): d.polygon([(a * 25 - x, b * 25 - y) for a, b in l], fill=255)   # ground that is painted anew whole
    return np.array(m) > 0
ROUND = int(sys.argv[2]) if len(sys.argv) > 2 else 1; S = [q for q in S if q.get('round', 1) == ROUND]   # each round is painted on what the one before gave: joined.png -> world-2.png -> world-3.png ...
J = Image.open('raw/pics/joined.png' if ROUND == 1 else f'raw/pics/world-{ROUND}.png').convert('RGB')
if sys.argv[1] == 'cut':
    for s in S:
        x, y = at(s); c = J.crop((x, y, x + PW, y + PH)); n = s['name']; c.save(f'raw/pics/patch-{n}.png'); a = np.array(c); m_ = marks(s, 14) if not s.get('area') else marks(s, 14) & ~nd.binary_erosion(marks(s, 14), iterations=7); a[m_] = (255, 0, 0)
        g_ = Image.new('L', (PW, PH)); [ImageDraw.Draw(g_).line([(p * 25 - x, q_ * 25 - y) for p, q_ in l], fill=255, width=14, joint='curve') for l in s.get('gone', [])]; a[np.array(g_) > 0] = (255, 230, 0); Image.fromarray(a).save(f'raw/plan/patch-{n}.png')
        open(f'prompts/patch-{n}e.txt', 'w').write(f"""Edit the first picture, a part of a painted fantasy world map. Give back the whole picture, 1672 x 941 pixels, the same in every place except the one change.

THE CHANGE
{s['do']}

The second picture is the same part with {s.get('marks', 'red lines')} on it. They only show where the change is. No red in the result.{s.get('more', '')}

KEEP
Everything else exactly where it is and as it is: every building, creature, tree, mountain, coast, other river, colour, outline and the way it is painted. The new ground is painted in the same hand: small, crisp, bold dark outlines, hard-edged cel shadows, the same scale as the ground beside it.
"""); print(n, (x, y))
else:
    O = np.array(J, dtype='float32')
    for s in S:
        n = s['name']; f = f'raw/pics/patch-{n}e.png'
        if not os.path.exists(f): print(n, 'no edit yet'); continue
        x, y = at(s); b = np.array(Image.open(f).convert('RGB').resize((PW, PH), Image.LANCZOS), dtype='float32'); a = O[y:y + PH, x:x + PW]; g_ = Image.new('L', (PW, PH)); [ImageDraw.Draw(g_).line([(p * 25 - x, q_ * 25 - y) for p, q_ in l], fill=255, width=3) for l in s.get('gone', [])]; d = nd.distance_transform_edt(~(marks(s, 3) | (np.array(g_) > 0))) / 25; near, far_ = s.get('take', [.9, 2.4]); dif = nd.gaussian_filter(np.abs(a - b).mean(2), 1.2); new = np.zeros((PH, PW), bool)
        if s.get('whole'):   # everything the painter really drew anew round the marks comes along whole: where the two pictures differ as a body, not only in their fine grain
            co = lambda v: nd.gaussian_filter(v, (5, 5, 0)); q_ = nd.gaussian_filter(np.abs(co(a) - co(b)).mean(2), 5); new = (q_ > s.get('step', 16)) & (d < s['whole']); g2, _ = nd.label(nd.binary_dilation(new, iterations=3) | (d < near)); keep = np.unique(g2[d < near]); new &= np.isin(g2, keep[keep > 0]); new = nd.binary_dilation(new, iterations=4); far_ = s['whole'] + .8; print('   drawn anew', round(float(new.mean() * 100), 1), '%, typical step', round(float(np.median(q_[d > 8])), 1), round(float(np.percentile(q_[d > 8], 90)), 1))
        ring = nd.distance_transform_edt(~(new | (d < near))) / 25; mk = np.where(new | (d < near), 2, np.where((d > far_) | (ring > 1.4), 1, 0)).astype('int32'); m = nd.watershed_ift(np.clip(255 - dif * 3, 0, 255).astype('uint8'), mk) == 2; m = nd.gaussian_filter(m.astype('float32'), 1.6)[..., None]; O[y:y + PH, x:x + PW] = a * (1 - m) + b * m; e = (m[..., 0] > .2) & (m[..., 0] < .8); print(n, 'taken', round(float(m.mean() * 100), 1), '%; the two differ on the rim by', round(float(dif[e].mean()), 1), 'elsewhere', round(float(dif[d > far_].mean()), 1))
    Image.fromarray(O.clip(0, 255).round().astype('uint8')).save(f'raw/pics/world-{ROUND + 1}.png')
