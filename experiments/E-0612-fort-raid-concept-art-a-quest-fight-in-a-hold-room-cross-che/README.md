---
id: E-0612
title: Fort raid concept art: a quest fight in a hold room, cross-checked with the fort concept
date: 2026-12-22
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: How does a raid fight look in a hold room, staged by the quest rules and true to the accepted fort concept?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, on the list of concept art that remains (pt 1963): "oh right add quest concept for fight at fort first. pls check the fort concept art to crosscheck." Raids and debt collectors are fought in the hold's own rooms (D-1224); no concept picture shows one. It has to agree with two accepted sets:
- **the quest staging** (presentation.md, pts 1918-1959): three mercs left facing right, foes right facing left, one attack at a time, effects laid over unchanged sprites, statuses as overlays and markers, big figures;
- **the fort concept** (concept-art.md section 2; scene-art.md, the layers): the room image, the room foreground, the facade, the walkway, the decorations and the rail; every foreground layer stays during a fight (pt 1836). *Claude's reading, not ruled:* the fighters stand on the walkway, in front of the room foreground and behind the rail.

**The open question is the size.** In the accepted Smithy (detail 9; Haiku read on a 5% grid), people stand about 35-40% of the frame: feet on the walkway at about 81%, heads at 40-49%, the balustrade 81-89%. The quest fights pin bigger figures: feet at 90%, the lead's head at 32% (pt 1932, "make them bigger"). So two framings are drawn to compare: **F1** the whole bay as the fort shows it, the fighters at the fort's size; **F2** the camera closer, the fighters at the quest size, the room cropped round them.

## Setup

- `make-f1.py` writes `prompts/F1.txt` and `F2.txt` from the E-0607 finals' wording (Q36, the woods melee).
- **The room:** the Smithy at T3 built from its layers, `docs/img/concept-art/hold/detail-9-smithy-layers-stacked-mixed-T3.jpg`, attached as the third picture (`raw/ref-smithy-T3.jpg`). Its workers and walker are left out (*Claude's*: the room empties for the fight). The palm and the spear rack (player decorations) are moved to the walkway's two ends, clear of the fighters.
- **The squad:** the mixed company's mercs. The Smithy's own dragonkin smith (red, the attacker with a smith's war hammer) and its walker, the swordswoman, both from the accepted picture; a new Northern spearman, guarded (one status).
- **The raiders:** the Bandits (D-1127: raids fight Bandits, debt collectors Soldiers), the woods' three builds.
- **Pipeline:** `draw.sh` on the Codex subscription (E-0607's), with the sheets `raw/ref-03G.png` and `raw/ref-04G.png`. Two zero-context Opus prompt readers before the draw; Haiku reads after it (age figure by figure, crosses, text, facing, sizes on a 5% grid, and the room against the fort picture).

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
