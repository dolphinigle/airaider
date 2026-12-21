# E-0606: write the page's "Detail 6: work sprites" tab (samples/W*.jpg). Usage: python3 page-sprites.py (edits E-0602's page/index.html in place)
import os, re
here = os.path.dirname(os.path.abspath(__file__))
page = os.path.join(here, '..', 'E-0602-base-screen-concept-art-redone-by-claude-on-the-codex-subscr', 'page', 'index.html')
SHEETS = [
  ('W1', 'Six workers, Work A and Work B', "Six workers of the mixed company, each in the two frames of their looping work pose, the building's props inside their own sprite (pt 1835, D-1276). Top: a dragonkin merc smith at his anvil; a thrall cook at her pot; an elf merc scribe seated at her desk (pt 1847's 'sitting on a table working'). Bottom: a thrall apothecary at his mortar; a wolfkin merc farmer hoeing; an orc thrall labourer with a crate. Thralls by their iron cuffs and worn clothes. Haiku: no text or effects, the props stay put, every figure adult; the labourer's frame A holds the crate at her waist (asked: crouched to lift it), the scribe's frame A holds the quill up (asked: dipping it)."),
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
    ask: ['Is this how a work sprite should look: props this big, inside the sprite?', 'Next: these workers placed in their rooms, or more trades?'],
  }},
"""
anchor = "];\nconst $ = id"
s = re.sub(r"  \{\n    id: 'detail-6'.*?\n  \},\n", '', s, flags=re.S)
assert anchor in s
s = s.replace(anchor, tab + anchor, 1)
open(page, 'w').write(s)
print('detail-6 tab with', len(SHEETS))
