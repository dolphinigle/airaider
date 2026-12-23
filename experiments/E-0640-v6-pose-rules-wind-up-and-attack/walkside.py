"""Round 5 (the designer: "many are "slanted" to the viewer side ... should clearly say they are from the side entirely"): the two walking pictures in full side view. sid3 = right / left leg, sid4 = red / blue leg. python3 -B walkside.py; then walkknee.py draw 7 side"""
import json, poses as Q
W = Q.W; K = ['dragonkin-man--polearm-1', 'wolfkin-man--intimidation-1', 'orc-man--doctor-2', 'westerner-woman--thrall-melee-2']; J = {}
for v, o, t in (('sid3', 'leg3', 'template.png'), ('sid4', 'leg4', 'template-leg.png')):
    for n in K:
        if v == 'sid4' and 'thrall-melee' in n: continue      # her red / blue sheet was refused by the image filter: held
        p = open(f'{Q.HERE}/prompts-walk/{o}-{n}.txt').read(); a = 'The character is turned to the right in three-quarter view, and'; assert p.count(a) == 1 and p.count('\nWalking, ') == 2
        p = p.replace('\nWalking, ', '\nWalking to the right, seen exactly from the side, ').replace(a, 'The character is turned to the right in three-quarter view; only the two walking pictures are a full side view, with face, chest, hips, knees and both feet all pointing straight to the right. In every picture')
        open(f'{Q.HERE}/prompts-walk/{v}-{n}.txt', 'w').write(p); J[f'{v}-{n}'] = [f'{W}/in/{t}', f'{W}/raw/inputs/{n}.png']
json.dump(J, open(W + '/jobs-side.json', 'w'), indent=1); print(len(J))
