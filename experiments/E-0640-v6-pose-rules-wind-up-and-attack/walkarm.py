"""Round 9 (the designer: "arm swinging is really good though" / "arm movement in general" / "you can try a little hip movement too"): view, forward leg, the arm of that step, what they hold, a slight sway of the hips. Drawn twice (arm1, arm2). python3 -B walkarm.py; then walkknee.py draw 6 arm"""
import json, re, poses as Q
W = Q.W; J = {}
ARM = {'dragonkin-man--polearm-1': ('Left arm swings forward, halberd upright in his right hand.', 'Left arm swings back, halberd upright in his right hand.'),
 'wolfkin-man--intimidation-1': ('Left arm swings forward, coiled whip in his right hand.', 'Left arm swings back, coiled whip in his right hand.'),
 'orc-man--doctor-2': ('Left arm swings forward, right arm back, rolled stretcher on his back.', 'Right arm swings forward, left arm back, rolled stretcher on his back.')}
for n, (x, y) in ARM.items():
    p = open(f'{Q.HERE}/prompts-walk/sid7-{n}.txt').read()
    for leg, t in (('RIGHT', x), ('LEFT', y)): p, k = re.subn(rf'^(Walking, side view, {leg} LEG FORWARD\.) .*$', lambda m: f'{m[1]} {t} Hips sway a little.', p, flags=re.M); assert k == 1
    for v in ('arm1', 'arm2'): open(f'{Q.HERE}/prompts-walk/{v}-{n}.txt', 'w').write(p); J[f'{v}-{n}'] = [W + '/in/template.png', f'{W}/raw/inputs/{n}.png']
json.dump(J, open(W + '/jobs-arm.json', 'w'), indent=1); print(len(J))
