---
id: D-1152
title: A melee lunge only closes distance; a unit never slides back before it attacks
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: claude        # a UI bug fix: no rule or number moves
supersedes: []
amends: [D-1115]
superseded-by:
evidence: []
sources: []
---

## Context

The designer, playing (D-1103 point 633): "why do most units slide back before attacking? it looks kinda weird." / "fix it", then "the one that slides back seems to be just melee units?"

The stage's contact and cleave beats (`v5/src/web/stage/beat.ts` planBeat) set the lunge `L = want - have`: the target's front edge (plus 4% of its width) minus where the attacker's weapon end sits in its attack frame with no lunge. The wind-up eases the unit to 0.2 L, the hit to L. The attack frames are wide (the 1280 px attack cell, the reach running forward), so for a unit that already stands close, the front-row merc and the front foe, the tip already passes the target and L came out negative. The lunge then ran backward: the unit slid back through its wind-up and stepped back again on the hit.

Measured in a headless stage page (port 5198, no AI) by the drawn foot x (the frame's foot span from its alpha, placed as the actor draws it) relative to idle, across six mercs (two-handed graceful and heavy, weapon and shield, nature, crossbow, crafting) and three foe types (cultists, beasts, skeletons), slots 0-3:
- melee merc in slot 0: L from -66 to -35 world px. The feet slid back 7-13 px over the wind-up, then to -16 to -34 on the hit.
- the front foe (slot 0) attacking the front merc: L from -50 to -25, so a slide of 5-13 px back, then -31 to -47.
- ranged and cast beats (L = 0): no movement through the wind-up (the control).
- the frames themselves: the cut anchors each cell's torso (cut-unit-v3.py). The median foot-centre change from idle to wind-up is 0.00 of the figure's height across all 1,162 sheets, so the frame swap is not the slide.

## Decision

The lunge only closes distance: `L = f * max(0, f * (want - have))`. A unit whose attack frame already reaches the target strikes from where it stands. Its feet stay put from idle through the wind-up, and units further back still lunge forward as before.

## Consequences

After the fix, the same probe plus a second set (draconic, two-handed graceful and unorthodox magic mercs against cultists, bandits and demons) gives 0 of 189 beats with a backward lunge or wind-up slide. A close unit's weapon may overlap the target a little more on the hit. The swap from idle to wind-up can still move the feet a few px (up to about 16 world px, mostly forward), because the cut anchors the torso and not the feet. That is a pose change, not a slide.
