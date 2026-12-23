"""Round 5 (the designer: "can you try simpler words. just say which leg is forward? and allow them to ... move naturally"): one word for the leg, the body free. leg3 = right / left leg, plain grey dummies; leg4 = red / blue leg, coloured dummies.
  python3 -B walksimple.py; then walkknee.py draw 6 leg3 | leg4"""
import json, re, poses as Q
W = Q.W; src = open(Q.HERE + '/walkshort.py').read(); OWN = eval(re.search(r'^OWN = (\{.*?\})\nJ = ', src, re.S | re.M)[1])
free = 'hips, shoulders and arms swinging naturally with the step'
for v, a, b, t, note in (('leg3', 'right', 'left', 'template.png', 'In the two walking cells it shows only the size; move the whole body freely.'), ('leg4', 'red', 'blue', 'template-leg.png', 'In the two walking cells its red and blue legs show which leg is forward; move the whole body freely and paint the legs in the character\'s own colours.')):
    J = {}
    for x in json.load(open(Q.HERE + '/poses.json')):
        n = Q.Q8(x['id']); p = open(f'{Q.HERE}/prompts-walk/leg2-{n}.txt').read(); i = p.index('Walk 1. '); j = p.index('The wind-up. '); o = OWN[x['id']]; c = o[0].upper() + o[1:]
        p = p[:i] + f'Walking, {a} leg forward, {free}. {c}\nWalking, {b} leg forward, {free}. {c}\n' + p[j:]
        p, k = re.subn(r'The placeholder shows how tall the character is, .*?own colours\.', 'The placeholder shows how tall the character is. ' + note, p); assert k == 1
        open(f'{Q.HERE}/prompts-walk/{v}-{n}.txt', 'w').write(p); J[f'{v}-{n}'] = [f'{W}/in/{t}', f'{W}/raw/inputs/{n}.png']
    json.dump(J, open(f'{W}/jobs-{v}.json', 'w'), indent=1); print(v, len(J))
