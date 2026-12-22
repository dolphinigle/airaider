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

**Round 1 (pt 1963).** Two readers before the draw. Their fixes were all taken: the walkway, floor and rail lines; one size source (no "as big as the people"); the brute a head taller and no more; the archer's adult cues; spacing; the mercs in three-quarter view; and every likely cross (window, rack, sword guard, spear lugs, tongs, shield emblem, marker). Drawn first try, 83-96 s each, 1672 × 941.
- **F1, the whole room** (samples/F1d.jpg). Haiku 7/10. True to the Smithy (forge, tool wall, window, stair, arch, walkway, balustrade, palm). Everyone is on the walkway and no one is in the room. Figures are about 34% of the frame (feet 80%, heads 41-49%), the size of the fort's own people. The fight reads small.
- **F2, closer** (samples/F2d.jpg). Haiku 8/10. The arch is cropped off and the piers show. Figures are about 40% (feet 84%, heads 36-45%), short of the 54% asked.
- **F3** (samples/F3.jpg; size lines pushed as E-0607's PIN2 did) came out no bigger, about 40-47%, so it is dropped. Against this room the model holds the figures near 40% of the frame.
- **The quench trough** (the room's foreground) dropped out of every draw, and in F1 the anvil and bellows too.
- **The balustrade** covers nothing: the feet stand on the walkway just above its top. This is the same as the accepted fort's walker.
- **Fixes, each an edit merged back by mask in a feathered box** (`softbox.py`):
  - The swordswoman's sword kept a curved crossguard after an edit asking for a disc guard (F1b/F2b; F2 also had a second sword at her hip). Swapping the object worked: a hand axe, and a pouch for the hip sword (F1c/F2c).
  - The tongs' pivots read as X shapes, and the hit burst had rays. Fixed by straight pokers and a round soft burst (F1d/F2d).
- **Haiku on the finals:** no cross, no text, no seam; all six figures adult.
- **On the page:** tab "A fight at the fort" on the [Quest concept art](https://claude.ai/artifact/5Wi1xdTFkGcrPEXomZgMrp) page, after the fort reference.

## Verdict

Waiting on the designer: which framing, and whether the fighters stand on the walkway.

## Next

Optional. The follow-up it suggests.
