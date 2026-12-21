# E-0606: write the page's "Detail 6: work sprites" tab (samples/W*.jpg). Usage: python3 page-sprites.py (edits E-0602's page/index.html in place)
import os, re
here = os.path.dirname(os.path.abspath(__file__))
page = os.path.join(here, '..', 'E-0602-base-screen-concept-art-redone-by-claude-on-the-codex-subscr', 'page', 'index.html')
SHEETS = [
  ('W1', 'Six workers, Work A and Work B', "Six workers of the mixed company, each in the two frames of their looping work pose, the building's props inside their own sprite (pt 1835, D-1276). Top: a dragonkin merc smith at his anvil; a thrall cook at her pot; an elf merc scribe seated at her desk (pt 1847's 'sitting on a table working'). Bottom: a thrall apothecary at his mortar; a wolfkin merc farmer hoeing; an orc thrall labourer with a crate. Thralls by their iron cuffs and worn clothes. Haiku: no text or effects, the props stay put, every figure adult; the labourer's frame A holds the crate at her waist (asked: crouched to lift it), the scribe's frame A holds the quill up (asked: dipping it)."),
  ('W3', 'The five in their rooms, with the layers', "The five workers of W1 placed in their own rooms (pt 1888; the labourer left out: a crate shows no workplace), six bays of the mixed company's T3 fort like Detail 1: Smithy, Kitchen, Scriptorium over Apothecary, Farm and a Warehouse with no worker. Back to front: room image, the worker with their props (frame A), room foreground (a coal scuttle, onions and herbs hanging, a wheat sheaf), the stair, the walkway with an orc and a swordswoman walking, decorations (a palm, an armour stand), and the rail, which stands on the walkway's front edge below the room floors (the designer: the rail covers only the corridor). Haiku: seven people as asked, all adult; the rail about ankle high, over the walkers' feet only, covering no room, worker or prop; the workers look built into the rooms, 7/10; the smith and the apothecary come out larger than the rest; the armour stand may stand in the Farm rather than on the walkway."),
  ('W4', 'Three more: Athletics, Intimidation, Negotiation', "The designer (pt 1890): hauling shows no job; replace it, and add an Intimidation merc, an Athletics thrall and a Negotiation worker. Each at a workplace of their skill's building: the orc thrall splitting logs at a chopping stump (Work Yard); a catfolk merc torturer heating a poker at her brazier (Torture Chamber, no captive, pt 1875); a thrall barkeep pouring ale at his counter (Tavern). First frame above, second below. Haiku: no text or effects, the stump, brazier and barrel stay put, all adult; 6/10."),
  ('W5', 'All eight in their rooms', "W3 grown to eight bays with the three new workers: Smithy, Kitchen, Scriptorium, Tavern over Apothecary, Farm, Work Yard, Torture Chamber, each worker in their first frame's pose with their props, and the layers in the ruled order; the walkway a step below the room floors so the rail stays under every room. Haiku: ten people as asked, all adult; the rail under every room's floor line, covering no room, worker or prop; 6/10. Misses: the palm and the armour stand landed inside the Scriptorium and the Farm instead of on the walkway; the lower storey's workers stand taller than the upper's; the swordswoman walker is large and reads pasted over the rail."),
  ('W6m', 'Chained thralls, the punisher, the envoy', "The designer (pt 1892): Intimidation punishes a silhouette of a muscular man; Negotiation works in the Embassy; working thralls have their ankles chained to the workplace. Four thralls with an iron shackle on the ankle chained to their prop's foot (the cook's pot stand, the apothecary's table, the woodcutter's stump, the envoy's treaty stand); the merc punisher lashing a flat grey silhouette of a kneeling muscular man tied to a plain post (no face, no detail, no blood). First frame above, second below. Haiku: chains as asked, no text or crosses; the punisher first came out with an ankle cuff and a young-looking face, so her column was redrawn (older, harder face, bare ankles) and pasted back; then clearly adult, no shackle."),
  ('W8', 'All eight in their rooms, chained thralls', "W5 again with the Embassy in place of the Tavern and the workers from W1 and W6m. Haiku: ten people and the silhouette, all adult; the four thralls chained to their workplaces, the mercs free; the punisher over the flat grey silhouette, no blood; workers and walkers now one height across both storeys; the rail covers no room, worker or prop; 7/10. Miss again: the palm and the armour stand stand inside the Scriptorium and the Farm, not on the walkway."),
]
esc = lambda t: t.replace("\\", "\\\\").replace("'", "\\'")
s = open(page).read()
pics = '\n'.join(f"      {{ f: '{i}', t: '{esc(t)}', q: '{esc(q)}' }}," for i, t, q in SHEETS)
tab = f"""  {{
    id: 'detail-6', name: 'Detail 6: work sprites (mixed)',
    pics: [
{pics}
    ],
    brief: ['The work sprites before the layering sheet (pt 1887)', 'Each worker loops their own work pose with their station inside the sprite (pt 1835); mid-job in the trade\\'s building, its props at full size (D-1276)', 'Claude\\'s: six buildings, three mercs and three thralls, one seated'],
    ask: ['W8: the punisher at her silhouette, the envoy at the Embassy, the thralls chained by the ankle: right?', 'Next: three workers in one room (rooms are drawn for three, pt 1835), or back to the layering sheet?'],
  }},
"""
anchor = "];\nconst $ = id"
s = re.sub(r"  \{\n    id: 'detail-6'.*?\n  \},\n", '', s, flags=re.S)
assert anchor in s
s = s.replace(anchor, tab + anchor, 1)
open(page, 'w').write(s)
print('detail-6 tab with', len(SHEETS))
