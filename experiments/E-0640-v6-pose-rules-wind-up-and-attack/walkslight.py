"""Round 10 (the designer: "the angle is too extreme though" / "but the idea seems to be ok"): the same twist, small. twi2 = almost side view, body turned slightly to / from us; twi3 = side view, only the shoulders turn. python3 -B walkslight.py; then walkknee.py draw 6 slight"""
import json, re, poses as Q
W = Q.W; HOLD = {'dragonkin-man--polearm-1': 'Halberd upright in his right hand.', 'wolfkin-man--intimidation-1': 'Coiled whip in his right hand.', 'orc-man--doctor-2': 'Rolled stretcher on his back.'}; J = {}
T = {'twi2': ('Almost side view, body turned slightly toward us, face in profile, left arm forward.', 'Almost side view, body turned slightly away from us, face in profile, right arm forward.'),
     'twi3': ('Side view, only the shoulders turn a little toward us, left arm forward.', 'Side view, only the shoulders turn a little away from us, right arm forward.')}
for v, (x, y) in T.items():
    for n, h in HOLD.items():
        p = open(f'{Q.HERE}/prompts-walk/sid7-{n}.txt').read()
        for leg, t in (('RIGHT', x), ('LEFT', y)): p, k = re.subn(rf'^Walking, side view, {leg} LEG FORWARD\. .*$', lambda m: f'Walking to the right, {leg} LEG FORWARD. {t} {h}', p, flags=re.M); assert k == 1
        a = 'only the two walking pictures are a side view.'; assert a in p; p = p.replace(a, 'the two walking pictures are almost a side view.')
        open(f'{Q.HERE}/prompts-walk/{v}-{n}.txt', 'w').write(p); J[f'{v}-{n}'] = [W + '/in/template.png', f'{W}/raw/inputs/{n}.png']
json.dump(J, open(W + '/jobs-slight.json', 'w'), indent=1); print(len(J))
