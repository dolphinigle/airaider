"""The picture table of the 53 stories of a building reaching tier 2 (D-1103 point 2512): python3 steps2_art.py -> table/art/steps2-in.json and steps2-note.txt; then art_lean.py write steps2, art_check.py steps2"""
import glob, json, re
import art_lean as A
W = {}
for l in open(glob.glob('../E-0648*/tiers.txt')[0]):
    if l.startswith('= '): a, _, w = [x.strip() for x in l[2:].split('|')][:3]; W[a.split('>')[1].split('/')[0].strip()] = w.split()[0]
SAY = {'any': 'a room inside the fort', 'open': 'a terrace of the fort, open to the air past a railing', 'below': 'underground', 'ground': 'on the ground, outdoors'}
P = {r['id']: r['place'] for f in glob.glob('table/art/run/r*.jsonl') + glob.glob('table/art/rest/s*.jsonl') for r in A.load(f)}; out = []
for e in A.everything():
    for k, c in enumerate(e.get('cards') or [e]):
        if c.get('src') != 'steps2': continue
        r = A.row(e, k); r['why'] = f"{e['thing']} -> {c['to']}, {SAY[W[e['thing']]]}" + (f". {e['needs']}" if e.get('needs') else '') + '. Its other pictures: ' + ' / '.join(P.get(f"{e['id']}-{j}", '-') for j in (1, 2, 3)); out.append(r)
A.save('steps2', out)
open(A.D + 'steps2-note.txt', 'w').write('''About this table. Each story is of another building of our fort that has just taken its first step up, from its simple beginning to its second level; after the id you see the building's old and new name, where it stands, and the places of its event's other three pictures: choose another view of life in it than those.
- The fort at this level is a small, plain castle of rough brown stone and stout timber: solid, homely, well kept, nothing grand. Keep "place" to the plain kind of place ("a small stone brewery"), and the painter furnishes it. It is the building itself, or wherever the story's moment happens (at supper, on the wall, in a dormitory).
- A terrace has a stone or plank floor and a railing along its back. Only the farm, the pasture and the gate have land around them.
- Show both a man and a woman wherever the story leaves room for it, as main people or by a second person at the scene; the sex of everybody the story calls he or she stays.
- Paint the moment that makes the story worth telling, with something happening in it, and somebody around who sees it.
''')
