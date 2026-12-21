# E-0606: write the page's "Detail 3: more rooms" tab from the rooms in samples/rooms/ (order and captions here).
# Usage: python3 page-rooms.py   (edits E-0602's page/index.html in place)
import os, re
CAP = [
  ('dormitory', 'Dormitory (T2, morale)', 'T2 timber and plaster, summer. The maid (a dragonkin woman) shakes out a blanket; two mercs rest on their own bedrolls and packs, posed in their own sprites, the bunks left empty (pt 1873). Decorations at the two ends of the walkway: a parrot cage, a porcelain vase; no walker.'),
  ('cells', 'Thrall cells, Prison (T1, captives)', 'T1 basement, timber props and packed earth. Three captives in linen smocks, one a cell; the floor-to-ceiling bars are the room foreground. An orc guard walks the plank walkway with keys; a dragon skull at the right end.'),
  ('museum', 'Museum (T4, prestige)', 'T4 carved pale stone, dark wood and gold, winter. The archaeologist (Prestige: one Job) at his pedestal; velvet rope posts in front, a chandelier above. A wolfman walks behind a gold candelabra; a winged lion statue at the left end.'),
  ('tavern', 'Tavern (T3, morale)', 'T3 grey stone, autumn. The barkeep at her counter end; two mercs at rest, a tankard each, one on his own stool. No walker; a bronze gong at the left end, a stuffed boar at the right.'),
  ('farm', 'Farm (T1, gatherers)', 'T1 logs, spring; the back open to a meadow behind a wattle fence. Three farmers among the crop rows (two thralls, a merc). A crossbowman walks the plank walkway; a sundial at the left end.'),
  ('warehouse', 'Warehouse (T2, no workers)', 'T2 basement. No Job: the worker slot holds only stacked crates and sacks. An orc thrall carries a crate along the walkway behind a treasure chest.'),
  ('gate', 'The Gate (T3)', 'T3 grey stone, autumn; open at the back onto the road, newcomers far down it. A dragonkin newcomer stands in from the back gateway; a merc on the walkway waves to him. A captured enemy banner at the left end, a laurel wreath at the right.'),
  ('torture', 'Torture Chamber (T4, captives)', 'T4 basement, carved stone, dark beams and iron. Three merc torturers at their own work (mercs only: their work is the company\'s Control, no captive in the room, pt 1875): one at his brazier, one with keys and a ledger, one polishing tools at his bench. No walker; a stone gargoyle at the right end.'),
  ('scriptorium', 'Scriptorium (T2, workshop)', 'T2 timber and plaster, summer. Three scribes at their own slanted desks (two mercs, a thrall grinding ink); pages show only wavy lines. A merc reads a scroll on the walkway behind a small lemon tree; a clockwork owl at the right end.'),
  ('trainingpit', 'Training Pit (T1)', 'T1 logs, spring. The merc trainer barks orders; his thrall trainee swings a practice sword at a straw post (the Pit trains thralls and converts captives). A wolfman walks behind an empty suit of black armour; a giant\'s club at the left end.'),
  ('trainingground', 'Training Ground (T3)', 'T3 grey stone, autumn. Two merc trainers and one merc trainee at a straw dummy. No walker; a trophy cup halfway along the walkway, crossed axes at the right end.'),
  ('embassy', 'Embassy (T4)', 'T4 carved pale stone, dark wood and gold, winter. Three envoys at their writing stands (sealing a letter, holding one up, pointing at a globe) under banners of foreign lands. A merc in a red cloak walks the walkway; a velvet throne at the left end, a model ship at the right.'),
  ('thrallmess', 'Thrall Mess (T2, captives)', 'T2 timber and plaster, summer. No Job: three thralls at leisure in their own poses (eating on their own stool, a cup raised, dozing against a sack), off the room\'s benches (pt 1875). An orc thrall carries a pot behind a songbird cage.'),
  ('broker', 'Broker\'s Hall (T3, captives)', 'T3 grey stone, autumn. Three merc handlers (mercs only) training a captive\'s Obedience: one gives an order, one appraises, one counts coin; the captive in a linen smock and cuffs stands eyes down, unhurt. No walker; a bronze hourglass at the left end, a snowy owl at the right.'),
]
here = os.path.dirname(os.path.abspath(__file__))
page = os.path.join(here, '..', 'E-0602-base-screen-concept-art-redone-by-claude-on-the-codex-subscr', 'page', 'index.html')
s = open(page).read()
have = [c for c in CAP if os.path.exists(os.path.join(here, 'samples', 'rooms', c[0] + '.jpg'))]
esc = lambda t: t.replace("\\", "\\\\").replace("'", "\\'")
pics = '\n'.join(f"      {{ f: '{i}', t: '{esc(t)}', q: '{esc(q)}' }}," for i, t, q in have)
tab = f"""  {{
    id: 'detail-3', name: 'Detail 3: more rooms (mixed, T1 to T4)',
    pics: [
{pics}
    ],
    brief: ['The one-room format of Detail 2, more buildings, the tiers varied (pt 1873)', 'Background, worker slot, foregrounds (pt 1871); resting is posed in the merc\\'s own sprite, never on the room\\'s furniture (pt 1873)', 'Walkway decorations vary in kind and place: the ends, the middle, in front of a walker (pt 1873)', 'Only who the game puts in a room: no captive in the Torture Chamber; trainees in the Training Pit; a captive with its Handlers in the Broker\\'s Hall; thralls at leisure in the Thrall Mess (pt 1875)'],
    ask: ['Do these read as one set? Anything to change before the layering sheet?'],
  }},
"""
s = re.sub(r"  \{\n    id: 'detail-3'.*?\n  \},\n", '', s, flags=re.S)
anchor = "];\nconst $ = id"
assert anchor in s
s = s.replace(anchor, tab + anchor, 1)
open(page, 'w').write(s)
print('tab with', len(have), 'rooms')
