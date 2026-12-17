---
id: D-0588
title: "Unit art: the bulge hints the size through the cloth (the men's busty), never draws a shape"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0835      # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0211, E-0213]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0586 allowed "a subtle bulge" and the E-0208 table wrote "a subtle bulge at the crotch" on the men's rows. In E-0211 run t2 the catkin raider's thin red breechclout still drew a round shape; the orc smith's loose work trousers showed it the way the designer wants. E-0213 tested four rewordings of the raider's breechclout (direct splash calls, $0.07): a flap with no fullness word hangs flat (A, B); "the top of its front flap pushed out round and full, the heavy cloth smooth over it and falling in soft folds below" hints the fullness with no shape (C).

## Decision

The bulge is the men's equivalent of a big bust. The designer, 2026-11-14:

- "redo the raider splash, the bulge still shaped like a ball. bulge should just means his undereware/thong etc is 'full', not 'shaped'. pls fix the POSER not the prompt."
- "like the orc's bulge is great, thats the kind we want"
- "it should hint that the inside is big. it shouldnt lewdly 'draw' it"
- "its basically the equivalent for 'boob size' but for men"

So the spec's `clothes` line puts the fullness on heavy, loose or stiff cloth that fills out at the front in its own folds (loose trousers full at the front; a heavy breechclout's front flap pushed out round and full); tight or thin cloth carries a flap or panel over the front. The image prompt template (E-0206 `prompt-final.mjs`) is unchanged: the pose writer fixes it.

## Consequences

E-0206 `pose-writer-rules.md` (the art rules) carries the rule and the measured wordings. E-0213's spec writers rewrite each man's bulge phrase under it and `spec-check.mjs` flags a fullness word on tight or thin cloth.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
