#!/usr/bin/env python3
"""E-0676: Haiku looks at a curio ONCE and gives (1) its steady sources, as the game's own particle system asks (v5/src/web/stage/particles.js), and (2) NEW, for each way in the curio's row, the point the merc's hand,
weapon or spell touches. Also (3) the ground: the middle, width and depth of the place where it touches the ground, for its shadow (the designer: "many of the shadow placement is wrong, like the cat"; "they can do it in the same haiku check that does particles etc").
Saved beside the cut picture as <cut>.points.json, checked by code (the points must lie on the thing, the ground at its foot); a wrong answer is asked for once more. points.py <picture id> .. : both states; 'all' = every drawn curio of final/"""
import json, os, re, subprocess, sys, glob
from PIL import Image, ImageDraw
import final as F
from look import ask
from concurrent.futures import ThreadPoolExecutor
ROW = {q['picture']: q for f in glob.glob('final/*.yaml') for q in F.load(f)['curios'] if q.get('picture')}
PJ = '/mnt/work/airaider/1/v5/src/web/stage/particles.js'
def read(cut, again=True):
    q = ROW[cut[:-1] if '-c' in cut else cut[:-3]]; W = q['skills']; row = {1: q['concept'], 6: q['after']}
    im = Image.open(f'raw/cuts/{cut}.png').convert('RGBA'); b = Image.new('RGBA', im.size, (128, 128, 128, 255)); b.alpha_composite(im); k = 1000 / max(b.size); b = b.resize((round(b.width * k), round(b.height * k))); d = ImageDraw.Draw(b)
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
if __name__ == '__main__':
    A = sys.argv[1:]
    if A == ['all']: A = [p for p in ROW if os.path.exists(f"raw/cuts/{p if '-c' in p else p + '-1'}a.png")]
    with ThreadPoolExecutor(8) as ex: print(*ex.map(read, [(p if '-c' in p else p + '-1') + z for p in A for z in 'ab']), sep='\n')
