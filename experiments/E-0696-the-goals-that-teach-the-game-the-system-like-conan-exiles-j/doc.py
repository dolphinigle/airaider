# python3 doc.py: writes docs/design/goals.md, the accepted design page, from paths.py. Change paths.py, never the page.
from paths import *
P={p[0]:p for p in PATHS}; top=40+PAY*len(PATHS)
o=[f'''# The goals that teach the game (the core document)

> Written by `experiments/E-0696-*/doc.py` from its `paths.py`: change that file and run it again, never this page.

**Status: ACCEPTED (2026-12-27, D-1103 point 3058; the designer: "it looks fine now").** For v6, Early Access (FT-132). **The words are accepted too (point 3088, E-0701).** The menu is called "Goals" (3077). How it looks: [concept-art.md](concept-art.md); to click: https://claude.ai/artifact/5d5bYCfiw9egtYtvByG2Fv. They stand in place of a tutorial, and pay points for making your own character; the 107 achievements are a list of their own (3723).

## The rules

Numbers are points of D-1103; without one, the rule is Claude's, accepted with the rest.

- **A tutorial first, achievements second; never tedious** (3013). Every step teaches something needed to play. No counting chores, no repeating.
- **No step forces a way to play** (3013): "any Prestige building", never which. A building is named only when no other does the job.
- **No step is done by itself** (3026), like serving a need. **No step needs a building or an upgrade that no step told the player to get** (3044, 3051); `needs.py` checks it.
- **Unlocked is not appearing** (3017). Unlocked: it stands in the menu. A path is unlocked once its building can be built (`OPENS`, by Prestige) and the path before it is done (4435). Appears: the game opens the card by itself, once, unless the path is completed.
- **"The first quest" is active when a game starts; up to five goals are active** at the top right with their steps (3014). A card that appears becomes active if there is room; the player can put any goal there or take it away. **A card comes at its moment** (4435, 4437); where several are due, they open one after the other in the same week (4748).
- **Every step counts at any time, also before its path opens, and stays done in every later company** (2987). The deeds are tallied from week 1 and kept outside the saves.
- **Every path pays the same** (2998): {PAY} points for making your own character, once. A company starts with 40, so any 20 paths reach the target of 100, and all {len(PATHS)} reach {top}.
- **Hard** is only a mark. Some paths are done in any order, others in the order written (3001).
- **The paths never lock the game:** everything can be built and done without them.
- **A menu of its own, "Goals"** (3077): the open goals as cards, scrolling, and the player's list of up to five at the side; a finished goal is gone from it (3074).
- **One card for a goal everywhere**, the same when it opens by itself, from the fort and from the menu (3069). A green arrow on each step leads to the right place.
- **The words** (3077, 3082, 3085): at the top one plain line on what the thing is or does, none where the name and the steps say it; every step makes sense out of context; an explanation under a step only where it leaves open what to do. The lines in italics under a subject here are for whoever works on this and are not shown in the game.
- **Every goal has its own woodcut** (3088): E-0701 `goal-pictures.py`.
''']
for k,name,text in FAM:
    o.append(f'## {name}\n\n*{text}* **Unlocked:** {UNLOCK[k][0].lower()+UNLOCK[k][1:]}.\n')
    for i,n,by,hard,order,steps in PATHS:
        if i[0]!=k: continue
        after='unlocked '+APPEAR[i][0].lower()+APPEAR[i][1:] if i in EVENT else ', '.join([f'from {OPENS.get(i)} Prestige']*(OPENS.get(i,0)>0)+['after '+' and '.join(P[b][1] for b in by.split())]*(by!='')) or 'open from the start'
        o.append(f"**{n}**"+(' (hard)' if hard else '')+f": {after}; {'in order' if order else 'any order'}."+(f' Appears: {APPEAR[i][0].lower()+APPEAR[i][1:]}.' if i in APPEAR else '')+(f'\n"{TOP[i]}"' if TOP[i] else ''))
        o+=[('1.' if order else '-')+f' {s}'+(f'. *{t}*' if t else '') for s,t in steps]+['']
o.append('## Not taught by a goal\n')
o+=[f'- **{a}:** {b}' for a,b in REST]
open('../../docs/design/goals.md','w').write('\n'.join(o).rstrip('\n')+'\n')
