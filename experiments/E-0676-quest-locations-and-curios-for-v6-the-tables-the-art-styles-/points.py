#!/usr/bin/env python3
"""E-0676: Haiku looks at a curio ONCE and gives (1) its steady sources, as the game's own particle system asks (v5/src/web/stage/particles.js), and (2) NEW, for each way in the curio's row, the point the merc's hand,
weapon or spell touches. Saved beside the cut picture as <cut>.points.json, checked by code (the point must lie on the thing). points.py CUT 'Curio name' .. ; 'all' = every curio of final/, as it is found"""
import json, re, subprocess, sys, glob
from PIL import Image, ImageDraw
import final as F
from look import ask
from concurrent.futures import ThreadPoolExecutor
PJ = '/mnt/work/airaider/1/v5/src/web/stage/particles.js'
def read(cut, name):
    q = next(q for f in glob.glob('final/*.yaml') for q in F.load(f)['curios'] if q['name'] == name); W = q['skills']; row = {1: q['concept'], 6: q['after']}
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
Answer with only JSON, no other text: {{"sources":[{{"type":"flame","x":0.42,"y":0.31,"w":0.02,"h":0.03,"color":"#ffb35c","strength":2}}],"hits":[{{"skill":"{W[0][0]}","x":0.4,"y":0.5}}, one more for each other skill]}}''', f)
    j = json.loads(re.search(r'\{.*\}', o, re.S)[0]); A = im.split()[3]; bad = []
    for h in j['hits']:
        x, y = h['x'] * im.width, h['y'] * im.height; r = .04 * max(im.size); near = A.crop((int(x - r), int(y - r), int(x + r), int(y + r))).getextrema()[1]
        if near < 128: bad.append(h['skill'])
    if {h['skill'] for h in j['hits']} != {w[0] for w in W}: bad.append('skills')
    json.dump(j, open(f'raw/cuts/{cut}.points.json', 'w'), indent=1)
    m = b.copy(); d = ImageDraw.Draw(m); m.paste(Image.new('RGBA', m.size, (128, 128, 128, 255))); m.alpha_composite(im.resize(m.size))
    for h in j['hits']: x, y = h['x'] * m.width, h['y'] * m.height; d.ellipse((x - 14, y - 14, x + 14, y + 14), outline=(255, 0, 0, 255), width=5)
    m.convert('RGB').save(f'raw/play/mark-{cut}.jpg'); return f'{cut}: {json.dumps(j)} BAD {bad}'
if __name__ == '__main__':
    A = sys.argv[1:]
    if A == ['all']: A = [x for f in sorted(glob.glob('final/*.yaml')) for q in F.load(f)['curios'] for x in ((q['picture'] if '-c' in q['picture'] else q['picture'] + '-1') + 'a', q['name'])]
    with ThreadPoolExecutor(7) as ex: print(*ex.map(lambda p: read(*p), zip(A[::2], A[1::2])), sep='\n')
