"""A fresh reader over a round's sprite poses and work pictures. ROUND=more python3 lineread.py"""
from cast import *
def D(p):
    d = {}
    for f in sorted(glob.glob(f'{ME}/{p}/*.json')):
        for x in J(f): d[x['id']] = x
    return d
L, W, C = D('lines'), D('bigwork/work'), J(ME + '/cast.json')
SY = 'You are a strict art editor of a medieval-fantasy game. You see these characters for the first time.'
msg = 'Each character gets a sprite sheet: small full-body pictures of the one character on an empty background. Below, for each: the poses, then the two frames of the work picture (one movement), then the two frames of the blow.\n\n' + '\n'.join(f"{x['id']} ({x['job']}): " + ' / '.join(L[x['id']][k] for k in ('idle', 'sad', 'leisure', 'rest', 'talk', 'angry', 'surprised', 'celebrate')) + (f" | WORK {W[x['id']]['a']} / {W[x['id']]['b']}" if x['id'] in W else '') + f" | BLOW {L[x['id']]['windup']} / {L[x['id']]['attack']}" for x in C) + '''\n\nReport only true faults:
- two characters with nearly the same pose or gag (the same action and the same object), or one character repeating one gag;
- a pose that cannot be drawn or held: more hands needed than two, a thing held that is also elsewhere, two moments in one picture;
- anything childlike, a young animal, somebody riding an animal, blood, a bell, a church or a cross, anything sexual;
- a thing that needs a background to be understood.
Ordinary likeness (two warriors who both swing a weapon) is no fault. One JSON object on one line for each fault: {"id": "...", "pose": "idle|sad|leisure|rest|talk|angry|surprised|celebrate|work|blow", "fault": "in one sentence"}. If there are none, write NONE.'''
print(T.P.ask(SY, msg, effort='medium', writes=False)[0] if 'T' in globals() else P.ask(SY, msg, effort='medium', writes=False)[0])
