"""Round 9b (the designer on hip movement: "for example one visible from three quarters degree from front, the other is three quarters degree from back"): the body twists with the step. Right leg and left arm forward = chest a little to us; left leg and right arm forward = back a little to us. python3 -B walktwist.py; then walkknee.py draw 6 arm (arm1 = side view with a hip sway, twi1 = twist)"""
import json, re, poses as Q
W = Q.W; HOLD = {'dragonkin-man--polearm-1': 'Halberd upright in his right hand.', 'wolfkin-man--intimidation-1': 'Coiled whip in his right hand.', 'orc-man--doctor-2': 'Rolled stretcher on his back.'}
J = {k: v for k, v in json.load(open(W + '/jobs-arm.json')).items() if k.startswith('arm1')}
for n, h in HOLD.items():
    p = open(f'{Q.HERE}/prompts-walk/sid7-{n}.txt').read()
    for leg, t in (('RIGHT', f'Three-quarter FRONT view: hips and chest twist a little toward us, left arm forward. {h}'), ('LEFT', f'Three-quarter BACK view: hips and chest twist a little away from us, his back shows, right arm forward. {h}')):
        p, k = re.subn(rf'^Walking, side view, {leg} LEG FORWARD\. .*$', lambda m: f'Walking to the right, {leg} LEG FORWARD. {t}', p, flags=re.M); assert k == 1
    a = 'only the two walking pictures are a side view.'; assert a in p; p = p.replace(a, 'only the second walking picture shows him from behind.')
    open(f'{Q.HERE}/prompts-walk/twi1-{n}.txt', 'w').write(p); J['twi1-' + n] = [W + '/in/template.png', f'{W}/raw/inputs/{n}.png']
json.dump(J, open(W + '/jobs-arm.json', 'w'), indent=1); print(len(J))
