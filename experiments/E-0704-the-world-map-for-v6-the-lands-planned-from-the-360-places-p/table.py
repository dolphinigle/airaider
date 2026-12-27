"""raw/plan/table.md: every place with its concept, its land, where it stands and what is drawn, for readers."""
import json, glob
from areas import *
L = json.load(open(glob.glob('../E-0676*/locations.json')[0])); o = []
for k in KING:
    o.append(f"\n# {k}")
    for l in LANDS:
        if l['owner'] == k: o.append(f"\n## {NAME[l['key']]} ({l['biome']}): {l['words']}"); o += [f"{p} | {L[p]['name']} | {L[p]['enemy']} | CONCEPT: {L[p]['concept']} | STANDS: {SITE[p]} | DRAWN: {LOOK[p]}" for p in l['places']]
    s = [p for p, w in SEA_OWNER.items() if w == k]
    if s: o.append("\n## in the sea"); o += [f"{p} | {L[p]['name']} | {L[p]['enemy']} | CONCEPT: {L[p]['concept']} | STANDS: sea | DRAWN: {LOOK[p]}" for p in s]
open('raw/plan/table.md', 'w').write('\n'.join(o)); print(len('\n'.join(o)) // 1000, 'KB')
