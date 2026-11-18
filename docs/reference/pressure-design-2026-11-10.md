# The pressure design by the Fable reviewer (2026-11-10)

> The designer's goal: like RimWorld and Song of Syx the player is never really comfortable, there is always something to do (2026-11-10). This is Fable's design answer: advice, not decisions. Items marked "needs the designer" wait for a ruling; the rest are Claude's calls, recorded as decisions when built. Numbers come from the E-0160 and E-0140 raw diag via a paper-sim (`pressure-sim.mjs`, in the Claude scratchpad, not kept); Claude has not re-verified them.

> **Designer's steer (2026-11-10), verbatim:** "the morale thing seems to be a balancing thing? same with goods needs?" Claude's reading: yes. Morale slack (Morale 3 to 4 levels ahead of XP in weeks 13 to 120) and goods needs that are always met are tuning faults: tune `forLevel`, `itemPoints`, `basketQ`, the toggle draws, the goods costs and the wage curve (`wagePerW`, `wagePerLevel`) first, to the targets in section B/C (at the Morale gate 25 to 40% every band from week 30; need chains hold a real share of hands late; wages climbing toward 25 to 30% of quest pay late). The B2 rule (expectations rise with the roster) and B3 (Prestige upkeep) come back to the designer only if the numbers cannot hold those targets. Rules that stay for the designer: B1 the world level, B4 provisions (hold until the numbers show whether they are needed) and the War Room stars.



Read-only. Engine claims checked in `v5/src/engine/base/week.ts`, `roster/hunger.ts`, `roster/index.ts`, `cli/bench.ts`, `cli/policy.ts`. Paper-sim: `scratchpad/pressure-sim.mjs` over the raw diag of E-0160 and E-0140 (normal, 6 seeds × 240 weeks); its tables are quoted below as "sim A-D".

## A. The designer's three questions

### (a) "cost grow we have though, in goods needs?"

Yes, goods demand grows: every merc draws `basketQ` 0.15 of each of five needs a week (week.ts `baskets`, line 425; thralls 2Q per dread), Prestige and need toggles draw inputs (`toggleInputShare`), and every build step costs goods by tier. At 20 mercs that is 15 units of basket goods a week against 2.25 at the start, plus toggles. **What grows:** goods demand (linear in roster), Prestige in use (sim A: 29 → 1,451 by week 121-240), the gold cost of each next step. **What does not:** any gold cost that recurs. Wages are 13% / 15% / 18% / 21% of quest pay by band (sim C); nothing else recurs in gold.

Why gold still idles (19% of weeks 121-240 over 6 seeds, sim A): two mechanisms, and it is both of the ones the coordinator named.

1. **The goods pressure is met, so it does not hurt.** The auto-player (and any competent human) sizes makers to demand: a short good gets a hand (`rationSlot`, `stockWeeks 8`). Demand grows linearly with the roster; production grows with W × tier mods × workers and the roster caps at 20 rooms. By week 60 the chain stands and the baskets are a solved problem: 0 hungry merc-weeks after week 12 on every seed (E-0160). Pressure that is always met is not pressure, it is upkeep accounting.
2. **Gold has no recurring job, and its one-off jobs run out.** Gold is for steps, slots, rooms (53% of spend, E-0132): a finite list. Late, the goals that remain are Tier 3/4 steps and slot copies walled on cost-rung goods (iron, clay, planks: E-0140) that the Market sells only from its own matching tier, in 12-16 unit bundles (`marketStandingQty`, quests.md "Market stock"), or there is no goal at all (seed 3: 19 weeks). Gold cannot buy its way through a goods wall fast enough, and when the wall falls there is nothing behind it. Market goods are 38% of spend in weeks 211-240 (E-0140): gold already does the only job left to it.

So the reconciliation is: consumption grows, but it is consumption of goods, which the base learns to make; the economy has no cost that grows in the currency quests pay. Syx has both (needs grow with population AND money decays / nobles cost / tech needs labour).

### (b) "wdym morale stop mattering, isnt it gates level so player wants?"

It gates the level-up click (`canLevelUp`, roster/index.ts line 160: XP full AND Morale ≥ `forLevel[level+1]`). What I measured: the bench's Morale-walled share (bench.ts line 251: mercs with full XP whose Morale is short) sits at 11-16% over 120 weeks (E-0132 §3, E-0153, E-0160), and the raw snapshots show why (sim B, `diag.levels` lv vs mlv):

| week | at the gate (lv = Morale level) | median slack (Morale level − merc level) |
|---|---|---|
| 12 | 67% | 0 |
| 30-120 | 9-23% | 3-4 levels |
| 150-240 | 33-50% | 1-2 |

At week 60 on seed 101 every merc's Morale supports Lv 12 while their levels are 2-12. From week 13 to about 120 Morale runs **3-4 levels ahead** of XP, so the gate stands open: the player wants XP (quests), and Morale arrives by itself as the need buildings go up for other reasons (the Prestige they hold, the designer's own build order). It bites in the opening (67% at week 12: that is BT-002 working) and returns late when the T4 anchor (165) is far. In the middle 100 weeks, the band where the designer plays most, Morale is not a wish. The designer is right that it *gates*; the measurement says the gate is not *binding*.

**What makes it a wish all game:** expectations rise with the company (Syx principle 5: "expectation increases with the population", E-0087 G §1.5). Rule: the Morale a level needs is `forLevel[L] × (1 + k × max(0, mercs − 6))`. Sim B at k = 0.02: at-gate share 13% / 19% / 39% / 33% / 43% / 55% / 67% / 70% at weeks 30-240, too strong late; at k = 0.01 (interpolating) about 15 / 20 / 30 / 28 / 35 / 45 / 50%. Start k = 0.01, sweep 0.005-0.02, aim 25-40% at the gate in every band from week 30. Feel: hiring the 15th merc raises everyone's bar a little, so a bigger company must keep improving its table; it also makes the roster size a choice (Battle Brothers' wage bill without touching wages). What it replaces: nothing; one factor in `canLevelUp`/`supportLevel` and the UI's "Morale needed" tick (the projection already exists). Risk: a spiral if a hire drops effective levels at once; cap the drop at one level a week (D-0390's effective-level rule already carries this) and show the bar move before the hire (the Hire choice's projection). Designer ruling (a core rule).

### (c) "food rule isnt global, like any other consumption rules?"

The designer is right: the rule *is* global. I read it wrong in item 9. The engine (week.ts `shareOut`, lines 447-454) shares every short good out evenly: each ticked unit draws `have ÷ demand` of its share, for every need alike, and the item scores that part. Per-merc access (D-0300 lines 133-136, `hasAccess`, `noAccess`) is the same for every need. What is special to Food and Drink is only the **leave ladder** (D-0426, D-0449; `roster/hunger.ts`): a merc whose consumed Food (Drink) share is under `fedShare` 1 is "short"; three short weeks in a row and it leaves.

So the real rule is: **an even share-out plus a 100% fed threshold.** A good that covers 90% of demand makes *every* merc 90% fed, so every merc is short at once; that is the "whole roster thirsty for 4-20 weeks" of E-0132 §3. The auto-player's answer (D-0446, D-0475, D-0482 `shareGuardAct`) is to untick the short good for a few mercs every week so the rest reach 100%. A human can do it (the Needs tab exists, D-0300), but D-0300 itself says the default should be "a shortage order decides who gets goods first" (Claude's defaults, line 136), which was never built. My item 9 holds in substance: the pass line rests on a weekly micro no 15-minute player will do; but the fix is not `fedShare` 0.75, it is the shortage order D-0300 already names.

**Do:** in `shareOut`, for the leave needs only, allocate a short good **hungriest-first** (longest streak, then lowest level, the same `leaveOrder` as the leave) in whole shares until the stock runs out; the rest get none of that good this week and eat their other goods. Everyone else's needs keep the even share (a Morale score shares fine). Then delete `shareGuardAct` and the Food/Drink parts of `wantedAccess` from policy.ts: the engine does what the habit did. `fedShare` stays 1. Acceptance: E-0153's lines with the habits removed: 0 Food/Drink leaves on 1-8 and 201-208, 0 whole-roster short weeks after week 50; the Needs screen says who ate short and why. Claude's call (D-0300's own default; a reading, not a new rule).

## B. The pressure arc

What exists now, by band, and what a competent player feels (E-0160, sim A):

| band | pressure now | felt? |
|---|---|---|
| 1-12 | wood and gold clock, Food/Drink rations out in ~4 weeks, Morale −2 until the Mess Hall, first winter weeks 9-11, Prestige dim if the Scribe quests, the first rung | yes: the only band where every line nearly failed (E-0147, E-0155) |
| 13-40 | the ladder's next rung; goods walls; squad 2→3 steps | half: rungs every 0-3 weeks, Morale ahead of XP, taken odds 84%, 0 deaths/100 |
| 41-120 | Tier 3/4 steps short of gold (88% of weeks); hard quests (deaths 2.9/100); winter every 12 weeks, unfelt | gold wanted, but nothing can go wrong: 0 leaves, 96% wins, Morale slack 3 levels |
| 121-240 | nothing new: idle 19%, hard share 34%, taken odds 93%, surplus every week | comfortable; the game is finished before it ends |

Missing in every band after 12: a cost that grows in gold, a threat that is not chosen, a difficulty that moves without the player, a reason to touch Morale. The additions, ranked by fun per effort (Syx and RimWorld patterns; each one rule, all data-driven, none a new screen):

**1. A world level the squad does not set** (replaces quests.md "Quest level follows the strongest squad's fighting level"). Rule: the board's level is the **world level** = f(Prestige rungs paid), say rung ÷ 2.5 (+1 a week of grace in weeks 1-4), clamped to the squad's fighting level ± 4; the three cards sit at world −1 / world / world +1 as now. Feel: after a growth spurt the board is easy for a few weeks and pays less (a reason to push Prestige and hire); after losses or neglect the board outruns the squad and the player feels behind. Taken odds stop being a flat 84-93% (sim A). Replaces `levelOffset` applied to the squad; `difficultyThreat` and `sizeThreat` stay. Risk: a death spiral when the squad falls behind (the easy card at world −1 always stays; `budgetDifficulty` keeps easy worth taking) and a cheese of holding Prestige low (Prestige is the goal, so no). Designer ruling.

**2. Expectations rise with the company** (A(b) above). Rule and numbers there. Designer ruling.

**3. Prestige has upkeep** (Syx 6 "nobles need a perpetual cost"; D-0397 rule 7). Rule: every Prestige point in use costs `prestigeUpkeep` gold a week, paid before wages; short gold dims the newest entry as a Prestige shortfall does (prestige.md "Shortfall", no new mechanic). Numbers from sim C: in use averages 163 / 741 / 1,451 points in bands 2-4, so at **0.1 g/point** upkeep is 4% / 7% / 10% of quest pay (wages are 15 / 18 / 21%), and it is the one cost that grows with the base, not the roster. Feel: a finished base costs 145 g/week to keep lit; the surplus of 56 g/week in weeks 121-240 (sim C) turns into a deficit the player must earn, and Disable becomes a real choice (unlit wings in a lean month). Replaces nothing; the premium ticket's "late gold sink" claim is dropped. Risk: a deep gold wall mid-game (E-0110 class) if set above ~0.15; sweep 0.05-0.15, pass line "goal short of gold" stays under 90% and idle after week 120 under 5%. Claude can build it, the designer should rule the principle (it is a new recurring cost).

**4. Provisions: a quest costs goods** (Syx rations, E-0087 G §4A; Battle Brothers' supplies). Rule: a quest consumes a provision kit per goer per fight: Food basket goods plus one Medicine good (herbs, bandages) at `provisionQ` units each, drawn when the squad leaves; a short kit costs the shown odds (−5 points a missing kit) and the run heals less after fights (`healAfterFight` 0.15 → 0.08). Feel: a hard quest is a visible drain on the pantry the week before winter; the Kitchen and Hunter's Lodge are the squad's buildings, not the needs'. Numbers: 0.5 units a goer a fight is 6 units for a 3-merc hard quest, about 4 weeks of one merc's baskets: a reason to make more than the baskets ask. Replaces: the Medicine-shortage "no heal" rule (D-0451) folds into it (short Medicine kit = less healing), one rule fewer. Risk: a chore if the kit is picked by hand; it is drawn automatically from stock with one line on the Send screen ("Provisions: 6 vegetables, 3 herbs; short 2 herbs: −10% odds"). Designer ruling.

**5. Seasons that take, not only halt** (base.md "Calendar", D-0426 item 2 "later: hazards for other needs"). Rule: each season has one hazard on one need, rolled from the events director (`P.events`): winter doubles Hygiene's wood draw (cold baths), summer doubles Drink, autumn sickness doubles Medicine and a merc with no Medicine that week gains a −1 Morale thought, spring mud halts the Work Yard a week. Feel: every 3 weeks the pantry is asked a different question; the stockpile habit the first winter teaches stays useful for 240 weeks. Replaces nothing new: `needDrain` already exists in `P.events` (×2 draw); this schedules one on the season instead of leaving all hazards to the random roll. Risk: a chore if too frequent; one hazard a season, forecast 4 weeks ahead like the winter. Claude's call (D-0426 item 2 is the designer's own later item; the hazards and numbers are the balancer's).

**6. Richer-only War Room stars and a 4th card at War Room T2** (D-0397 item 5 "maybe 4 offered"). Sim D (bimodal board, a 0.6 take line; indices are weekly pay, a plain easy card = 1): spread 3 cards 2.06; spec harder+richer 2.25; spec richer only 2.52; **spec richer only with 4 cards 3.06**; spread with 4 cards 2.42. So richer-only fixes BT-009 by itself (+22% over spread, not −10%), the EV take line adds little (2.29), and the 4th card is a strong spec payoff (+49%); if that is too strong, the 4th card at T3 and the 5th never. Feel: the spec is "more to choose from", which is what a War Room is. Not a pressure source; listed because it is the smallest change that ends a failing line. Designer ruling on the star (already asked); Claude's call on the sim's shape.

Not recommended: money decay (resented, E-0087 G §3), wealth-scaled raids (quests are chosen, D-0321 #9), goods spoilage (D-0301 no spoilage; a chore in a 15-minute week), rival demands (a new system; the Contracts Office already carries asks).

## C. Mocks and tests before the engine changes

Each: the cheapest settle, the metric, the bound, the stop.

- **Item 4 (richer-only stars, 4th card).** Done above as a paper-sim (sim D, 20,000 boards; the board shape is E-0132 §4's bimodal read and a star costs 10 odds points at ×1.05, from params.ts's "0.03 threat = 6 points"). It settles the direction; the size needs the bench: `--profile quest` vs spread on 101-104 and 201-208 at `starFoeFactor 1.0`, then with a 4th card. Pass: quest spec ≥ spread on quest gold and rungs on ≥ 6 of 8; fail if spread with 4 cards gains over 25% (then the 4th card is a tier-3 upgrade). Stop: two bench runs.
- **Item 5 (Prestige from consumption, workers add effectiveness).** Mock: a 60-line script reading `data/*.json` Prestige cards: for each Prestige building compute today's staffed value (13 × tier + 26 × ΣW/slots) and the proposed base (unstaffedShare × tier value) + toggles' goods value × a `prestigePerWp` + workers × eff; print held at weeks 5/30/60/120 against `diag.prestige` from the raw runs. Pass: within ±15% of today's held at each snapshot with a Library alone under rung 0 (30) in weeks 1-4; fail if any seed's baseline pays rung 0. Then the golden check (E-0161) must be re-cut, since the numbers change by design. Stop: one script, one golden re-cut.
- **B1 world level.** Mock: replay `diag.quests` (level, odds, result per week) with the board level replaced by rungsAt ÷ 2.5 and the odds shifted 6 points per 0.03 threat (one level = ×1.2 ≈ −20 points); print taken odds and hard share by band. Pass: taken odds vary over 20 points between bands within a seed and the easy card never falls under 70%; fail if any band's best card is under 40% for over 4 weeks running (spiral). Then bench: deaths ≤ 2.5/100, rungs within 10% of E-0160. Stop: script, then one 8 × 120.
- **B2 expectations.** Done (sim B); k = 0.01 ± 0.005 next on the bench: at-gate share 25-40% in every band from week 30; fail if fighters Morale-walled over half (balance.md line) or rungs fall over 10%.
- **B3 Prestige upkeep.** Done as shares (sim C); next a 1-line bench `--set prestige.upkeepPerPoint=0.1`: idle after week 120 under 5% on 8 × 240, goal short of gold under 90%, no seed with Prestige dimmed by gold more than 3 weeks running. Stop: 0.05 / 0.1 / 0.15, three runs.
- **B4 provisions.** Mock: add 0.5 × goers × fights to each week's Food and Medicine draw in a script over `diag.stock` and `diag.quests`; count weeks the stock would go negative. Pass: under 5% of weeks after 12 at the auto-player's current stock; fail if the first winter starves (then `provisionQ` 0.3). Then bench with the habit "make provisions" added once.
- **B5 seasons.** No mock needed: the events director already deals `needDrain`; bench with the season schedule and read `rations.out` by season. Pass: a ration good out under 2 weeks a season, 0 leaves.

## D. Decisions for Claude ("the rest up to u")

| item | call | acceptance |
|---|---|---|
| 2 currency line | **Do:** replace balance.md §2's 60% line with wall depth: no wall deeper than 3 weeks of income in over 20% of blocked weeks, and the goal short of gold in over 60% of weeks 13-120; print both (E-0160's `walldepth.mjs` is the reader) | E-0160's held-out passes it on 8/8 (median depth 0.41-1.16 weeks) |
| 7 one gold-sink ladder | **Do:** the D-0491 per-building gold branch is the one endless sink; `base.boost` is removed with its UI and habit; the branch's first level is priced at 4-8 weeks of that tier's surplus (BT-008): `goldBranch.baseGold` by tier [80, 200, 500, 1200], ×1.25, +5% | branch share of spend 3-8% in weeks 41-240; idle gold not up; the auto-player's `boostPaybackWeeks` habit moved to the branch |
| 8 dead rare-skill buildings | **Do** the engine side now, as readings of D-0414/D-0418/D-0428: any merc coaches at the Training Ground, pace from its BASE level in the taught skill, a Leadership holder +25%; the Pit's Trainer any skill the captive holds; the Trader and Broker take Negotiation **or** Lore. Record as a proposed decision for the designer's nod (they said "up to u") | unstaffed share under 50% for all three on 8 × 120; BT-007 holds (star soft cap unchanged) |
| 9 food sharing | **Do** the shortage order (A(c)); delete `shareGuardAct` and the Food/Drink rationing habits | 0 leaves, 0 whole-roster short weeks on 1-8 and 201-208 |
| 10 Clothing/Hygiene alarm | **Do:** −1 Morale thought "Unwashed" / "Ragged" while the ration is at zero (Food's −2 is the model; D-0450's "a bit of pressure" is the intent); no leave | linen out under 10% of weeks 13-120 for the normal player (was 9-41 of 60, D-0459); Morale-walled unchanged ±3 points |
| cut `servicePerWp` | **Do** in the WP refactor: replaced by `morale.workerBaseWp` (a worker adds base WP = its W × 0.4 at the golden, so today's numbers hold) | E-0161 golden passes |
| merge the three odds dials | **Do:** keep `difficultyThreat` and `sizeThreat`; `levelOffset` becomes {easy −1, medium 0, hard 0} with the threat recalibrated so the shown odds read as today (`cli curve`) | `curve` within 3 points of E-0160's by band; if B1 lands, the offset is the world level's and this is moot |
| refactor tunables | **Do:** `prestige.unstaffedShare` 0.5, `morale.workerBaseWp`, per-node `raises` tags, `goldBranch` by tier, `prestige.upkeepPerPoint` 0 (off until B3 rules) | listed in params.ts with the decision each cites; `rec.mjs check` |
| needs the designer | B1 world level, B2 expectations, B3 upkeep principle, B4 provisions, the War Room star (already asked) | one message, five yes/no lines |

## E. Implementation order for Opus (each a worktree-sized unit)

1. **WP refactor lands** (`airaider-wp`, `code/wp-refactor`, D-0492/D-0498): `buildingWp` for every building, Prestige base value unstaffed (`prestige.unstaffedShare` 0.5), `morale.workerBaseWp` replaces `servicePerWp`, node `raises` tags, `prestige.upkeepPerPoint` 0 as a stub. Acceptance: E-0161 golden at the old numbers (share 0, workerBaseWp = service), typecheck, tests. Bench after: opening 40 × 12 (`first.mjs`): rung 0 never from the baseline, first rung weeks 2-4 ≥ 32/40; 8 × 120 normal on 1-8 for a new baseline record.
2. **Food shortage order + habit removal** (A(c), D item 9). Acceptance: 0 leaves on 1-8 and 201-208 x 120 with `shareGuardAct` gone. Bench after: the same run (it is the run).
3. **Metrics:** wall depth line, at-the-gate share by band, taken-odds and hard share by band, build-order Jaccard, first-seen per kind, idle after week 120 (D item 2; §C's readers). Acceptance: bench prints them on E-0160's raw. No bench needed.
4. **One gold ladder** (D item 7): boosts out, branch priced by tier, habit moved. Acceptance: tests; bench 8 × 120: branch share 3-8%, rungs within 5%.
5. **War Room: `starFoeFactor` 1.0, 4th card at T2** (B6; after the designer's yes on the star). Acceptance: quest ≥ spread on 101-104 and 201-208; spread's 4-card gain under 25%.
6. **Rare-skill gates opened** (D item 8). Acceptance: unstaffed under 50%.
7. **Clothing/Hygiene thought** (D item 10). Acceptance: linen out under 10% of weeks.
8. **Expectations factor** (B2, designer's yes): `morale.expectPerMerc` 0.01. Acceptance: at-gate 25-40% every band from week 30; fighters walled under half.
9. **Prestige upkeep** (B3, designer's yes): 0.1 g/point, dims as a shortfall. Acceptance: idle after 120 under 5% on 8 × 240; short-of-gold under 90%.
10. **World level** (B1, designer's yes): §C's replay mock first, then the engine. Acceptance: taken odds vary over 20 points between bands; deaths ≤ 2.5/100; easy card never under 70%.
11. **Provisions** (B4, designer's yes): mock, then engine with the Send line; D-0451's no-heal folds in. Acceptance: stock negative under 5% of weeks; first winter 0 leaves.
12. **Seasonal hazards** (B5). Acceptance: ration good out under 2 weeks a season.
13. **Held-out verdict** on new seeds 111-118 × 120 and 8 × 240, every line in §C and D plus the survival lines; at most 3 tune rounds of ≤ 2 numbers; the rest to the designer.

Unsure, and what settles it: whether B1's world level should follow rungs or weeks (rungs keeps "Prestige is the key driver", D-0292; the replay mock shows which gives the smoother arc); whether B3 and B4 are both wanted or one is enough (sim C: upkeep alone reaches 10% of pay late, provisions 9% flat; together ~20%, near Battle Brothers' felt level; start with B3 alone and add B4 if idle stays over 5%).
