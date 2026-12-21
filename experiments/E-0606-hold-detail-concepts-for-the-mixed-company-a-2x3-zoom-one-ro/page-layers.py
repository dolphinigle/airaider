# E-0606: write the page's "Detail 4: layering" tab (samples/L1.jpg and the stacked Smithy). Usage: python3 page-layers.py (edits E-0602's page/index.html in place)
import os, re
here = os.path.dirname(os.path.abspath(__file__))
page = os.path.join(here, '..', 'E-0602-base-screen-concept-art-redone-by-claude-on-the-codex-subscr', 'page', 'index.html')
s = open(page).read()
tab = """  {
    id: 'detail-4', name: 'Detail 4: layering (mixed, T3)',
    pics: [
      { f: 'L1', t: 'The Smithy taken apart', q: 'The accepted one-room Smithy (Detail 2) pulled apart into its eight layers, back (left) to front (right): ROOM, the room picture with its fixed furniture; WORKERS, each with his station inside his own sprite (bellows, anvil, grindstone; pt 1835); ROOM FOREGROUND, the loose pieces low at the floor\\'s front and hung from the ceiling; FACADE, the tier\\'s stone arch and piers (shared by every building at that tier, pt 1846); WALKWAY, with the walker on it; RAIL, the boot-high balustrade over the walker\\'s feet; DECORATIONS, the player\\'s placed pieces (data/decor.ts); STAIRS, a foreground flight, hidden by the Front setting (pt 1856). Not on this sheet: the land behind (three parallax layers, the sky in code, pt 1852).' },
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
