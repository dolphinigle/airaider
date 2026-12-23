"""Round 6 (the designer: "prompt maker should decide HOW theyre walking. eg hands behind back? arms swinigng? ... EMPHASIZE which leg is forward"): each person's own way of walking with the arms of each step, the forward leg first and in capitals. sid5 = right / left leg, sid6 = red / blue leg. python3 -B walkhow.py; then walkknee.py draw 6 how"""
import json, poses as Q
W = Q.W; J = {}
HOW = {'dragonkin-man--polearm-1': ('He marches as on parade, chest out, halberd upright on his right shoulder, scowling straight ahead;', 'his free left arm swings far forward.', 'his free left arm swings far back.'),
 'wolfkin-man--intimidation-1': ('He strolls slowly and very upright, both hands clasped behind his back around the coiled whip, chin high, smiling dreamily;', 'his weight glides onto the front foot.', 'his weight glides onto the front foot.'),
 'orc-man--doctor-2': ('He takes big steady strides, leaning forward, rolled stretcher strapped across his back;', 'his left arm swings far forward and his right arm far back.', 'his right arm swings far forward and his left arm far back.')}
for v, o, t, a, b in (('sid5', 'sid3', 'template.png', 'RIGHT', 'LEFT'), ('sid6', 'sid4', 'template-leg.png', 'RED', 'BLUE')):
    for n, (h, x, y) in HOW.items():
        p = open(f'{Q.HERE}/prompts-walk/{o}-{n}.txt').read(); i = p.index('Walking to the right, seen'); j = p.index('The wind-up. ')
        p = p[:i] + f'Walking, first step: {a} LEG FORWARD, {b.lower()} leg behind. Walking to the right, seen exactly from the side. {h} {x}\nWalking, second step: {b} LEG FORWARD, {a.lower()} leg behind. Walking to the right, seen exactly from the side. {h} {y}\n' + p[j:]
        open(f'{Q.HERE}/prompts-walk/{v}-{n}.txt', 'w').write(p); J[f'{v}-{n}'] = [f'{W}/in/{t}', f'{W}/raw/inputs/{n}.png']
json.dump(J, open(W + '/jobs-how.json', 'w'), indent=1); print(len(J))
