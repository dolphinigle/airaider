"""Round 8 (the designer: "i think you DONT want walk method, just want to describe how the body is overall, e.g., holding the halberd with right hand"): view, forward leg, what the body holds, the same in both steps. The same prompt drawn twice (hld1, hld2). python3 -B walkhold.py; then walkknee.py draw 6 hold"""
import json, re, poses as Q
W = Q.W; J = {}
HOLD = {'dragonkin-man--polearm-1': 'Holding the halberd upright in his right hand.', 'wolfkin-man--intimidation-1': 'Holding the coiled whip in his right hand.', 'orc-man--doctor-2': 'Rolled stretcher on his back, both hands empty.'}
for n, h in HOLD.items():
    p = open(f'{Q.HERE}/prompts-walk/sid7-{n}.txt').read(); p, k = re.subn(r'^(Walking, side view, (?:RIGHT|LEFT) LEG FORWARD\.) .*$', lambda m: m[1] + ' ' + h, p, flags=re.M); assert k == 2
    for v in ('hld1', 'hld2'): open(f'{Q.HERE}/prompts-walk/{v}-{n}.txt', 'w').write(p); J[f'{v}-{n}'] = [W + '/in/template.png', f'{W}/raw/inputs/{n}.png']
json.dump(J, open(W + '/jobs-hold.json', 'w'), indent=1); print(len(J))
