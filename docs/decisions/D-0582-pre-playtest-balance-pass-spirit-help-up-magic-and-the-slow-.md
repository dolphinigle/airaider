---
id: D-0582
title: Pre-playtest balance pass: Spirit help up, Magic and the slow solo moves up, foe hits re-tuned
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0207]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The combat overhaul and the faster pace (D-0556, D-0575) are merged and not yet played by the designer. The designer, 2026-11-13, verbatim:

> compacted. realign yourself. then do a bit more balancing. then ill playtest.

What E-0207 left open (its "tuning step" and solo tables), in the order a first playtest meets it:

- **The founder alone, weeks 1 to 8.** A merc alone with a slow move reaches the clock often: Staggering Blast 27 to 41% (won 74 to 83%), Withering Blast 19 to 26% (81 to 89%), Guarded Strike 13 to 16%, Furious Strike 10 to 13%, Blast 8 to 15%. The founder always has one combat skill, so this is the first hour of play.
- **Magic trails on a plain fight.** Three of a class, merc L5 against foes L9: Melee 59, Ranged 52, Magic 46% (D-0561's line: within 10 points).
- **Spirit's help is small on screen.** A Mending heal is about 6% of an equal-level merc's HP a cast; two Melee and a Spirit win 54% against three Melee's 59%; the auto-player stopped fielding Spirit (64 of 502 normal fights). The designer has said the heal need not be small.
- **The game runs rich.** The quick bench reads quest gold in weeks 31 to 60 about 38% over main before the pace, with twice the hard quests taken and 87 to 90% of them won.

## Decision

One small pass of numbers, no new rule (the prototype rule: a number over a rule). The targets are the coordinator's; the builder picks the values inside the ranges with E-0207's scripts.

1. **Spirit's help × 4/3:** Mending 0.15 → 0.2, Soothing 0.0675 → 0.09, Warding 0.225 → 0.3, Rallying 0.16 → 0.2. Spirit's hit stays. Lines: two Melee and a Spirit within 4 points of three Melee at both level points; one Melee and two Spirit not more than 3 points above two Melee and a Spirit (step back to × 1.2 if it is: two healers must not be the best squad).
2. **Magic and the slow moves:** the Magic class 110 → up to 120%/s; Staggering Blast 52 → up to 85; Withering Blast 60 → up to 90; Guarded Strike 135 → up to 150; Furious Strike 130 → up to 140. Lines: three Magic within 8 points of three Melee on the plain fight; every skilled move alone in weeks 1 to 8 reaches the clock in at most 15% of fights and wins at least 90% at 1.5 stars; inside a class no move's squad more than 8 points above the class's middle move; each trait's class stays clearly ahead.
3. **Foe hits last, to the difficulty of main before the pace (694d104a), only faster:** `foeHitScale` from 2.9 upward (the buffs above make play easier still), `estimateCal` refit when it moves. Pick the value on `games.ts` (hard quests won 85 to 92%, medium 90 to 95%; normal fights 12 to 15 s, boss 19 to 23 s), then confirm with one quick bench: quest gold in weeks 31 to 60 within 20% of main's (546 and 453), hard quests won within 10 points of main's, first rung by week 4, no stall, the pass lines. At most two bench runs. Between two values that both pass, take the harder (the designer plays better than the auto-player; memory: balance for competent players).

Check level: economy (typecheck, full suite, golden regenerated after the first-difference check, the quick bench).

## Consequences

- `P.fight.classes`, `P.fight.moves`, `P.fight.foeHitScale`, `estimateCal`; the numbers in `docs/design/combat.md`; E-0207 gets a "pre-playtest pass" section with the tables.
- Left alone on purpose: the plain hit alone (35% at the clock: a merc with no combat skill sent alone is the player's own risk), Magic against one big foe (its weakness by design), cooldowns, the clock.
- If the quick bench cannot be brought inside the lines in two runs, the value nearer in quest gold stays and the gap is written on the status board for the designer's playtest.
