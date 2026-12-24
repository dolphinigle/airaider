"""Our own sprites in the six rooms, at the guide's three places, one size rule for every room.  python3 people.py"""
import json, numpy as np, fit as F, land, sys; from PIL import Image; P = F.P
AT = ((50, 76), (20, 85), (80, 85)); PRISON = ((12, 84), (36, 77), (62, 84), (87, 80))
for r in ('garden-T4n', 'kitchen-T2n', 'library-T4n', 'laundry-T2n', 'apothecary-T2n', 'prison-T3n'):
    k = f'rooms/{r}-X'; P.CAST[k] = F.CAST[f'rooms/{r}']; (F.RAW/f'places/{k}.json').write_text(json.dumps(dict(places=[dict(x=x, y=y, behind=False, why='the guide') for x, y in (PRISON if 'prison' in r else AT)])))
    land.behind(r+'-WB', 'plains', 2, 1, None, 700).resize((1672, 941), Image.LANCZOS).save(F.RAW/f'pics/{k}.png'); Image.open(F.RAW/f'pics/rooms/{r}-WF.png').save(F.RAW/f'pics/{k}-front.png'); P.show(k)
S = (836, 470); g = Image.new('RGB', (S[0]*3, S[1]*2))
for i, r in enumerate(('garden-T4n', 'kitchen-T2n', 'library-T4n', 'laundry-T2n', 'apothecary-T2n', 'prison-T3n')): g.paste(Image.open(F.RAW/f'shown/rooms/{r}-X.jpg').resize(S, Image.LANCZOS), (i % 3*S[0], i//3*S[1]))
g.save(F.RAW/'pick/six.jpg', quality=90)
