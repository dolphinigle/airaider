"""Prompts of pictures that came out wrong twice, with one line more (D-1103 point 2350): who holds what with which hand. Writes redraw/prompts/ID.txt, moves the wrong picture to redraw/tries/. python3 redraw_fix.py ID .."""
import json, os, re, sys
R = '/mnt/work/airaider-events/redraw/'; FIX = {
 'e2332-4': ('Isvara sits on the floor and fits an arm bone to the shoulder of the skeleton with both hands. So far the skull, the ribs, the spine and the two arms are together, lying on a sheet, and the skeleton ends at the hips. The long leg bones lie loose in a neat row beside the sheet, waiting for their turn.', None),
 'e1798-3': ('The cook puts a log on the fire with both hands. The sleepy merc has a blanket over her shoulders and stretches both arms out to the fire, well apart, with one open hand at the end of each arm.', None),
 'e1773-3': ('Aelwyn holds the grip of the bow in her left hand and draws the string to her cheek with her right hand. The whole bow is in the picture, and its string runs from the upper tip to her fingers to the lower tip. Kofi stands close behind her, his left hand under her bow arm and his right hand on her right elbow.', ('close, along the arrow', 'from the side, both of them and the whole bow in view')),
 'n0701-1': ('The sentry and a second elven guard stand on either side of the path. Each grips his own spear with both hands, and the two spears cross between them. Our healer stands before the crossed spears and holds an empty herb basket with both hands.', None),
 'e4316-4': ('The dragonman sits on the bench with his trousers rolled up to the knees. Margery kneels in front of him and washes his right foot in both her hands, a big white scaled foot with claws like his left one, which stands on the ground.', None),
 'n0359-1': ('The guard stands facing Aerendil and closes the collar with both hands, one on each side of it, and both his arms are in full view from shoulder to hand. Aerendil lets both arms hang at his sides.', None)}
C = json.load(open(R+'cost.json')); os.makedirs(R+'prompts', exist_ok=True)
for i in sys.argv[1:]:
    line, view = FIX[i]; p = open(f'/mnt/work/airaider-events/prompts/{i}.txt').read(); m = re.search(r' (?=(Everyday people in|Very attractive people|Attractive people in))', p); assert m, i
    p = p[:m.start()] + ' ' + line + p[m.start():]
    if view: assert p.count(view[0]) == 1; p = p.replace(*view)
    open(f'{R}prompts/{i}.txt', 'w').write(p)
    if os.path.exists(f'{R}{i}.png'): n = 1 + sum(f.startswith(i+'-') for f in os.listdir(R+'tries')); os.replace(f'{R}{i}.png', f'{R}tries/{i}-{n}.png'); C[f'{i} try {n}'] = C.pop(i)
json.dump(C, open(R+'cost.json', 'w'), indent=1)
