"""E-0658: a Haiku reader looks at each frame with its points drawn as numbered dots and says which are not on the part they are named for. One dot in five is
moved on purpose (a fifth to a third of the figure's height), so we know how well the reader sees a wrong one.
  python3 -B judge.py TAG SEED FRAMES sheets.."""
import sys; from fxlib import *; import read as R, random
from concurrent.futures import ThreadPoolExecutor
SAY = {'crown': 'top of the head', 'head': 'head', 'mouth': 'mouth', 'neck': 'neck, under the chin', 'chest': 'chest', 'belt': 'waist', 'handF': 'a hand', 'handB': 'a hand', 'shoulderF': 'a shoulder', 'shoulderB': 'a shoulder', 'footR': 'the foot further right', 'footL': 'the foot further left'}
Q = '''This is one frame of a small game character, seen from the side and facing right, with numbered dots drawn on it. Each dot was placed by a machine that wanted to hit one part of the character:
{}
Look at each dot's centre and say where it really is, and whether it hit: "on" (on that part or touching it), "near" (beside it, less than half a head away) or "off" (clearly somewhere else). Some dots are wrong on purpose; do not take the names on trust.
Answer with only JSON: {{"dots": [{{"n": 1, "is": "on the left boot", "hit": "off"}}]}}'''
def one(j):
    u, n, seed, tag = j; f = f'{FX}/judge/{tag}-{u}-{n}'; rg = random.Random(f'{u}{n}{seed}'); D = json.load(open(f'{FX}/data/{u}.json')); fr = D['frames'].get(n)
    if not fr: return []
    im = R.load(u)[0][n]['im']; z = min(2.6, 1300 / im.width); b = Image.new('RGBA', im.size, (118, 120, 126, 255)); b.alpha_composite(im); b = b.resize((int(im.width * z), int(im.height * z)), Image.LANCZOS).convert('RGB'); H = fr['box'][3] - fr['box'][1]; a = np.asarray(im)[..., 3] > 40; L = []
    for k, p in fr['points'].items():
        if k in SAY: L.append([k, SAY[k], p, fr['how'].get(k, 'fallback')])
    for i in fr['items']:
        e = R.F.END[i['shape']]
        if e in i and i['shape'] not in ('unarmed', 'companion'): L.append(['end', {'blade': 'the far tip of the blade it holds', 'point': 'the tip of the spear or pointed thing it holds', 'haft': 'the head of the tool or weapon it holds', 'focus': 'the magic thing it holds (staff top, orb, book)', 'launcher': 'the front of the bow, crossbow or gun', 'flexible': 'the end of the whip or chain', 'shield': 'the middle of the shield', 'thrown': 'the thing in its hand', 'natural': 'its claw, jaws, horn or tail'}[i['shape']], i[e], i['from'].get(e, 'read') if i['ok'] else 'failed'])
    rg.shuffle(L); d = ImageDraw.Draw(b); O = []
    for q, (k, say, p, how) in enumerate(L, 1):
        fake = rg.random() < .2
        if fake:
            for _ in range(60):
                t, r = rg.random() * 6.283, rg.uniform(.2, .33) * H; c = [p[0] + r * math.cos(t), p[1] + r * math.sin(t)]
                if 0 <= c[0] < im.width and 0 <= c[1] < im.height and a[int(c[1]), int(c[0])]: p = c; break
            else: fake = False
        x, y = p[0] * z, p[1] * z; d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=(255, 0, 160), outline=(255, 255, 255), width=1); d.text((x + 6, y - 9), str(q), fill=(255, 255, 0), font=font(16), stroke_width=3, stroke_fill=(0, 0, 0)); O.append([k, how, fake, None, say])
    os.makedirs(FX + '/judge', exist_ok=True); b.save(f + '.jpg', quality=90); t = call([(f + '.jpg', '')], Q.format('\n'.join(f'{i}: {o[4]}' for i, o in enumerate(O, 1)))); A = (js(t) or {}).get('dots') or []
    for x in A:
        if isinstance(x.get('n'), int) and 1 <= x['n'] <= len(O): O[x['n'] - 1][3] = x.get('hit'); O[x['n'] - 1].append(x.get('is'))
    json.dump(O, open(f + '.json', 'w')); return [[u, n] + o for o in O]
if __name__ == '__main__':
    tag, seed, k = sys.argv[1], sys.argv[2], int(sys.argv[3]); J = []
    for u in sys.argv[4:]: J += [(u, n, seed, tag) for n in random.Random(seed + u).sample(NM, k)]
    with ThreadPoolExecutor(3) as X: O = [o for r in X.map(one, J) for o in r]
    json.dump(O, open(f'{FX}/judge/{tag}.json', 'w')); pc = lambda L: f'{len(L):4}  ' + '  '.join(f'{h} {np.mean([o[5] == h for o in L]):.0%}' for h in ('on', 'near', 'off')) if L else '0'
    print('moved on purpose', pc([o for o in O if o[4]])); T = [o for o in O if not o[4]]; print('real            ', pc(T))
    for i, w in ((3, 'how'), (2, 'part'), (1, 'cell')): print(w); [print(f'   {v:12}', pc([o for o in T if o[i] == v])) for v in sorted({o[i] for o in T})]
