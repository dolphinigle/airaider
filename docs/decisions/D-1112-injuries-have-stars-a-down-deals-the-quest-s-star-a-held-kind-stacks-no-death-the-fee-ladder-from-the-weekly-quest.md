---
id: D-1112
title: Injuries have stars (1★ to 5★ in half stars); a down deals the quest's fixed star, a held kind stacks, no death; the fee ladder comes from the weekly quest; healing potions by star
status: accepted
date: 2026-11-24
decided-by: designer
supersedes: []
amends: [D-0305, D-0662, D-0670, D-0671, D-1097, D-1103]
superseded-by:
evidence: []
sources: []
---

## Context

Injuries had no size. Each one cost −4 to one attribute, and a Patient bed healed it for a fee of 3.4 + 3.4 × the merc's level. The 4th injury killed the merc. The fee fell from 39% of the weekly quest's reward at Lv 1 to 1% at Lv 21, so an injury was no deterrent on a high-level quest. Healing potions were all-or-nothing too: Rare healed one injury, Epic healed all. D-1103 point 212 folded the change into the quest rework, and the Wound special in E-0398 waits on it.

The designer, verbatim: "right now injuries are binary, healed in infirmary for fixe cost. we want to make injuries have values. ... the issue with current injury system is it doesnt scale, and hence cant make it a deterrent in higher level quests. ALSO with this change injury healing potions can also have a RARITY, i.e., heals injury of that rarity or lower."

Then: "this way i think we can also remove permadeath. instead, injuries can "stack", i..e, increaseing its rarity, which is very scary because the healing price goes up not linearly (but derived from the core wp table)."

The design was worked out on the Injury Rarity page (https://claude.ai/artifact/N7cpzTXrHvpUP8ZtNDFswa, version 6).

## Decision

1. **Stars, not rarity.** The designer, verbatim: "use STARs instead including half stars with max at 5 stars. rarity and stars are different, pls dont confuse them." An injury has a kind and a star, 1★ to 5★ in half stars. Only potions have a rarity.
2. **Five kinds, one per attribute.** Arm (STR), leg (DEX), head (INT), face (CHA), chest (CON). Each whole star has a name, and a half star takes the name below it. The names are Claude's (`INJURY_KINDS`):
   - Arm: Pulled Muscle, Torn Muscle, Broken Arm, Shattered Shoulder, Crushed Limb.
   - Leg: Twisted Ankle, Sprained Knee, Broken Leg, Shattered Knee, Severed Tendons.
   - Head: Ringing Ears, Concussion, Cracked Skull, Brain Swelling, Shattered Skull.
   - Face: Black Eye, Split Lip, Broken Nose, Slashed Face, Ruined Face.
   - Chest: Bruised Ribs, Cracked Ribs, Deep Gash, Punctured Lung, Gut Wound.
3. **A down deals a fixed star.** The designer, verbatim: "a down should just be a fixed rarity determined by the highest rarity tier thats <= 40% of the quest reward (the 40% should be proposed, for each difficulty)". So a down deals the highest star whose fee is at most the difficulty's cap times the quest's whole reward (its budget). The cap is ⅔ × (1 − 1/mult): easy 29%, medium 33%, hard 37%, nightmare 40%. That is two thirds of a won quest's profit share. These numbers are Claude's proposal; the designer asked why difficulty matters and then accepted them ("nah nt worth it. its fine then"). When no star fits, the down deals 1★ (Lv 1-2).
4. **Stacking, no death.** The designer, verbatim: "each injury rolls picks a RANDOM injury and put it. if it HAPPENS to be an existing, it increase it to the dealt one + 1 or existing one + 1. if it alreayd has 3 injuries, it always pick existing."
   - A down lands on one of the five kinds at random. A new kind becomes a new injury at the dealt star.
   - A kind the merc already holds rises to one whole star over the higher of the dealt star and its own, up to 5★ (Claude's reading of "+1").
   - A merc carries up to 3 injuries; with three, a down lands on one of the held kinds.
   - Nobody dies of injuries.
5. **The penalty is −1 to the kind's attribute per star** (−½ per half star). It never pushes the attribute under 5.0.
6. **Fee = value, a ladder fixed by star.** The designer, verbatim: "i suggest just sacrifice early game, since early game you rarely gets an injury. so 1* can start at 20 gold", and "pls fix the graph so it is spread more evently, ie more jags".
   - Each star's fee is the weekly quest's cap at a set level, rounded down so that quest deals its star. The weekly quest is the tier's difficulty: Lv 1-6 easy, 7-11 medium, 12-16 hard, 17-21 nightmare.
   - 1★ is the designer's 20 gold.
   - The fees, in gold:

     | Star | 1★ | 1½★ | 2★ | 2½★ | 3★ | 3½★ | 4★ | 4½★ | 5★ |
     |---|---|---|---|---|---|---|---|---|---|
     | Set at | (20 fixed) | Lv 5 | Lv 7 | Lv 10 | Lv 12 | Lv 14 | Lv 17 | Lv 19 | Lv 21 |
     | Fee | 20 | 32 | 122 | 198 | 402 | 536 | 1,570 | 2,072 | 2,627 |

   - The paper derives the ladder from the Core Balancing Table's quest budgets (tools/balance: `INJURY_LEVELS`, `INJURY_FIRST`, `INJURY_CAP_SHARE`) and writes it as `P.roster.injuryFee` and `P.roster.injuryCapShare`.
   - On the page the designer saw 199, 403 and 2,628; rounding down moved those three by 1 gold, so that the anchor quest deals its star.
7. **The Patient bed heals the worst injury first, whole, for its star's fee**, one a week. Short of the gold, the merc waits in the bed. The order was oldest first; worst first is Claude's, given with the design and not objected to.
8. **A healing potion has a star.** It heals one injury of its star or lower, whole.
   - Its value is that star's fee.
   - Its rarity follows the recruit ticket rule, its star plus half a tier: 1★ is Common+, 5★ is Legendary+ (the loot table's heal row, tiers 1 to 9).
   - The "all injuries" form is cut.
9. **Shown as data.** The quest card says what a down costs ("a down: 3½★, 536 gold"). The squad picker says what a down would do to each merc ("a down: 1★ new (3 in 5), or Broken Arm 3★ → 4★ (1 in 5)"). The merc card shows each injury's star and fee, and the odds note names the down's cost.
10. **The Wound special** (E-0398, D-1103 point 212) deals the same star as a down on its quest. It is not built yet.

## Consequences

- **Engine.** The new module `engine/roster/injury.ts` holds the rules: `dealtStar`, `landInjury`, `stackedStar`, `injuryFee`, `worstInjury` and `downText`. Elsewhere:
  - `injure` takes the star and returns the injury's label.
  - Death by injury is gone everywhere: `run.deaths`, `down.dead`, the odds' `dies`, the death notes and the dialogue's "fell" and "dead" lines, the `fallen` cause 'injury', and the ☠ chips.
  - `healFee(m)` is now the worst injury's fee.
- **Auto-player.**
  - A down costs the quest's dealt star's fee in its value. This replaces `HABITS.injuryCost`, and `deathCost` is gone.
  - The bed takes the costliest heal first.
  - A potion is used on the worst injury it heals once that injury's fee is at least half the potion's value (`HABITS.potionUse`).
- **Paper.**
  - `HEAL_WEEKS` and `roster.healFee` are replaced by the ladder.
  - balance.md's misc block gains the bill row: one down on the weekly quest costs 22% to 40% of its reward and 44% to 62% of a won quest's profit, Lv 3 to 21. The bill stays inside the quest's pay; the table counts no treatment.
  - The loot model values a potion at its fee.
- **Bench** (4 seeds × 120 weeks, the default bench, main → this change):
  - Prestige rungs: 15 → 19.
  - Gold a week: seed 1 86 → 74, seed 3 25 → 56, seed 4 72 → 92.
  - Seed 2 empties on both, the known issue.
  - Injuries per 100 weeks in weeks 91-120: 17.5 → 32.5. Injury stars held at the end: 4.5 / 0 / 10.5 / 3.
  - Potions now drop at Common+. No seed built the Warehouse, so none were used.
- **Golden.** Regenerated. Seeds 2 and 6 are unchanged; the first change on seed 1 is week 50, seed 3 week 34, seed 4 week 38, seed 5 week 13.
- **Pages.** mercs.md, quests.md, combat.md, base.md, currency.md, loot.md and balance.md.
