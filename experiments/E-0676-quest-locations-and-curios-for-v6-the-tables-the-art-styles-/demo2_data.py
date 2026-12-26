#!/usr/bin/env python3
"""E-0676 round 11: what demo2.js needs -> raw/round3/pilot (mercs from E-0646's sheets with E-0658's points, voices, sounds) and the scenes' data. The words are samples: in the game the AI writes them."""
import base64, json, os, shutil
from PIL import Image
FX = '/mnt/work/airaider/airaider-splash/pages/fx/'; PUB = '/mnt/work/airaider/1/v5/public/'
MERC = {'cat': 'catkin-woman--negotiation-2', 'axe': 'westerner-man--intimidation-2', 'wolf': 'wolfkin-man--animal-handling-1', 'lead': 'northerner-woman--leadership-2'}
V = lambda s, c: PUB + f'audio/voice/{s}/{c}.ogg'
SOUND = {'v-pay': V('smooth-talker--woman', 'base'), 'v-lead': V('born-leader--woman', 'base'), 'v-stop': V('bully--man', 'angry'), 'v-stag': V('gentle-giant--man', 'base'), 'r-pay': V('boisterous-bruiser--man', 'happy'), 'r-lead': V('boisterous-bruiser--man', 'happy'), 'r-stop': V('superstitious--woman', 'surprised'), 'r-stag': PUB + 'sound/v6-open-animal-1.ogg', 'pass': PUB + 'sound/pass-1.ogg', 'thud': PUB + 'sound/v6-land-slam-1.ogg'}
def face(cut, skill): return next([h['x'], h['y']] for h in json.load(open(f'raw/cuts/{cut}.points.json'))['hits'] if h['skill'] == skill)
def src(cut): return [s for s in json.load(open(f'raw/cuts/{cut}.points.json'))['sources'] if s['type'] == 'magic' and s['w'] < .3]
def foot(cut):
    a = Image.open(f'raw/cuts/{cut}.png').split()[3].point(lambda v: 255 * (v > 100)); b = a.crop((0, int(a.height * .9), *a.size)).getbbox(); return (b[0] + b[2]) / 2 / a.width   # the middle of the feet: both states stand on the same spot
def data(PD):
    json.dump({k: base64.b64encode(open(f, 'rb').read()).decode() for k, f in SOUND.items()}, open(PD + '/sounds2.json', 'w')); M = {}
    for u, s in MERC.items():
        d = json.load(open(FX + f'data/{s}.json')); im = Image.open(FX + f'cut/{s}.png').convert('RGBA'); M[u] = {'px': d['px_per_cm'], 'frames': {}}
        for p in ('idle', 'walk', 'walk-b', 'talk', 'angry', 'celebrate'):
            f = d['frames'][p]; x, y = f['at']; w, h = f['size']; im.crop((x, y, x + w, y + h)).save(f'{PD}/v-{u}-{p}.webp', quality=88); M[u]['frames'][p] = {'anchor': f['anchor'], 'mouth': f['points']['mouth'], 'crown': f['points']['crown']}
    wr = dict(cur='wrestler', h=1.02, x=.70, hit=face('fest-c1-1a', 'Negotiation'), hit2=face('fest-c1-1b', 'Negotiation'))
    S = {'pay': dict(wr, room='fest-room-1', act='cat', at=.47, squad=[['axe', .09], ['wolf', .25]], says="We pay well, and there's|a good fight every week.", reply='Good. I was getting bored.'),
         'lead': dict(wr, room='fest-room-3', act='lead', at=.47, squad=[['wolf', .09], ['cat', .25]], says='Last month nine of us held a fort.|Come and be number ten.', reply="Let me get my bag."),
         'stop': dict(room='fest-room-2', cur='shaman', h=1.12, x=.71, act='axe', at=.45, shout=True, wisp=True, squad=[['cat', .09], ['wolf', .25]], hit=face('fest-c1-2a', 'Intimidation'), hit2=face('fest-c1-2b', 'Intimidation'), says='Stop that! Now!', reply="All right! I'll stop."),
         'stag': dict(room='fest-room-2', cur='stag', h=1.15, x=.75, act='wolf', at=.42, leaf=True, squad=[['axe', .08], ['cat', .23]], hit=face('fest-w1-1a', 'Animal Handling'), hit2=face('fest-w1-1b', 'Animal Handling'), src=src('fest-w1-1a'), src2=src('fest-w1-1b'), says="Easy, big fellow.|We're only passing through.")}
    for s in S.values(): f = {'wrestler': 'fest-c1-1', 'shaman': 'fest-c1-2', 'stag': 'fest-w1-1'}[s['cur']]; s['foot'], s['foot2'] = foot(f + 'a'), foot(f + 'b')
    return json.dumps({'mercs': M, 'scenes': S})
