# E-0606: write the page's "Detail 4: layering" tab (samples/L1.jpg and the stacked Smithy). Usage: python3 page-layers.py (edits E-0602's page/index.html in place)
import os, re
here = os.path.dirname(os.path.abspath(__file__))
page = os.path.join(here, '..', 'E-0602-base-screen-concept-art-redone-by-claude-on-the-codex-subscr', 'page', 'index.html')
s = open(page).read()
tab = """  {
    id: 'detail-4', name: 'Detail 4: layering (mixed, T3)',
    pics: [
      { f: 'L1', t: 'The Smithy taken apart', q: 'The accepted one-room Smithy (Detail 2) pulled apart into its eight layers, back (left) to front (right): ROOM, the room picture with its fixed furniture; WORKERS, each with his station inside his own sprite (bellows, anvil, grindstone; pt 1835); ROOM FOREGROUND, the loose pieces low at the floor\\'s front and hung from the ceiling; FACADE, the tier\\'s stone arch and piers (shared by every building at that tier, pt 1846); WALKWAY, with the walker on it; RAIL, the boot-high balustrade over the walker\\'s feet; DECORATIONS, the player\\'s placed pieces (data/decor.ts); STAIRS, a foreground flight, hidden by the Front setting (pt 1856). Not on this sheet: the land behind (three parallax layers, the sky in code, pt 1852). Corrected after (pts 1879, 1880): the stairs go behind the walkway and walkers, between the room foreground and the walkway, and the rail is the front layer, in front of the decorations; this sheet has the old order.' },
      { f: 'stacked', t: 'Stacked: the Smithy as it plays', q: 'The same pieces stacked back together: Detail 2 as accepted (pts 1871, 1872). It has no stair in front; a stair flight would stand in front of everything here.' },
    ],
    brief: ['Mixed company, T3, one at a time (pt 1868)', 'Layers back to front from scene-art.md: room, workers, room foreground, walkway with walkers, rail, decorations, stairs', 'Claude\\'s, to confirm: the facade (arch and piers) as its own layer between the room foreground and the walkway'],
    ask: ['Does the sheet show how a room is built? Is the facade right as its own layer, between the room and the walkway?', 'Next, once this is right: the work sprites'],
  },
"""
s = re.sub(r"  \{\n    id: 'detail-4'.*?\n  \},\n", '', s, flags=re.S)
anchor = "];\nconst $ = id"
assert anchor in s
s = s.replace(anchor, tab + anchor, 1)
open(page, 'w').write(s)
print('detail-4 tab written')

# Detail 5: one full-size concept per layer (pt 1878), one at a time; LAYERS grows as each is drawn.
LAYERS = [
  ('L2', 'Room image', "The room image alone: the Smithy's own fixed build and furniture, the backdrop every other layer stacks on (pt 1878: richly detailed). Left to right: the forge with hood, chimney, pokers and coal; a board tool wall (tongs, hammers, files, punches, horseshoes, hinges, wire); a round-topped window over a narrow workbench with a vise, blade blanks above; a stone trough with shelves of crocks and tins. The open floor fills the bottom quarter to the edge: there the workers stand, and the walkway covers its front. No people, stations, loose pieces, arch or walkway: those are the later layers."),
  ('L3', 'With particles: every item named', "The room image redrawn with its particle effects painted in (pt 1881), from a prompt that names every item and every effect (L2's brief plus: sparks off the coals, embers up the chimney, smoke curling out of the hood, a heat shimmer, dust motes in the window's light, steam off the trough). 685 words. Blind read by Haiku: 8/10, the same room as L2, the smoke, steam and sunbeam read; the sparks faint. A knife rack came on the right wall."),
  ('L4', 'With particles: left to the model', "The same, from a lean prompt (pt 1881): the room's look and its effects left to the model ('a beautiful, richly detailed smithy that looks great'); only the layer's limits kept (no people, stations, arch, walkway, nothing on the open floor). 239 words. Blind read by Haiku: 6/10, a different and plainer room, thin embers and no smoke; it broke three layer limits: a lantern hanging from a beam, a post framing the right edge, swords with crossguards on the wall."),
]
s = open(page).read()
esc = lambda t: t.replace("\\", "\\\\").replace("'", "\\'")
pics = '\n'.join(f"      {{ f: '{i}', t: '{esc(t)}', q: '{esc(q)}' }}," for i, t, q in LAYERS)
tab5 = f"""  {{
    id: 'detail-5', name: 'Detail 5: each layer (mixed, T3)',
    pics: [
{pics}
    ],
    brief: ['A full-size concept of each layer of the Smithy, one at a time (pt 1878)', 'Back to front: room image, workers, room foreground, stairs, walkway with walkers, decorations, rail (pts 1879, 1880); the facade between room foreground and walkway is Claude\\'s reading'],
    ask: ['Particles: which reads better, the named or the lean version?', 'Next: the room foreground, then the facade'],
  }},
"""
s = re.sub(r"  \{\n    id: 'detail-5'.*?\n  \},\n", '', s, flags=re.S)
s = s.replace(anchor, tab5 + anchor, 1)
open(page, 'w').write(s)
print('detail-5 tab with', len(LAYERS))
