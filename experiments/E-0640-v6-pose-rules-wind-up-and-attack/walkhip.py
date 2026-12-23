"""Round 11 (the designer: "alternatively just say only the hip got rotated"): side view, only the hips turn with the leg. Drawn twice (hip1, hip2). python3 -B walkhip.py; then walkknee.py draw 6 hip"""
import json, re, poses as Q
W = Q.W; HOLD = {'dragonkin-man--polearm-1': 'Halberd upright in his right hand.', 'wolfkin-man--intimidation-1': 'Coiled whip in his right hand.', 'orc-man--doctor-2': 'Rolled stretcher on his back.'}; J = {}
for n, h in HOLD.items():
    p = open(f'{Q.HERE}/prompts-walk/sid7-{n}.txt').read()
    for leg, arm in (('RIGHT', 'Left'), ('LEFT', 'Right')): p, k = re.subn(rf'^Walking, side view, {leg} LEG FORWARD\. .*$', lambda m: f'Walking to the right, {leg} LEG FORWARD. Side view, only the hips rotated, {leg.lower()} hip forward. {arm} arm forward. {h}', p, flags=re.M); assert k == 1
    for v in ('hip1', 'hip2'): open(f'{Q.HERE}/prompts-walk/{v}-{n}.txt', 'w').write(p); J[f'{v}-{n}'] = [W + '/in/template.png', f'{W}/raw/inputs/{n}.png']
json.dump(J, open(W + '/jobs-hip.json', 'w'), indent=1); print(len(J))
