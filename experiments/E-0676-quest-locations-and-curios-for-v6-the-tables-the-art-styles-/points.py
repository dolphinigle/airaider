#!/usr/bin/env python3
"""E-0676: Haiku looks at a curio ONCE and gives (1) its steady sources, as the game's own particle system asks (v5/src/web/stage/particles.js), and (2) NEW, for each way in the curio's row, the point the merc's hand,
weapon or spell touches. Also (3) the ground: the middle, width and depth of the place where it touches the ground, for its shadow (the designer: "many of the shadow placement is wrong, like the cat"; "they can do it in the same haiku check that does particles etc").
Saved beside the cut picture as <cut>.points.json, checked by code (the points must lie on the thing, the ground at its foot); a wrong answer is asked for once more. points.py <picture id> .. : both states; 'all' = every drawn curio of final/"""
from pic import PIC
import json, math, os, re, subprocess, sys, glob
from PIL import Image, ImageDraw
import final as F
from look import ask
from concurrent.futures import ThreadPoolExecutor
sys.path.append('/mnt/work/airaider-splash/pages/pose4'); from hk import ask as HK   # the pictures go in with the question: one turn
ROW = {q['picture']: q for f in glob.glob('final/*.yaml') for q in F.load(f)['curios'] if q.get('picture')}
SETROW = {}
def sets():   # the two sets' cuts: <sheet id>-<1 or 2> -> the curio's row
    import set1 as S; D = {}
    for q in S.PK:
        C = {c['name']: c for c in F.load(f'final/{S.LOC[q]}.yaml')['curios']}
        for i, n in {**S.first(q), **S.rest(q)}.items():
            if '-r' not in i: D |= {f'{i}-{k}': C[m] for k, m in enumerate(n.split(' + '), 1)}
    return D
PJ = '/mnt/work/airaider/1/v5/src/web/stage/particles.js'
def read(cut, again=True):
    q = SETROW.get(cut[:-1]) or ROW[cut[:-1] if '-c' in cut else cut[:-3]]; W = q['skills']; row = {1: q['concept'], 6: q['after']}
    im = Image.open(PIC(f'raw/cuts/{cut}.png')).convert('RGBA'); b = Image.new('RGBA', im.size, (128, 128, 128, 255)); b.alpha_composite(im); k = 1000 / max(b.size); b = b.resize((round(b.width * k), round(b.height * k))); d = ImageDraw.Draw(b)
    for i in range(11):
        x, y = b.width * i / 10, b.height * i / 10; d.line((x, 0, x, b.height), fill=(255, 0, 255, 255)); d.line((0, y, b.width, y), fill=(255, 0, 255, 255)); d.text((x + 3, 2), str(i), fill=(255, 255, 0, 255), font_size=20); d.text((3, y + 2), str(i), fill=(255, 255, 0, 255), font_size=20)
    f = f'raw/play/grid-{cut}.png'; b.convert('RGB').save(f)
    types = subprocess.run(['node', '-e', f"const P=require('{PJ}');console.log(P.READ_PROMPT('prop on a transparent background (shown on grey)'))"], capture_output=True, text=True).stdout.rsplit('Answer with only JSON', 1)[0]
    acts = '\n'.join(f'- {a}: {t}' for a, t, _ in W)
    o = ask(types + f'''The thing is: {row[6] if cut.endswith('b') else row[1]} If that sentence says that something is going on that these effects can show, such as spirits being called (wisps), list it too, where it would be seen.
Also find where a hero touches this thing. It is: {row[1]} The hero comes from the left and does one of these:
{acts}
For each of these {len(W)} ({', '.join(w[0] for w in W)}), give the ONE point, on the thing itself, where the hand, tool, weapon or spell lands (the lock, if the act is about the lock; the face, if the act is words said to a person or an animal), as fractions like the others.
Also find its ground: the flat ellipse on the ground that it stands, sits or lies on, for its shadow. Go by the picture and its grid: first find the lowest point of the thing at its left end, in its middle and at its right end, then the places farther back that touch the ground too (hind legs, the back of a base). The ellipse goes through all of these: its front rim along the front ones, its back rim along the back ones. Leave out what hangs, floats, leans or sticks out without touching the ground (a tail in the air, a roof, an outstretched arm). A pole has a small one at its foot, a lying animal a wide one under its body, reaching up behind its front paws. x and y are the MIDDLE of that ellipse, w its width and h its depth, as fractions of the picture.
Answer with only JSON, no other text: {{"ground":{{"x":<middle>,"y":<middle>,"w":<width>,"h":<depth>}},"sources":[{{"type":"flame","x":0.42,"y":0.31,"w":0.02,"h":0.03,"color":"#ffb35c","strength":2}}],"hits":[{{"skill":"{W[0][0]}","x":0.4,"y":0.5}}, one more for each other skill]}}''', f)
    j = json.loads(re.search(r'\{.*\}', o, re.S)[0]); A = im.split()[3]; bad = []
    for h in j['hits']:
        x, y = h['x'] * im.width, h['y'] * im.height; r = .04 * max(im.size); near = A.crop((int(x - r), int(y - r), int(x + r), int(y + r))).getextrema()[1]
        if near < 128: bad.append(h['skill'])
    g = j.get('ground') or {}
    if not (all(isinstance(g.get(t), (int, float)) for t in 'xywh') and .55 < g['y'] <= 1.02 and .03 <= g['w'] <= 1.1 and .01 <= g['h'] <= .5 and g['y'] + g['h'] / 2 > .85 and -.05 <= g['x'] - g['w'] / 2 and g['x'] + g['w'] / 2 <= 1.05): bad.append('ground')
    if {h['skill'] for h in j['hits']} != {w[0] for w in W}: bad.append('skills')
    if 'ground' in bad:
        if again: return read(cut, False)
        j.pop('ground', None)
    json.dump(j, open(f'raw/cuts/{cut}.points.json', 'w'), indent=1)
    m = b.copy(); d = ImageDraw.Draw(m); m.paste(Image.new('RGBA', m.size, (128, 128, 128, 255))); m.alpha_composite(im.resize(m.size))
    for h in j['hits']: x, y = h['x'] * m.width, h['y'] * m.height; d.ellipse((x - 14, y - 14, x + 14, y + 14), outline=(255, 0, 0, 255), width=5)
    if g and 'ground' in j: d.ellipse(((g['x'] - g['w'] / 2) * m.width, (g['y'] - g['h'] / 2) * m.height, (g['x'] + g['w'] / 2) * m.width, (g['y'] + g['h'] / 2) * m.height), outline=(0, 0, 255, 255), width=5)
    m.convert('RGB').save(f'raw/play/mark-{cut}.jpg'); return f'{cut}: {json.dumps(j)} BAD {bad}'
def grid(cut):
    im = Image.open(PIC(f'raw/cuts/{cut}.png')).convert('RGBA'); b = Image.new('RGBA', im.size, (128, 128, 128, 255)); b.alpha_composite(im); k = 1000 / max(b.size); b = b.resize((round(b.width * k), round(b.height * k))); d = ImageDraw.Draw(b)
    for i in range(11):
        x, y = b.width * i / 10, b.height * i / 10; d.line((x, 0, x, b.height), fill=(255, 0, 255, 255)); d.line((0, y, b.width, y), fill=(255, 0, 255, 255)); d.text((x + 3, 2), str(i), fill=(255, 255, 0, 255), font_size=20); d.text((3, y + 2), str(i), fill=(255, 255, 0, 255), font_size=20)
    f = f'raw/play/grid-{cut}.png'; b.convert('RGB').save(f); return im, f
TYPES = None
def both(c, again=True):
    """the same questions as read(), before and after in one look (half the calls): c = <sheet id>-<1 or 2>"""
    global TYPES
    q = SETROW[c]; W = q['skills']; (ia, fa), (ib, fb) = grid(c + 'a'), grid(c + 'b'); TYPES = TYPES or subprocess.run(['node', '-e', f"const P=require('{PJ}');console.log(P.READ_PROMPT('prop on a transparent background (shown on grey)'))"], capture_output=True, text=True).stdout.rsplit('Answer with only JSON', 1)[0]
    acts = '\n'.join(f'- {a}: {t}' for a, t, _ in W)
    o = HK([fa, fb], TYPES + f'''There are TWO pictures, each with its own grid from 0 to 10: the first is the thing as it is found, the second the same thing after a hero has dealt with it. Answer for each by itself, going by its own grid.
First picture: {q['concept']}
Second picture: {q['after']}
If a sentence says that something is going on that these effects can show, such as spirits being called (wisps), list it too, where it would be seen.
In the FIRST picture also find where a hero touches this thing. The hero comes from the left and does one of these:
{acts}
For each of these {len(W)} ({', '.join(w[0] for w in W)}), give the ONE point, on the thing itself, where the hand, tool, weapon or spell lands (the lock, if the act is about the lock; the face, if the act is words said to a person or an animal), as fractions like the others.
In BOTH pictures find its ground: the flat ellipse on the ground that it stands, sits or lies on, for its shadow. Go by the picture and its grid: first find the lowest point of the thing at its left end, in its middle and at its right end, then the places farther back that touch the ground too (hind legs, the back of a base). The ellipse goes through all of these: its front rim along the front ones, its back rim along the back ones. Leave out what hangs, floats, leans or sticks out without touching the ground (a tail in the air, a roof, an outstretched arm). A pole has a small one at its foot, a lying animal a wide one under its body, reaching up behind its front paws. x and y are the MIDDLE of that ellipse, w its width and h its depth, as fractions of the picture.
Answer with only JSON, no other text: {{"first":{{"ground":{{"x":<middle>,"y":<middle>,"w":<width>,"h":<depth>}},"sources":[{{"type":"flame","x":0.42,"y":0.31,"w":0.02,"h":0.03,"color":"#ffb35c","strength":2}}],"hits":[{{"skill":"{W[0][0]}","x":0.4,"y":0.5}}, one more for each other skill]}},"second":{{"ground":{{...}},"sources":[...]}}}}''')
    J = json.loads(re.search(r'\{.*\}', o, re.S)[0]); bad = []; A = ia.split()[3]
    for h in J['first']['hits']:
        x, y = h['x'] * ia.width, h['y'] * ia.height; r = .04 * max(ia.size)
        if A.crop((int(x - r), int(y - r), int(x + r), int(y + r))).getextrema()[1] < 128: bad.append(h['skill'])
    if {h['skill'] for h in J['first']['hits']} != {w[0] for w in W}: bad.append('skills')
    for z, k in (('a', 'first'), ('b', 'second')):
        g = J[k].get('ground') or {}
        if not (all(isinstance(g.get(t), (int, float)) for t in 'xywh') and .55 < g['y'] <= 1.02 and .03 <= g['w'] <= 1.1 and .01 <= g['h'] <= .5 and g['y'] + g['h'] / 2 > .85 and -.05 <= g['x'] - g['w'] / 2 and g['x'] + g['w'] / 2 <= 1.05): bad.append('ground ' + z); J[k].pop('ground', None)
    if bad and again: return both(c, False)
    for z, k in (('a', 'first'), ('b', 'second')): J[k].setdefault('sources', []); json.dump({**J[k], **({'bad': bad} if bad and z == 'a' else {})}, open(f'raw/cuts/{c}{z}.points.json', 'w'), indent=1)
    for f in (fa, fb): os.remove(f)
    return f'{c}: {json.dumps(J)} BAD {bad}'
def mark(c):   # the points drawn on both pictures, to be looked at
    for z in 'ab':
        im = Image.open(PIC(f'raw/cuts/{c}{z}.png')).convert('RGBA'); j = json.load(open(f'raw/cuts/{c}{z}.points.json')); m = Image.new('RGBA', im.size, (128, 128, 128, 255)); m.alpha_composite(im); d = ImageDraw.Draw(m); g = j.get('ground'); u = max(m.size) / 60
        for h in j.get('hits', []): x, y = h['x'] * m.width, h['y'] * m.height; d.ellipse((x - u, y - u, x + u, y + u), outline=(255, 0, 0, 255), width=4)
        if g:   # tilt (ground_fix.py): a slanted barrier's shadow follows it
            e = Image.new('RGBA', m.size, (0, 0, 0, 0)); t = g.get('tilt', 0); cx, cy, w, h = g['x'] * m.width, g['y'] * m.height, g['w'] * m.width / math.cos(math.radians(t)), g['h'] * m.height
            ImageDraw.Draw(e).ellipse((cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), outline=(0, 0, 255, 255), width=4); m.alpha_composite(e.rotate(-t, center=(cx, cy)))
        m.convert('RGB').save(f'raw/play/mark-{c}{z}.jpg')
if __name__ == '__main__':
    A = sys.argv[1:]
    if A[0] == 'set':   # points.py set SECONDS WORKERS [N]: what has a cut and no newer points, for so long; N: only so many, by chance
        import random, time; SETROW |= sets(); end = time.time() + float(A[1]); mt = os.path.getmtime; T = [c for c in SETROW if all(os.path.exists(PIC(f'raw/cuts/{c}{z}.png')) for z in 'ab') and not all(os.path.exists(p := f'raw/cuts/{c}{z}.points.json') and mt(p) > mt(PIC(f'raw/cuts/{c}{z}.png')) for z in 'ab')]; print(len(SETROW), 'curios,', len(T), 'wait', flush=True)
        if len(A) > 3: random.Random(5).shuffle(T); T = T[:int(A[3])]
        def go(c):
            if time.time() > end: return
            try: o = both(c)
            except Exception as x: o = f'{c}: ERROR {repr(x)[:160]}'
            print(o if len(A) > 3 or 'ERROR' in o else o.split(':')[0] + ' ' + o.split(' BAD ')[-1], flush=True)
        with ThreadPoolExecutor(int(A[2])) as ex: list(ex.map(go, T))
        sys.exit()
    if A == ['all']: A = [p for p in ROW if os.path.exists(PIC(f"raw/cuts/{p if '-c' in p else p + '-1'}a.png"))]
    with ThreadPoolExecutor(8) as ex: print(*ex.map(read, [(p if '-c' in p else p + '-1') + z for p in A for z in 'ab']), sep='\n')
