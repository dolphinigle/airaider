# Balance: the main balancing guide
How this game gets balanced, end to end: the goals, the player model, the order of a pass, what the bench measures, the budget tool, each system's targets and the starting numbers (D-0925).

**Everything here is a guideline unless section 1 lists it as a hard rule.** A budget, a share, a tier's frame or a target is where a number starts. The balancer moves or breaks one when play needs it and writes down why (D-0920, D-0921, D-0925). Every number is a starting sketch for `v5/src/engine/params.ts`; tests move them (D-0321 principle 12). Where another page gives a different sketch number, this page's is the one to build.

| Section | What it holds |
|---|---|
| Recommendations to the designer | where this guide departs from the briefed frame, for a ruling |
| 1. Goals and feel | what a balanced game feels like, the principles, the few hard rules |
| 2. The player model | reading the auto-player as a sensible human |
| 3. A pass, in order | paper, bench, confirm; how to judge a change; when a pass is done |
| 4. What the bench measures | events, walls, the pass lines |
| 5. The budget tool: the WP spine | what a merc makes a week by level, and every budget as a share of it |
| 6. Targets by system | combat odds, quests, gold, Prestige, manpower, Morale and dread, the Forge, thralls, goods |
| 7. Starting numbers | the engine's tables |
| 8. The rough path | E-0038's paper walk |
| 9. Bench history | earlier rounds, kept for reference |

## Recommendations to the designer

The WP spine works as briefed for anything a merc's own week pays for: baskets, wages, quest pay, loans, payback and the Prestige ladder. It also puts the ladder's plateau where the benches end (rung 52 to 57). Five points need the designer's ruling or nod: two departures from D-0922 and D-0923, one reading with a design question, one design call and one limit.

1. **Gold gets its own ledger** (departs from D-0922 point 1, "every budget is a share of it"). Home work makes goods and quests make gold. The only bridges are the Market (2 x) and the Supply (1.5 x), and both are small. A gold price read in merc-weeks of home work says a tier-4 step costs 33 merc-weeks, when it costs under half a week of quest gold. So this guide sets quest pay as a multiple of the spine, and every wage and gold price as a share of the squad's weekly pay. Gold is one step removed from the spine, not cut loose from it.
2. **Prices and Effectiveness totals hang off a building's tier, not a merc's level row** (departs from D-0923, "every budget hangs off a level row"). A company pays for a building, and buildings run a tier or two ahead of the mercs (Morale buildings stand at tier 4 by week 45 to 60, when the mean merc is Lv 7 or 8). Each tier is tied to the levels it serves (its middle level is "a tier-N merc"), so the level stays the axis.
3. **Resolved (D-0937, D-0951; D-0941, D-0942): the competent spine finds better workers.** The designer: "yes so midgame/late you need to find better workers is part of the design" and "pls rmb that 4* recruits should still feel special -- if you make them too common it defeats. i think the goal is 3-3.5 stars" ("for "most" workers"). The competent column's Job skill is 2★ to Lv 9, 3★ at Lv 10-14 and 3.5★ from Lv 15 (caps 9 / 13 / 15), a few key Jobs at 4★ (the rare 4★ recruit and about two items a run, D-0950), each grown by home work: 3.79 / 5.63 / 7.77 / 8.85 WP at Lv 9 / 14 / 18 / 20 (E-0368 `paper-x.ts`; a home-grown skill stands near three quarters of the level, so 3.5★ and 4★ read the same to Lv 20). The 2★ worker never replaced is the floor: 3.79 / 4.75 / 5.81 / 6.23. Goods for the level plus the wage take 99% of the competent Lv 20 spine and 141% of the floor's: the gap is what the climbing Morale table (D-0936) rewards. Skill Star-up stays off (D-0632). The auto-player hires a recruit for the Job stars it brings (D-0941).
4. **Tier 4 does not fit the pattern, and that may be right.** Tiers 1 to 3 cost a merc 22 / 26 / 36% of its output in goods. Tier 4 costs 56%, and with its wage a Lv 19-20 home merc costs more than it makes. Either tier 4 is a luxury that quest gold carries (then the Market's large share late is meant), or its draw comes down. The balancer can do either; which one is a design call.
5. **Three targets are not WP budgets and should not be forced into one:** combat odds, the pacing lines (progress every week, the gap to the next goal, the Morale-walled share) and the pressure principle. They are tuned on the bench against windows (sections 4 and 6).

Smaller, for the coordinator: the bench should print two spine reads so no pass needs a side script, a production hand's work against the spine at the mean level, and the Effectiveness its workers stand in. And making goods at home the norm (D-0916) cannot come from the markup alone: one goer's week on a hard quest buys six merc-weeks of goods at 2 x and four at 3 x (section 5).

## 1. Goals and feel

**What a balanced game feels like.**
- **There is no wrong way to play** (D-0921). Every option on a screen is roughly as attractive as its neighbours: a company that quests hard, one that makes its goods, one built on thralls, one that pushes Prestige first. A path may be slower. It is never dead (D-0428: captives and the Forge are semi-optional).
- **The player is never comfortable** (the pressure principle, designer 2026-11-10, AGENTS.md). There is always something to do, to want, to fix. A pass that ends with the player idle, rich or safe has failed, whatever its lines say.
- **Progress every week, and the next goal in reach** (principles 2 and 3). The key goal, designer 2026-11-18 (verbatim): "rmb the key goal: we want player to feel some kind of progress each week. whether its simple like buying a single upgrade, constructing a room, or just gathering material for a bigger upgrade", and "any SMALL progress is good, its the wimrold feels": a steady drip of small gains under scarcity, with cheap small purchases at every band. The simulation counts it per band through tier 4: weeks with an upgrade bought, a room built or raised, or the gap to the next bigger purchase visibly closed.
- **Fun first, then balance.** This is a prototype of the core game: change one number before adding a rule, and delete before either.
- **Players are not dumb** (designer 2026-11-09). Balance is for a player who reads the screens and plans (section 2).

**Principles** (D-0321, numbered as there; the budget principle first, D-0921):

0. **Budget in WP a week.** Each system starts from a budget in WP a week a unit, by tier, or a share of one. The budgets are guiderails so the options stay close, never rules (D-0920 to D-0925; the tool is section 5).
1. Playing feels good and isn't too easy; hard is good.
2. **Progress every week,** big or small. A rough path may exist (section 8); nothing is measured against it.
3. The next goal is always in reach.
4. XP, Morale and Prestige grow roughly together; none is the lone wall.
5. Growth slows as the base grows, and never stops.
6. One value unit, the work point (WP), pegged to gold.
7. Every currency always has a use; nothing piles up with nothing to buy.
8. Quests are the oomph: they pay more than home work, harder ones more.
9. The player's choices are the lever, not win-rate targets.
10. Trust the RNG: recruits are never boosted; the junk rate rises by itself.
11. Pen and paper first, then code.
12. One data file; numbers settle only after tests.
13. **Morale and Prestige have a flat price and a climbing requirement (D-0936)**, so the way up the levels is more WP per merc. The designer, 2026-11-17, verbatim: "yup. so "optimization" just means you can get more WP per merc". A well-run base (better buildings, Effectiveness, skills, tiles, longer chains) reaches the top levels; a sloppy one stalls lower; the gap comes from WP per merc, not from luck (section 5, "What raises WP per merc").

**Song of Syx** (D-0397, the designer: "song of syx balance principles is the key guiding principle of our game"; the research is `experiments/E-0087-*/notes/G-balance-principles.md`). What each one means here:

| Song of Syx | In this game |
|---|---|
| Labour is the value unit | The WP, and the spine built on it (section 5). A good is worth the work to make it (`goodValue`). |
| Money is for spending | Gold decays (D-0790). Gold held idle is a fault of the pass, answered with a wanted purchase, never a fee (D-0369). |
| Every industry has the same ceiling, with a different best phase | Ways to buy output pay back in about the same number of weeks (section 5, "Payback"). A building, a need or a playstyle is early or late, never better. |
| A runaway income source is a bug | One avenue out-earning the rest by a growing factor is fixed at the source. |
| Pressure scales with size | The manpower soft cap, wages and baskets that rise with level, the world level that follows the rungs. |
| Everything owned has a recurring cost | Wages, baskets, a toggle's input, Prestige held by every research and upgrade. A thing with no upkeep is suspect. |
| Each good a citizen uses is its own upkeep | Each item a unit gets draws its own tier's X; turning one on never lowers another (D-0927, D-0928) |

**The hard rules.** These few are not the balancer's to bend. Everything else on this page is a guideline.

1. **An accepted decision is law** (AGENTS.md). What a system does, a good's tier, a recipe's list and which Morale tier draws a good are the designer's. **Numbers are the balancer's, with the final say** (D-0645, D-0915), and so are the auto-player's habits.
2. **Balance for a competent player.** A failure a sensible person would not hit is a habit to fix. A number is never bent around a habit (section 2).
3. **The pressure principle outranks every pass line.**
4. **Recruits are never boosted** (principle 10).
5. **One value unit and one data file** (principles 6 and 12). Every price reads `goodValue`. Every tunable lives in `v5/src/engine/params.ts` and cites its decision or experiment.
6. **Record first.** Open the experiment record before a bench runs. Benches and labs never spend the OpenAI key, and one heavy job runs at a time (AGENTS.md).

## 2. The player model: the auto-player is a sensible human

The bench's auto-player (`HABITS` in `v5/src/cli/policy.ts`) stands for a player who reads the screens, plans and reacts (designer 2026-11-09: "playesr are NOT dumb and does not make random decisions").

1. **Ask first whether a person would hit it.** When a bench shows a failure, trace one seed week by week. If the cause is a squad pick, a missed purchase or a stall a person would see at once, fix the habit.
2. **Never loosen a rule, price or reward because the auto-player cannot use something well.**
3. **A pass that rests on play no person would make does not count:** a stall loop, a hoard of unused goods, a Job left empty beside an idle hand.
4. **The playstyles are sensible styles, not stupid ones:** `HABITS.thralls` none / some / many, the quest, requests and spread profiles, `--ignore`. A change is benched on the default and on the thrall company when it touches manpower, thralls or goods.
5. **Say what rests on a habit.** The experiment lists every line a human might play better or worse.
6. **A habit a planner would add, which then costs the ladder, shows a price.** E-0362: planning the salt chain cost 2 rungs and 6 points of Morale-walled share, so the default company is right to buy those goods, and the lever is a number (D-0916).
7. **A thing the player cannot see is a screen to fix,** not a habit and not a number.

## 3. A pass, in order

1. **Read.** `docs/NOW.md`, `docs/findings.md`, this page, the last pass's record. Check each idea against the findings.
2. **Open the experiment record:** the question, and what result would change our minds.
3. **Paper is a DERIVATION: set targets, derive the rest** (designer 2026-11-18: "yes derivation is correct. Set targets, then derive the rest", "do propose the targets first properly. rest should be derived", "you should definitely save this balancing process"; on paper that only measured numbers already picked: "you didnt do this? then what di dyou do with pen and paper balancing???"). In order:
   1. **The balancer sets the targets itself** (designer: "no proposing target to me isnt the way to balance. instead, its what you should do. Ok here are key things that we want to setup as initial targets. Things like market price, supply request gold, quest gold, are LATER, they should be derived by how valuable gold is. same with wages. you are still missing the concept."). The root targets come first, and only the WP side: the WP a Lv 1 merc makes; the level each tier's needs START (designer: T2 ~Lv 6, T3 ~Lv 11, T5, endgame, Lv 21); the Effectiveness at each start level (designer: 10-15% at Lv 6, ~30% at Lv 11); the WP of one tier-1 good (designer: 0.2, five needs take a Lv 1 merc's whole work) and one tier-2 good (designer: 0.5, "0.7 is too high"); the share of a merc's work left for building, Prestige and toggles (the weekly progress).
   2. **Derive every other number** in a script that takes the targets as inputs and prints the results, so a changed target re-derives at once: WP per level (from the tier-2 good's WP: the spare work at the T3 start level, after tier 1 and the free share, over the tier-2 goods, Entertainment counted apart as an assigned slot); then each higher tier's WP a good the same way; forLevel's Morale steps from the start levels. The gold side comes LATER and is derived from how valuable gold is: once the WP chain stands, set what gold is worth (what a week of gold should buy against the company's work), and derive from that the Market price, the Supply and request gold, the quest gold and the wages; none of them is set by hand. Fold in mercs away on quests (they draw, make nothing) and that W reads the Job skill, not the level.
   3. **A derived number that feels wrong moves a target, never the number itself** (the designer's example: 0.3 a T2 good "kinda low", so the WP per level goes from 0.5 to 1.0 and the math is redone).
   4. **Only then measure:** the paper scripts below check the existing rows against the derived budget, and the simulation (step 5) checks the derived numbers over the whole game.

   Run the paper scripts on the tree: `spine.ts` (E-0364: the spine and each budget against it), `paper-budget.ts` and `paper-goods.ts` (E-0362: every item, toggle and recipe). List where a number leaves its budget and decide which gaps are meant. No recipe may cost more than its good is worth (D-0915).
4. **Habits.** Trace a seed for dumb play before any number moves (section 2).
5. **Iterate fast, then verify slow.** The designer, 2026-11-18 (verbatim): "basically if im a balancer, im looking for rapid feedbacks / rough number first, until i get something thats sufficiently good after like 20+ iterations very fast, then i just run a few lsow ones to refine/verify. if the slow oenes show they dont work, i do more fast iterations". Then (verbatim): "the fast rounds should NOT run full benchmarks". And: "it should SIMULATE instead". And: "ok so the issue with your prior balancing attmesp was using benchmark and uatoplayer where it should do simulation with target numbers etc. thes imulator the balancer can change / fix too. ok?" So numbers are tuned against the TARGETS (the spine, the bands' expected levels, squad sizes and Effectiveness) in a simulation the balancer owns and fixes, not against whatever the auto-player happens to do; the bench and the auto-player only verify (stalls, broken walls, dumb habits). The targets themselves are the balancer's, set top-down: "this means balancer can adjust things like whats the target work, then after that split into target effectiveness and target wp per week, then adjust the numbers to aim for this" (designer): first the target work a merc makes a week by band, then its split into the target Effectiveness by band and the target base WP by level, then the concrete numbers tuned to hit them. The simulation runs the whole game: "with simulation you should be able to simulate until T4 even. eg 500 weeks or more" (designer), so every band through tier 4 gets its targets, not only the bench's 120 weeks. So: 20+ fast iterations first on a fast economy simulation, well under a second a variant, no bench at all: a small script that steps the weeks for a model company from `P` and the ported data (mercs joining and levelling at the spine's pace, hands split between needs, production and quests, no fights, no auto-player search), built on the paper scripts (`spine.ts`, `paper-budget.ts`, `paper-goods.ts`), printing per band the WP made at the spine with the target Effectiveness, the WP drawn by tier, the WP left over, Morale reachable against needed, cover with production stopped); then a few slow runs to verify (`bench --quick` against `--baseline main`; the full calibration); a failed slow run sends the pass back to fast iterations. A pass is budgeted by wall-clock, never by a count of rounds.

   **The designer's worked example (2026-11-18, verbatim):** "ok here are some initial starting balancing, so you can learn. at level 1: mercs product 1 WP eachright? so with 5 needs, setting eachto 0.2 WP should give immediate pressure. with 0.5 inc per level, it should ease by level 2, and by level 3 it should have spare 1 WP per merc. so id target certain level, e.g., maybe level 6, as the "level theyll start needing T2 needs". at this level, they shold have a surprlus of 5 * 0.5 = 2.5 WP. lets say at lthis point we want the effectivnes to be around 10%-15%. then its actually 3.5 * (1.12) - 1 = around 2.8 WPs. i want them to start needing T3 needs on level 11. Then on 11 its effectivenses ay its 30%. then the WP there is 6 * (1.3) = 7.8. with the 1 wp consumed by T1 goods, they have spare 6.8 WP for all T2 needs. T2 has roughly 21 needs (u need to calc for entertainmetn separately since its a n assigned slot), so if we divide 6.8 WP / 19 = 0.3 WP per T2 goods. now at this point i look at this 0.3, thinking "its kinda low". so i adjust the 0.5 per level to maybe 1.0 per level and redo the mathing". So the chain is: the WP a level makes (base + per level) and the band's Effectiveness, the level each tier's needs start, then the WP per good of that tier = the surplus over the lower tiers / the tier's goods (Entertainment counted apart, an assigned slot); a per-good number that feels wrong sends the pass back to the per-level WP. The balancer also folds in: mercs away on quests draw but make nothing (a third away puts 1.5x the draw on the home hands); the surplus must not go wholly to needs, or nothing is left for building, Prestige and toggles (the weekly progress); W reads the Job skill, not the level; and quest pay, wages and loan fees read W(level), so they move with the per-level WP. Then (designer, verbatim): "yes derivation is correct. Set targets, then derive the rest. T4 at 11 too. T5 (endgame, not done) is at 21. i think 0.7 is too high, we want 0.5, so readjust. with this "target based, derivation later", do propose the targets first properly. rest should be derived." So a pass first sets its own TARGETS (the level each tier's needs start, the Effectiveness there, the WP of a tier-1 and a tier-2 good, the share left for progress; step 3), and every other number is derived from them.
6. **Confirm,** for a full rebalance or when the designer asks: 6 seeds x 120 weeks and seed 1 x 240, on the default and the thrall company. A small pass stops at the quick bench (AGENTS.md). Then the suite, and the golden file re-based only after its first differing week on each seed is the intended change.
7. **Record.** The verdict, the lessons in `findings.md`, the reason beside each number in `params.ts`, this page's tables, and the decisions (a number: the balancer's, accepted; a rule: proposed to the designer).
8. **The designer plays.** Play decides balance. The bench only catches stalls and broken walls.

**How to judge a change.**
- Keep it when its target line moves toward its window on the confirm bench by more than the seeds' noise, no pass line is lost, neither playstyle is left behind and the pressure metrics are no worse.
- Seed noise, from the records: one seed's rungs at week 120 swing by 3 to 5; hard's shown odds on 6 x 120 move 5 points on nothing (E-0362: 2.85 against 2.8). One seed is never evidence (E-0361's "rungs fell 40 to 35" was seed 1 alone; six seeds read 34 and 33).
- Reject a change that buys one line with the ladder.
- Prefer the number that brings several lines in at once. Prefer a deletion to both.
- Say which way each moved number left its budget, and why (D-0921 point 4).

**When a pass is done.**
- Every pass line holds on the pass's last bench, for both playstyles where both were run (section 4).
- Each system's target is inside its window, or its miss is written down with the reason and the next lever (section 6).
- The player is not idle, rich or safe in any 30-week band.
- No item in the pass is an unreviewed draft, the text UI plays the change, and the records are written.
- The designer's playtest is the last gate. Until the designer calls v5 feature complete, a pass stops at "everything feels playable" (designer 2026-11-13).

## 4. What the bench measures

**Running it (E-0199):** `npm run -s cli -- bench --quick` is the prototype pass: seeds 1-2 x 60 weeks and seed 1 x 120, two reports in one command (designer 2026-11-13: "maybe 1-2x 60 and 1x 120"). `--full` (seeds 1-8 x 120) only on request. `--jobs N` plays the seeds in N child processes. `--baseline <commit>` prints the same bench of another commit from a cache, so a baseline costs nothing after its first run. `--set path=value` overrides a param or a habit (`--set HABITS.thralls=many`). `--dump file` writes every week for the summary scripts in the experiment folders. Each run is one heavy job, inside the heavy lock.

**Events, logged per week by the engine:**
- **Big:** a recruit hired (or kept over a dismissed merc); a merc or thrall level-up (automatic at End week, D-0544); a building built; an upgrade bought (tier, toggle, yield, slot, room, cell, the relic-slot node); a research bought.
- **Small:** an Unknown gained (any source, the Inn included); a Material identified or forged, or a relic placed; Prestige held above last week's; any merc's Morale above last week's.

**Per week:**
- **Progress week:** at least one event. **No-progress week:** none.
- **Big drought:** weeks since the last big event.
- **Gap to the next goal:** the auto-player's next wanted purchase (the first unmet step of its goal list) in weeks: for each currency it is short of, shortfall ÷ that currency's average net income over the last 4 weeks; the gap is the largest. A merc's level gap is XP short ÷ its XP over the last 4 weeks, counted only if its Morale already allows the level. Goods the Market's stall stocks are also gold away, and the nearer of the two counts.
- **Walls:** a merc is **Morale-walled** if its XP is full and Morale is short of the next level; **XP-short** if Morale allows and XP isn't full. The wanted purchase is **Prestige-, gold- or goods-walled** by the currency that stops it (a missing material counts as goods). Goods bought at the Market count as a goods wall, and the bench prints that part apart ("of it bought at the stall").
- **Piles:** gold above 20 weeks of wages, or stock above 20 weeks of use, while the auto-player buys nothing with it that week (for stock: no build or upgrade that week).

**Pass lines** (D-0323's exit check and the readings since; a pass holds all of them on the confirm bench):

| Line | Holds when |
|---|---|
| Progress | no 3 no-progress weeks in a row; under 1 week in 10 without progress |
| Big events | no big drought over 8 weeks |
| The next goal | the gap is under 4 weeks in 80% of weeks 1-120 (after that principle 5 rules) |
| In step (principle 4) | the Morale-walled share of mercs averages 10-40% over a rolling 20 weeks; the fighters' share stays under half on every seed |
| Gold is wanted, its wall shallow (D-0512) | the goal's gold wall is deeper than 3 weeks of income in at most 20% of the weeks it is short of gold, on every seed |
| Gold does not pile (D-0806) | gold held at each 30-week band's end from week 31 is at most 4 weeks of gold income (median over seeds); no pile lasts over 10 weeks |
| Growth never stops | the 30-week count of big events falls but stays above 0 to week 240, on every seed |

**Pressure metrics** (D-0512; targets, not pass lines yet): the share of mercs under the top level whose level is the one their Morale supports (aim 25-40% in every 30-week band from week 31); the quests taken by band (win %, hard share); idle gold after week 120, a week ending over 2,000 gold while the goal is not short of gold (aim under 5%).

**The three paces** (E-0241, D-0661): about 10% of mercs end a week Morale-walled in weeks 1-20 and 10-15% after; 83-94% of level-ups come the week the bar fills; the walled after week 20 are the questing squad. XP banks while Morale is short, by design (D-0308), so one merc's walled run is not a line.

The report also prints, per system, what section 6 reads: board odds by band, the gold by avenue and by spending, baskets by role, manpower, the Forge, the pens, the Market, decay and the Morale cost curve. Earlier rounds' exit benches are in section 9.

## 5. The budget tool: the WP spine

One number runs under every budget: **the WP a merc of each level is expected to make in a week of home work** (D-0921 to D-0924). A consumption rate, a wage, a quest's pay or a price is then read as a share or a multiple of it. The spine is a guiderail: it shows which numbers sit far from their neighbours, and the balancer decides which gaps are meant.

Everything in this section comes from E-0364. `spine.ts` prints the tables from `P` and the ported data (rerun it after any number moves), `played.ts` reads one auto-played game, and `measured.mjs` reads a bench dump. The "today" columns are main's engine on 2026-11-17 (4aac3bef9) and E-0362's confirm bench. The spine's two set inputs are the star of the Job skill (2★) and the expected Effectiveness by band; both are starting points.

### What is in the spine and what is not (D-0924)

Each multiplier is counted in one place. A table below says which side it is on.

| Multiplier | Side | How it is counted |
|---|---|---|
| Base work W(skill) | **in** | The Job skill a level implies: a 2★ Job skill the merc has worked since it joined (10 skill XP a week against 15 x (1 + 0.05 x (Lv - 1)) merc XP; a skill never passes the merc's level; a 2★ skill slows at 9) |
| Attribute and INT on the skill | **in, at x1** | An average 10. A good placement is the player's gain |
| Worker mods (Diligent, Lazy, a wanted trait) | **in, at 0** | They average out |
| Building Effectiveness: tier steps, toggles fed, gold levels or boosts, the building's relic | **in** | The level band's expected total: +10% / +25% / +40% / +50% |
| Morale | **in, as a condition** | The row assumes Morale supports the level. It is a gate, not a multiplier |
| Tiles | out | The spine assumes every WP finds a tile. Work no tile takes is a gap (section 6, goods) |
| Prestige dimming, the manpower overage, events | out | Deviations |
| A toggle's input, the wage, the baskets | out: costs | The spine is gross. Each cost is a share of it |
| A recipe's inputs | out | A WP of work adds a WP of value at the cheapest recipe (E-0362). The bench's "goods made in WP" counts inputs again along a chain, so it is not the spine |
| Prestige a WP (31), the unique bonus, a relic's stars | out: the Prestige side | A conversion, used only under "Prestige" |
| Quest pay: difficulty, the level term, the W cap at Lv 15, the star | out: the quest side | Together they are the quest's multiple of the spine. The home side never adds them |
| The Market's markup, the Supply's price, the goods discount on drops | out: the gold side | Exchange rates between gold and goods |

### The spine, by merc level (D-0923)

spine = W(the Job skill the level implies) x (1 + the band's expected Effectiveness).

| Lv | Morale needed (D-0936) | Tier band | Home weeks to reach | Job skill implied | W(skill) | Expected Effectiveness | **Spine (WP a week)** | Wage (gold) | Wage ÷ spine | Bench week: mean merc / top merc |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 1 | 0 | 1 | 1.00 | +10% | **1.10** | 2 | 18% | 1 / 1 |
| 2 | 0 | 1 | 2 | 2 | 1.35 | +10% | **1.49** | 3 | 20% | 5 / 5 |
| 3 | 1.5 | 1 | 4 | 2 | 1.35 | +10% | **1.49** | 4 | 27% | 10 / 8 |
| 4 | 2.5 | 1 | 8 | 3 | 1.70 | +10% | **1.87** | 5 | 27% | 15 / 10 |
| 5 | 3 | 1 | 12 | 4 | 2.05 | +10% | **2.25** | 6 | 27% | 20 / 12 |
| 6 | 3.5 | 1 | 18 | 5 | 2.40 | +10% | **2.64** | 7 | 27% | 27 / 15 |
| 7 | 4.1 | 1 | 25 | 5 | 2.40 | +10% | **2.64** | 8 | 30% | 40 / 17 |
| 8 | 5.6 | 1 | 34 | 6 | 2.75 | +10% | **3.03** | 10 | 33% | 60 / 20 |
| **9** | 7.6 | 1 | 45 | 7 | 3.10 | +10% | **3.41** | 11 | 32% | 85 / 27 |
| 10 | 14 | 2 | 58 | 8 | 3.45 | +25% | **4.31** | 13 | 30% | 115 / 50 |
| 11 | 20 | 2 | 72 | 9 | 3.80 | +25% | **4.75** | 14 | 29% | 150 / 80 |
| 12 | 27 | 2 | 88 | 9 | 3.80 | +25% | **4.75** | 16 | 34% | 165 / 90 |
| 13 | 35 | 2 | 107 | 9 | 3.80 | +25% | **4.75** | 18 | 38% | 180 / 100 |
| **14** | 45 | 2 | 127 | 9 | 3.80 | +25% | **4.75** | 20 | 42% | 200 / 115 |
| 15 | 58 | 3 | 150 | 9 | 3.80 | +40% | **5.32** | 22 | 41% | 225 / 150 |
| 16 | 75 | 3 | 175 | 9 | 3.80 | +40% | **5.32** | 24 | 45% | after 240 / 165 |
| 17 | 95 | 3 | 202 | 10 | 4.15 | +40% | **5.81** | 26 | 45% | - / 180 |
| **18** | 120 | 3 | 232 | 10 | 4.15 | +40% | **5.81** | 28 | 48% | - / 210 |
| 19 | 160 | 4 | 263 | 10 | 4.15 | +50% | **6.23** | 30 | 48% | - / 240 |
| **20** | 220 | 4 | 298 | 10 | 4.15 | +50% | **6.23** | 33 | 53% | - / - |

- **The tier band** is the Morale tier a level needs: every need through tier 1 / 2 / 3 / 4 supports about Lv 9 / 14 / 18 / 20 (D-0300; the anchors in bold). "A tier-N merc" below is the band's middle level: Lv 5 / 12 / 16 / 20, spine 2.25 / 4.75 / 5.32 / 6.23.
- **Home weeks** is a merc that only works at home with Morale never short. A merc that quests every week levels about four times as fast (Lv 9 in 13 weeks, Lv 14 in 34), and Morale is then its gate.
- **The bench week** is a side note for reading a bench (E-0362 and `played.ts`), not an axis: the mean merc is Lv 5 at week 20, Lv 8 at 60, Lv 10 at 115 and Lv 15 near 225.
- **W(Lv), the old column** (1.0 at Lv 1 to 7.65 at Lv 20), is the ceiling: a merc whose Job skill equals its level. Only training or a high-star skill gets there. By star, the skill at Lv 14 / 20 is 6 / 6 at 1★, 9 / 10 at 2★, 11 / 13 at 3★ and 11 / 15 at 5★.

### What raises WP per merc (D-0936: the way up the levels)

With a flat price for Morale and Prestige and a climbing requirement, a company climbs by making more WP per merc. The levers and their size, on a worker at the spine (E-0368):

| Lever | Size | Note |
|---|---|---|
| The Job skill | W = 1 + 0.35 x (skill - 1): skill 5 to 9 is +1.4 WP (+58%); a 3★ skill against a 2★ at Lv 20 (13 against 10) +1.05 WP (+25%) | keep a merc on one Job; place the high-star skills |
| The attribute | 5% of the skill level a point over 10 | placement |
| Worker traits | Diligent or a wanted trait +10% each (Lazy -10%) | placement |
| Tier steps | +5% each, +15% by tier 4 | Prestige and goods |
| Output toggles fed | +25% each on the work its tiles take, for input worth half of it: +12.5% net, up to 3 by tier 4 | feeding them is the chain |
| Gold levels (non-production) and boosts (production) | +5% a level or copy | gold sinks |
| The building relic | up to +15% | the Forge |
| Tiles | work no tile takes is lost (13-23% of production work in E-0368's benches) | buy tiles, paint them |
| Chains | +10% value a processing step (D-0930): a hand's WP on a deeper good is worth more | the chain's buildings and hands |
| Prestige held | a shortfall dims the newest upgrades | keep Prestige ahead of use |

A sloppy base loses the toggles (no inputs), the tiles (work idle), the skills (Jobs swapped) and the steps: about half its WP per merc, which E-0364 measured on the auto-player's production hands (0.5-0.65 of the spine's base).

### Reading the bench by the spine

| Read | Spine | Played (seed 1 x 120, `played.ts`) or bench (E-0362) |
|---|---|---|
| Job skill ÷ merc level | 0.8 at Lv 5-12, 0.5 at Lv 20 | 0.6 at Lv 3-12: Jobs change hands and quest weeks train no Job skill |
| A merc's work ÷ W(skill implied), any Job | 1 | about 0.8 at Lv 4-12 |
| A production hand's work ÷ the same, at the mean level | 1 | **0.5-0.65** at every week from 20 to 240 (1.3 WP at week 20, 1.9 at 120, 2.5 at 240): production gets the weak hands and the thralls |
| The top home worker | | 5.9 WP at weeks 211-240, a 3★ or better skill |
| Effectiveness worked at, Lv 1-9 | +10% | +2% to +18% by level, mean +10% |
| Effectiveness worked at, Lv 10-12 | +25% | +26% to +29%: steps 11, toggles 12, gold levels 4, relic 0 |
| Effectiveness by building tier 2 / 3 / 4 | +15 / +30 / +45% | Gatherers +15 / +32 / -; Prestige +5 / +28 / +41; Morale +5 / +11 / +21; Workshops +5 / +10 / - |

The two late bands (+40%, +50%) have no played read yet. The next 240-week bench should print the Effectiveness its workers stand in.

### Budgets, each against the spine

**Consumption: X per tier (D-0921 point 1; additive draws D-0927, D-0928; spending bars D-0929, D-0931; a flat price and a climbing requirement D-0936). Side: a cost, out of the spine.**

Each item a unit gets draws its tier's X a week whatever else is on; a good raised on its spending bar to tier T draws X[T] and gives tier T's points. A Morale point costs the same at every tier and step: X[T] = 0.025 x T (D-0934). E-0368's `paper-x.ts` prints these tables.

| Tier | X (WP an item-week) | Every need to this tier (WP a merc-week) | Points | Share of the anchor level's spine | Main before (split basket) |
|---|---|---|---|---|---|
| 1 | 0.025 | 0.13 | 6 | 4% | 0.75 (22%) |
| 2 | 0.05 | 0.93 | 40 | 19% | 1.26 (26%) |
| 3 | 0.075 | 2.13 | 91 | 37% | 2.09 (36%) |
| 4 | 0.1 | 3.83 | 163 | 61% | 3.49 (56%) |

- **At max spending** (every good of a need raised to tier 4) each good draws 0.1 WP and gives 4 points (a dread 8): equal WP and equal Morale (D-0929 point 4).
- **The climb is in `forLevel`** (section 7's table; D-0936): Lv 9 7.6, Lv 14 45, Lv 18 120, Lv 20 220; the Lv 19 to 20 step is 120x the Lv 4 to 5 one. The goods a level needs, with the wage, take 38 / 66 / 100 / 141% of the floor spine at Lv 9 / 14 / 18 / 20 and 38 / 56 / 75 / 99% of the competent one (rec. 3): a well-run base reaches Lv 20 on its own work, a sloppy one needs quest gold past Lv 17.
- **The old budget (25 / 30 / 35 / 40% of the anchor level's spine)** does not fit a flat price under the climbing table: tiers 1 and 2 are cheaper than before and tier 4 is the luxury quest gold carries (recommendation 4, chosen); tier 3 is on.
- **The opening's clock** (D-0452) is kept by smaller starting stocks: vegetables and water 0.25, linen 0.5.
- **Every merc draws every item that is on, whatever its level.** E-0368's bench prints the measured basket by role.
- **Thralls draw alike:** a dread item draws X (no double draw since D-0927); Terror counts it twice (`dreadFactor`). Both dreads to tier 1 / 2 / 3 / 4: 0.13 / 0.47 / 1.15 / 2.15 WP a thrall, 51-56% of a merc's from tier 2 (D-0299: two thirds).
- **Prestige (D-0936):** a flat price (31 Prestige held a WP of a Prestige hand's work); the ladder 33 + 10k + 0.7k² (+16) climbs faster than before (rung 60 asks 26% more; a rung's step 27 at rung 1, 93 at rung 60).

**Production Effectiveness (D-0921 point 2). Side: the expected total is in the spine; only a building's distance from it is budgeted here.**

| | T1 | T2 | T3 | T4 |
|---|---|---|---|---|
| Budget: a building's expected total at its tier | +0% | +15% | +30% | +45% |
| of it the tier steps (today +5% each) | 0 | +5% | +10% | +15% |
| left for goods fed, gold levels or boosts, and the relic | 0 | +10% | +20% | +30% |
| Today's ceiling, steps and every toggle fed (Prestige buildings, gatherers, Alchemy Lab, Kitchen, Inn, Market, Training Pit) | 0 | +30% | +60% | +90% |

By level band the spine holds +10 / +25 / +40 / +50%: steps 5 / 10 / 15 / 15, toggles 5 / 10 / 15 / 20, gold levels or boosts 0 / 5 / 5 / 10, the relic 0 / 0 / 5 / 5. A merc works about half a tier ahead of its own band, because buildings are bought ahead of levels.

Off this budget today (the Laboratory and the Shrine were on this list until their toggles, D-0993, D-1009):
- **No toggle at any tier:** the six Morale buildings, the Torture Chamber and the Contracts Office (gold levels the only other source; for the Morale buildings this is meant, wp-model.md).
- **No tier-2 toggle:** Workshop, Tailor, Smithy, Training Ground (10 points short at tier 2).
- **Ahead:** the Hunter's Lodge has three toggles by tier 3 (+85%).
- **The building relic adds nothing in play** (0 to +1% measured, cap +15%).
- The cards are the designer's. The balancer's levers are the percentages.

**Quest pay (principle 8). Side: the multiple holds every quest-side multiplier.**

A goer's share of a 1★ quest's budget, in spines of a merc at the world level:

| World Lv | Easy | Medium | Hard | Nightmare |
|---|---|---|---|---|
| 1 | 2.3 | 4.1 | 9.5 | 14.0 |
| 5 | 2.5 | 5.5 | 10.7 | 15.8 |
| 10 | 2.8 | 5.7 | 10.6 | 15.5 |
| 14 | 3.9 | 7.6 | 13.9 | 20.4 |
| 20 | 3.9 | 7.1 | 12.1 | 17.7 |
| **Budget** | **3** | **6** | **12** | **18** |

- The budget is today's mid-game, held flat: a quest week is worth the same number of home weeks at every level.
- E-0368 (D-0943): `budgetPerLevel` 0.05 -> 0.035: medium reads 4.1 at Lv 1 and 7.1-7.6 from Lv 14 (was 8.3-8.7), the level term x1.0 to x1.67. Against the competent spine (rec. 3) the late multiple is lower still (medium 5.0 at Lv 20).
- A flat multiple wants `budgetPerLevel` near 0.03 (medium then reads 4.1 to 7.3). Leave it if late quests are meant to pull ahead, and then give the late gold something to buy.
- **Hard against medium:** hard pays 1.85 times medium on the same board. At today's shown odds (66% against 89%) its expected pay is 37% higher. At the window's 56% it is 16% higher, the "a little" E-0039 asked for.
- Measured gold a week is 1.3 / 1.9 / 2.1 / 2.7 medium quests at weeks 20 / 120 / 180 / 240: hard cards, stars and the nightmare stack on the multiple.

**Wages and the gold ledger. Side: gold. Shares of the gold a week, not of a merc's home WP.**

| Use of gold | Budget | Today, weeks 91-120 (6 seeds) | Today, weeks 211-240 (seed 1) |
|---|---|---|---|
| Wages | 20-25% (D-0526) | 15% | 14% |
| Builds and upgrades | 40% | 43% | 20% |
| The Market's goods | 15% | **31%** | **47%** |
| Healing, the Forge, tickets | 10% | 8% | 5% |
| Late sinks: gold levels, boosts, tiles, the Vaults, premium tickets | 10-15% | 2% | 14% |

- On paper the wage is on budget: 15 mercs' wages are 23-24% of one medium quest for a squad of 3 at Lv 5-15, and 28-32% at Lv 18-20. Measured they are 13-17%, because the squad earns more than one medium quest's worth.
- A merc's own wage is 18-33% of its spine in tier 1 and 41-53% from Lv 15.

**Prices. Side: the goods part against the spine, the gold part against quest pay. Prestige is apart.**

| Price | T1 | T2 | T3 | T4 |
|---|---|---|---|---|
| A tier-N merc's spine; a medium quest for 3 there | 2.25 WP; 389 g | 4.75 WP; 1,015 g | 5.32 WP; 1,394 g | 6.23 WP; 1,553 g |
| Build | 0.9 mw + 0.06 quests | 0.6 mw + 0.12 | 2.3 mw + 0.29 | 5.8 mw + 0.77 |
| Tier step to this tier | - | 0.6 mw + 0.15 | 2.8 mw + 0.36 | 7.7 mw + 1.03 |
| Other node (yield, toggle, special) | 0.4 mw + 0.04 | 0.3 mw + 0.06 | 1.1 mw + 0.14 | 2.9 mw + 0.39 |
| Worker slot, room or cell, first copy | 0.4 mw + 0.03 | 0.2 mw + 0.04 | 0.8 mw + 0.09 | 1.4 mw + 0.19 |
| First bought tile | 0.06 quests | 0.08 | 0.14 | 0.26 |
| A tier step, all of it at the peg | - | 3.8 mw | 12.2 mw | 33.4 mw |

- mw = merc-weeks of a tier-N merc's spine, for the goods part. "Quests" = medium quests of a squad of 3 at that level, for the gold part.
- **Budget:** the 40% of gold that goes to builds and upgrades buys about one node a week at every stage (principle 2). Today it does: 1 to 2 upgrades a week from week 1 to 240, at about 500 gold each by week 120 and 650 late.
- No node costs more than one medium quest in gold, and the tier-4 step is under half a week of measured late income. Gold is not what makes a tier step wait: Prestige and goods are (goods 55%, gold 26%, Prestige 20% of blocked weeks).
- Tier 2 is cheap for its place: each tier costs about three times the last in merc-weeks, except tier 1 to tier 2 (1.6 times, after two cuts to its goods, E-0039 rounds 2 and 7).
- After week 150 upgrades take 20% of gold, not 40%. The gold left over goes to the Market.

**Payback: ways to buy more output (Song of Syx: the same ceiling for every industry). Side: what each adds is measured on the spine's base work.**

| Purchase | Adds | Weeks to pay back at T1 / T2 / T3 / T4 |
|---|---|---|
| **Budget** | | **5 to 25, longer at later tiers** |
| A worker slot, first copy (with a merc to fill it) | a whole spine | 0.9 / 1.1 / 3.0 / 6.3 |
| A first bought tile (when work has no tile) | 1 WP of work a week | 2.3 / 6.4 / 14 / 27 |
| An output toggle, three workers, net of its input | +25% of the work | - / 5 / 18 / 50 |
| An output toggle, one worker | | - / 16 / 55 / **150** |
| A gold level, the first | +5% | **117 / 63 / 63 / 58**, and 15% more each level |
| An output boost, the first (one worker on that good) | +5% | **390 / 211 / 211 / 193**, plus ◆5 |
| A tier step by itself | +5% | 95 / 342 / 1,002: it is a gate, priced for what it opens |

The table prices every +% as WP of goods, to compare like with like. A gold level is only sold on buildings that make no goods (Prestige, Morale and quest buildings); on a Prestige building a WP is 31 Prestige held, which is why gold levels do get bought there. A boost is the production buildings' own branch, and nothing rescues its row.

**The Market, requests, healing, the Forge. Side: gold.**

| What | Today | In spine terms |
|---|---|---|
| The Market's goods | 2 x value | A goer's week on a hard quest buys 6 to 7 merc-weeks of home goods. No markup under about 6 makes quest gold the worse way to get goods |
| A Supply | 1.5 x value, at most 1.9 | A home hand's week of goods sells for 1.5 spines of gold, against 2 to 16 for a goer |
| A Merc loan | W(level) x 15 gold | 1.4 to 1.8 spines for the week |
| Healing an injury | 15 + 8 x Lv gold | 2.2 to 2.8 merc-weeks; 3-8% of gold |
| A forge | 30 x (1 + 0.15(L - 1)) x 1.3^(★ - 1) gold | 2 to 5 merc-weeks; about 1% of gold |
| The Forge's need (`P.forge.need`) | 1.7 / 2.7 / 4.3 / 6.9 / 11 work for 1★ to 5★ | On the spine's base work: 1★ at Lv 4 in a bare Forge; 3★ needs skill 9 and one of the Forge's upgrades; 4★ the whole Forge (+90%: 7.9 for a 2★ Forger from Lv 17); 5★ skill 15 in the whole Forge (11.2), a high-star or trained Forger |
| An Unknown's value | R(★, L) | 1★ is 1.1 to 1.4 merc-weeks at every level; 3★ is 7 to 9 |

- **Home goods against the Market (D-0916).** At week 120 a company's baskets draw about 48 WP of goods a week; the base makes 24 WP of goods of every kind and buys 28. The upper Morale goods are 32-60% home-made in weeks 21-60 (E-0363's baseline). The spine says why. A hand moved from a Prestige building to a workshop gives up 147 Prestige to make goods the stall sells for about 95 gold, and one goer's week on a hard quest earns six times that. So a sensible company puts its hands on Prestige and its gold on goods. At a markup of 3 a hard goer's week still buys 4 merc-weeks of goods. The levers, by size: the stall's stock (5 / 8 / 12 / 16 units a good a week; it caps what gold can buy), less late gold (quest pay, above), a markup well above 3 on the upper tiers, and last the price of the makers' steps and yields.
- **Requests** bring 1-3% of gold. A Supply bundle is 2 to 16 WP, so a full board at tier 2 is worth a quarter of one medium quest. If requests are to be a way to play (BT-009), size the board as a share of quest pay.

**Prestige and manpower. Side: Prestige. One conversion: a Prestige building holds 31 x its work.**

A Prestige hand on the spine holds 70 / 147 / 165 / 193 Prestige as a tier-1 / 2 / 3 / 4 merc.

| Cost | Prestige held | Share of what one hand holds |
|---|---|---|
| Tier step to T2 / T3 / T4 | 3 / 6 / 10 | 2% / 4% / 5% |
| Other node T1 / T2 / T3 / T4 | 1 / 2 / 4 / 6 | 1% / 1% / 2% / 3% |
| Morale research, first to sixth | 5 to 10 | 5 is 7% of a tier-1 hand; 10 is 7% of a tier-2 hand |
| Prestige research, the seventh | 35 | 18-24% |

| Rung | Prestige held | Hands needed at Lv 10 / 15 / 20 | Manpower limit then | Hands needed ÷ the limit |
|---|---|---|---|---|
| 10 | 209 | 1.6 / 1.3 / 1.1 | 12.4 | 13% |
| 20 | 469 | 3.5 / 2.8 / 2.4 | 16.4 | 21% |
| 30 | 829 | 6.2 / 5.0 / 4.3 | 20.4 | 25-30% |
| 40 | 1,289 | 9.6 / 7.8 / 6.7 | 24.4 | 32% |
| 50 | 1,849 | 13.8 / 11.2 / 9.6 | 28.4 | 39% |
| 60 | 2,509 | 18.8 / 15.2 / 13.0 | 32.4 | 47% |

- **Budget:** Prestige takes about a fifth of the company's hands at rung 20 and two fifths at rung 50. Today's ladder gives that.
- A rung adds 0.4 to the limit and asks 11.5 + k more Prestige. Past about rung 55 (Lv 15 hands) to 65 (Lv 20) a rung asks more of a hand than the manpower it gives. That is the ladder's soft end. The benches' games stand at 52 to 57 rungs at week 240, where the spine puts it.
- In play the Prestige hands sit at about 90% of the spine (work 2.8 WP at Lv 10, Effectiveness +40%), so a company needs about a tenth more of them than the table says.

### Where today's numbers leave their budget

In order of size. The direction is what the budget suggests. The balancer decides, habits first.

1. **Home goods against the Market** (D-0916). Market goods are 31-47% of gold against 15%; production hands work at 50-65% of the spine's base, and a quarter of that work is idle late (its goods at their targets, E-0355). A hand is worth more on Prestige and gold buys the goods. Move: the stall's stock first, then late gold (item 3), then a markup well above 3 for the upper tiers; the chain's unlock prices last.
2. **The tier-4 basket, and baskets drawn by every merc.** Tier 4 is 56% of a Lv 20 merc's spine against 40%; with the wage a Lv 19-20 home merc costs 104-109% of what it makes; the measured basket is 56-72% of the mean merc's spine from week 91. Move: `itemWp` tier 4 down (toward 5), or accept tier 4 as a luxury quest gold carries and say so.
3. **Quest pay climbs against home work.** Medium 4.1 spines at Lv 1, 8.7 at Lv 14; idle gold in 43-70% of weeks after 120; wages 13-17% of gold against 20-25%. Move: `budgetPerLevel` down toward 0.03, or the wage's slope up.
4. **Gold levels and boosts.** They pay back in 58 to 390 weeks against 2 to 50 for tiles and toggles. No boost is bought in any 240-week bench. Move: their price down five to ten times, or their percent up. They are the sink the late gold lacks.
5. **Effectiveness by building.** The Shrine and Laboratory have no toggle; Workshop, Tailor, Smithy and Training Ground none at tier 2; the Hunter's Lodge three by tier 3; the building relic adds nothing in play. Move: the boost's and the relic's percent (the cards are the designer's).

Smaller: tiers 1 and 2 draw 12% under their budget; early quest pay is under (medium 4.1 at Lv 1); a tier-4 toggle on one worker pays back in 150 weeks; requests are 1-3% of gold; the thrall company is 5 rungs behind at week 120; tier 2's prices are cheap for their place; a thrall's tier-1 dreads cost 80% of a merc's basket.

**E-0368 (2026-11-17) moved:** the draws additive with spending bars and a flat Morale price under a climbing level table (D-0934); every good worth its frame x 1.1 a processing step (D-0935); quest pay 0.035 a level, a smaller stall, boosts 100 g, gold levels 60 g, the building relic 3% a point, hard 3.2 and nightmare 3.5 (D-0943). Still off after its confirm: the upper Morale goods are 43-48% home-made (the stall's stock alone did not move it; next, a markup well above 3 on the upper tiers, then late gold); weeks with thralls unhandled (253 of 720 in the thrall company); no boost bought; late linen on one thrall seed.

**E-0371 (2026-11-18, the quest rework and the battle items) moved:** a whole-pack search that also picks the squad; coatings turn their mod off for the whole fight (D-0983's words); harsher mods at even threat (Regenerating 9%/s, Evasive 90% every 2.5 s, Thorns 100%; `modThreat` refitted); resists x0.7 and immune x0.35; enemy budgets easy 1.7 / medium 3.4 / hard 3.3 / nightmare 2.9; easy pay 2.5 -> 3.2; item upkeep 8% of the pay; the world clamp -1 (was -2); the stall stocks unlocked items' goods (2 units); Supplies x2 and loans x3 at the office; gold levels 150 g x1.5 and boosts 150 g (BT-008); the auto-player weighs an expected death at 8 easy quests (D-0998, D-0999). Held-out 4 x 120 against main: rungs 29.5 against 28 (median), quest gold 146 / 579 / 950 / 1,697 a week by 30-week band (main 108 / 440 / 1,053 / 1,551), hard quests packed 34% of takes (main 1%), deaths 0.6 per 100 weeks with the death-aware choice (1.9 before it; main 0). Still off: an empty squad wins 30-60% of medium and hard cards against the targets' ~10% (BT-014, a design question: the cards' spread for one squad is wider than the pack's lift); the office pays 1-3% of gold even for the requests profile (the auto-player loans no merc); Morale-walled 9% on the 240-week run.

## 6. Targets by system

Each row: what to aim at, today's read and the first lever. Today is E-0362's confirm bench (6 x 120 and seed 1 x 240, the default company unless said). A window with a decision or an experiment beside it has been used on a bench. The others are this guide's starting points. A miss is fine when the record says why.

**E-0368's confirm (6 x 120, default / thrall company; the tables below still show E-0362's reads):** rungs at 60 / 120 19 / 34 and 20 / 31; Morale-walled 8% and 15%; at the gate 20-30% and 27-49%; hard's shown odds in weeks 41-60 58% and 63%; deaths 3 and 2; gold held 1.7 weeks of income at week 120; the Market's goods 33% of gold; upper Morale goods 43% and 48% home-made; thralls unhandled 75 and 253 of 720 weeks; captives won over 4 and 0; the first 4★ prize recruit (rung 36) at weeks 114-119 on 2 of 6 default games.

### Combat odds

Odds are not a WP budget. They are tuned on the shown odds of the squad a player would send.

| Target | Window | Today | Lever |
|---|---|---|---|
| Easy, shown odds | 90-95%, won 97-100% | 95%, won 99% | `P.quest.enemyBudget.easy` |
| Medium, shown odds | no window set; won 92-94% (E-0240) | 86-90%, won 94% | `enemyBudget.medium` |
| Battle items (D-0991, E-0371) | the artifact section 8: medium ~10 / 50 / 85 / 92%, hard ~10 / 30 / 70 / 85%, nightmare ~0 / 15 / 45 / 75% (empty / wrong / right / right + matched) | E-0371's calibration (BT-014) | `enemyBudget`, the mods' severity and `modThreat`, item sizes (D-0983, the designer's) |
| Hard, shown odds in weeks 41-80 | 50-62% (E-0355), won 85% or more | **63-70%**, won 93%: above (D-0917) | `enemyBudget.hard`: 0.1 is about 10 points of a plain squad's odds (E-0220) |
| Nightmare, shown odds | hard for most squads to week 120, winnable late | 27-42% in weeks 41-120; 52% after (E-0355) | `enemyBudget.nightmare` |
| Deaths | what a competent player accepts (D-0917); no window set, the last three benches read 0.6 to 2.1 per 100 weeks | 0.6 | follows hard's budget |
| A fight's length | normal 12-20 s, boss 19-35 s (D-0575) | 12 and 19 s (E-0207) | `P.fight.foeHpScale`, `foeHitScale` |
| The board follows the squad | the world level within 1 of the squad's fighting level | 0.3-1.0 under the band's top | `worldBase`, `worldPerRung`, the clamps |

The cards are bimodal (a hard card is a sure win or out of reach more often than between), so read the share of boards in each odds bin, not only the mean. Won rates say little, because a sensible player takes sure cards.

### Quests

| Target | Window | Today | Lever |
|---|---|---|---|
| Pay against home work (principle 8) | a goer earns several spines a week, more on harder cards, by about the same multiple at every level (section 5) | medium 4.1 to 8.7 spines, rising with level | `budgetDifficulty`, `budgetPerLevel` |
| Hard's share of the quests taken | 30-60% in every 30-week band | 44-63% | hard's odds and pay |
| The star is a richer quest, never a harder one (D-0518) | the all-in quest player earns more than the spread player | 750 against 635 gold a week (E-0172) | `budgetPerStar` |
| Avenues (BT-009) | requests are a real second way to earn gold | **1-3% of gold** | `P.contracts` (section 5, "The Market, requests") |
| Quest XP against Morale | fighters Morale-walled under half | 19-33% | `questXp`, `P.morale.forLevel` |

### Gold

| Target | Window | Today | Lever |
|---|---|---|---|
| Gold is wanted | the goal is short of gold in most weeks 13-120; the wall under 3 weeks of income | 63% of weeks; median depth 0.3 weeks | prices and income together (D-0369) |
| Gold does not pile | at most 4 weeks of income held at a band's end | 0.3-4.2 weeks | sinks the player wants |
| Idle gold after week 120 | under 5% of weeks | **43-70%** (seed 1 x 240) | late prices, the late sinks (BT-006, BT-008) |
| Wages | 20-25% of quest pay (D-0526) | **13-17%** | `wagePerLevel`, or quest pay |
| The Market's goods | the dear path: a gap filler, not the main supply (D-0916) | **31-47% of all gold spent**, about as many goods bought as made | the markup, the stall's stock, home output (section 5) |
| Healing | 5-12% of quest pay (E-0250) | 3-8% | `P.roster.healFee` |

### Prestige

| Target | Window | Today | Lever |
|---|---|---|---|
| The first rung | weeks 2-4 | week 4 | `ladder.first` |
| Rungs by week 60 / 120 / 240 | about 21-25 / 33-39 / 52-57: slowing, never stopping | 21 / 33 (6 seeds), 57 (seed 1) | `buildingPerW`, the ladder's terms |
| Prestige is wanted | in use within 10% of held; Prestige the wall in 20-30% of blocked weeks | 83-94% in use; 20% | the Prestige costs |
| No dip spiral | a quest squad's absence never darkens half the Prestige in use | rare (1 tuning seed in 8, findings.md) | the auto-player's hold habits first |

### Manpower

| Target | Window | Today | Lever |
|---|---|---|---|
| The limit is the main gate, not the rooms (D-0854) | rooms full with the limit free in under a third of weeks 1-20 | 25-30% | `dormRooms`, `cells` |
| The limit binds in the mid-game, and a rung is the way past it | at the limit in about half the weeks to 60, most weeks after | 46 / 57 / 85% of weeks 1-20 / 21-60 / 61-120 | `P.prestige.manpower` |
| The opening is not frozen (E-0355) | the company grows through weeks 1-20 | 3 mercs to 10 by week 20 | `manpower.base` |
| Neither company wins by headcount (D-0860), neither falls far behind | the thrall company's rungs within about 15% of the default's | 16 / 28 against 21 / 33 at weeks 60 / 120: **behind at 60** | `thrallHousing`, `thrallsPerMaster` |

### Morale and dread

| Target | Window | Today | Lever |
|---|---|---|---|
| Morale-walled mercs | 10-40% | 16%; the thrall company 30% | `forLevel`, `itemWp` |
| At the Morale gate (D-0512) | 25-40% in every band from week 31 | 40 / 45 / 51% in weeks 31-60 / 61-90 / 91-120: **above** | `forLevel` between the anchors |
| The anchors (D-0300) | every need through tier 1 / 2 / 3 / 4 supports about Lv 9 / 14 / 18 / 20 | 6 / 40 / 91 / 163 points against 5 / 44 / 95 / 165 needed, service on top | `itemPoints`, `servicePerWp` |
| Every tier is reached, in order | tier 4's goods drawn before week 120 | first drawn: T2 weeks 13-66, T3 44-83, T4 75-84 (seed 1) | the tier's purchases, not its goods |
| A Morale point costs more at each tier (D-0806) | the step WP a point rises from tier 2 to 4 | 0.015 / 0.016 / 0.019 | `itemWp` |
| Upkeep against output | section 5, "Consumption" | | `itemWp` |
| No merc leaves over Food or Drink | 0 on every seed | 0 | the ration habits first |
| A thrall's upkeep | about two thirds of a merc's (D-0299) | 0.60 / 0.78 / 1.35 / 2.26 WP against 0.75 / 1.26 / 2.09 / 3.49 | `dreadFactor` |

### The Forge

| Target | Window | Today | Lever |
|---|---|---|---|
| It stands early | by week 15-31 (E-0355) | week 17 (seed 1) | the auto-player's research habit |
| Materials | 25-50 per 100 weeks once it stands (D-0808) | 28-39 | `unknownKinds.material` |
| A forge meets its Material's need | about three in four in weeks 61-120; a 5★ only for a specialist in a maxed Forge | 73% | `P.forge.need` |
| No hoarding (BT-010) | a Material waits a median 1 week | 1 week | the short-of-need cost |

### Thralls and captives

| Target | Window | Today | Lever |
|---|---|---|---|
| Semi-optional (D-0428, BT-011) | a company with no pens and no Forge reaches every rung, later | a no-thrall company held 35.7 rungs at week 120 (E-0355) | none: a check |
| Thralls are handled | weeks with thralls unhandled near 0 for the default company | 17 of 720; the thrall company **249 of 720** | the masters habits, then `thrallsPerMaster` |
| The Warden's pace | a captive broken in 1-6 weeks | `slope` 6.25 | `P.captives.slope` |
| Winning over is used | a particularly good captive is won over even at the limit (D-0919) | 1 in 6 games | E-0363 |

### The goods economy

| Target | Window | Today | Lever |
|---|---|---|---|
| Making goods at home is the norm (D-0916) | most of the Morale goods a company uses are made at home | **32-60%** of the upper Morale goods in weeks 21-60 (E-0363's baseline) | section 5, "The Market" |
| Every recipe is worth running (D-0915) | no recipe costs more than its good | the meal from meat: 7.5 WP for 5.5 | a value or an amount |
| Production work is used | under 10% of it idle | 12-16% to week 120 (6 seeds), **22-30% after** (seed 1): its goods at their targets (E-0355) | what the makers can make (steps, yields), the targets habit |
| A production hand works near the spine | section 5, "Reading the bench" | 50-65% of its base | staffing habits, skill growth |
| The rations hold | a ration good out in under 5% of weeks; Food stock covers each winter | wood out 12 of 240 weeks, linen 5, herbs 5 (seed 1) | start stock, the ration habits |
| Decay bites late, not early (D-0790) | goods decayed under a fifth of goods made early | 15-49% of goods made in weeks 1-60, by seed | `P.base.decay` |
| The opening | Mess Hall by week 4; the first winter survived on every seed | holds (E-0143) | `P.start` |

## 7. Starting numbers

All sketches; the decision named is the one each number serves. These are the engine's numbers; section 5 reads them against the spine.

### The peg and value (D-0302, D-0321, D-0800)

| Tunable | Value |
|---|---|
| **Peg** | **1 WP = 10 gold** |
| Good value (`goodValue`, D-0915, D-0930, D-0935) | its tier frame x 1.1 a processing step in its longest chain (`P.base.chainPremium`; vegetables 1, linen 1.1, bread 4.84, sweets 10.65, medicines 11.7); every recipe costs its good's frame at frame prices (a recipe whose inputs would pass the frame draws `inputShare` of each), so no recipe costs more than its good; every price in WP or gold reads it: the Market (2 × value), the Supply, the ladder's goods rung, item and toggle draws, build materials |
| Tier frame T1 / T2 / T3 / T4 (`goodValueWp`) | 1 / 2 / 4 / 8 WP: a good's worth before its chain premium; a recipe's own work is the frame less its inputs' frames (at least 0.5 WP) |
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

| Lv | W if the Job skill equals the level (the ceiling; section 5 has the expected skill) | Wage (gold/wk) | XP to next | Morale to reach this Lv (D-0936, E-0368: the requirement climbs) |
|---|---|---|---|---|
| 1 | 1.00 | 2 | 20 | 0 |
| 2 | 1.35 | 3 | 32 | 0 |
| 3 | 1.70 | 4 | 48 | 1.5 (was 1.5) |
| 4 | 2.05 | 5 | 68 | 2.5 (was 2.5) |
| 5 | 2.40 | 6 | 92 | 3 (was 3) |
| 6 | 2.75 | 7 | 120 | 3.5 (was 3.5) |
| 7 | 3.10 | 8 | 152 | 4.1 (was 4) |
| 8 | 3.45 | 10 | 188 | 5.6 (was 4.5) |
| **9** | 3.80 | 11 | 228 | **7.6** (was 5) |
| 10 | 4.15 | 13 | 272 | 14 (was 18) |
| 11 | 4.50 | 14 | 320 | 20 (was 27) |
| 12 | 4.85 | 16 | 372 | 27 (was 35) |
| 13 | 5.20 | 18 | 428 | 35 (was 42) |
| **14** | 5.55 | 20 | 488 | **45** (was 44) |
| 15 | 5.90 | 22 | 552 | 58 (was 60) |
| 16 | 6.25 | 24 | 620 | 75 (was 73) |
| 17 | 6.60 | 26 | 692 | 95 (was 87) |
| **18** | 6.95 | 28 | 768 | **120** (was 95) |
| 19 | 7.30 | 30 | 848 | 160 (was 125) |
| **20** | 7.65 | 33 | – | **220** (was 165) |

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
| An item's draw (D-0927, D-0928, D-0934) | **X = `itemWp` 0.019 / 0.042 / 0.069 / 0.101 WP a week** by the tier it draws at (its own, or the tier its spending bar is raised to, D-0931), whatever else is on, in units X ÷ its good's value (`goodValue`, D-0791). `basketQ` and the split basket (D-0302, D-0830) are gone. A short good is shared out by the part the stock covers (E-0043 round 8b); a Food or Drink good with none in stock is skipped (D-0531) |
| Spending levels (D-0929, D-0931) | each need's (dread's) Tier 2 / 3 / 4 portions node lets its goods' bars rise to that tier; a good at tier T draws X[T] and gives T points (a dread 2T) |
| Thrall dread items | each draws X like a merc's item (D-0927); about 55% of a merc's draw from tier 2; captives in the pens draw none (D-0428) |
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
| Room or cell | none (`P.prestige.roomPrestige` 0, E-0357 under D-0854: rooms waited on Prestige, the rungs' own currency; was 1 + copies bought past the start) |
| Relic-slot node | 3 |

### Build and upgrade costs (goods and gold) (D-0301, D-0302, D-0307)

| Node tier | Build | Tier step | Other node | Slot, room or cell |
|---|---|---|---|---|
| T1 | 2 WP + 25 g | – | 1 WP + 15 g | 1 WP + 10 g |
| T2 | 3 WP + 120 g | 3 WP + 150 g | 1.5 WP + 60 g | 1 WP + 40 g |
| T3 | 12 WP + 400 g | 15 WP + 500 g | 6 WP + 200 g | 4 WP + 120 g |
| T4 | 36 WP + 1,200 g | 48 WP + 1,600 g | 18 WP + 600 g | 9 WP + 300 g |

From T2 up the goods are 0.6–0.75 × E-0038's (E-0039 round 2: goods walled 50–80% of blocked weeks while gold piled to 7k–27k; raising gold as well made gold the wall). Round 7 cut tier 2's wood a further quarter (4 / 4 / 2 / 1.5 → 3 / 3 / 1.5 / 1; playtest 5: wood the wall all game while gold piled); moving that wood into gold instead made gold the wall in 53–84% of blocked weeks.

- A building's node tier for Build is its intro tier: the tier of its starting good (Smithy 3, the Laboratory and the Shrine 3, D-0992, D-1009; 4 under D-0574); need, Prestige and quest buildings 1 (the Market too, since E-0043 round 8b: the early bridge from gold to goods; E-0042: tier-1 wood walled weeks 5–13 while 472 g sat idle until the Market), captive buildings, Training Ground, Training Pit and Colosseum 2.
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

Rooms and cells by tier: `P.base.dormRooms`, `P.base.cells`, both 5 / 10 / 15 / 20 / 25 (E-0357 under D-0854, the designer's "e.g., 5 10 15"; D-0852 set 4 / 8 / 12 / 16 / 20; the manpower limit is the main gate and too many hands is answered by lowering it, never the rooms, D-0854; was 4 / 8 / 12 / 15 / 17 and 2 / 2 / 4 / 8 / 10; E-0039: hands, not goods, walled every need building at 6 / 10). Past the top tier a room or cell costs the rising price x `P.base.extraRoomGrowth` (2) per room past the cap (D-0809 point 3). **The key knob is the overall manpower limit (D-0813, D-0815, D-0843, D-0847):** mercs + `P.base.thrallHousing` (0.5, D-0843) x thralls against `P.prestige.manpower` base 8 + perRung 0.4 x rungs paid (D-0847; was 6 + 0.5), a soft cap: over it every unit's Morale (Terror) supports ceil(points over x `overLevels` 6) levels fewer (D-0839, D-0840; E-0356 compared a company kept one point over against one at the limit); with it binding, the room and cell ladders may be relaxed. Thrall masters: `P.captives.thrallsPerMaster` 4 thralls a master (move it with thrallHousing keeping D-0843's anchor: a master and the thralls he handles = one merc fewer than the thralls). The bench prints manpower used and the limit at weeks 20 / 60 / 120 / 240, weeks at or over the limit, the weeks over it and the most points over, masters against thralls and the handled share. **E-0355 (manpower as landed, 6 + 0.5):** mercs 6 / 6 / 8 / 8 at weeks 5 / 10 / 15 / 20 (12 x 60 median; before the limit 7 / 8 / 12 at 5 / 10 / 20), the longest run with no merc added from week 3 a median 13 weeks (up to 25), at the limit 45% of weeks 1-10 and 33% of 21-60; a seed slow to its second rung sat at 6.5 for 10-20 weeks and reached 8-15 rungs by week 60 (6 hands could not staff a second Prestige building). Rooms and cells bind only the no-thrall company (17 and the soft cap, after week 60). At 8 + 0.4 a rung the opening is walled by rooms (cheap gold buys) until about week 20 and the limit binds 54% of weeks 21-60, 90% of 61-120 (the balancer's recommendation if the limit is a target the player normally stays under). Both playstyles reach week 120 (no thralls 35.7 rungs, gold 5,285; mercs held at 8 39.7 rungs, but its few Intimidation mercs hold Prestige buildings, so thralls stay 4-12 with 0-3 masters). Captives' Yard pens (captives, the plenty, free): 4 when built, +4 a tier (sketch, D-0428, BT-011). Captive buildings are wanted once a need reaches tier 2, or sooner when the rooms are full.

### Quests (D-0305, D-0321)

**Budget (WP)** = squad size × difficulty (easy 2.5, medium 4.5, hard 7.5, nightmare 11; BT-003, E-0101 and D-0804: medium was 4, hard 6) × W(min(level, 15)) × (1 + 0.05 × (level − 1)) × (1 + 0.4 × (star − 1)) (D-0477, E-0139: was 0.15; a star is the richer quest): a quest pays 2.5 to 11 weeks of its squad's work at the level's ceiling, and more in spines (section 5, "Quest pay") (E-0039 round 2: medium 3.5 → 4 as its level rose by one, 0.04 → 0.05 a level; round 4: hard 5 → 6 as it moved to the medium's level, so its odds, about 54% against 76%, are worth taking). Per goer at 1★, in gold:

| Quest level | 1 | 3 | 5 | 7 | 9 | 12 | 14 | 16 | 18 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|
| Easy | 25 | 47 | 72 | 101 | 133 | 188 | 229 | 258 | 273 | 288 |
| Medium | 45 | 84 | 130 | 181 | 239 | 338 | 412 | 465 | 491 | 518 |
| Hard | 75 | 140 | 216 | 302 | 399 | 564 | 687 | 774 | 819 | 863 |
| Nightmare | 110 | 206 | 317 | 443 | 585 | 827 | 1,007 | 1,136 | 1,201 | 1,266 |

- **Drops:** easy 1, medium 2, hard 3 (D-0604: a hard quest's three drops now fill its three nodes, one on its check; the count and the budget are unchanged). A quarter are goods bundles: 20% of the medium's budget at the quest's level (round 5: of its own budget, hard's bulk goods ate its gold), counted at 50%, so the bundle is worth 40% of the budget at home (the **goods discount**: 2×). D-0426 item 4: a plain slot pays gold 30% of the time (`P.quest.goldDropShare`), so Unknowns are 45% of the slots; their kinds are recruit 30, captive 20, Material 2 by weight (relic Unknowns are gone, D-0427). Materials are rare and gated by the forge (D-0426, D-0427); captive Unknowns are gated by the pens and common once they exist (D-0428); the split is the balancer's (BT-011). Quality (the lean budget, D-0472 item 1) 1★, +½★ at 25% + 10% a quest star above 1, another +½★ at 5% a quest star. The rest of the budget is gold.
- **The War Room's board upgrades (D-0804; starting numbers, the balancer's):** as built the board is easy and medium; **Hard Quests** (War Room tier 1, the tier-1 upgrade price: ◆1, 1 wood, 15 gold) adds the weekly hard quest; **Nightmare Quests** (tier 3: ◆4, 200 gold, tier-3 goods; the War Room's steps to tier 3 first: ◆3 + 150 gold, ◆6 + 500 gold) adds a standing nightmare. The nightmare: `enemyBudget.nightmare` 3.3 (hard 2.75), `budgetDifficulty.nightmare` 11 (hard 7.5; 6.7 a unit of enemy budget, the medium-to-hard step, carried on), so it pays 1.47 times the hard quest at the same level, size and star (squad 2 at Lv 8: 1,025 against 699 gold; squad 3 at Lv 10: 1,986 against 1,354); hard's offset (+ 1) on the world level of the week it was dealt, three fights and a check, three drops, two mods, `questXp.nightmare` 100 (hard 68), `nightmareWeeks` 4. Auto-player: `HABITS.hardWant` 88 (an early buy), `nightmareWant` 80 and the War Room's steps to tier 3 at 70 once Hard Quests stands. Early weeks have no hard quest until the first upgrade: quest gold, hard's shown odds and the trap seeds move (the balancer re-reads them). In two quick auto-played games (seeds 1 and 2, 120 weeks) Hard Quests came in weeks 9 and 4, Nightmare Quests in weeks 59 and 59; the auto-player took the nightmare 3 and 6 times and won 2 and 6 (one wipe; that was before D-0828, when a failed try left the card standing). Its upgrades went dark in some weeks (Prestige short), taking the hard quest off those boards. **E-0355 (6 x 120, 3 x 240, after D-0828):** Hard Quests bought weeks 2-10, Nightmare Quests weeks 48-120 (median about 90); the nightmare's shown odds for the squad a player would send 21-27% in weeks 41-120 (bimodal: 2-6% of boards at 90%+, two thirds under 30%) and 51.5% after 120; sent 20 times in 6 x 120 (won 70%) and 129 in 3 x 240 (93%), paying about 2.1 times a hard quest (2,716 against 1,295 gold); a won nightmare is replaced the next week, so a squad that outgrows it takes one most weeks late. The auto-player sends it at the usual 60% line and, in its last week, at 40%.
- **Squad size:** 2 once the second-best fighter reaches Lv 2 (`P.quest.squadSize`, E-0039 round 4); 3 with the War Room's Squads of Three upgrade (tier 2, the tier-2 upgrade price) and three fighters on the roster (D-0940; it was the third-best fighter at Lv 6). Auto-player: `HABITS.squad3Want` 84 for the upgrade and the War Room's tier-2 step to it, once three fighters are fit to go (D-0947). E-0367 (seeds 1-3 x 120): squad 3 opened in weeks 14-19 (base 14-23 by Lv 6), quest wins held, rungs at week 120 were 3-5 lower (34/32/34 against 38/37/37), for the balancer to re-read.
- **Quest level** is the world level (D-0507 item 1, D-0520, D-0521; quests.md "The board"): round(`worldBase` 5 + `worldPerRung` 0.2 × Prestige rungs paid), clamped to the board squad's fighting level − `worldClampDown` 2 .. + `worldClampUp` 1 and to 1..25; easy at it − 1, medium at it, hard at it + 1 (`levelOffset`). E-0175's replay: rungs grow about 0.24 a week while the competent squad's fighting level flattens after week 60 (9-11 at week 60, 14-15 at week 240), and one quest level over the squad costs 50-90 points of played-out odds while one under costs only pay, so the clamp is asymmetric; in that replay 4 + rungs ÷ 5 tracked the squad within −0.9..+0.6 levels by band, and rungs ÷ 2.5 clamped ± 4 spirals from week 61. In play (E-0177, D-0522) the squad outgrows 4 + rungs ÷ 5 in weeks 31-120 (the hard sure, 63-70% of takes, pay 123-127% of the squad-set board's); at 5 the world sits 0.3-1.0 under the band's top (at the + 1 clamp most of weeks 121-240), quest pay is 102-107% of the old board's in weeks 31-120 and 76% in weeks 1-30, the hard share 31-48%, the easy card 90-95% (under 70% in 1-8% of weeks), the best card under 40% at most 2 weeks running, deaths 1.6 per 100 weeks. The squad's fighting level (each merc's best battle skill, attribute factor in, D-0332), not its merc level, is taken as the level whose strength (HP × damage, the foe table's merc columns) is the squad's mean strength (E-0039 round 7: the plain mean let a Lv 6 third fighter pull the board from Lv 9 to Lv 7 under two Lv 11–12 fighters); before D-0521 it set the board: easy at it − 1, medium and hard at it + 1 (E-0039 round 6: with D-0324's heal after each fight the same squads won medium 96% and hard 88% at + 0, at + 1 86% and 68%); hard is 2 fights with 2 battle mods (4 before D-0604), never Regenerating with Single target or Evasive (round 5: those stall pairs set hard at 0% or ~100% by its mods more than its level; quests.md Open details). **The enemy budget by difficulty** (D-0604, E-0217; replaces the part level below): `enemyBudget` easy 1.9, medium 2.3, hard 2.8, nightmare 3.3 plain fights a quest at the card's own level (E-0240, E-0355; D-0604's first values were 2.7 / 2.4 / 2.5, about 2.25 / 2.4 / 3.0 at the world level, and the fights were 3 / 2 / 2; they are 2 / 2 / 3 since D-0644, and the shares that follow are the first values') (a plain fight: the level row's foe HP and damage × squad size, with the mods, sizeThreat and the foe scales), shared over the fights, each normal fight budget ÷ (normal fights + `bossShare` 1.2), the boss fight 1.2 of that, on HP and damage together; with 3 / 2 / 2 fights a normal fight is × 0.84 / 1.09 / 1.14, the boss fight × 1.01 / 1.31 / 1.36. **Before D-0604, a part level by difficulty** (E-0039 round 7; E-0043 round 8b): medium's foes × 1.1 and hard's × 1.0 in HP and damage (since BT-003 and D-0522: easy 1, medium 0.97, hard 0.92) (a whole level is 1.2 on each; round 7's 1.18 / 1.08 were set on the analytic estimate, and on the played-out odds left hard under 10% on 40–60% of boards and medium on 40%, at every squad size, `cli curve`): one whole level moved the board's hard odds for the board squad from 92% to 10% at the median (`board.ts`, 4 seeds, weeks 20–120), and these read medium 92%, hard 70% (playtest 5 asked for top-squad hard at 60–80%). The auto-player, choosing by expected value, then took easy 45% of weeks, medium 29%, hard 26%, and won 99%, 90% and 95% of them (round 7's exit bench). **The fighter curve** (`npm run -s cli -- curve`, E-0043 round 8b) prints the board's odds for the auto-player's squad by week band, squad size and difficulty: the mean, the share at 50% or more, the share under 10%, and the boards around each squad-size step.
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
- **Numbers moved in the E-0355 bench (2026-11-16; full tree: the Forge, the War Room's board upgrades, the one-try nightmare, the manpower limit, nine races):** `P.quest.unknownKinds.material` 15 -> **20** (Materials 20-30 per 100 weeks after the Forge, 23-26 over 240 weeks; at 15 about 16-30, median 22, under D-0808's 25-50); `P.quest.enemyBudget.hard` 2.75 -> **2.8** (hard's shown odds weeks 41-80 56.6 / 63.3 / 61.2% on 6 x 120, 12 x 60, 3 x 240, won 92-94%; at 2.75 60.7-72.2%); `P.base.goldBranch.growth` 1.25 -> **1.15**. Auto-player habits (`v5/src/cli/policy.ts`): the Torture Chamber researched at `HABITS.tortureWant` 80 once a thrall stands and no captive upgraded past what the master places handle (weeks with thralls unhandled 76-100 of 120 -> 8-51); the Forge researched once two Prestige buildings stand (built on 1 of 6 seeds by week 120 -> 6 of 6, median week 18; relics forged 8 -> 127 a 6 x 120 bench); the forge aims at the Skill an open slot of its Type wants (aimed 0% -> 57-63%); gold levels bought from idle gold on staffed Prestige and need buildings (idle gold after 120 41% -> 22%, with hard at 2.8); the Forger's place at 92; masters sought at the Inn while too few mercs can master; a nightmare in its last week goes at 40% (it fired 6 times in 840 seed-weeks). The playstyle switch `HABITS.thralls` (some / none / many, `--set HABITS.thralls=none` on the bench) and `--set HABITS.x=v` for any habit. Measured, not tuned: the manpower limit (6 + 0.5 a rung froze the opening at 6 mercs for a median 13 weeks; the soft cap D-0839/D-0840 is built apart), the nightmare (shown odds 21-27% at weeks 41-120 and 51.5% after, won 70% / 93%, paying about 2.1 times a hard quest), the Forge's need table (the Forger works at level 0 to week 120: the order's Type follows the best crafter on the base, who stays on his own Job), late tiles (36% of late production work unused), Market tickets (plain 8 of 74 bought, premium 0 of 7).
- **Decay** (D-0790): the engine runs the designer's trial rates, goods **0.5%** a week, perishable goods **3%**, gold **2%** (D-0850; E-0357: they play, `P.base.decay`; rounded down; none on a debt). Before them (D-0792, E-0350; the first values were goods 1%, perishable 3%, gold 1%): goods 0.25%, perishable 1%, gold 0.75%. At the first values goods decay took 30% of the goods the base made in weeks 1-30 and hard's shown odds fell to 34.5% (53.7% with no decay: the Morale goods it ate kept levels down); at D-0792's values, weeks 1-30 lose 1.6% of the gold coming in and about 0.4 WP of goods a week, and late gold holds about 3,150 in weeks 91-120 (1,933 at week 120 on the bench), its slope over weeks 100-120 between -40 and +55 a week by seed (no decay: 4,200 held, one seed 19,500); Guild Vaults at the Market's tier 4 slows every rate 10% a level, eight levels, `P.base.decaySlow` (cost: the tier-4 other node × 1.5 a level, Prestige 6 + the level − 1). A stock settles where the weekly surplus equals the rate × the stock: 1 unit a week of surplus holds 400 units of a durable good, 100 of a perishable one. The node is seldom worth it below a big hoard (its first level gives back about 3 gold a week at 3,000 gold; E-0350): an endgame relief, as meant.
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

- **Inn:** 1 recruit Stranger per staffed week. Quality-star row (the lean budget, D-0472 item 1) = 1 + the Inn's output above 1, a row a point, as the Market's Trader (D-0300: output = E × the Recruiter's W, so tiers, toggles, effectiveness nodes, a relic and the Recruiter's Leadership, attribute counted by D-0325, all count; the audit found tiers and toggles alone) (v4's rows, % for 1 / 1½ / 2 / 2½ / 3 / 3½ / 4★): I 90/8/2 · II 82/12/5/1 · III 74/15/7/3/1 · IV 66/17/9/5/2/1 · V 58/19/11/6/4/1.5/0.5 · VI 50/21/13/8/5/2/1 · VII 43/22/14/10/6/3.5/1.5. Never a 5★ quality. The Wanted notice (D-0669, D-0690, D-0939): no price: the row is read at the Inn's full work; the named skill is a lean at `P.quest.innSeekStrength` (Probably, 75%) from its minimum star up, any skill nameable. The tier-2 Race and Gender notices add free leans at `innRaceStrength` and `innGenderStrength` (Likely each, `P.tickets.strength.likely` 0.85, a strength given only, never dealt; D-0946). E-0270's and E-0290's 2-row and lowest-star prices (D-0712) are gone.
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

100 gold and 22 wood (D-0478, E-0143, E-0144: was 60 gold and 9 wood; D-0480, E-0151: wood 16 to 22): the Library, the Farm, the water yield, the Mess Hall and the second Prestige building (2 WP + 25 g each, the yield 1 WP + 15 g) in weeks 1 to 4 plus the Hygiene ration and a few weeks of wages; at 9 wood and 60 gold the Mess Hall came in weeks 8-12 on poor seeds (Morale -2 through the first winter) and the first rung in weeks 5-11. **Opening stock (D-0452, built):** one tier-1 ration good per basic need: Food (vegetables), Water, Herbs, Clothing (linen) and Wood (Hygiene's hot bath, in the 22), for the opening weeks before the Farm, a water source, the Work Yard, the Hunter's Lodge and a linen source keep the rations up; placeholders until the balancer sets them (runway for a sensible player, but the starting Jobs matter): vegetables 1.8 and water 1.8 (about 4 weeks of the starters' 0.45 a week, out first), herbs 4.5 (D-0480: was 3) and linen 3 (about 7 weeks), wood 22 (D-0478, D-0480: the opening's builds plus the Hygiene ration; the Work Yard keeps gathering it) (params `P.start.stock`), and the 3 starters' five rations come out of it from week 1. Whether the Clothing ration is linen or basic clothes is a placeholder (D-0452 item 3). The opening Prestige (the 3 starting buildings at 3 each, 9; D-0349) covers the Mess Hall research (4) and the first Prestige research (5).

## 8. The rough path (a sketch, never a target; D-0321 principle 2)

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

## 9. Bench history

Earlier rounds and notes, kept for reference. Nothing here is a current target; sections 4 and 6 hold those.

### The in-step and pace readings, with their rounds

**In step (principle 4)** over a rolling 20-week window: the Morale-walled share of mercs averages 10–40%. **Gold is wanted, and its wall is shallow** (D-0512, replacing "no single currency is the wall in more than 60% of blocked weeks": the designer wants gold wanted, BT-005): on every seed, the goal's gold wall (its gold shortfall alone in weeks of net income, in the weeks its goal is short of gold) is deeper than 3 weeks of income in at most 20% of those weeks, and **gold does not pile: the gold held at each 30-week band's end from week 31 is at most 4 weeks of gold income** (the median over seeds; D-0806, E-0353, replacing "the goal is short of gold in over 60% of weeks 13–120", which counted only the top goal's currency, missed the gold a goods-walled goal spends at the stall, and failed on every bench since D-0512; the share is still printed). Quest XP must not outrun Morale so far that the fighters sit walled most of the game: the fighters' (mercs with a battle skill) Morale-walled share stays under half on every seed. XP banks while Morale is short, by design (D-0308), so a single merc's walled run is not a line. **The three paces (E-0241, D-0661):** in the auto-player's games 10% of the mercs end a week Morale-walled in weeks 1-20 and 10-15% after, 83-94% of level-ups come the week the bar fills; the walled after week 20 are the questing squad at the level Morale supports (home workers 1-9%); no XP or Morale number moved (the opening's 43% was the auto-player not moving a hand to a need building). Claude's reading (E-0039 round 4; replaces "no merc walled more than 12 weeks running").

### Pass lines and exit benches, rounds 7 to 9

**Pass lines for the bench** (D-0323's exit check, plus these sketches): no 3 no-progress weeks in a row; under 1 week in 10 without progress; no big drought over 8 weeks; gap to the next goal under 4 weeks in 80% of weeks **1–120** (after that principle 5, growth slows, rules, and only the no-progress lines apply); fighters Morale-walled under half the game on every seed; growth keeps going to week 240 on every seed (the 30-week count of big events falls but stays above 0); no pile lasting over 10 weeks. Claude's reading (E-0039 round 4: late goals are tier-4 steps that take weeks by design). The goods gap's income is what the base makes, buys and finds; goods the Market's stall stocks are also gold away (the goal's gold plus the shortfall at the stall's price, at the gold income), and the nearer of the two counts (E-0039 round 5: the auto-player now saves gold for such a goal and buys the goods). The bench prints that part apart ("bought at the stall"), and since round 8b counts it in the goods wall (E-0039 round 6: stall goods 20–38% of blocked weeks, direct gold 33–56%, once the base smelted its own iron). The bench prints every line above, the in-step lines per seed over the whole game (the rounds below read the old 60% currency line, replaced by the gold wall line in D-0512). **The pressure metrics** (D-0512, printed in the bench's Pressure section; targets from the pressure design, not pass lines yet): the share of mercs under the top level whose level is the one their Morale supports (at the Morale gate; aim 25–40% in every 30-week band from week 31), the quests taken by 30-week band (win %, hard share), and idle gold after week 120 (a week ending over 2,000 gold while the goal is not short of gold; aim under 5%). **Round 7's exit bench** (12 seeds × 240, E-0039): every printed line passes; the in-step currency line fails (gold 68–90% of blocked weeks on every seed, stall goods 1–30%), and the pile line fails (stock over 10 weeks on 6 of 12 seeds, gold 17 weeks on one). **Round 8b's exit bench** (12 seeds × 240, E-0043; two runs of 6 with `--from`): no 3 no-progress weeks in a row: yes (longest 1) · under 1 week in 10 without progress: yes (1 of 2,880) · no big drought over 8: yes (longest 3) · gap under 4 weeks in 80% of weeks 1–120: yes (78–94% by seed; 86–93% over each run) · fighters Morale-walled under half: yes (16–30%) · Morale-walled share 10–40%: yes (15%) · no pile over 10 weeks: yes (longest 8) · growth to week 240: yes (52–84 big events in the last 30 weeks) · no currency the wall over 60%: **no on 2 of 12 seeds** (seed 1 gold 73%, Salon tier 4 waiting 27 weeks; seed 7 gold 63%; the other ten 40–58%; goods 22–47% of blocked weeks, 12–31% of them bought at the stall). **Round 9's exit bench** (12 seeds × 240, E-0044; D-0329 built, D-0330 in): every line as round 8b's (no-progress 0 of 2,880, longest drought 2, gap 86–95% by seed, fighters Morale-walled 18–33%, Morale-walled 15–18%, longest pile 9 weeks, gold piles at most 6, growth to the end) except the currency line, **no on 4 of 12 seeds** (gold 62, 75, 69, just over 60%; the others 38–55%). D-0330 moved it first (seeds 2–3 at 65–68% before D-0329): fewer Prestige walls leave the late Tier 4 gold steps. Quests: easy 99%, medium 92–96%, hard 95–96%. Round 8a's code read under the same lines (seeds 1–6): every line passes but the pile line (stock 16–19 weeks on 3 seeds, gold 12 on one, the stock clause then missing) and, at the old reading, the currency line (gold 46–85%; 42–57% once stall goods count as goods). Quests (12 seeds): easy 774 taken, 99–100% won; medium 658, 95–97%; hard 1,434, 93% (34 wipes, 52 failed checks); checks 4,918 at 50–52% mean odds, 12–14% under 20%.

### The playtest priority of D-0369

Balancing must give the player a clear desirable next goal and rewards they want because useful purchases are within reach. Tune gold income and wanted uses together; do not substitute higher fees for worthwhile purchases. Compare home jobs, prospective requests and quests by net value and opportunity cost, including roster growth and consumed goods. Prestige remains the visible aspiration; exact milestone spacing and small rewards are balancer-owned (D-0367). The Contracts Office board's four kinds are in [requests.md](requests.md) (D-0405, D-0428). Use the same WP/gold value system, comparing net rewards after goods/material/forge costs and foregone personnel/asset use; variable competition and relic price curves must be compared with fixed offers. No request completion Prestige faucet proposed. Income and useful purchases must be tuned together, preserving the big quest's role. D-0389 retains merc/thrall real EXP levels with support-limited effective HP and real-level wages; independent skill/trainer-WP needs new calibration, and so do D-0428's captive numbers (pen cap, Pit lesson rate and seats, skill-based captive price, Captive buyer premium and rate, thrall upgrade fee; BT-011). The XP bar holds one level of overflow and real level stays within support (D-0390); the chosen ways to earn gold beside quests are the Contracts Office board (D-0405); skill requirements read BASE learned levels, not modifiers. Prior unit-level removal/body-only HP/skill-priced wages is withdrawn. Current baseline curves below are starting sketches, not validation of the new effective-HP model. Captives are free pen stock that train, sell or upgrade, thralls the cell-limited workforce (D-0428); steep talent soft caps preserve the hunt. Captives and the forge are semi-optional: ignoring both must still reach every Prestige rung, only slower (BT-011). See [training.md](training.md). The focused handoff is BT-005/006/007 in [balancer-todo.md](../balancer-todo.md); no economic values have changed.

### The fast pass after the new-feature stage (D-0363)

Tune earned early Prestige/milestone pacing, meaningful needs/Morale gates, difficulty spread and combat readability together. Normal fights should resolve in fewer meaningful hits/actions than bosses; preserve readable watching rather than increasing playback speed. Measure simulation time, action count and GUI wall-clock pacing separately, and study actual Loop Hero combat as requested before choosing timing targets. Roughly 60-second fights and nearly uniform 98% board odds are designer reports, not a fresh calibrated result. This is a fast pass before the next designer playtest, not an instruction to launch the old full round-11 sweep. No values changed at this checkpoint.
