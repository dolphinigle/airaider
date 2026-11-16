# Balance
The progress metrics the bench computes, the starting number for every tunable, and a rough 240-week path walked on paper (E-0038).

Every number here is a starting sketch for `v5/src/engine/params.ts`; tests move them (D-0321 principle 12). Where another page gives a different sketch number, this page's number is the one to build. The paper walk is `experiments/E-0038-…/walk.mjs` (a coarse weekly model, 12 seeds, read off the ported ledger).

## 1. Principles (D-0321)

1. Playing feels good and isn't too easy; hard is good.
2. **Progress every week,** big or small. A rough path may exist (section 4); nothing is measured against it.
3. The next goal is always in reach.
4. XP, Morale and Prestige grow roughly together; none is the lone wall.
5. Growth slows as the base grows, and never stops.
6. One value unit, the work point (WP), pegged to gold.
7. Every currency always has a use; nothing piles up with nothing to buy.
8. Quests are the oomph: they pay more than home work, harder ones more.
9. The player's choices are the lever, not win-rate targets.
10. Trust the RNG: recruits are never boosted; the junk rate rises by itself.
11. Pen and paper first, then code. 12. One data file; numbers settle only after tests.

## Current playtest priority (D-0369)

Balancing must give the player a clear desirable next goal and rewards they want because useful purchases are within reach. Tune gold income and wanted uses together; do not substitute higher fees for worthwhile purchases. Compare home jobs, prospective requests and quests by net value and opportunity cost, including roster growth and consumed goods. Prestige remains the visible aspiration; exact milestone spacing and small rewards are balancer-owned (D-0367). The Contracts Office board's four kinds are in [requests.md](requests.md) (D-0405, D-0428). Use the same WP/gold value system, comparing net rewards after goods/material/forge costs and foregone personnel/asset use; variable competition and relic price curves must be compared with fixed offers. No request completion Prestige faucet proposed. Income and useful purchases must be tuned together, preserving the big quest's role. D-0389 retains merc/thrall real EXP levels with support-limited effective HP and real-level wages; independent skill/trainer-WP needs new calibration, and so do D-0428's captive numbers (pen cap, Pit lesson rate and seats, skill-based captive price, Captive buyer premium and rate, thrall upgrade fee; BT-011). The XP bar holds one level of overflow and real level stays within support (D-0390); several chosen ways to earn gold are proposed in D-0391; skill requirements read BASE learned levels, not modifiers. Prior unit-level removal/body-only HP/skill-priced wages is withdrawn. Current baseline curves below are starting sketches, not validation of the new effective-HP model. Captives are free pen stock that train, sell or upgrade, thralls the cell-limited workforce (D-0428); steep talent soft caps preserve the hunt. Captives and the forge are semi-optional: ignoring both must still reach every Prestige rung, only slower (BT-011). See [training.md](training.md). The focused handoff is BT-005/006/007 in [balancer-todo.md](../balancer-todo.md); no economic values have changed.

## 2. Progress metrics (what the bench computes)

**Running it (E-0199):** `npm run -s cli -- bench --quick` is the prototype balance pass (designer 2026-11-13: "its fine to make the balancer less robust for playtesting"; "maybe 1-2x 60 and 1x 120"): seeds 1-2 × 60 weeks and seed 1 × 120, two reports in one command. `--full` (seeds 1-8 × 120) only on request. `--jobs N` plays the seeds in N child processes (default min(3, cores − 1)); the report and `--dump` are the same at any N. `--baseline <commit>` prints the same bench of another commit (e.g. `main`) from a cache in the main checkout's `experiments/.bench-cache/`, run once from `git archive` and keyed by that commit's v5 tree and the args, so an experiment's main baseline costs nothing after its first run. Each run is still one heavy job (inside the heavy lock).

**Events, logged per week by the engine:**
- **Big:** a recruit hired (or kept over a dismissed merc); a merc or thrall level-up (automatic at End week, D-0544); a building built; an upgrade bought (tier, toggle, yield, slot, room, cell, the relic-slot node); a research bought.
- **Small:** an Unknown gained (any source, the Inn included); a Material identified or forged, or a relic placed; Prestige held above last week's; any merc's Morale above last week's.

**Per week:**
- **Progress week:** at least one event. **No-progress week:** none.
- **Big drought:** weeks since the last big event.
- **Gap to the next goal:** the auto-player's next wanted purchase (the first unmet step of its goal list) in weeks: for each currency it is short of, shortfall ÷ that currency's average net income over the last 4 weeks; the gap is the largest. A merc's level gap is XP short ÷ its XP over the last 4 weeks, counted only if its Morale already allows the level.
- **Walls:** a merc is **Morale-walled** if its XP is full and Morale is short of the next level; **XP-short** if Morale allows and XP isn't full. The wanted purchase is **Prestige-, gold- or goods-walled** by the currency that stops it (a missing material counts as goods). **Goods bought at the Market count as a goods wall,** not a gold wall: the goal waits on goods, and gold is how the player answers it (Claude's reading, E-0043 round 8b; the designer: "its up to u"). The bench still prints that part apart ("of it bought at the stall").
- **Piles:** gold above 20 weeks of wages, or stock above 20 weeks of use, while the auto-player buys nothing with it that week. (For stock: no build or upgrade that week; E-0043 round 8b, the bench had left the clause out, so goods held for the next build counted.)

**In step (principle 4)** over a rolling 20-week window: the Morale-walled share of mercs averages 10–40%. **Gold is wanted, and its wall is shallow** (D-0512, replacing "no single currency is the wall in more than 60% of blocked weeks": the designer wants gold wanted, BT-005): on every seed, the goal's gold wall (its gold shortfall alone in weeks of net income, in the weeks its goal is short of gold) is deeper than 3 weeks of income in at most 20% of those weeks, and **gold does not pile: the gold held at each 30-week band's end from week 31 is at most 4 weeks of gold income** (the median over seeds; D-0806, E-0353, replacing "the goal is short of gold in over 60% of weeks 13–120", which counted only the top goal's currency, missed the gold a goods-walled goal spends at the stall, and failed on every bench since D-0512; the share is still printed). Quest XP must not outrun Morale so far that the fighters sit walled most of the game: the fighters' (mercs with a battle skill) Morale-walled share stays under half on every seed. XP banks while Morale is short, by design (D-0308), so a single merc's walled run is not a line. **The three paces (E-0241, D-0661):** in the auto-player's games 10% of the mercs end a week Morale-walled in weeks 1-20 and 10-15% after, 83-94% of level-ups come the week the bar fills; the walled after week 20 are the questing squad at the level Morale supports (home workers 1-9%); no XP or Morale number moved (the opening's 43% was the auto-player not moving a hand to a need building). Claude's reading (E-0039 round 4; replaces "no merc walled more than 12 weeks running").

**Pass lines for the bench** (D-0323's exit check, plus these sketches): no 3 no-progress weeks in a row; under 1 week in 10 without progress; no big drought over 8 weeks; gap to the next goal under 4 weeks in 80% of weeks **1–120** (after that principle 5, growth slows, rules, and only the no-progress lines apply); fighters Morale-walled under half the game on every seed; growth keeps going to week 240 on every seed (the 30-week count of big events falls but stays above 0); no pile lasting over 10 weeks. Claude's reading (E-0039 round 4: late goals are tier-4 steps that take weeks by design). The goods gap's income is what the base makes, buys and finds; goods the Market's stall stocks are also gold away (the goal's gold plus the shortfall at the stall's price, at the gold income), and the nearer of the two counts (E-0039 round 5: the auto-player now saves gold for such a goal and buys the goods). The bench prints that part apart ("bought at the stall"), and since round 8b counts it in the goods wall (E-0039 round 6: stall goods 20–38% of blocked weeks, direct gold 33–56%, once the base smelted its own iron). The bench prints every line above, the in-step lines per seed over the whole game (the rounds below read the old 60% currency line, replaced by the gold wall line in D-0512). **The pressure metrics** (D-0512, printed in the bench's Pressure section; targets from the pressure design, not pass lines yet): the share of mercs under the top level whose level is the one their Morale supports (at the Morale gate; aim 25–40% in every 30-week band from week 31), the quests taken by 30-week band (win %, hard share), and idle gold after week 120 (a week ending over 2,000 gold while the goal is not short of gold; aim under 5%). **Round 7's exit bench** (12 seeds × 240, E-0039): every printed line passes; the in-step currency line fails (gold 68–90% of blocked weeks on every seed, stall goods 1–30%), and the pile line fails (stock over 10 weeks on 6 of 12 seeds, gold 17 weeks on one). **Round 8b's exit bench** (12 seeds × 240, E-0043; two runs of 6 with `--from`): no 3 no-progress weeks in a row: yes (longest 1) · under 1 week in 10 without progress: yes (1 of 2,880) · no big drought over 8: yes (longest 3) · gap under 4 weeks in 80% of weeks 1–120: yes (78–94% by seed; 86–93% over each run) · fighters Morale-walled under half: yes (16–30%) · Morale-walled share 10–40%: yes (15%) · no pile over 10 weeks: yes (longest 8) · growth to week 240: yes (52–84 big events in the last 30 weeks) · no currency the wall over 60%: **no on 2 of 12 seeds** (seed 1 gold 73%, Salon tier 4 waiting 27 weeks; seed 7 gold 63%; the other ten 40–58%; goods 22–47% of blocked weeks, 12–31% of them bought at the stall). **Round 9's exit bench** (12 seeds × 240, E-0044; D-0329 built, D-0330 in): every line as round 8b's (no-progress 0 of 2,880, longest drought 2, gap 86–95% by seed, fighters Morale-walled 18–33%, Morale-walled 15–18%, longest pile 9 weeks, gold piles at most 6, growth to the end) except the currency line, **no on 4 of 12 seeds** (gold 62, 75, 69, just over 60%; the others 38–55%). D-0330 moved it first (seeds 2–3 at 65–68% before D-0329): fewer Prestige walls leave the late Tier 4 gold steps. Quests: easy 99%, medium 92–96%, hard 95–96%. Round 8a's code read under the same lines (seeds 1–6): every line passes but the pile line (stock 16–19 weeks on 3 seeds, gold 12 on one, the stock clause then missing) and, at the old reading, the currency line (gold 46–85%; 42–57% once stall goods count as goods). Quests (12 seeds): easy 774 taken, 99–100% won; medium 658, 95–97%; hard 1,434, 93% (34 wipes, 52 failed checks); checks 4,918 at 50–52% mean odds, 12–14% under 20%.

## 3. Starting numbers

All sketches; the decision named is the one each number serves.

### The peg and value (D-0302, D-0321, D-0800)

| Tunable | Value |
|---|---|
| **Peg** | **1 WP = 10 gold** |
| Good value (`goodValue`, D-0302, D-0800) | the WP to make it the cheapest way: its own work + the cheapest recipe's inputs over every source (meat 1 WP hunted, boots 4, potion 15.5); every price in WP or gold reads it: the Market (2 × value), the Supply, the ladder's goods rung, item and toggle draws, build materials |
| Tier frame T1 / T2 / T3 / T4 (`goodValueWp`) | 1 / 2 / 4 / 8 WP: sets a good's own work only (the frame − its first recipe's inputs, at least 0.5 WP: what a tile pays a unit), never a price |
| Durable goods (woodenware, pottery, glassware, iron and steel tools) | drawn at 1/4 the basket rate |

### Work output (D-0302, D-0303)

| Tunable | Value |
|---|---|
| Worker output W(skill) | 1 + 0.35 × (skill − 1): 1.0 at 1, 3.8 at 9, 5.55 at 14, 7.65 at 20; the skill at the level its attribute makes it, × (1 + 0.05 × (attribute − 10)) (D-0346: Lv 9 with a 13 works at 10.35, W 4.27) |
| Building mods | +25% each running toggle (D-0639, E-0230: was +8%); +5% each tier step T2–T4 (D-0643: was +15%; D-0639 had it at 0; the War Room's 2★ odds read its tier steps, not this mod); gold levels +5% a level; relic +1% a score point, cap +15% |
| Worker mods | Diligent +10% (Lazy −10%), a wanted trait +10% (the attribute acts on the skill level inside W) |
| Make-until target step | the listed "make until" choice raises a good's target by 40 WP of it (40 wood, 10 iron), rounded up to 5 (D-0324) |
| Toggle input | goods worth half the extra output it adds (at +25%: an eighth of the work it adds to a week, in the good's value): a production building's work its tiles take, any other the workers' work (D-0800), so 2 WP back for 1 at any tile count |
| Service points (need buildings) | building output × 0.4, added to each served merc's need score |

### Mercs: XP, Morale, wages (D-0291, D-0298, D-0300)

| Lv | W | Wage (gold/wk) | XP to next | Morale to reach this Lv |
|---|---|---|---|---|
| 1 | 1.00 | 2 | 20 | 0 |
| 2 | 1.35 | 3 | 32 | 0 |
| 3 | 1.70 | 4 | 48 | 1.5 |
| 4 | 2.05 | 5 | 68 | 2.5 |
| 5 | 2.40 | 6 | 92 | 3 |
| 6 | 2.75 | 7 | 120 | 3.5 |
| 7 | 3.10 | 8 | 152 | 4 |
| 8 | 3.45 | 10 | 188 | 4.5 |
| **9** | 3.80 | 11 | 228 | **5** (every need through T1 ≈ 6 + service) |
| 10 | 4.15 | 13 | 272 | 18 |
| 11 | 4.50 | 14 | 320 | 27 |
| 12 | 4.85 | 16 | 372 | 35 |
| 13 | 5.20 | 18 | 428 | 42 |
| **14** | 5.55 | 20 | 488 | **44** (through T2 ≈ 42 + service) |
| 15 | 5.90 | 22 | 552 | 60 |
| 16 | 6.25 | 24 | 620 | 73 |
| 17 | 6.60 | 26 | 692 | 87 |
| **18** | 6.95 | 28 | 768 | **95** (through T3 ≈ 90 + service) |
| 19 | 7.30 | 30 | 848 | 125 |
| **20** | 7.65 | 33 | – | **165** (through T4 ≈ 158 + service) |

- **XP formula:** 20 + 10(L − 1) + 2(L − 1)², and every step from Lv 2 up costs 15% more (D-0711: XP ran ahead of Morale from week 21; Lv 1 to 2 stays 20); 7,251 XP from Lv 1 to 20 (was 6,308). **Merc XP a week:** home work 15 (E-0102: was 10) × (1 + 0.05 × (level − 1)) (E-0039 round 2: at a flat 10 home mercs ran 4–5 levels behind their Morale); Trainee 30, was 20 (a merc Trainee also drills each battle skill: 20 skill XP a week × the training output, E-0043 round 8b); a quest goer 30 / 45 / 68 (easy / medium / hard; E-0102 ×1.5, was 20 / 30 / 45) × (1 + 0.1 × (quest level − 1)). INT no longer moves merc XP; it adds 1% a point to every non-battle skill's working level (D-0334, replacing D-0298's INT ±1% merc XP).
- **Skill XP** (the same table): a worker's Job skill 10 a week; each battle skill 10 a fight it fights (E-0039: at 4 the battle skills fell about 5 levels behind merc levels); a check's skill 20 (E-0039 round 3: at 5, skills with no Job, such as Roguery, never left level 1, so a check was a coin flip nobody could improve).
- **Wage** = round(2 × W(level) × (1 + 0.06 × (level − 1))) gold a week: a fifth of the merc's bare work at Lv 1, rising a level faster than quest pay does (D-0526, E-0183: at 0.03 wages sat at 16-18% of quest pay late, now 23-25%; 0.08 overshot to 35% and starved late Morale; E-0039: a flat fifth let gold pile late); Temperate −20%, Greedy +20%. Thralls and captives draw none (D-0428).
- **Morale building places** (D-0760, D-0771, E-0340): each Morale building's worker place opens at tier 2 (`P.base.placeTier`, one table; the Market's Trader too, D-0780); below it, and at every tier, it stands for `P.base.needStanding` = 1 work with nobody in it (one starter worker's). E-0340: hands free for goods and Prestige in weeks 1-20 5.33 → 6.15, rungs at 60 / 120 23.0 / 36.5 → 28.0 / 38.3, Morale-walled 16.5% → 9.8%.
- **Morale:** each served item gives its tier (1–4) in points; service points on top; an unmet basic need: Food −2 (at zero Food Morale, the ration alone included, D-0456 item 2), Drink −2, Hygiene −1, Clothing −1 (none of its goods drawn, D-0546). Traits ±1–2, room relic +score ÷ 3.
- **Food, Drink and the calendar (D-0426, D-0449, placeholders):** a merc leaves on its 3rd short Food week in a row (fed = at least half of its Food basket, D-0530, was 60% in D-0510; one leaves a week at most), counted from game week 1 with no forage grace; Drink takes the same ladder on its basket (D-0449, built). A 12-week year, winter weeks 9 to 11 of the first year (3 weeks), forecast 4 weeks ahead, the Market's food ×2 in winter. The bench prints the mercs left over Food or Drink and the Food stock before each winter; the opening and the first winter are to be re-benched (E-0105's winter survival re-checked against the starting stock).
- **The basic five rations and the needs floor (D-0450, D-0451, built):** every merc draws a weekly ration of Food, Drink, Hygiene, Clothing and Medicine from week 1 with no building (tier-1 goods before the building: vegetables, water, wood, linen, herbs), and keeps at least one good on for each (Entertainment is exempt and may be fully off), so the floor consumption runs from week 1. The baskets stay as D-0302 sizes them; the bench checks goods supply against them, and that the Hygiene ration's wood does not eat the opening's first buildings (BT-006, D-0452).
- **Lv 3 to 8 (BT-002, E-0101):** 1.5 / 2.5 / 3 / 3.5 / 4 / 4.5 (were 1 / 1 / 1.5 / 2 / 3 / 4). Lv 2 stays an early success (Food served, 0); a tier-1 item with its service is about 1.4, so the first Mess Hall carries a merc to Lv 2, a second need building to Lv 4, three tier-1 needs to Lv 7 and all six to the Lv 9 anchor.
- **Morale between the anchors** (D-0526, E-0183: Lv 10-13 12 / 21 / 30 / 41 -> 18 / 27 / 35 / 42, the Morale gate held 15-20% of mercs in weeks 31-90, now 20% and 32%; before that, E-0039 round 3; E-0101 moved them back most of the way, to 11 / 18 / 26 / 36, and Lv 15-17 to 58 / 71 / 84; E-0102 to 12 / 21 / 30 / 41 and 60 / 73 / 87, with XP x1.5, so the Morale-walled share reaches 10%): Lv 10–13 took 8 / 14 / 21 / 31 (were 12 / 18 / 25 / 34), so the first tier-2 items lift a level; the step from 5 to 12 was a cliff the top fighter sat at for weeks. The anchors (Lv 9 / 14 / 18 / 20, D-0300) stay.

### Baskets, Morale and Terror (D-0299, D-0300, D-0302)

| Tunable | Value |
|---|---|
| Basket Q (per need, per merc, per week) | **0.15 units**, split across the goods that merc gets; a short good is shared out by the part the stock covers and keeps its share (E-0043 round 8b); in Food and Drink a good with none in stock leaves the basket and its share goes to the need's other goods (D-0531) |
| An item's draw (D-0791, D-0789, D-0806) | its basket share × **`itemWp` 1 / 1.5 / 3.5 / 7 WP** by the item's tier (D-0806, E-0353; was 1 / 2.5 / 5.5 / 14: inside the split basket a Morale point's weekly cost now rises 0.014 / 0.017 / 0.020 WP from tier 2 to 4, was 0.031 / 0.024 / 0.039; every item to tier T on, a merc draws 0.75 / 1.26 / 2.07 / 3.46 WP a week, was 0.75 / 1.85 / 3.01 / 5.68; upkeep by level monotone; the full tier-4 basket under a top home worker's work net of wage, 6.1 WP and 26 gold at weeks 211-240; the bench prints the curve) ÷ its good's value (`goodValue`, the chain cost toggles divide by): every item of a tier costs the same WP of goods for its points, a cheap good drawn in bulk (Washing 0.375 water alone in a basket, was 0.15), a dear one sparingly (Boots 0.075, was 0.15); durables at the same budget since D-0806 (`durableRate` 1; at 1/4 seven durables lowered their basket when switched on); the tier-1 ration the same (linen 0.10). The budget is the mean value of each tier's item goods, so total demand held within 4% (E-0350) |
| Basket by need tier served (all items) | before D-0791 a unit averaged 1 / 1.75 / 2.7 / 4.3 WP at T1 / T2 / T3 / T4 (the sketch; measured on the ledger 1.08 / 2.48 / 5.35 / 13.95); since D-0791 an item's share costs exactly its tier's `itemWp` |
| Thrall dread basket | 2Q per dread (Keep, Discipline) = 4Q, two thirds of a merc's 6Q; captives in the pens draw none (D-0428) |
| Terror | each served dread item gives 2 × its tier; Discipline adds the Thrall masters' service, the whole score x the handled share min(1, masters x 4 / thralls) (D-0812 point 3, D-0816); Keep adds the Yard's effectiveness |
| Terror needed per level | the Morale column above |

### Prestige (D-0292, D-0300, D-0307)

| Source | Prestige held |
|---|---|
| ~~Each building standing~~ | 0: removed (D-0363, BT-001; was 3) |
| ~~Each upgrade owned that holds Prestige~~ | 0: removed (D-0606; was 1, each capped slot copy, room and cell) |
| Each relic placed | its star (1–5) |
| A **staffed** Prestige building | 31 × its work (Σ worker W × (1 + worker mods) × (1 + building mods)) (D-0665, D-0666, E-0260: no division by the Job's places, no part per tier, nothing unstaffed; was 14.5 × its tier + 26 × work ÷ the Job's max slots) |
| Unique bonus (not walked) | 20% × the building's max × x ÷ (x + k), k = the stat around week 120 |

The Prestige ladder (D-0366, D-0367, E-0101): rung k at 33 + 11k + 0.5k² held, plus 16 from rung 1 on (33, 61, 73, 87, 101, 117 …; E-0260: was 30 (D-0478, E-0143: was 32); 33 is above a lone Library's starting Scribe in week 1 (31 × work 1.0) and the Scribe's growing work reaches it in weeks 2 to 4; the 16 puts rung 1 beyond the second Prestige source's lump), the first a 3★ recruit Unknown, then gold, goods, gold and a prize in a cycle, the prizes a relic, a captive and a recruit at 3★ rising ½★ a round to 4★, no Material (D-0426 item 4, D-0443 after D-0366, [prestige.md](prestige.md) "The ladder"; a captive prize pays a recruit before the pens); paid once, on the weekly recount. A building with more places holds more (D-0665); `buildingMax` 220 now only scales the unique bonus. Unstaffed, it holds nothing (D-0666).

| Prestige cost | Value |
|---|---|
| Research, Morale section | 5 + 1 × Morale nodes bought (5, 6, 7 … 10; D-0643, E-0230: was 4 + 3, 4 … 19, so the Infirmary met second to fifth cost 7 to 16) |
| Research, Prestige section | 5 + 5 × Prestige nodes bought (5 … 35) |
| Research, Captives / Production / Quest | 2 + 2 × depth + nodes bought in that section |
| Tier step to T2 / T3 / T4 | 3 / 6 / 10 |
| Any other node at T1 / T2 / T3 / T4 (yield, toggle, special, effectiveness) | 1 / 2 / 4 / 6 |
| Job slot | 1 + copies already bought; an unlimited Job's slot 0 (D-0455, built: unlimited upgrades cost no Prestige) |
| Boost (a good's +5% Effectiveness at a building) | 5 × 1.25 a copy, held (D-0549, built; placeholder) |
| Auto tiles research | 0: gold only, 150 g (D-0549, built; placeholder) |
| Room or cell | 1 + copies bought past the start |
| Relic-slot node | 3 |

### Build and upgrade costs (goods and gold) (D-0301, D-0302, D-0307)

| Node tier | Build | Tier step | Other node | Slot, room or cell |
|---|---|---|---|---|
| T1 | 2 WP + 25 g | – | 1 WP + 15 g | 1 WP + 10 g |
| T2 | 3 WP + 120 g | 3 WP + 150 g | 1.5 WP + 60 g | 1 WP + 40 g |
| T3 | 12 WP + 400 g | 15 WP + 500 g | 6 WP + 200 g | 4 WP + 120 g |
| T4 | 36 WP + 1,200 g | 48 WP + 1,600 g | 18 WP + 600 g | 9 WP + 300 g |

From T2 up the goods are 0.6–0.75 × E-0038's (E-0039 round 2: goods walled 50–80% of blocked weeks while gold piled to 7k–27k; raising gold as well made gold the wall). Round 7 cut tier 2's wood a further quarter (4 / 4 / 2 / 1.5 → 3 / 3 / 1.5 / 1; playtest 5: wood the wall all game while gold piled); moving that wood into gold instead made gold the wall in 53–84% of blocked weeks.

- A building's node tier for Build is its intro tier: the tier of its starting good (Smithy 3, the Shrine and the Laboratory 4, D-0574); need, Prestige and quest buildings 1 (the Market too, since E-0043 round 8b: the early bridge from gold to goods; E-0042: tier-1 wood walled weeks 5–13 while 472 g sat idle until the Market), captive buildings, Training Ground, Training Pit and Colosseum 2.
- **Materials pay one rung below:** a tier-N cost is paid in the ladder's tier N−1 materials (T1 and T2 in wood; T3 in planks or stone; T4 in iron or clay). Each further worker slot copy ×1.8 (compounding, D-0549; D-0554 budget, was ×1.5), its goods too; room or cell copy +25%. A production tile 25 / 80 / 200 / 400 g by the building's Build tier, × 1.2 a tile bought (D-0549; D-0554 budget, was 20 g × 1.25 at every tier).
- **Seed** for a raw gatherable's yield of a tier-2 or higher good: 3 units of the good (Market price if not in stock). A tier-1 good's yield (water, flax) takes none, so the first water never costs water (D-0644; `P.base.seedFromTier`).

### Boosts (D-0453, amended by D-0549: the end-game sink; built; every number a placeholder for the balancer)

| | Value |
|---|---|
| Per copy | +5% Effectiveness for that good's tiles at that building (added to the building's Effectiveness for that good) |
| Gold | 400 g, × 1.5 a copy |
| Prestige | ◆5, × 1.25 a copy, held (an entry: a shortfall dims the newest boost) |
| Goods | none; no cap |

The auto-player buys one only from gold its goal does not need and Prestige to spare, the fastest payback first (at last week's tile plan, within 30 weeks); the bench prints copies and gold. Open for the balancer: percent, both growths, the payback habit.

### Production tiles (D-0549, built; priced by budget in D-0554)

| | Value |
|---|---|
| Tiles when built | 2 (D-0555, the designer: "three is weird"; was 3) |
| A bought tile | 25 / 80 / 200 / 400 g by the building's Build tier T1–T4, × 1.2 a tile bought (gold only; D-0554, was 20 g × 1.25 at every tier) |
| Worker slot copy | its price × 1.8 a copy, gold and goods (compounding; D-0554, was × 1.5; before D-0549 +50% a copy) |
| Auto tiles research | 150 g, no Prestige; open once a gatherer or workshop reaches its second step |
| Skill gates (D-0552) | by good, Job skill level 2 to 11 (`P.base.tile.minSkill`; unlisted goods none) |

### Housing (D-0300, D-0318)

Rooms and cells by tier: `P.base.dormRooms`, `P.base.cells` (D-0809's 4 / 8 / 12 / 15 / 17 and 2 / 2 / 4 / 8 / 10 from the balancer's branch; was 4 / 8 / 12 / 16 / 20 and 2 / 4 / 8 / 12 / 16, E-0039: hands, not goods, walled every need building at 6 / 10). Past the top tier a room or cell costs the rising price x `P.base.extraRoomGrowth` (2) per room past the cap (D-0809 point 3). **The key knob is the overall manpower limit (D-0813, D-0815, D-0843):** mercs + `P.base.thrallHousing` (0.5, D-0843) x thralls against `P.prestige.manpower` base 6 + perRung 0.5 x rungs paid, a soft cap: over it every unit's Morale (Terror) supports ceil(points over x `overLevels` 5) levels fewer (D-0839, D-0840; E-0356 compared a company kept one point over against one at the limit) (the record's pace: rung 4 about week 10, 8; about 28 rungs at week 60, 20; about 39 at week 120, 25.5); with it binding, the room and cell ladders may be relaxed. Thrall masters: `P.captives.thrallsPerMaster` 4 thralls a master (move it with thrallHousing keeping D-0843's anchor: a master and the thralls he handles = one merc fewer than the thralls). The bench prints manpower used and the limit at weeks 20 / 60 / 120 / 240, weeks at or over the limit, the weeks over it and the most points over, masters against thralls and the handled share. Captives' Yard pens (captives, the plenty, free): 4 when built, +4 a tier (sketch, D-0428, BT-011). Captive buildings are wanted once a need reaches tier 2, or sooner when the rooms are full.

### Quests (D-0305, D-0321)

**Budget (WP)** = squad size × difficulty (easy 2.5, medium 4, hard 6) × W(min(level, 15)) × (1 + 0.05 × (level − 1)) × (1 + 0.4 × (star − 1)) (D-0477, E-0139: was 0.15; a star is the richer quest): a quest pays 2.5–6 weeks of its squad's bare home work (E-0039 round 2: medium 3.5 → 4 as its level rose by one, 0.04 → 0.05 a level; round 4: hard 5 → 6 as it moved to the medium's level, so its odds, about 54% against 76%, are worth taking). Per goer at 1★, in gold:

| Quest level | 1 | 3 | 5 | 7 | 9 | 12 | 14 | 16 | 18 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|
| Easy | 25 | 47 | 72 | 101 | 133 | 188 | 229 | 258 | 273 | 288 |
| Medium | 40 | 75 | 115 | 161 | 213 | 301 | 366 | 413 | 437 | 460 |
| Hard | 60 | 113 | 173 | 242 | 319 | 451 | 550 | 619 | 655 | 690 |

- **Drops:** easy 1, medium 2, hard 3 (D-0604: a hard quest's three drops now fill its three nodes, one on its check; the count and the budget are unchanged). A quarter are goods bundles: 20% of the medium's budget at the quest's level (round 5: of its own budget, hard's bulk goods ate its gold), counted at 50%, so the bundle is worth 40% of the budget at home (the **goods discount**: 2×). D-0426 item 4: a plain slot pays gold 30% of the time (`P.quest.goldDropShare`), so Unknowns are 45% of the slots; their kinds are recruit 30, captive 20, Material 2 by weight (relic Unknowns are gone, D-0427). Materials are rare and gated by the forge (D-0426, D-0427); captive Unknowns are gated by the pens and common once they exist (D-0428); the split is the balancer's (BT-011). Quality (the lean budget, D-0472 item 1) 1★, +½★ at 25% + 10% a quest star above 1, another +½★ at 5% a quest star. The rest of the budget is gold.
- **The War Room's board upgrades (D-0804; starting numbers, the balancer's):** as built the board is easy and medium; **Hard Quests** (War Room tier 1, the tier-1 upgrade price: ◆1, 1 wood, 15 gold) adds the weekly hard quest; **Nightmare Quests** (tier 3: ◆4, 200 gold, tier-3 goods; the War Room's steps to tier 3 first: ◆3 + 150 gold, ◆6 + 500 gold) adds a standing nightmare. The nightmare: `enemyBudget.nightmare` 3.3 (hard 2.75), `budgetDifficulty.nightmare` 11 (hard 7.5; 6.7 a unit of enemy budget, the medium-to-hard step, carried on), so it pays 1.47 times the hard quest at the same level, size and star (squad 2 at Lv 8: 1,025 against 699 gold; squad 3 at Lv 10: 1,986 against 1,354); hard's offset (+ 1) on the world level of the week it was dealt, three fights and a check, three drops, two mods, `questXp.nightmare` 100 (hard 68), `nightmareWeeks` 4. Auto-player: `HABITS.hardWant` 88 (an early buy), `nightmareWant` 80 and the War Room's steps to tier 3 at 70 once Hard Quests stands. Early weeks have no hard quest until the first upgrade: quest gold, hard's shown odds and the trap seeds move (the balancer re-reads them). In two quick auto-played games (seeds 1 and 2, 120 weeks) Hard Quests came in weeks 9 and 4, Nightmare Quests in weeks 59 and 59; the auto-player took the nightmare 3 and 6 times and won 2 and 6 (one wipe; that was before D-0828, when a failed try left the card standing). Its upgrades went dark in some weeks (Prestige short), taking the hard quest off those boards.
- **Squad size:** 2 once the second-best fighter reaches Lv 2, 3 once the third-best reaches Lv 6 (E-0039 round 4: off the top fighter's level, Lv 4 / 10 in round 3, squad 3 came with a third fighter at Lv 2–5).
- **Quest level** is the world level (D-0507 item 1, D-0520, D-0521; quests.md "The board"): round(`worldBase` 5 + `worldPerRung` 0.2 × Prestige rungs paid), clamped to the board squad's fighting level − `worldClampDown` 2 .. + `worldClampUp` 1 and to 1..25; easy at it − 1, medium at it, hard at it + 1 (`levelOffset`). E-0175's replay: rungs grow about 0.24 a week while the competent squad's fighting level flattens after week 60 (9-11 at week 60, 14-15 at week 240), and one quest level over the squad costs 50-90 points of played-out odds while one under costs only pay, so the clamp is asymmetric; in that replay 4 + rungs ÷ 5 tracked the squad within −0.9..+0.6 levels by band, and rungs ÷ 2.5 clamped ± 4 spirals from week 61. In play (E-0177, D-0522) the squad outgrows 4 + rungs ÷ 5 in weeks 31-120 (the hard sure, 63-70% of takes, pay 123-127% of the squad-set board's); at 5 the world sits 0.3-1.0 under the band's top (at the + 1 clamp most of weeks 121-240), quest pay is 102-107% of the old board's in weeks 31-120 and 76% in weeks 1-30, the hard share 31-48%, the easy card 90-95% (under 70% in 1-8% of weeks), the best card under 40% at most 2 weeks running, deaths 1.6 per 100 weeks. The squad's fighting level (each merc's best battle skill, attribute factor in, D-0332), not its merc level, is taken as the level whose strength (HP × damage, the foe table's merc columns) is the squad's mean strength (E-0039 round 7: the plain mean let a Lv 6 third fighter pull the board from Lv 9 to Lv 7 under two Lv 11–12 fighters); before D-0521 it set the board: easy at it − 1, medium and hard at it + 1 (E-0039 round 6: with D-0324's heal after each fight the same squads won medium 96% and hard 88% at + 0, at + 1 86% and 68%); hard is 2 fights with 2 battle mods (4 before D-0604), never Regenerating with Single target or Evasive (round 5: those stall pairs set hard at 0% or ~100% by its mods more than its level; quests.md Open details). **The enemy budget by difficulty** (D-0604, E-0217; replaces the part level below): `enemyBudget` easy 2.7, medium 2.4, hard 2.5 plain fights a quest at the card's own level (about 2.25 / 2.4 / 3.0 at the world level: 1 / 1.07 / 1.33 of an easy quest's foe) (a plain fight: the level row's foe HP and damage × squad size, with the mods, sizeThreat and the foe scales), shared over the fights, each normal fight budget ÷ (normal fights + `bossShare` 1.2), the boss fight 1.2 of that, on HP and damage together; with 3 / 2 / 2 fights a normal fight is × 0.84 / 1.09 / 1.14, the boss fight × 1.01 / 1.31 / 1.36. **Before D-0604, a part level by difficulty** (E-0039 round 7; E-0043 round 8b): medium's foes × 1.1 and hard's × 1.0 in HP and damage (since BT-003 and D-0522: easy 1, medium 0.97, hard 0.92) (a whole level is 1.2 on each; round 7's 1.18 / 1.08 were set on the analytic estimate, and on the played-out odds left hard under 10% on 40–60% of boards and medium on 40%, at every squad size, `cli curve`): one whole level moved the board's hard odds for the board squad from 92% to 10% at the median (`board.ts`, 4 seeds, weeks 20–120), and these read medium 92%, hard 70% (playtest 5 asked for top-squad hard at 60–80%). The auto-player, choosing by expected value, then took easy 45% of weeks, medium 29%, hard 26%, and won 99%, 90% and 95% of them (round 7's exit bench). **The fighter curve** (`npm run -s cli -- curve`, E-0043 round 8b) prints the board's odds for the auto-player's squad by week band, squad size and difficulty: the mean, the share at 50% or more, the share under 10%, and the boards around each squad-size step.
- **Board threat (BT-003, D-0423, D-0424; E-0101, E-0102):** the foes' HP and damage also took a part level by difficulty (until D-0604's enemy budget), easy 1 / medium 0.94 / hard 0.92 (E-0101 had 1 / 1 / 0.95; a 0.03 step moves a card's shown odds by about 6 points), and by squad size 1 / 2 / 3, 1.4 / 1.12 / 1 (the founder alone out-fights the table; since E-0207's follow-up 1 / 1.12 / 1, and since D-0604's fewer and stronger fights 1 / 1.06 / 1, E-0217: at 1.12 a squad of two, weeks 5 to 30, read medium and hard odds 62 / 26% in weeks 1-20 against main's 75 / 35%). The shown odds of the squad a player would send read, over 8 seeds x 120 weeks, easy about 90 to 95%, medium 50 to 83% and hard 37 to 75% by 15-week band (seeds vary by 20 to 30 points). The cards are bimodal (a hard card is a sure win or out of reach far more often than in between; a larger fight luck, `formSpread` 0.7, and a smaller Weak/Resist swing did not change it), so a chooser who takes the best card it likely wins takes sure ones: the taken win rates stay 88 to 98%. The board shows the spread; what a careful player picks is theirs.
- **Checks** (D-0324, D-0346, D-0325: stars never count; the attribute does): level = effective skill level × (1 + 0.05 × (attribute − 10)); pass = 70% + 65% × (level ÷ quest level − 1), clamped 5–95%: trained to the quest level 70%, with a 12–13 attribute about 77–80%, half the level 38%, no skill 5% (E-0039 round 6; rounds 4–5 counted the stars). The check-skill deal leads with up to 3 skills the board's squad answers (passes 50%+), drawn at random among all it answers, then skills someone on the roster answers, never a skill nobody holds (E-0043 round 8b: the random fill made 5% checks a recurring 48–84 g tax); each check takes a squad skill 70% of the time, else one of the rest (bring a specialist); a check fails the quest only if that squad passes it 50% or more (round 7: the top 3 by odds made nearly every check Nature or Athletics and gates at 48% were the only hard losses, playtest 5; round 5: about 3 in 4 checks asked a skill nobody in the squad held). A pass adds 10% of the budget; a fail cuts half that, 5% (E-0043 round 8b: a fair stake); the cut comes off the banked gold first.
- **Wipe:** keeps what was banked (E-0039 round 4, ruling c; was 20% of the gold).
- **Quest star:** 1★; the War Room's tier steps add odds of 2★ and 3★ (each tier step +20% for a star; D-0477, was 15%; D-0639: read off the tier, its gold levels and relic a step per 0.15 of its other Effectiveness above 1). A star raises the budget +40% and leaves the foes as they are (D-0507 item 3, D-0518: was ×1.05 a star, D-0477, and ×1.1 before E-0138, which made the War Room spec a trap); a drop's ½★ odds are 25% + 30% a quest star above 1, the second ½★ 15% a quest star (D-0477: was 10% and 5%), so the quest star carries the tickets' rise over the game.

**Unknown value** R(★, L) = 20 gold × 1.6 a half star above 1★ × (1 + 0.15 × (L − 1)):

| Level | 1★ | 1½★ | 2★ | 2½★ | 3★ | 3½★ | 4★ | 4½★ | 5★ |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 20 | 32 | 51 | 82 | 131 | 210 | 336 | 537 | 859 |
| 10 | 47 | 75 | 120 | 193 | 308 | 493 | 789 | 1,262 | 2,019 |
| 20 | 77 | 123 | 197 | 315 | 505 | 807 | 1,292 | 2,067 | 3,307 |

- **Sell floor:** an Unknown sells at its ticket value, built from its leans: R(base★, L) + R(1★, L) × Σ chance × worth, a starred lean's worth R(★)/R(1★) − 1, an unstarred one 0.5, base★ 1 for a unit and the inherent star for a Material (a captive Unknown × the captive multiplier, 1; D-0472 item 5); a revealed relic or material at R of its star and level; a revealed captive at R(1★) × unitWorth × (1 + 0.15 × (best BASE skill − 1)), unitWorth = 1 + 0.11 × Σ (R(★)/R(1★) − 1) over its starred skills (D-0472 item 6; Claude's reading of D-0428, from D-0404 item 4; BT-011); a thrall at R(1★) × unitWorth × (1 + 0.15 × (thrall level − 1)), as shipped; R at the Unknown's level; the unit star prices nothing (D-0464 item 2) (E-0039 round 3: at 1.5 × R an early captive worker sold for about four quests' gold). A Captive buyer pays a fixed premium above the Market floor (D-0428; BT-011).
- **Numbers moved in the 2026-11-16 overnight pass (E-0350; D-0791, D-0792):** `P.morale.itemWp` new, 1 / 2.5 / 5.5 / 14 (an item draws its tier's WP budget of its good); `P.base.decay` gold 1% -> 0.75%, goods 1% -> 0.25%, perishable 3% -> 1%; `P.quest.enemyBudget.hard` 2.8 -> 2.75; `P.base.tile.minSkill` parchment 6 -> 4, fruit 6 -> 4; data: the Work Yard's tier-2 toggle draws rope (Rope Slings; was Work Boots on boots), its tier-3 toggle boots (Work Boots; was Iron Axes on iron tools), Hunter's Lodge Gear Belts draws leather (was belts and clasps), the Museum's Preserving soap (was spirits); auto-player: `HABITS.rationShortSlot` Food and Drink 102 (new), a Morale item switches off for the Food, Drink and Medicine baskets' share of its good. Follow-up (D-0793): the auto-player keeps a Prestige building's only worker home when its absence alone would drop Prestige held under in use (`HABITS.keepPrestigeWorker`), and beds any injured merc while the gold past the wage reserve pays the fee (`HABITS.bedAnyInjured`; was fighters and two-injury mercs only): injured share late 22% -> 13%, deaths 1.4 -> 0.8 a 100 weeks; no number moved. R6 (D-0794): the auto-player opens a further Prestige building only while at most one stands unstaffed (`HABITS.staffBeforePrestige`, `prestigeAhead` 1) and its cost fits the held with this week's squad away (`prestigeAwayCheck`); a dip frees the newest unstaffed Prestige building's research first and the Dormitory last; `keepPrestigeWorker` off again: every 12 x 60 seed 22-31 rungs by week 60, no merc left, hard's shown odds 64.8% (over its window; hard 2.8 read 58.6% but dropped another seed to 15 rungs, so 2.75 stays).
- **Numbers moved in the E-0353 bench (D-0805, D-0806; 2026-11-16):** `P.morale.itemWp` 1 / 2.5 / 5.5 / 14 -> **1 / 1.5 / 3.5 / 7**; `P.base.durableRate` 0.25 -> **1**; the Market's week wares distinct goods; auto-player: the ration draw read as the engine's baskets draw it, a plain Market Unknown bought on the premium's gold rule, the Trader works the stall for tickets (`HABITS.traderTicketSlot` 40). **The late game, first measured (3 seeds x 240):** gold held levels at 1.5-2.2 weeks of income (median 4,602 at 240), gold in 2,600 a week by weeks 211-240; it goes to upgrades (760-990 a week), the Market's goods (870-1,160), wages (510), tiles (85-120) and healing (60-110); no output boost, gold level, Skill Star-up or Guild Vaults level is bought in 240 weeks (a Vaults level would save 14 gold-equivalent a week at weeks 211-240); production work no tile takes rises from 11% (weeks 31-60) to 33% (211-240); idle gold after week 120 52% of seed-weeks (aim under 5%); rungs 53-57 by week 240.
- **Decay** (D-0790; D-0792, E-0350: was goods 1%, perishable 3%, gold 1%): goods **0.25%** a week, perishable goods **1%**, gold **0.75%** (rounded down; none on a debt), `P.base.decay`. At the first values goods decay took 30% of the goods the base made in weeks 1-30 and hard's shown odds fell to 34.5% (53.7% with no decay: the Morale goods it ate kept levels down); at these, weeks 1-30 lose 1.6% of the gold coming in and about 0.4 WP of goods a week, and late gold holds about 3,150 in weeks 91-120 (1,933 at week 120 on the bench), its slope over weeks 100-120 between -40 and +55 a week by seed (no decay: 4,200 held, one seed 19,500); Guild Vaults at the Market's tier 4 slows every rate 10% a level, eight levels, `P.base.decaySlow` (cost: the tier-4 other node × 1.5 a level, Prestige 6 + the level − 1). A stock settles where the weekly surplus equals the rate × the stock: 1 unit a week of surplus holds 400 units of a durable good, 100 of a perishable one. The node is seldom worth it below a big hoard (its first level gives back about 3 gold a week at 3,000 gold; E-0350): an endgame relief, as meant.
- **Market:** buys at 2 × value, Unknowns and goods alike (a good at 2 × `goodValue`, D-0800: wood 20 gold, iron 110, potion 310, so the stall never sells under the making cost); 7 wares a week, distinct goods bundles none already on the stall (D-0806) but, by chance, one plain Unknown (D-0795, D-0811: `P.roster.marketTicket` none 0.10 of weeks with no Trader at work that week; with one 0.5 / 0.75 / 1.0 by Market tier 2 / 3 / 4, was 0.35; measured over 4,000 weeks each), and always every tier-1 good (wood first), the build materials up to its tier and, from Market T2, the goods of the built need buildings' items up to its tier, in bundles of 5 / 8 / 12 / 16 units by Market tier (E-0039 round 4, ruling e; round 5: gold buys Morale without a production chain). The week's goods wares are 5-unit bundles, three in four of them a good the base uses or builds with (its served goods and the build materials up to its next tier step); quest goods drops lean the same way (E-0039 round 2: gold piled while the base waited on wood, and the Market showed a given good about once in 30 weeks). **Without a Trader (D-0329)** only the small stock of goods sells: the goods among the first 2 of the week's wares and the standing goods in 5-unit bundles; an Unknown on the stall sells to whoever looks (D-0795). **Premium tickets** (D-0795): each Market tier's shows with chance 0.15 a week (`P.roster.marketTicket.premium`; tier 4 about one in two weeks), only when a Trader worked the stall, at the roster's top level, the floor-star row 2 above the wares' plus ½★ (never the plain 1★), at 4 × value (sketch 3–5×; E-0044). Less gold leaves through the stall than when tickets and premiums sold every week: unbenched (the balancer's one bench after the build). D-0770: with a Trader at work a ware's quality star reads the Inn's rows (`P.quest.innRows`) at the Trader's work; with no Trader the old no-Trader row (90 / 8 / 2%) stands. D-0780: the Trader place opens at tier 2 (`P.base.placeTier.Market`).

### Foes by quest level (D-0297, D-0315)

Bare merc at level L (CON 10): HP 100 × 1.2^(L−1); base damage 10 × 1.2^(L−1) a second per 100%/s of ability. The foe table scales with g(L) = 1.2^(L−1) × lead(L) (a quest star no longer scales the foes, D-0518: was 1.05^(quest star − 1), D-0477), with **lead(L) = 1 + 0.02 × (L − 3)** past Lv 3: the foes run ahead of skill alone, 14% at Lv 10, 30% at Lv 18, for relics, Morale and the answers (10–40%) to close.

| Quest level | 1 | 3 | 5 | 8 | 10 | 12 | 14 | 16 | 18 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|
| lead(L) | 1.00 | 1.00 | 1.04 | 1.10 | 1.14 | 1.18 | 1.22 | 1.26 | 1.30 | 1.34 |
| Foe HP per squad member, a fight | 500 | 720 | 1,078 | 1,971 | 2,941 | 4,384 | 6,527 | 9,706 | 14,421 | 21,405 |
| Foe damage/s per squad member | 0.6 | 0.9 | 1.3 | 2.4 | 3.5 | 5.3 | 7.8 | 11.6 | 17.3 | 25.7 |

A fight's totals are the row × squad size × the fight's share of the quest's enemy budget (D-0604, Quests above); its foes share them (2–4 foes; Swarm 5, Single target 1); a boss takes two shares. **Even threat** (D-0310, E-0039 round 7): each battle mod multiplies its quest's foe HP and damage, Swarm 1.18, Single target 0.95, Regenerating 0.9, Evasive and Thorns 1 (sim, the auto-player's squads, fights only, at 1 each: hard won 76% with Swarm, 37% with Single target, 55% over all; after: 47–60% by mod). Each foe hits on a 3-second timer (boss 4 s): hit = its share of damage/s × timer. Aim: a fight lasts about 35 s and a medium quest costs a typical squad about a third of its HP before answers. The bench tunes this table first.

**The shown odds** (the board, the run screen, the auto-player; E-0043 round 8a) are the real fight played out: `P.fight.oddsRuns` = 64 runs of the quest's fights with HP carried, injuries (the 4th kills), D-0324's heal, on local seeds (never the save's rng), stopping at `oddsFirstRuns` = 24 (or half the runs) when every run so far won or every one lost; a share is shown as (won + ½) ÷ (runs + 1). They include each fight's foe form (a factor on every foe hit, log-uniform, spread `P.fight.formSpread` = 0.3: the fight's luck, E-0043 round 8b; without it every quest read 4% or 96%). They say what a run costs: the share of runs where someone goes down, the injuries a run, and the share where a merc dies. `npm run -s cli -- calib` measures them against the real run (calibration bins); round 8a: every bin with 10 or more quests within 2 points (the analytic estimate below: up to 20 points off, E-0042: it under-read a fight's HP cost 1.3–2.3×). The analytic estimate below now only ranks the auto-player's squad combinations before the shown odds judge the best few.

**The analytic estimate** (`estimateFight`, `quickQuest`) is calibrated against the sim (E-0039 round 4, `calib.ts` on real auto-player squads; refit in round 7 with the mods' threat in), `P.fight.estimateCal` = [fight length, foe damage a second], sim ÷ the raw estimate: by squad size 1 / 2 / 3: [1.11, 0.99] / [1.15, 0.97] / [1.1, 0.59]; then × each battle mod: Swarm [1.04, 1.09], Single target [0.96, 1.06], Evasive [1.08, 1.19], Thorns [1.01, 1.12], Regenerating [1.24, 1.15] (each mod's foe damage set so the quest estimate meets the sim by mod, `modwin.ts`: at the fight fit Swarm and Regenerating hards read 74–80% against the sim's 56–60%). Win chance = 1 / (1 + (ratio ÷ 1.5)^−3); a quest carries 1.1 × each fight's HP loss to the next, then D-0324's 15% heal (E-0039 round 6). A Regenerating fight stalls (counted lost) when the squad's damage on one foe can't outpace the toughest foe's regeneration alone (round 7: a boss with Immune Physical + Regenerating read 93% and stalled). Refit with `calib.ts` and `modwin.ts` whenever the foes, abilities or mods change.

### Tickets and the forge (D-0289, D-0300, D-0427)

- **Inn:** 1 recruit Stranger per staffed week. Quality-star row (the lean budget, D-0472 item 1) = 1 + the Inn's output above 1, a row a point, as the Market's Trader (D-0300: output = E × the Recruiter's W, so tiers, toggles, effectiveness nodes, a relic and the Recruiter's Leadership, attribute counted by D-0325, all count; the audit found tiers and toggles alone) (v4's rows, % for 1 / 1½ / 2 / 2½ / 3 / 3½ / 4★): I 90/8/2 · II 82/12/5/1 · III 74/15/7/3/1 · IV 66/17/9/5/2/1 · V 58/19/11/6/4/1.5/0.5 · VI 50/21/13/8/5/2/1 · VII 43/22/14/10/6/3.5/1.5. Never a 5★ quality. The Wanted notice (D-0669, D-0690, E-0270): while it names a skill the row is read `P.quest.innSeekRows` = 2 points of work lower (never under the first row): the mean quality star falls 0.38 / 0.46 / 0.35 at work 3 / 4 / 5 and about 0.25 at work 6-8. D-0712 (E-0290 option B): and the named skill comes at exactly its minimum star (the recruit's peak skill star about 0.15-0.3 lower on common skills, a real price on a 2★ skill like Doctor); a skill with a 3★ minimum or more (`P.quest.innSeekBelow` 3: Alchemy) cannot be named.
- **Pull ladder** stop chances: as quests.md (v4); Materials only, units have none (D-0466 item 8).
- **Forge cost** starts at 30 gold × (1 + 0.15 × (L − 1)) × 1.3^(★ − 1): 30 at L1 1★, 119 at L10 3★, 330 at L20 5★, plus the picks' share (balancer; [forge.md](forge.md), D-0427).

### Injuries, healing, captives and thralls (D-0299, D-0305, D-0428)

- **Heal after each fight** (D-0324): each merc in the squad regains 15% of max HP after every won fight of a run (the downed from 1 HP), capped at max; injuries stay.
- **HP heals fully when the squad comes home** (D-0305, D-0450), at no Herb cost; only injuries carry between quests, **except the Medicine shortage** (D-0451, built): from week 1, if every Medicine good is out of stock when the squad comes home, the wounded do not heal that week and their HP carries (Week plan and home report: "no medicine: the wounded stay wounded"). The balancer keeps it rare for a sensible player: the bench counts the unhealed weeks (BT-006). Open (the balancer's, D-0451): whether "out" means every Medicine good or only Herbs, and whether all or part of the wounded stay wounded.
- **Healing** (D-0671): a Patient bed heals one injury a week while its fee is paid; no work is counted and the Doctor has no part in it (it serves Medicine). A fighter with one injury is benched one week when the gold is there (unbenched: the end-of-night balance pass reads it, E-0251).
- **Treatment fee** (D-0662, D-0670, E-0250): each injury healed costs 15 + 8 × the merc's level in gold (`P.roster.healFee`: Lv 3 39, Lv 12 111, Lv 15 135); short of it the injury waits in the bed. On the bench (6 x 120) the company pays about 13 / 45 / 89 / 104 gold a week in weeks 1-20 / 21-40 / 41-80 / 81-120 (5-12% of quest pay), the first fees after week 10; gold at 120 2,641 -> 1,560 with no pile; injuries about 85 and deaths 0.6-1.1 a 100 weeks. The auto-player keeps the bedded Patients' fees in its gold reserve.
- **Thralls:** no wage; their only upkeep is the dread baskets (4Q); Terror needs the Morale table. **Captives:** no wage and no upkeep in the pens (D-0428). Captive Unknowns weigh 20 of the Unknown drops' 52 (with the pens), dealt only once the pens are built (D-0428).
- **Semi-optional (D-0428, BT-011):** an auto-player that never builds the pens and never forges must still reach every Prestige rung, later than one that uses them. The upgrade fee, the Captive buyer's premium and rate, and the Pit lesson rate are BT-011's.

### Starting state (D-0309)

100 gold and 16 wood (D-0478, E-0143, E-0144: was 60 gold and 9 wood): the Library, the Farm, the water yield, the Mess Hall and the second Prestige building (2 WP + 25 g each, the yield 1 WP + 15 g) in weeks 1 to 4 plus the Hygiene ration and a few weeks of wages; at 9 wood and 60 gold the Mess Hall came in weeks 8-12 on poor seeds (Morale -2 through the first winter) and the first rung in weeks 5-11. **Opening stock (D-0452, built):** one tier-1 ration good per basic need: Food (vegetables), Water, Herbs, Clothing (linen) and Wood (Hygiene's hot bath, in the 16), for the opening weeks before the Farm, a water source, the Work Yard, the Hunter's Lodge and a linen source keep the rations up; placeholders until the balancer sets them (runway for a sensible player, but the starting Jobs matter): vegetables 1.8 and water 1.8 (about 4 weeks of the starters' 0.45 a week, out first), herbs 3 and linen 3 (about 7 weeks), wood 16 (D-0478: the opening's builds plus the Hygiene ration; the Work Yard keeps gathering it) (params `P.start.stock`), and the 3 starters' five rations come out of it from week 1. Whether the Clothing ration is linen or basic clothes is a placeholder (D-0452 item 3). The opening Prestige (the 3 starting buildings at 3 each, 9; D-0349) covers the Mess Hall research (4) and the first Prestige research (5).

## 4. The rough path (a sketch, never a target; D-0321 principle 2)

This walk predates D-0428: its captives are the shipped captive workers, today's thralls.

A sensible player, walked with `walk.mjs` (iteration 17): one quest a week (hard every third week, easy while a goer has 2 injuries); a goal list per tier (rooms, then Prestige buildings, the relic-slot node and Market at tier 2, Prestige tiers and toggles, need buildings and items with the production they need, captives from tier 2, quest buildings); a worker pulled for a material chain; one Prestige building per 5 workers; idle gold staffs the Trader, buys up to 4 relics a week and buys missing goods at the Market. Combat is not simmed: win odds 92 / 78 / 55% by difficulty.

**Weeks 1–10 (seed 1).** Mo = Morale (needed for the next level); Pr = Prestige held / in use.

| Wk | Mercs / rooms | Top Lv | Mo | Pr | Gold | Progress |
|---|---|---|---|---|---|---|
| 1 | 4/4 | 1 | −2 (0) | 10/9 | 32 | Library; Mess Hall researched and built; Garden researched; recruit |
| 2 | 4/6 | 3 | 1.3 (1) | 28/14 | 110 | first level-ups (Food served); 2 rooms |
| 3 | 5/6 | 4 | 1.3 (1.5) | 32/14 | 119 | Garden built; recruit |
| 4 | 6/6 | 4 | 1.3 | 54/14 | 153 | recruits; the Garden's Gardener lifts Prestige |
| 5 | 6/6 | 4 | 1.3 | 58/44 | 161 | Infirmary built (a goer has 2 injuries); Tavern, Bathhouse researched; level-ups |
| 6 | 6/6 | 5 | 1.9 (2) | 60/44 | 212 | Doctor staffed: Medicine's service adds Morale; 5 level-ups |
| 7 | 6/6 | 5 | 2.0 | 62/44 | 226 | a recruit replaces a Lv 1–3 junk merc |
| 8 | 6/6 | 5 | 2.0 | 62/44 | 270 | level-ups |
| 9 | 6/6 | 5 | 2.0 | 62/44 | 304 | recruit; level-up |
| 10 | 6/7 | 6 | 2.0 (3) | 66/50 | 132 | Dormitory T2, a room; 4 level-ups |

**Coarse, the median of 12 seeds.** Need tier = the highest need-item tier served.

| Wk | Mercs | Captives | Top / mean Lv | Morale | Prestige held / in use | Gold | Stock (WP) | Supply / demand (WP/wk) | Need tier | Buildings |
|---|---|---|---|---|---|---|---|---|---|---|
| 20 | 8 | 0 | 6 / 4.8 | 2.4 | 89 / 76 | 585 | 4 | 2.7 / 2.4 | 1 | 11 |
| 30 | 10 | 2 | 9 / 6.0 | 6.2 | 178 / 119 | 1,877 | 9 | 4.8 / 4.6 | 1 | 15 |
| 60 | 10 | 5 | 11 / 8.4 | 21 | 337 / 261 | 4,220 | 16 | 13.5 / 13.4 | 2 | 19 |
| 90 | 14 | 6 | 13 / 9.3 | 32 | 483 / 422 | 8,675 | 27 | 17.8 / 20.8 | 2 | 22 |
| 120 | 14 | 6 | 14 / 10.4 | 45 | 704 / 609 | 1,246 | 30 | 30 / 25 | 3 | 24 |
| 150 | 14 | 9 | 15 / 11.9 | 65 | 780 / 751 | 1,477 | 129 | 40 / 30 | 3 | 26 |
| 180 | 15 | 9 | 16 / 12.2 | 75 | 850 / 848 | 2,321 | 536 | 51 / 33 | 3 | 27 |
| 240 | 18 | 9 | 18 / 13.4 | 97 | 1,029 / 910 | 1,809 | 1,870 | 63 / 41 | 3 | 28 |

**Checks over 12 seeds:** 0–3 no-progress weeks a seed, never 2 in a row; longest big drought 2–11 weeks (median 4); big events per 30 weeks 118 → 131 → 113 → 121 → 93 → 70 → 64 → 38 (slows, never stops). The top merc reaches Lv 9 in weeks 20–39, Lv 14 in weeks 107–174, Lv 18 in weeks 190–226 (7 seeds; the rest end at 15–17). In step: Morale-walled mercs 19% on average; the wanted purchase waits on goods in 47% of blocked weeks, Prestige 29%, gold 23%.

**By phase.**
- **Weeks 1–10:** the Library, Mess Hall and Garden in week 1–3 carry the opening; Morale (1.3–2) caps levels at 4–6 while 6 mercs staff only 2–3 need buildings; recruits and rooms fill the weeks.
- **Weeks 10–30:** Dormitory T2 and a second Prestige building; tier-2 Food and Drink items lift Lv 9 by week 30.
- **Weeks 30–90:** captives arrive and staff the need buildings; Lv 10–13 wait on tier-2 breadth; gold rises (median peak about 10k, up to 26k) before tier-3 costs absorb it.
- **Weeks 90–180:** tier 3 opens; growth slows to about 1 level in 30 weeks for the top merc.
- **Weeks 180–240:** Lv 17–18; the first tier-4 items wait on Prestige and gold (median need tier still 3 at week 240); goods pile.

**Risks the walk found** (for the bench): manpower, not goods, is the wall (one worker per need building and per Prestige building; rooms and thrall cells gate growth); Prestige is a held level, so every non-Prestige buy is net negative and an early wrong buy can lock the opening until Disable; gold peaks mid-game (median about 10k) and goods pile late (about 1.9k WP) because tier 4 runs late; Prestige dips when its workers quest; a run whose two fighters are injured lives on easy quests until the Infirmary stands.

## Next fast pass — after the new-feature stage (D-0363)

Tune earned early Prestige/milestone pacing, meaningful needs/Morale gates, difficulty spread and combat readability together. Normal fights should resolve in fewer meaningful hits/actions than bosses; preserve readable watching rather than increasing playback speed. Measure simulation time, action count and GUI wall-clock pacing separately, and study actual Loop Hero combat as requested before choosing timing targets. Roughly 60-second fights and nearly uniform 98% board odds are designer reports, not a fresh calibrated result. This is a fast pass before the next designer playtest, not an instruction to launch the old full round-11 sweep. No values changed at this checkpoint.
