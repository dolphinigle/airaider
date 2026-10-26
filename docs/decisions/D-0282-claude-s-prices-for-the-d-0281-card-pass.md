---
id: D-0282
title: Claude's prices for the D-0281 card pass
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0281 (designer) asked for cards whose mechanics the budget didn't price, and left the exact numbers to Claude ("Claude owns the exact numbers, on budget"). D-0221 says a new mechanic gets its price before a card uses it. Two adversarial reviews of the build asked for each of Claude's prices to be on record. Engine table: `VALUE` in `v4/src/engine/balance/value.ts`; rules page: design/ability-budget.md.

## Decision

- **Out of position.** Your own fixed step that leaves the card's own ranks, from every rank the card is used from, pays back budget (you can't use the card again where you land). The price follows the ranks the step really moves (the least from any of the card's ranks): 1 rank 20, 2 ranks 27, 3 ranks (the far end of the line) 60. A 1-rank step that lands in the skill's home ranks (its first card's) pays nothing. A step that a theme rule prices (Polearm) pays only the theme price. The designer called 2- and 3-rank steps "out of position" (Final Punch, the hard-hitting throw, Pounce), and the far-end price is what lets Final Punch deal "insane damage" (200%).
- **Auto-pick of the weakest foe** pays what a random target does (D-0281: "strike the frailest with 'random' targeting should get extra budget"): you lose the choice either way.
- **A one-ally card limited to some ally ranks** pays back 10 for each ally rank it can't reach, as the foe-side position rule (for Doctor's "stronger heal but more restrictive targeting"). It doesn't apply to a card that moves the ally, since the limit there only rules out allies that couldn't make the move.
- **Executioner's reach:** its attacks used from rank 3 get back +10, what the position rule takes for its 1–3 reach (D-0281: "its ok to give it extra budget for this line").
- **Doctor reaching all allies** is against its theme (−40), as the theme rule prices any skill's off-focus card (D-0281: "the all allies version ... should be weaker, their focus is single target").
- **Clearing corpses:** 20 for the corpses a hit touches (it opens the foes' line: reach and pace); a payoff "if it clears one" counts half, as any condition.
- **Taunt** is 10 a turn and comes with 1 Block whatever its turns (it was N Block for N turns), so Taunt 3 rounds is 60 and a card affords it with a small hit or a 40% self shield (D-0281: "if taunt 3 too hard probably taunt budget too high").
- **Dread on a foe** (it has no stress): it loses the stress as % HP, as a merc's stress past 100 does (D-0150), taken from at most a standard foe's HP. A boss's big HP pool doesn't make Dread hurt more than its price.
- **Stun on several foes:** 100 a foe with no area share, from D-0281's "stun on two targets to be like 200%. its VERY rare". Only once-a-quest cards can afford it (Stunning Cleave, Stunning Roar); the Stunning Flask stuns one foe.
- **Parts:** a conditional effect ("against a Marked foe: Stun", "on a kill: Haste") counts as one part, not two, for D-0224's three-part rule.
- **Ice Bolt is 100%, not the 110% D-0281 names.** 110% from ranks 3–4 is 122% of budget, outside ±15%. D-0281 gives Claude the numbers on budget. D-0283 asks the designer.

## Consequences

- design/ability-budget.md and the budget page carry the prices; the scorer prices all 584 base cards within ±15%.
- Old saves: the cards D-0281 renamed or cut resolve through `ABILITY_RENAMED` (engine detail; D-0279 promised old saves keep working).
