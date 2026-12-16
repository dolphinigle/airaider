# the new concept into E-0354's spec (the stock set's source: server/unitart.ts setLook); the old row kept beside this file
import json, os
H = os.path.dirname(os.path.abspath(__file__)); F = H + '/../E-0354-unit-art-table-v4-the-four-human-races-replace-the-human-row/specs/westerner-man.json'
raw = open(F, encoding='utf8').read(); d = json.loads(raw); old = d['intimidation']
if 'drill sergeant' in old['name']: json.dump(old, open(H + '/old-spec.json', 'w'), indent=1, ensure_ascii=False)
d['intimidation'] = {
 '_sheet': {'skill': 'Intimidation', 'class': 'Work', 'body': 'athletic', 'archetype_family': 'charming rogue', 'twist': 'a debt collector so polite that people pay before he asks twice', 'clothing_family': 'courtly', 'clothing_subtype': 'loosened', 'furry': 'none', 'work': 'intimidation', 'heritage': 'european', 'skin': 'fair', 'look': 'a European face: swept-back chestnut hair with one loose lock, half-lidded green eyes, sharp cheekbones, a clean jaw, fair skin', 'body_note': 'fair-skinned bare chest and abs', 'dress': 'western', 'bulge': 'none'},
 'name': 'European silk-voiced debt collector', 'race': 'westerner', 'gender': 'man', 'skill': 'Intimidation', 'furry': False,
 'body': 'a tall athletic build: broad shoulders, a defined chest, cut abs, a narrow waist, strong forearms and long legs, fair skin',
 'face': 'a European face: a straight nose, sharp cheekbones, half-lidded green eyes under dark brows, swept-back chestnut hair with one loose lock over the forehead, a clean strong jaw, fair skin, a handsome mature face',
 'details': 'gold signet rings on both hands, a thin gold chain at his collarbone',
 'clothes': 'a black silk shirt open to the waist over his bare chest and abs, its sleeves rolled to the elbows, a fitted burgundy brocade waistcoat hanging open, close-fitting charcoal trousers with a gold-buckled belt, tall polished black boots',
 'gear': 'a black walking stick with a heavy silver wolf-head knob',
 'colors': [['burgundy', '#7a1f2e'], ['jet black', '#16141a'], ['warm gold', '#c9a24a']],
 'persona': 'Charming debt collector', 'personality': 'calm, amused, courteous; never raises his voice and never needs to',
 'expression': 'a slow, knowing half-smile with cold eyes', 'height_cm': 184,
 'faces': {'neutral': 'a cool, half-lidded look with a faint smile', 'happy': 'a warm, crooked grin', 'serious': 'the smile gone, a cold level stare', 'shocked': 'both brows up, the lips parted, caught off guard'},
 'poses': {
  'splash': 'leaning back against the edge of a heavy desk in a dark panelled counting room, ankles crossed, the walking stick held across his thighs in both hands, his head tilted, looking straight at the viewer with a slow knowing half-smile',
  'idle': 'standing relaxed with his weight on one leg, the walking stick planted before him under his right hand, the other hand on his hip, a faint smile to the right',
  'windup': 'one foot forward, the walking stick swung back over his right shoulder in both hands, the silver knob high behind his head, eyes cold',
  'attack': 'a hard level swing to the right on a long forward step, the walking stick at full reach, the silver knob leading',
  'hurt': 'bent at the waist and stepping back, one arm across his ribs, the walking stick braced on the ground, teeth set, the shirt and waistcoat torn open off one shoulder',
  'victory': 'standing tall, the walking stick resting on his shoulder, the other hand sweeping the loose lock back, a satisfied grin',
  'serious': 'leaning forward with both hands stacked on the knob of the planted walking stick, chin low, a cold level stare to the right',
  'leisure': 'standing easy with the walking stick tucked under one arm, flipping a gold coin off his thumb, watching it with a lazy smile',
  'rest': {'pose': 'sitting on the ground with one knee up, the walking stick laid across his lap, one arm on the raised knee', 'a': 'the eyes closed, the chin on his chest', 'b': 'one eye open, a small smile'},
  'work': {'trade': 'Intimidation', 'pose': 'standing close and leaning in, tapping the silver knob of the walking stick into his open palm, smiling without warmth', 'a': 'the knob lifted at chest height, the palm open', 'b': 'the knob resting in the closed palm, the head tilted'}},
 '_kit': ['walking stick']}
open(F, 'w', encoding='utf8').write(json.dumps(d, ensure_ascii=False, indent=1) + ('\n' if raw.endswith('\n') else ''))
