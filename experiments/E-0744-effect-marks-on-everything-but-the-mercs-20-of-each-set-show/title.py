"""The title screen's effects, on the accepted painting (its text and buttons are painted in; v6's final key art comes later, FT row "Key art"): python3 -B title.py -> raw/title.json"""
from mark import *; import verify; PIC = W + 'docs/img/concept-art/screens/title.jpg'; im = Image.open(PIC).convert('RGB'); w, h = im.size; OKK = 'flame glow smoke steam sparks embers flow bubbles magic'.split()
MENU = [(.66, .28, 1, 1), (.17, .07, .67, .31), (.83, .2, 1, .46)]     # the painted text and buttons
B = [(x, y, x + 420, y + 330) for y in (0, 200, 400, 611) for x in (0, 312, 624, 936, 1252)]
def one(b):
    p = f'{H}/raw/a/t-{b[0]}-{b[1]}.png'; im.crop(b).save(p); o = dict(id=f't{b[0]}-{b[1]}', name='a piece of the title picture: a fort cut open, room by room, full of people at work', text='Look for: forge fire, cooking fire, candles, lamps, glowing bottles, smoke, steam. Nothing on letters, frames or buttons.', pic=p, told={'effects': []}); E = check(o, keep('l-' + o['id'], lambda: ask('back', o)))['effects']
    return [dict(e, x=(b[0] + e['x'] * 420) / w, y=(b[1] + e['y'] * 330) / h, w=e['w'] * 420 / w, h=e['h'] * 330 / h, **({'start': [(b[0] + e['start'][0] * 420) / w, (b[1] + e['start'][1] * 330) / h]} if e.get('start') else {})) for e in E if e['kind'] in OKK]
with X(5) as ex: A = sum(ex.map(one, B), [])
O = []
for e in A:
    if any(a < e['x'] < c and b < e['y'] < d for a, b, c, d in MENU): continue
    e.pop('when', None)
    if not any(({e['kind'], z['kind']} <= {'flame', 'glow', 'embers'} or {e['kind'], z['kind']} <= {'smoke', 'steam'} or e['kind'] == z['kind']) and abs(e['x'] - z['x']) < max(.015, (e['w'] + z['w']) * .35) and abs(e['y'] - z['y']) < max(.025, (e['h'] + z['h']) * .35) for z in O): O.append(e)
o = dict(id='title', pic=PIC); G = [O[i:i + 12] for i in range(0, len(O), 12)]
with X(5) as ex: V = sum(ex.map(verify.sheet, [(f'title{i}', [(o, 'pic', e) for e in g]) for i, g in enumerate(G)]), [])
[e.update(seen=v) for e, v in zip(O, V)]; json.dump([e for e in O if e['seen'] != 'no' and 'beer' not in e['on'] and 'hanging pan' not in e['on']], open(H + '/raw/title.json', 'w'), indent=1); [print(e['seen'], e['kind'], e['on'], [round(e[k], 3) for k in 'xywh']) for e in O]
