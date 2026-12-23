"""Round 13 (the designer: "only the hips turn doesnt work on most. lets try the other one"): the whole body turned slightly, on the nine others. python3 -B walkturn.py; then walkknee.py draw 9 twi4"""
import json, re, poses as Q
W = Q.W; J = {}; V = {'RIGHT': 'toward us', 'LEFT': 'away from us'}
for n in [k[5:] for k in json.load(open(W + '/jobs-hip3.json'))]:
    p = open(f'{Q.HERE}/prompts-walk/hip3-{n}.txt').read()
    def f(m):
        r = m[2].strip(); a = re.match(r'((?:Left|Right) arm (?:forward|back))\. (.*)', r); arm, hold = (', ' + a[1].lower(), a[2]) if a else ('', r)
        return f'Walking to the right, {m[1]} LEG FORWARD. Almost side view, body turned slightly {V[m[1]]}, face in profile{arm}. {hold}'
    p, k = re.subn(r'^Walking to the right, (RIGHT|LEFT) LEG FORWARD\. Side view, only the hips rotated, \w+ hip forward\.(.*)$', f, p, flags=re.M); assert k == 2
    a = 'only the two walking pictures are a side view.'; assert a in p; p = p.replace(a, 'the two walking pictures are almost a side view.')
    open(f'{Q.HERE}/prompts-walk/twi4-{n}.txt', 'w').write(p); J['twi4-' + n] = [W + '/in/template.png', f'{W}/raw/inputs/{n}.png']
json.dump(J, open(W + '/jobs-twi4.json', 'w'), indent=1); print(len(J))
