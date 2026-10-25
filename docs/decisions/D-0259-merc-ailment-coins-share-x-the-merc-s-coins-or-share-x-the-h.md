---
id: D-0259
title: "Merc ailment coins: share x the merc's coins, or share x the hit's power x the merc's coins"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0255 says an ailment flips round(its share × the merc's coins) and, as a consequence, that "average output is unchanged". Both can't hold. The ailment shares in the data were set as shares of **the hit** (share × power × heads), so a stack on a weak hit now gets about 1 ÷ power more on average. Stacks already sized on a full flip (no-hit cards, Regen, `of: 'flip100'`) are unchanged.

Built as D-0255 is written (v4, uncommitted 2026-10-26). Examples at 13 coins, 50% heads (review bench): Strong Burn (share 1.0 on a 27% hit) about ×2.9 (CLI: "🪙4 Fire · Burn 🪙19×3" at Lv 6), Strong Chill ×2.5, Poison Flask ×1.7, Fireball / Chilling Gust / Chill All Foes / Close Fire Sweep ×1.6–2.0; mean over the 40 merc stacks ×1.23. Bench: hallway L5 rounds per fight 4.6 → 4.1, room L5 6.1 → 4.6, boss L8 6.3 → 5.7; win rates within noise (n = 60). A stack also no longer follows the hit's Stealth power (Bleeding Ambush) or a multi-hit card's summed hits.

## Decision

**The designer chose (a)**, 2026-10-26: a stack riding a hit flips round(its share × the hit's power × the merc's coins), all the hit's hits together (a multi-hit card counts each). Averages return to before D-0255; each ailment is still its own flip, 1 coin = 1 potency, at least 1.

The options were:

- **(a) Keep the averages:** a stack riding a hit flips round(its share × the hit's power × the merc's coins). Strong Burn at 13 coins flips round(1.0 × 0.27 × 13) = 4. D-0255's consequence holds; no data change.
- **(b) Keep share × coins as written:** re-price the hit-based shares once (multiply each by its card's power) so averages return. A data change, so it needs a ruling past D-0221's frozen budget.
- **(c) Keep as built:** status cards get stronger (Strong Burn about ×3); D-0255's consequence line is wrong and gets amended.

## Consequences

- (a) and (b) give about the same numbers; (a) changes one engine line, (b) changes the data and the shown shares.
- design/statuses.md follows the pick.
