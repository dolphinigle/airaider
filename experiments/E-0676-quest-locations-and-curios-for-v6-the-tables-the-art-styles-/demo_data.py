#!/usr/bin/env python3
"""E-0676: what demo.js needs -> raw/round3/pilot (sprites, sounds.json) and the scenes' data. Hit points come from raw/cuts/*.points.json."""
import base64, json, os
from PIL import Image
SND = '/mnt/work/airaider/1/v5/public/sound/'
SOUNDS = {'cut1': 'v6-act-cut-1', 'cut2': 'v6-act-cut-2', 'swing-blade': 'v6-swing-blade-1', 'land-blade': 'v6-land-blade-1', 'swing-blunt': 'v6-swing-blunt-1', 'land-blunt': 'v6-land-blunt-1', 'cast': 'cast-fire-1', 'land-fire': 'v6-land-spell-fire-1', 'open-cloth': 'v6-open-cloth-1', 'open-wood': 'v6-open-wood-1', 'pass': 'pass-1'}
def hit(cut, skill): return next([h['x'], h['y']] for h in json.load(open(f'raw/cuts/{cut}.points.json'))['hits'] if h['skill'] == skill)
def data(PD):
    json.dump({k: base64.b64encode(open(SND + v + '.ogg', 'rb').read()).decode() for k, v in SOUNDS.items()}, open(PD + '/sounds.json', 'w'))
    idle, reach = {}, {}
    for u, ps in {'07G': 'idle walk walk-b work work-b celebrate', '04G': 'idle walk walk-b windup attack celebrate', 'orcG': 'idle walk walk-b windup attack celebrate', '03G': 'idle walk walk-b windup attack celebrate'}.items():
        for p in ps.split():
            i = Image.open(f'raw/sprites/{u}/u-{p}.webp').convert('RGBA'); i.save(f'{PD}/spr-{u}-{p}.webp', quality=86)
            if p == 'idle': b = i.getbbox(); idle[u] = b[3] - b[1]
            if p == 'attack': reach[u] = i.getbbox()[2]
    br = next(s for s in json.load(open('raw/cuts/caves-c1-1a.points.json'))['sources'] if s['type'] == 'breath')
    S = {'man': dict(room='room-1', cur='man', act='07G', pose='work', squad=[['orcG', .10], ['04G', .26]], h=.65, x=.72, at=.45, hit=hit('caves-c1-1a', 'Tailoring'), breath=[br['x'], br['y']]),
         'chest': dict(room='room-2', cur='chest', act='04G', pose='attack', arm='blunt', made='wood', squad=[['03G', .08], ['orcG', .23]], h=.7, x=.78, at=.42, reach=reach['04G'], hit=hit('caves-c1-2a', 'Melee')),
         'web': dict(room='room-3', cur='web', act='orcG', pose='attack', arm='blade', squad=[['03G', .07], ['04G', .21]], h=1.2, x=.775, at=.38, reach=reach['orcG'], hit=hit('caves-w1-1a', 'Melee')),
         'fire': dict(room='room-3', cur='web', act='03G', pose='attack', far=True, squad=[['orcG', .08], ['04G', .22]], h=1.2, x=.775, at=.39, hand=[reach['03G'] - 20, 250], hit=hit('caves-w1-1a', 'Magic'))}
    return json.dumps({'idle': idle, 'scenes': S})
