"""Round 14 (the designer: "the body arent turning on some" / "just try that on everyone"): the turn said by what we see (some of the chest / some of the back), "side view" gone. All twelve; a carrying hand stays still. python3 -B walksee.py; then walkknee.py draw 9 twi5 (skips the drawn ones)"""
import json, os, re, poses as Q
W = Q.W; J = {}; V = {'RIGHT': ('toward us', 'chest'), 'LEFT': ('away from us', 'back')}
for x in json.load(open(Q.HERE + '/poses.json')):
    n = Q.Q8(x['id']); s = 'her' if '-woman/' in x['id'] else 'his'; o = f'{Q.HERE}/prompts-walk/twi4-{n}.txt'; p = open(o if os.path.exists(o) else o.replace('twi4', 'twi2')).read()
    def f(m):
        t, see = V[m[1]]; arm = m[2] or ''
        if m[1] == 'LEFT' and arm.strip(', ') == 'right arm forward' and 'in his right hand' in m[3]: arm = ', left arm back'
        return f'Walking to the right, {m[1]} LEG FORWARD. Body turned a little {t}, we see some of {s} {see}. ' + (arm.strip(', ').capitalize() + '. ' if arm else '') + m[3]
    p, k = re.subn(r'^Walking to the right, (RIGHT|LEFT) LEG FORWARD\. Almost side view, body turned slightly [a-z ]+, face in profile(, (?:left|right) arm \w+)?\. (.*)$', f, p, flags=re.M); assert k == 2, n
    a = 'the two walking pictures are almost a side view.'; assert a in p; p = p.replace(a, 'the two walking pictures turn as written there.')
    open(f'{Q.HERE}/prompts-walk/twi5-{n}.txt', 'w').write(p); J['twi5-' + n] = [W + '/in/template.png', f'{W}/raw/inputs/{n}.png']
json.dump(J, open(W + '/jobs-twi5.json', 'w'), indent=1); print(len(J))
