"""Round 7 (the designer: "for walk you want it to be simpler. making it complicated confuses the legs"): view, forward leg, three words of manner. The same prompt drawn twice (sid7, sid8). python3 -B walkbare.py; then walkknee.py draw 6 bare"""
import json, poses as Q
W = Q.W; J = {}
HOW = {'dragonkin-man--polearm-1': 'Halberd on his shoulder.', 'wolfkin-man--intimidation-1': 'Hands behind his back.', 'orc-man--doctor-2': 'Arms swinging.'}
for n, h in HOW.items():
    p = open(f'{Q.HERE}/prompts-walk/sid3-{n}.txt').read(); i = p.index('Walking to the right, seen'); j = p.index('The wind-up. ')
    p = p[:i] + f'Walking, side view, RIGHT LEG FORWARD. {h}\nWalking, side view, LEFT LEG FORWARD. {h}\n' + p[j:]
    a = ' In the two walking cells it shows only the size; move the whole body freely.'; b = 'only the two walking pictures are a full side view, with face, chest, hips, knees and both feet all pointing straight to the right.'; assert a in p and b in p
    p = p.replace(a, '').replace(b, 'only the two walking pictures are a side view.')
    for v in ('sid7', 'sid8'): open(f'{Q.HERE}/prompts-walk/{v}-{n}.txt', 'w').write(p); J[f'{v}-{n}'] = [W + '/in/template.png', f'{W}/raw/inputs/{n}.png']
json.dump(J, open(W + '/jobs-bare.json', 'w'), indent=1); print(len(J))
