---
id: D-0418
title: Contracts Office implementation (D-0405, D-0409): Broker is Negotiation, offers dealt at week start from the Broker's last week, Supply and Relic paid on accept, Merc loan paid at End week
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-07
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Job 5 of the overnight run builds D-0405 section 1 (design/requests.md) with D-0409's gating: the Contracts Office board of Supply, Merc loan and Relic buyer, its Broker Job, and slice B's Week Plan view. The spec fixes the three kinds, three offers a week, BASE-skill thresholds, unfillable offers being fine, and cuts thrall loans, prisoner orders and competitions. It leaves open the Broker's skill, when offers are dealt, when Supply delivers, what Broker output scales, and how a loan is resolved. These are engine choices; none changes a design ruling.

## Decision

1. **Broker skill: Negotiation** (base.md already sketched it). It is the trade skill, it spreads gold work away from Leadership (the Inn's Recruiter and the Training Ground's Trainers already compete for the one merc in sixteen who holds it, D-0414), and the Market's Trader shares it (two Negotiation hands compete only once the stall wants a Trader). The Job: Broker, up to 2 slots (slot 2 at T3).
2. **Gating (D-0409).** Research is a root of the Quest tab (like the Farm and the Inn), so the Library's research holds Prestige while it stays on; Build is tier 2 priced, goods and gold only (`P.base.buildTier`); every upgrade holds Prestige. Upgrades on the card: Fourth offer (T2), Fifth offer (T3), plus the generic tier and effectiveness nodes. docs/production-chains.html and research-mock.html carry the card and the node; `npm run port-data` regenerates the JSON.
3. **When.** The board is dealt in `startNextWeek` after the events and the quest board, from the Broker's last week of work (`buildingOutput > 0`, like the Inn and the Market). With no Broker, a Broker who did not work, or a dark office, the board is empty and the screen says why. The terms (good, quantity, price, skill, level, fee, relic ask and price) are stamped at the deal and never change. Draws come only from `s.rng` and only when the office deals, so a game without an office plays exactly as before.
4. **Pay scales with the Broker's output:** every payout x (1 + `payPerWp` (0.08) a WP above 1), at most `payCap` (1.5). Nothing pays above `maxMult` (1.9) x its value or floor, so it stays under the Market's x2 and buying at the Market to sell here never pays.
5. **Supply** delivers and pays **on accept** (not at End week: the stock could be spent by the week's recipes and needs in between, and the player's click is the delivery, requests.md). The good is one the base makes, holds or builds with; the bundle is 4 to 12 WP; it pays 1.5 x the good's value. **Value is the tier frame** (`P.base.goodValueWp`, the same frame the Market's stall prices on), not the recipe-computed `goodValue`: computed values run above the frame for 40 of the 71 goods (fine clothes 23 WP against a frame of 8), and a Supply built on them would pay more than the Market charges, an exploit. See the open question in NOW.
6. **Relic buyer:** the ask is a Type and a star or better (60% a Type the player holds, else any); any matching relic, placed or not, leaves for good on accept for a fixed price = 1.5 x the Market floor at the ask (scaled by the pay factor, under the cap). Subtypes are not asked (the Type is enough to be fillable). A higher-star relic can sell for more at the Market; the choice shows the relic's own floor.
7. **Merc loan:** the dealt merc picks a skill it holds and a level from 1 to its BASE level (+1 with 35% chance, possibly unfillable). Any merc whose **BASE** level (not gear, not attribute) in that skill is at the ask can go, unless it is in the planned squad, on another loan, or resting as a Patient. Accepting marks it away: `runHomeWork` adds the loans to the away list (its Job slot idles, it works nothing), a Training Ground program it is in pauses ("away on loan"), and quest's `goers` leaves it out. The fee (W(level) x 10 x 1.5 x pay) and the skill XP (20, in the skill used, through `gainSkillXp` so the star cap, the unit's level and D-0390's Morale rule all apply) are paid in `resolveWeek` step 7b, after the XP step. Cancel before End week gives the merc back; a merc that leaves (`evictUnit`) returns its offer to the board.
8. **Counting:** a Supply or Relic deal counts a `contract` tally when accepted, a loan when it resolves; the bench counts `contract` as a small progress event (a gold deal is progress) and prints a Contracts line.
9. **Week plan:** engine read `weekPlan(s)` (week/plan.ts): a row per unit (quest, on loan, teaching, studying, working at <building>/<job>, resting, idle) and warnings (no Job, a need unserved or short, a paused lesson, a free student place with someone who could learn, a squad not full, no Broker, open offers, a Prestige dim), each naming the screen that fixes it. Screen `weekplan` (opened from the base and the board); text ids `wf<n>` open each fix. No rules in it.
10. **Auto-player:** researches the office (score 66 with 6 or more mercs, 55 with 4 or 5, 30 before) and builds it through the goal list; staffs the Broker at slot priority 58 (second Broker 30); accepts a Supply only from stock beyond 2 weeks of use and a cost material's reserve, a relic offer only for a relic beyond the ones it keeps for slots and only above the Market floor, and loans out only a merc the wanted Jobs, lessons and the squad leave idle (it costs nothing).
11. **Save:** `upgradeSave` gives an old save `contracts: { offers: [] }`; no backup note is needed (nothing is lost).

## Consequences

Params: `P.contracts` (all placeholders for the balancer, BT-009). New engine module `src/engine/contracts/`, types/contracts.ts, week/plan.ts; commands `offer`, `declineOffer`, `cancelLoan`; screens `contracts` and `weekplan` in text and GUI; ARCHITECTURE.md, design/requests.md and base.md updated; tests in test/contracts.test.ts. Open for the balancer: the pay scale, bundle sizes, the fee multiple, the Fourth and Fifth offer costs, the Prestige hold per node and the research Prestige, and whether a gold avenue needs a larger share of the economy (the 60-week bench, 3 seeds, builds the office on all three at score 66 but takes only 11 Supply deals, 1 loan and no relic sale in 180 seed-weeks, 1,360 gold; at score 55 it was built on one seed in three, researched in weeks 23 to 67).

## Options considered

Pay on the Market frame vs computed value (rejected: the exploit above). Supply delivered at End week (rejected: the stock can move). Offers dealt the same week the office is built (rejected: with no Broker week there is nothing to scale them, and the Inn works the same way). A fourth kind or subtype asks (rejected: KISS, nobody asked).
