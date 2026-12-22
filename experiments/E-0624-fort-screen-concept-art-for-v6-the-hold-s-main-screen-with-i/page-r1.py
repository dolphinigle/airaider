# E-0624 round 1: the page tab on the Quest concept art page (E-0607 page.py builds it from rounds.json).
import json, sys, os
from PIL import Image
E24 = os.path.dirname(os.path.abspath(__file__)); PG = sys.argv[1]
os.makedirs(f'{PG}/raw/page/img/fortscreen-1', exist_ok=True)
for v in 'ABC':
    im = Image.open(f'{E24}/raw/pics/F1{v}m.png').convert('RGB')
    im.save(f'{PG}/raw/page/img/fortscreen-1/{v}.jpg', quality=88); im.save(f'{E24}/samples/F1{v}.jpg', quality=86)
p = f'{PG}/raw/page/rounds.json'; r = json.load(open(p)); r = [x for x in r if x['id'] != 'fortscreen-1']
r.append({"id": "fortscreen-1", "name": "Fort screen, round 1: three layouts",
 "pics": [
  {"f": "A", "t": "A: menu row on top, layer tabs at the bottom", "q": "The ten menu links as a row of labelled icon buttons over the fort, under the top bar. The fort's controls in one bar at the bottom centre: the layer tabs (Rooms, Jobs, Toggles, Build, Decorate), an eye (fade the front), a tag (room labels), the zoom slider, New Building."},
  {"f": "B", "t": "B: menu dock at the bottom, layer tabs down the left", "q": "The ten menu links as round medallions in a dock along the bottom. The layer tabs stand in a column on the fort's left edge with the eye, tag and zoom under them; New Building at the fort's top right."},
  {"f": "C", "t": "C: menu bookmarks on the units list, layer tabs on top", "q": "The ten menu links as bookmark ribbons on the units list's left edge. The layer tabs as a pill at the top centre with the eye and tag; New Building at the bottom centre, the zoom slider at the bottom right."}],
 "brief": ["Your key points: the data at the top, links to the menus, the list of goods, the fort's controls (switching layers), the units list. The fort is the accepted T3 zoom of the mixed company (autumn, Week 14, as the paper).",
  "The same content in all three, taken from v5. Top bar: company, week and the next threat, gold, Prestige (tier, free, gauge), Morale, Terror, manpower, Control, captives, then the warnings, End Week and settings. Goods: v5's list, a group per maker building as its icon, colour bands, totals and changes; two groups open; a short good and an out good shown under closed groups. Units: the accepted unit selector, three across, the fact line the room they work in, sorted by workplace. On the rooms: name plates, the output chip, an upgrade badge (Smithy), an idle badge (Training Pit).",
  "Dropped from v5 (mine): the Chibi switch; Front's four steps become one eye button, Labels' three one tag button; the Morale, Terror, Prestige and Stock links (their top-bar blocks and the goods list open them); More.",
  "Checks: every label right on all three, no crosses (sword racks, cell rails and two windows edited out), everyone adult."],
 "ask": ["Which layout? Anything to add, cut or move?"]})
json.dump(r, open(p, 'w'), indent=1, ensure_ascii=False); print(len(r))
