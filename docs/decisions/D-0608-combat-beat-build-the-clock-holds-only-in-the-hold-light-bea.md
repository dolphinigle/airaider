---
id: D-0608
title: Combat beat build: the clock holds only in the hold, light beats stay undimmed, the impact set
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0592 (designer) makes every fight action a held beat after Darkest Dungeon and leaves the details to Claude, with a budget of about +60% watching time at 1x. The designer added the same day: "in general for combat feedback: the attacks doesnt feel impactul enoguh. should learn from darkest dungeon." Holding the fight clock for a whole beat (wind-up, strike, hold, release, about 0.66 s for a normal hit) would add about +100% at roughly 1.6 actions a second.

## Decision

How the stage builds D-0592 (`v5/src/web/screens/Run.tsx`, the constants at its top):

- **The fight clock stands still only during the hold** (and during a dialogue line), not during the wind-up, strike or release. Every beat is still played out in full before the next event, so actions never overlap: the fight clock runs on through the wind-up, strike and release, and the next event plays as soon as the beat ends if its second has already passed.
- **Phases at 1x:** wind-up 90 ms (the wind-up frame, a 6 px lean back), strike 90 ms (Melee, no-skill mercs and foes dash 55% of the way; Ranged and Spirit loose the bolt; Magic's wave starts with the wind-up so it peaks as the hits land and clears 80 ms into the hold), hold 120 / 320 / 600 ms (light / normal / heavy; dodge 200, help alone 200, counter 180), release 160 ms. All of them go through `anim()`, so 2x and 4x shorten them.
- **A light beat (120 ms) does not dim or push in.** That short a dim reads as a flicker. Help alone does not dim either (D-0592).
- **Impact, judged from stepped frame-by-frame films:** the target is knocked back 22 px (34 on a heavy hit) in 50 ms, then drifts 6 px more; the whole sprite goes white for 70 ms, then a red tint fades out through the hold; the number punches in (scale 1.6 to 1 in 120 ms) at a larger size (normal 1.7rem, heavy or kill 2.3rem, crit 2.6rem) with a solid dark outline so it reads on the red tint, and it stays through the hold; a kill always shows the big number; the dash leaves two faint afterimages (drop-shadow copies) that fade as it arrives; a heavy hit shakes the scene 6 px for 180 ms and darkens the stage's edges briefly (a vignette). The dim (55%) and push-in (1.04, heavy 1.08, origin on the ground line between the pair) are in `styles.css`.
- Reduced motion keeps the holds, poses and dim, and drops the push-in, shake, vignette, drift and afterimages.

Watching time at 1x, the same seeded fights before and after (identical fight seconds and action counts):

| Fight | Actions | Fight s | Before s | After s | Change |
|---|---|---|---|---|---|
| stage3 save, poster 1, fight 1 | 22 | 13 | 13.0 | 21.9 | +69% |
| stage3 save, poster 1, fight 2 | 23 | 14 | 14.6 | 22.2 | +52% |
| stage3 save, poster 1, fight 3 | 27 | 19 | 19.6 | 29.4 | +50% |
| seed 7, poster 1, fight 1 | 22 | 17 | 17.4 | 24.5 | +41% |
| seed 7, poster 1, fight 2 | 15 | 13 | 13.0 | 18.1 | +39% |
| seed 7, poster 1, fight 3 | 18 | 17 | 17.5 | 24.9 | +42% |
| **All six** | 127 | 93 | 95.1 | 141.0 | **+48%** |

That is inside the +60% budget, so the normal hold stays at 320 ms.

## Consequences

- Fight seconds no longer match wall seconds at 1x. `docs/design/combat.md` says so.
- Play tunes the beat through the named constants at the top of `Run.tsx`.
