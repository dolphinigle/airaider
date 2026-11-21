# Balance history

History, not rules: everything here is retired. The rules are [docs/design/balance.md](../design/balance.md), the one balance document (D-1100 point 9); where this page and that one differ, that one wins.

What is here, moved on 2026-11-22 (E-0383) when balance.md was rewritten and balance-numbers.md merged into it:
- **Retired spines:** the WP/week spine (D-0921 to D-0924, old balance.md section 5) and the 3-3.5★ competent spine (D-0937 to D-0951; amended by D-1100 point 7: the worker goal is 4★, the Core Balancing Table keeps Job skill = level). The 2★ never-replaced floor went with it (the designer questioned it, 2026-11-17, and never confirmed it).
- **Rejected patches** (numbers outside the table, each undone): the ration token (`RATION_WP` 0.025, D-1045), the Lv 1 Morale bridge and the winter top-up (200 gold, D-1044 point 6, undone by D-1045), the markup slice ("lost to markup", D-1044 point 1, undone by D-1045), `MORALE_EFFICIENCY` (D-1044 point 3, deleted D-1045), `SQUAD_FIGHTER_LEVEL` (D-1044 point 5, deleted D-1050), Fittings (the tier-1 step, D-1041, removed by D-1079), `MORALE_PEAK` (retired D-1055), `QUEST_MATERIAL_CAP`, `QUEST_DISCOUNT`, `MATERIAL_WEEKS` (retired E-0382).
- **Old methods and procedures:** the bench and auto-player procedures, pass lines, pressure metrics and the simulator tools (old section 4), the old pass order with its fast simulation and "at most one optional bench" (old section 3 steps 4-8), the budgets against the spine (old section 5), the targets-and-levers tables (old section 6), the engine formulas by key (old section 7, written before the key table; many keys there are gone), "Tunables moved in pass 1" and "in E-0382 step 4", "Methods written in pass 1", the old Effectiveness sources table ("Size today"), the old methods table and the completeness method.
- **Stale numbers kept only as history:** the Market markup 2 / 3 / 4 / 5 (now 1.5 / 2 / 3 / 4, D-1085), decay "ignored" (now a row share, D-1087 point 3, D-1100 point 13), the increment 1.0 (now 0.5, D-1051), Lv 21 at 250% and steps 40 (now 240% and 30, D-1079), the tier steps "+10% each, T1 to T4" (now bought in the tier before, D-1079), quest stars (retired, D-1019).

The texts below are as they stood on 2026-11-22, headings demoted one level.

## Old docs/design/balance.md (to 2026-11-22)

How this game gets balanced, end to end: the goals, the player model, the order of a pass and its method, the simulator and the bench, the WP spine, each system's targets and levers, and the engine's formulas (D-0925).

**Everything here is a guideline unless section 1 lists it as a hard rule.** A budget, a share, a tier's frame or a target is where a number starts. The balancer moves or breaks one when play needs it and writes down why (D-0920, D-0921, D-0925). **No code value is typed on this page:** a formula names its `params.ts` key (`P.section.name`), and today's values are generated into [balance-numbers.md](balance-numbers.md) "In the code today". That page also holds the root targets a pass sets and the numbers derived from them.

### 0. Start here: balancing the game (the handover for every "balance the game" session)

Written 2026-11-18 at the end of the walkthrough the designer led, for a FRESH session (the designer: "im going to turn you over to a FRESH SESSION to do the balancing. do handover properly too, for this handover and any future "blanace the game" calls."). Read this section, then the rest in the order below, before touching a number.

**Read, in order:**
1. This section.
2. Section 3 step 3 in full: the method, every lesson in the designer's own words, and "A pass, step by step, with the tuning loop". Its first item, THE KEY, sums up every lesson.
3. [balance-numbers.md](balance-numbers.md) "Root targets": the key table (every level 1-21), its notes (the rulings that shaped it), which numbers are fixed / tunable / derived, every Effectiveness source and its split, the quest reward budgets.
4. The table tools: the tunables are `tools/balance/tunables.mjs` (the ONLY numbers a pass moves), the derivation `tools/balance/derive.mjs` (it reads the game's real content from the engine's own tree). `node tools/balance-table.mjs` prints every table, `--check` lists the indicators, `--doc` rewrites the generated blocks of balance-numbers.md; `node tools/balance-apply.mjs --dry-run` shows what it would write into `params.ts` and `data/balance.json`, and without the flag writes it.
5. Section 6 "Combat odds": the one quest table (multiplier, balanced pack, win rates by pack).
6. `docs/NOW.md`, [balancer-todo.md](../balancer-todo.md) and `AGENTS.md` (the working and machine rules).

**The rules that matter most** (each is in section 3 step 3 in the designer's words):
- **MATH AND DERIVE, never "playtest and get a feel".** Every number comes from the key table and the tunables by calculation.
- **Tune a TUNABLE, never a derived number,** in both loops: on paper (derive → check the indicators → move the most correct tunable → derive again) and in the fast simulation (a miss against the targets → the most correct tunable; a miss no tunable explains → a missing formula or variable: fix the math).
- **The indicator** is a slot that misses its budget, a number completely off, a row that does not sum, an unlock its level cannot afford. **The fix** is the MOST CORRECT number, traced through the chain, never the easiest.
- **NO BENCHMARKING until the numbers are in decent shape:** math only, then fast math-based simulation (20+ rounds, under a second each), then at most ONE bench, optional.
- **Never ask the designer what the table computes** (Morale to level, the Prestige rungs, thrall numbers: thralls are pegged to mercs). Set the targets yourself; the designer judges play, not numbers.
- **A playtest smooths rough edges and checks the formulas;** a big issue in play is a broken formula: find where the math broke and fix it.
- **THE CORE MISTAKE IS BENCHING. When a run fails, go back to the math and REPRODUCE the failure there** (pass 1's lesson, 2026-11-19). A text-UI or auto-player run is benching too. The designer, verbatim: "THE CORE MISTAKE IS AI IS BENCHING. no benching until numbers are confident. THIS IS THE CORE ISSUE. if benching found it not playalbe, the fix is to go back to MATHING and REPRODUCE it in the mathing process. for this case, for example, i WOULD IN PEN AND PAPER simualte what a starting scenario is like: first 3 mercs at level 1 struggling. Then we build library and mess hall, unlocking level 2. THey reach level 2, and we get production eleway and maybe a recruit. Then i can build a several morale buildings to allow reaching level 3. etc." Also: "lv 1 morale couldnt be met they should have made level 1 morale met by just building mess hall for example? like adjust the morale threshold?? basically fix the table so that the lv 2 row is \"easier\" on morale". And: "WHY IS BALANCER NOT DERIVING???? isnt that the CORE TENET Of balancing???", "I DONT WANT THIS TO HAPPEN AGAIN". So:
  1. **The paper walkthrough** (`balance-table.mjs` "opening"): purchase by purchase from week 1 to the T1 peak. Each step lists the mercs and their levels; what is bought and its price; WP made and consumed per merc; Morale per merc; Prestige held against in use; gold, stock and XP. The Morale thresholds and item sizes are derived so the walkthrough works, e.g. the Library and the Mess Hall bought → the Mess Hall's item meets Lv 2's threshold.
  2. **A failure in play is first reproduced in the walkthrough** (or the table). If paper cannot reproduce it, the paper model is missing something: add it. Then fix the formula, or the target if the table is wrong (and tell the designer), or the auto-player if it plays dumb.
  3. **Re-derive, and confirm with at most one run**, only once the numbers are confident on paper. A run that disagrees goes back to step 2, never to a patch.
  - **If a pass fails this again** (the designer, verbatim, 2026-11-19): "if you fail again, next balance pass will just be the paper and pen balancing until you get the table, then show the table to me and i have to baby you."
- **Every number written into the game traces to a row** by a one-line formula. A number "outside the table" (a token draw, a stock "bridge", a gold top-up, a hidden slice in a row) is a defect, never a fix. A pass reports a trace list (number, value, formula), and a separate agent audits it before the pass is called done. A tunable added during a pass is flagged to the designer.
- **Every row's shares sum to 100%:** Morale % + Prestige % (+ progress), shown as columns; no hidden slice.
- **A new feature is not balanced until it has its place in the key table:** say what it is in WP terms (production: a share of the manpower split; consumption: a Morale or Prestige kind, changing the kinds and completeness; progression: a one-time cost in weeks of progression; an Effectiveness source: a share of a row's target; an exchange: not consumption; a quest reward or drop: inside the quest budget) and give it its row before its numbers. Things that are not WP (combat odds, variance, events, information) get their own targets, as combat odds have, and only their payoffs count in WP. (Designer, on Claude's proposal of this rule: "Ok. save and record.")

**What went wrong before** (so it is not repeated): benches and the auto-player used as the tuning tool (4 variants in 40 minutes); a "paper budget" that only measured numbers already picked; targets proposed to the designer instead of set; gold multiples set by hand; guides (the 1/2/4/8 frame) treated as facts and off-budget recipes left as designer questions; passes budgeted by round count and 120-week runs while searching; no key table (no manpower, no Morale / Prestige split, per merc vs per company mixed); goods valued by the cheapest recipe and recipe inputs counted twice; the easiest number fixed instead of the most correct; completeness derived from guessed values instead of set; staff assumed beyond the real places; questions asked that the table answers. **Pass 1 (2026-11-19, E-0376):** the table was derived and summed, but each failure in the first text-UI games was patched with a number outside it. A ration became a 0.025 "token" instead of the Lv 1 row's Morale ÷ the tier-1 needs (the real bug: items sized at the tier's peak, with rations counted on top). A vegetable "bridge", a 200-gold winter top-up and a hidden markup slice followed, the last dropping Lv 1's Morale share to 43%. The brief gave a play-run target ("3 seeds through 15 weeks") without the trace rule, and the coordinator took "`--check` clean" (the table sums) for "the game uses the table".

**Balance pass 1, the work now** (quick and rough, so the designer can playtest on a NEW GAME; rewritten 2026-11-19 after the time, progress and Effectiveness design):

**Where the pages disagree,** section 3 step 3 and balance-numbers.md "Root targets" win over sections 4 to 7 (written before the walkthrough; their spine, frames and old targets are history), and `tools/balance-table.mjs` wins over prose. A rule found in only one place is a gap: fix the page that lacks it.

**Settled since the walkthrough, to build** (each in section 3 step 3 and balance-numbers.md, verbatim):
- **Time:** progress = the weekly quest's expected surplus + side incomes pegged at ½; purchases a week 2 / 1.5 / 1 / ½ by tier; one total price a tier (gold + goods together) at the tier's middle level, from the table (T1 32 gold, T2 166, T3 1,057, T4 6,191); weeks a level and XP to next DERIVED from the purchases a level opens; the starting stock = the Lv 1-2 shortfall.
- **Quests:** budget = (mercs × BASE WP × (1 + the War Room's Effectiveness) + the pack's items ÷ the Arsenal's E) × 1.75 / 2 / 2.25 / 2.5; items T1/T2 ⅓, T3 1.3, T4 4.2 a merc's WP; nightmare odds 60%; quest stars retired (D-1019).
- **Side incomes:** the Contracts Office's prices from the peg (S an offer, Supply 1.5×, loan fee, buyers' premium), scaled by its Effectiveness (D-1019).
- **Effectiveness:** targets 10 / 50 / 120 / 250% at Lv 6 / 11 / 16 / 21, split: tier steps +10% each T1-T4; one toggle a tier from T2 on a −/+ spending level, net 25 / 35 / 45%, shown at twice the net, drawing goods worth the net × base WP (D-1023, D-1024); relics, building + room together 5 / 20 / 45% (D-1022: no equipped slot, the room and cell relic fold Morale and the skill and attribute bonus, uncapped); gold levels T4 only, +10% each, 30% at Lv 21. Relic slots open where the split needs them (T2). Traits are out.
- **Buildings without toggles:** Morale and Captive buildings run at the row less the toggles' share (10 / 25 / 50 / 115%); the War Room and the Contracts Office get toggles (D-1026); the Arsenal and the Forge keep their own Effectiveness.
- **Units:** Morale and Prestige ARE WP, shown ×10 like gold (1 WP = 10 gold = 10 Morale = 10 Prestige); the engine stores the shown numbers, as with gold (`prestige.buildingPerW` 10, a Morale point 0.1 WP; balance-numbers.md "Engine units"). Prestige a purchase holds: the tier peaks' Prestige ÷ the purchases bought in the tier (balance-numbers.md, the "Time" block).
- **Rows sum; the Morale share is derived** (pass 1): the Prestige WP at a row is what its staff and their toggles make (a toggle's goods are its net × W, D-1024), and Morale is the rest of the company's week. The share is no longer a tunable (balance-numbers.md "Tunables moved in pass 1").
- **Goods unlocks are one-time purchases** (D-1032, the designer: "eh the goods should be one time purchases right?"): a need's items and servings cost their tier's one price and are in the purchase count.
- **The level cap is 21, the soft cap 20** (D-1031, D-1032; the designer: "level soft cap should remain 20. 21 is achievable with grind"): levels to 20 come at the derived pace, Lv 21 takes twice Lv 20's weeks.
- **Game length is not a target** (D-1032): weeks are a derived number only.
- **The Market:** goods at 2 / 3 / 4 / 5× value by tier, Unknowns 2× (D-1025).
- **The Prestige ladder is an outside bonus** (designer, verbatim: "nah prestige ladder shouldb e outside bonus. just scale it so the player keeps getting rewarded every few weeks."): its prizes sit outside the progress pool and the quest budget; the rungs are spaced so one lands about every 3 weeks at every level (each rung's step = the Prestige held gained in ~3 weeks), its prizes small. The manpower a rung grants is derived so the rungs paid by each level give the key table's manpower.

**The steps, and where they stand (2026-11-19, E-0376):**
1. **Derive: done.** `tools/balance/derive.mjs` derives every number from `tools/balance/tunables.mjs` and the engine's own tree (balance-numbers.md "Derived numbers").
2. **Tune on paper: done** to no indicator (`node tools/balance-table.mjs --check`); the moves and their indicators are in balance-numbers.md "Tunables moved in pass 1".
3. **Write: done.** `node tools/balance-apply.mjs` wrote `params.ts` and `data/balance.json`; the engine reads the goods table, the Morale draw by spending level, one Prestige price a tier and the rung table; the keys they replace are deleted. Engine changes carried: D-1019, D-1022 to D-1028, D-1031, D-1032, D-1035, D-1040 to D-1043.
4. **The designer's playtest on a NEW GAME comes next, before any more balancing** (designer, verbatim: "so i can playtest and get a feel if the numbers are way off or not. do NOT do the long balance after that. i need to get a rough feeling first if the target numbers are correct, e.g., if the progression feel is good"; D-1032). A number that feels off moves its tunable (balance-numbers.md "Tunables" names each); a big issue is a broken formula.
5. **Step 2, only after that playtest:** the fast simulation rebuilt on the key table (the stopped pass's `sim.ts` on `code/balance-quick` reads the old spine: reuse its plumbing only), then at most one optional bench. Known before it starts:
   - **The auto-player's habits** were fixed in step 1's playable check (E-0376, D-1044): it keeps the Scribe whose loss would dim the base, sends no squad that leaves a Food or Drink good out with no maker home, researches the Market when a basic good is out and gold idles, and keeps the first winter's Food bundle. Eight seeds run 15 weeks with no Prestige crash; the weak seeds sit a level or two under the table.
   - **Winter** (no food gathered for 3 weeks) is outside the key table: a T1 company cannot bank food (the Mess Hall serves the whole stock each week) and a merc leaves after 3 short weeks, so the opening carries one Food bundle at the winter stall (D-1044). The rule is the designer's question (E-0376).
   - **The star cap** holds a Job skill under the merc's level for low-star workers; the table's base WP assumes skill = level.
6. **Combat balance,** the balancer's to work out (the designer: "the combat part / battle item u should do it yourself later / figure out the concepts like this yourself"): enemy budgets and mods so each difficulty hits its odds with its balanced pack (section 6; nightmare 60%, 80-90% for a fitting, fully packed squad); E-0372's open misses in `docs/NOW.md` "Next". The battle items' sizes too.
7. **Consumables:** each has a gold value in both UIs (`P.inventory.gold`, placeholders at the old WP value × 10); the designer calls them in play.
8. Pass 2 after the playtest (only to "alright" and "playable").

**Also settled for the ladder:** the first relic prize is a relic, later ones a Material (D-1027); the first two unit tickets are recruits (D-1028); no gold or goods rungs.

**The key artifacts** (the designer, 2026-11-19: "the keya ritfacts should be listed osomewhere so you knwo what are the key ones", "eg the goods artifact", "among the ones you opened, only inventory and production chains are key"), each with its repo source:
- **Airaider Production Chains**, the goods ledger (every good, its tier, where it is made, its recipes, who consumes it): claude.ai/artifact/Lvj5kjWmbtN85Yg2YMHoZq, source `docs/production-chains.html`.
- **Inventory System** (consumables, rarity tiers, drops): claude.ai/artifact/GEYcpE5DyhhJgc5nnpkxHd, source `docs/design/inventory-system.artifact.html`.
The repo copy is the source of truth; republish an artifact from it when a ruling changes it (the Artifact tool, same URL).

**Working with the designer** (rules a fresh session may not have in its memory):
- Record every ruling the designer gives verbatim, in its home (this page, balance-numbers.md, a decision record) and commit it; only the designer accepts design decisions.
- While the designer teaches, record each line, answer in a line or two, and wait; no tables or code facts unasked.
- Before starting a balancer or a pass, list every number that has no written method and bring each to the designer as an open design question; never park one as "tunable, still to set".
- Never ask what the table computes; set derived numbers yourself.
- The auto-player is a sensible human: fix a dumb habit, never bend numbers around it (section 2).
- Prototype core game only, KISS: one number over a rule, delete over add; no save compatibility.

**How to run it:** an experiment record first (the records skill); a branch and worktree of its own (a NEW one, e.g. `code/balance-2`: `code/balance-1` exists at `/home/irvan/airaider-bal1` with only a draft E-0375; the stopped quick pass's E-0374 record and simulator live only on `code/balance-quick` in `/home/irvan/airaider-balq`), never edits in the live checkout; WIP commits early; one heavy process at a time under `flock /tmp/airaider-heavy.lock`, at most `--jobs 2`; builders and balancers on Opus; decisions only the designer accepts (record the designer's words verbatim); the machine rules in `AGENTS.md` (the ports, the GUI port 5199 with the AI blocked, no OpenAI calls, never `pkill -f`, never `v5/saves`).

**Contents**
0. Start here: the handover for every balancing session
1. Goals and feel: what a balanced game feels like, the principles, the hard rules
2. The player model: the auto-player is a sensible human
3. A pass, in order: the method (derive on paper, simulate fast, verify slow), judging a change, when a pass is done
4. The simulator and the bench: the tools, the events, the walls, the pass lines
5. The budget tool: the WP spine, and every budget against it
6. Targets and levers by system: combat, quests, gold, Prestige, manpower, Morale, the Forge, thralls, goods
7. The engine's formulas: how each number acts, by name
8. Open with the designer

Pass history lives in the experiment records: E-0038 (the paper walk), E-0039, E-0043, E-0044 (the first bench rounds), E-0183, E-0353, E-0355, E-0362, E-0363, E-0364 (the spine), E-0368, E-0371, E-0372, E-0374 (the stopped quick pass). Measured misses waiting on a pass are in [balancer-todo.md](../balancer-todo.md); lessons are in [findings.md](../findings.md).

### 1. Goals and feel

**The goal** (the designer, 2026-11-18, opening the balance walkthrough), verbatim:

> "Goal is for game to feel balanced: progress is made, nothing feels too cheap, and the fun in close calls or shortages."

Three parts, and they pull against each other: progress wants things affordable, the other two want them tight. A pass is balanced where all three hold at once.
- **Progress is made:** every week the player gains something, if only materials toward a bigger buy.
- **Nothing feels too cheap:** every purchase costs something the player feels at the stage it is meant for. A buy made without a second thought is too cheap.
- **The fun is in close calls and shortages:** running short and winning narrowly are the game, not failures, as long as progress goes on.

Everything below in this section spells these out.

**What a balanced game feels like.**
- **There is no wrong way to play** (D-0921). Every option on a screen is roughly as attractive as its neighbours: a company that quests hard, one that makes its goods, one built on thralls, one that pushes Prestige first. A path may be slower. It is never dead (D-0428: captives and the Forge are semi-optional).
- **The player is never comfortable** (the pressure principle, designer 2026-11-10, AGENTS.md). There is always something to do, to want, to fix. A pass that ends with the player idle, rich or safe has failed, whatever its lines say.
- **Pressure never eases; the target is scarcity** (D-1007). Early, it comes from low skill and low WP, so the needs bite from week 1; growth eases it, and the surplus is funnelled into new goods needs (building and Morale toggles), so overall it never eases. Struggling early is good while progress is made. **Scarcity is stock cover with production stopped:** it stays short, so the needs keep workers on them; a player who staffs them is not always running out. The designer, verbatim: "the numbers arent the target, the target is scarcity." and "the "stock stay short" to clarify is "stock short WHEN nobody is producing"." The full ruling, with the reference feel (the earlier, bigger need draws), is in D-1007.
- **Progress every week, and the next goal in reach** (principles 2 and 3). A steady drip of small gains under scarcity, with cheap small purchases at every band. The designer, 2026-11-18, verbatim:
  > "rmb the key goal: we want player to feel some kind of progress each week. whether its simple like buying a single upgrade, constructing a room, or just gathering material for a bigger upgrade"

  > "any SMALL progress is good, its the wimrold feels"

  Progress is not only Prestige: upgrades bought count, and each purchase is judged against the stage it is meant for (late-game repeatable gold buys apart from mid-game tier steps; D-1007 point 3). The simulation counts it per band through tier 4: weeks with an upgrade bought, a room built or raised, or the gap to the next bigger purchase visibly closed.
- **Fun first, then balance.** This is a prototype of the core game: change one number before adding a rule, and delete before either.
- **Players are not dumb** (designer 2026-11-09). Balance is for a player who reads the screens and plans (section 2).

**Principles** (D-0321, numbered as there; the budget principle first, D-0921):

0. **Budget in WP a week.** Each system starts from a budget in WP a week a unit, by tier, or a share of one. The budgets are guiderails so the options stay close, never rules (D-0920 to D-0925; the tool is section 5).
1. Playing feels good and isn't too easy; hard is good.
2. **Progress every week,** big or small. Nothing is measured against a fixed path (E-0038's paper walk was a sketch).
3. The next goal is always in reach.
4. XP, Morale and Prestige grow roughly together; none is the lone wall.
5. Growth slows as the base grows, and never stops.
6. One value unit, the work point (WP), pegged to gold (`base.wpToGold`).
7. Every currency always has a use; nothing piles up with nothing to buy.
8. Quests are the oomph: they pay more than home work, harder ones more.
9. The player's choices are the lever, not win-rate targets.
10. Trust the RNG: recruits are never boosted; the junk rate rises by itself.
11. Pen and paper first, then code (section 3, step 3: paper is a derivation).
12. One data file; numbers settle only after tests.
13. **Morale and Prestige have a flat price and a climbing requirement (D-0936)**, so the way up the levels is more WP per merc. The designer, 2026-11-17, verbatim: "yup. so "optimization" just means you can get more WP per merc". A well-run base (better buildings, Effectiveness, skills, tiles, longer chains) reaches the top levels; a sloppy one stalls lower; the gap comes from WP per merc, not from luck (section 5, "What raises WP per merc").

**Gold and avenues** (D-0369, the playtest priority). Tune gold income and its wanted uses together; answer idle gold with a purchase worth wanting, never a higher fee. Compare home jobs, requests and quests by net value and opportunity cost (goods, materials and forge costs consumed, hands and assets forgone, roster growth). Prestige stays the visible aspiration; milestone spacing and small rewards are the balancer's (D-0367). No request completion pays Prestige. The big quest keeps its role.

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

**The hard rules.** These few are not the balancer's to bend.

1. **An accepted decision is law** (AGENTS.md). What a system does, a good's tier, a recipe's list and which Morale tier draws a good are the designer's. **Numbers are the balancer's, with the final say** (D-0645, D-0915), and so are the auto-player's habits.
2. **Balance for a competent player.** A failure a sensible person would not hit is a habit to fix. A number is never bent around a habit (section 2).
3. **The pressure principle outranks every pass line.**
4. **Recruits are never boosted** (principle 10).
5. **One value unit and one data file** (principles 6 and 12). Every price reads `goodValue`. Every tunable lives in `v5/src/engine/params.ts` and cites its decision or experiment.
6. **Record first.** Open the experiment record before a simulation or bench runs. Benches and labs never spend the OpenAI key, and one heavy job runs at a time (AGENTS.md).

### 2. The player model: the auto-player is a sensible human

The bench's auto-player (`HABITS` in `v5/src/cli/policy.ts`) stands for a player who reads the screens, plans and reacts (designer 2026-11-09: "playesr are NOT dumb and does not make random decisions").

1. **Ask first whether a person would hit it.** When a bench shows a failure, trace one seed week by week. If the cause is a squad pick, a missed purchase or a stall a person would see at once, fix the habit.
2. **Never loosen a rule, price or reward because the auto-player cannot use something well.**
3. **A pass that rests on play no person would make does not count:** a stall loop, a hoard of unused goods, a Job left empty beside an idle hand.
4. **The playstyles are sensible styles, not stupid ones:** `HABITS.thralls` none / some / many, the quest, requests and spread profiles, `--ignore`. A change is benched on the default and on the thrall company when it touches manpower, thralls or goods.
5. **Say what rests on a habit.** The experiment lists every line a human might play better or worse.
6. **A habit a planner would add, which then costs the ladder, shows a price.** If planning a chain costs rungs, the default company is right to buy those goods, and the lever is a number (E-0362, D-0916).
7. **A thing the player cannot see is a screen to fix,** not a habit and not a number.

### 3. A pass, in order

1. **Read.** `docs/NOW.md`, `docs/findings.md`, this page, [balance-numbers.md](balance-numbers.md), the last pass's record. Check each idea against the findings.
2. **Open the experiment record:** the question, and what result would change our minds.
3. **THE KEY: MATH AND DERIVE, never "playtest and get a feel".** The designer, 2026-11-18, verbatim: "yes emphasize that the key to balancing is to MATH AND DERIVE, not "playtest and get a feel"." Every number comes from the key table and the targets by calculation; simulations and the one optional bench only check the math. **A playtest smooths rough edges and checks that the formulas work** (the designer, verbatim: "playtest is for smoothing out rough edges and checing if the math formula works. if playtest encounter big issue should figure out wher ein the math broke (eg missing formula  vairable) and fix it"): a big issue in play means the math broke somewhere, a formula missing a variable for instance; find where and fix the formula, never patch the number by feel. The lessons below, summed up (Claude's summary, which the designer asked for and accepted): everything in WP; production = consumption a level, progression the gap; never double count; the balancer sets few root targets and derives the rest, never asks what the table computes; the key table (`tools/balance-table.mjs`) by level, threshold rows the tiers' peaks, manpower split into squad / producers / Morale staff / Prestige staff capped by real places, completeness a SET target; goods = (inputs + work) × (1 + the production bonus), every recipe equally effective, tiered-up goods sharing the upper budget, unit size the fix for an absurd draw; every Effectiveness source a share of the row's target, every unlock at the level it is first bought and priced to be just affordable there; quests show concrete rewards that fill a budget of (mercs × merc WP at the threat + the balanced pack) × the multiplier; fix the most correct number; math, then fast simulation, then at most one optional bench.
   **A pass, step by step, with the tuning loop** (Claude's plan; the designer, on a plan that left tuning out: "in the "how i test", i dont see any part where you tune?"). Tuning is moving a TUNABLE, never a derived number:
   1. **Derive:** the table script takes every tunable (its head) and prints every derived number: kind budgets, unit sizes and recipe amounts, goods' and battle items' values, Morale to level, the Prestige rungs, each Effectiveness source's size, cap, price and unlock level, the one-time costs (one price a tier from purchases a week, section 0), the quest budgets, gold at the rate.
   2. **Check:** list every indicator (a slot over its budget, a draw or price completely off, a row that does not sum, an unlock the level cannot afford).
   3. **Tune:** for each miss, trace it to the most correct tunable (a unit size, a share, a target, a source's size), move it in the script's head, and go back to 1. Repeat until no indicator is left.
   4. **Write** the derived numbers into `params.ts` and the data, each citing its row.
   5. **Simulate and tune:** fast math-based rounds (20+, under a second each) step a company week by week on the derived numbers; each miss against the targets (progress each week, the pressure, completeness by level, a stock that runs dry or piles up) is tuned like 3: move the most correct tunable, re-derive, re-simulate. A miss no tunable explains is a missing formula or variable: fix the math, back to 1. (The designer: "are you not tuning based on the simulations / paper writing?" Tuning runs in both loops, paper and simulation.)
   6. **At most one optional bench**, then the suite, merge, and the designer's playtest.
   7. **After a playtest:** rough edges are tuned as in 3; a big issue is a broken formula (a missing variable), fixed in the math, then back to 1.
   3a. **Paper is a DERIVATION: set targets, derive the rest.** The designer, 2026-11-18, verbatim: "yes derivation is correct. Set targets, then derive the rest", "do propose the targets first properly. rest should be derived", "you should definitely save this balancing process"; and on paper that only measured numbers already picked: "you didnt do this? then what di dyou do with pen and paper balancing???". In order:
   **The core concepts, in short** (taught by the designer, 2026-11-18; the verbatim words are in 3.1 to 3.3, and the designer closed them: "ok we are done with the core concepts"):
   - **The goal:** progress is made, nothing feels too cheap, the fun is in close calls and shortages (section 1).
   - **WP is the one value:** what a merc's work makes in a week. Everything is valued in WP (1 wood = 1 WP), gold too.
   - **Balance is a weekly input and output:** production comes in, consumption goes out, and the rest is progression.
   - **Production** = every merc's WP a week, summed, whatever the merc does (a home Job, a quest, the Broker turning WP into gold), with the target Effectiveness in it. The WP a week by level is the production table (3.3).
   - **Consumption** = every recurring weekly conversion of WP, in five types: Morale (the goods the needs draw, the need buildings' staff), Prestige (the Prestige buildings' staff, the Library early), wages, decay, and Terror (about Morale × a multiplier).
   - **Never double count WP.** Not consumption: toggle inputs (in their effective Effectiveness), battle items and injury treatment (in the quest's pay), recipe inputs (carried into the good), exchanges (Market buys, Supply deliveries), the weekly events (noise).
   - **Progression** = production − consumption: what goes into one-time purchases and lasting gains (upgrades, rooms, research, Prestige rungs, relics, recruits through the Recruiter, the Market's offers through the Trader, skill through the Trainer, the Forge, the Warden's conversion). **The balance holds progression on a target.**
   - **Every other number is worked out from WP:** quest pay is the squad's WP, plus exactly the expected costs its levers bring (3.2's example).

   1. **Give everything a value, in WP.** The designer, 2026-11-18, verbatim: "First, the concept is we want to assign a "value". let's use WP for it. WP is merc work point, its the output per week from merc works." and "We will value things by WP. for example, we can try to set 1 wood = 1 wp, etc." WP is what a merc's work makes in a week, so every good, need, price and reward is weighed as merc-weeks of work. A thing's value in WP is the yardstick for every later step.
   2. **Production minus consumption is progression, and progression is the target.** The designer, 2026-11-18, verbatim:
      > "the prinicple for balance is "production" vs "consumption". PRODUCTION is basically just total WP of all merc's work for the week. Going to quests is essentially them using their combat skills as WP. Consumption is the total WP of all goods consumed, including gold consumed. its DIFFERENT than progress like one time purchases like upgrades. Production minus Consumption is the extra budget player can allocate for progressing, i.e., PROGRESSION. we want to keep this number (progression) into a certain target."

      - **Production:** the WP of every merc's work in a week, home Jobs and quests alike. A merc on a quest produces too: its combat skill is its WP that week. What a merc does does not matter for balancing; the designer, verbatim: "it doesnt matter for balancing at all. When balancing, all we care is a weekly input/output as principle. the production is merc WP all summed up. doesnt matter what the merc does, quest etc." So production is every merc's WP summed, one week in, one week out. And that WP is with the target Effectiveness in it; the designer, verbatim: "this "merc WP" already includes the target effectiveness". The WP a week is the tunable the balancer works out by math; the designer, verbatim: "Thrall is mathed later after we finish merc, but in general its the same formula. we havent got to the point where we want to assign how much WP we want to give each merc/WP after level one. all we settle is the key principle of production, consumption, and WP/week. This WP / week number is the TUNABLE that balancer will have to figure out with math."
      - **Consumption:** the WP of everything used up each week, recurring: goods drawn by needs, and gold spent on upkeep (wages and the like), valued in WP. **All of it is WP converted into something**, goods and work alike; the designer, verbatim: "Consumption are ALL WP. so for example, say one of morale buildings  (entertainer) has an eintertainer slots. THAT is counted as WP. it is a DIRECT CONVERSION from WP to Morale. goods consumption work similarly, it s a CONVERSION from WP to morale. so everything is WP." So a merc staffing a need building (the Common Room's Entertainer) is consumption: its WP turns straight into Morale. A good drawn by a need is the same conversion, the WP stored in the good turned into Morale. Listing consumption means listing every conversion of WP, never sorting it by goods against gold. **Toggle inputs are not consumption**; the designer, verbatim: "toggle inputs, for example, are NOT consumptions. they are just effectiveness boost -- the "goods cost" is already folded into making them provide less EFFECTIVE effectivenses (eg say the tooltip says 25%, its probably actually 15%)". A toggle counts only on the production side, at its effective Effectiveness. "same with battle items." (the designer, verbatim): a quest's pay already carries the battle items it uses (the quest pay example above), so they net out inside the quest and are not consumption. "same with injury treamtent" (verbatim): the injury's cost is in the quest's pay too. **The rule behind all three: "do NOT double count wp"** (the designer, verbatim). A WP cost already folded into one number (a toggle's drain into its effective Effectiveness, battle items and injuries into the quest's pay) is never counted again as consumption.

        **The consumption types.** The designer, verbatim: "so firs type of consumption is just MORALE. thats it. then morale consumption can be in several forms. Wage and Decay are toher types of consumptions. TERROR is another ocnsumption, but likely you can fold together with MORALE or just morale wiht a multiplier."
        1. **Morale**, in several forms: the goods the needs draw, the need buildings' staff, any other conversion of WP into Morale.
        2. **Wages.**
        3. **Decay** of the goods and gold held.
        4. **Terror** (the thralls), folded into Morale or as Morale × a multiplier.
        5. **Prestige.** The designer, verbatim: "yes. Prestige is CONSUMPTION. for example, the library staff is the prestige consumption for early game." Prestige is held, recomputed each week from the WP staffed in Prestige buildings, and what is bought holds it; so staffing them is WP turned into Prestige every week to keep what is bought switched on. The purchase itself and the next rung are progression.

        Not consumption, because they are counted elsewhere or are not weekly: toggle inputs, battle items, injury treatment, recipe inputs, one-time purchases, exchanges (Market, Supply), the weekly events (one-week noise, no permanent loss), training, the Forge and the Warden's conversion (WP into lasting gains: progression). The service Jobs (the designer, verbatim: "yes broker is just converting WP to gold, its production. Recruiter is progression yes. Trader is likely progression too. Trainer is progression."): the Broker is production; the Recruiter, the Trader and the Trainers are progression.
      - **Progression = production − consumption.** It is what the player can put into one-time purchases and lasting gains: upgrades, rooms, research, the next Prestige rung, saving toward a bigger buy. One-time purchases are not consumption.
      - **Example, quest pay worked out from WP** (a corollary, not a principle; the designer: "This is NOT a principle. this is corollary of the principle where everything is mathed out from WP."). The designer, verbatim: "the quest pay should be: size (number of people) times people's WP only. the "difficulty" and "star bonuses" are levers we can adjust. For example, say a difficulty means its likely to get injured. Injured is ONE missing week of WP plus the injury cost, so thats the "extra budget" it has. Similarly, if the quest requires battle items, the battle item "provides" the extra gold." (Now: stars are retired, D-1019; the levers are difficulty and the War Room's Effectiveness.) So a quest pays its squad's WP for the time away; each lever on top (difficulty, stars) adds exactly the expected cost it brings: the chance of an injury × (one week of that merc's WP + the injury's cost), the battle items it uses up at their value. Every other number is worked out from WP the same way.
      - **The balance holds progression on a target** (the WP a week left for progress, by band). Too high and things feel cheap; too low and no progress is made; held on target, shortages and close calls come from running near it.
   3. **The production table: WP a week a merc, by threshold level.** The designer, 2026-11-18, verbatim:
      > "next, we have this table. initially at level 1, merc has 1 WP, and 0 effectiveness. We can simplify this table for now, it has rows from level 1 to level 21. each row should indicate what the target effectiveness is. Now having that many is going to be very confusing, so we use THRESHOLDING instead. I suggest the thresholds we set at level 1, level 6, level 11, level 16, and level 21, corresponding to T1, T2, T3, T4, and ENDGAME. for level 1, we set the BASE wp / week / merc as 1, and 0 effectiveness. Here, we have two tunables; first is the increment of wp per level, and second is what effectiveness do we want to aim for level 6, 11, 16, and 21. this is the effective "effectiveness". for example, say you put 20% in elvel 6. level 6 is the point where we jump from T1 -> T2, in other word, its an example point where one can say finish 80% of T1's upgrades (this 80% number is a tunable). That means we can achieve this 20% by having Tier 1 upgrade for work yard for example to give 20% effectiveness. for level 11, say we want to have effectiveness at 50%. we can do it by having the T2 upgrade provide another 10% effectiveness, and a TOGGLEABLE that gives another extra EFFECTIVE 20% (the real number should be a bit higher because it drains resource, which drains effectiveness a bit that should be mathed)."

      - **Rows only at the thresholds:** Lv 1 (T1), 6 (T2), 11 (T3), 16 (T4), 21 (endgame). Lv 1 is fixed: 1 WP a week, 0% Effectiveness.
        - **A threshold row is the PEAK of its tier, not the next tier's start.** The designer, verbatim: "6 is basically stil "T1", its Peak of T1. so meaning for 11 its still T2 and hence squad is likely still 2 not 3." Lv 1 starts T1; Lv 6, 11, 16 and 21 are the peaks of T1, T2, T3 and T4; a tier's goods, places and unlocks (the squad of 3 with T3) open the level after.
      - **Merc WP at a threshold** = (1 + increment × (level − 1)) × (1 + target Effectiveness).
      - **The tunables:** the WP increment a level; the target Effectiveness at Lv 6, 11, 16, 21 (the effective Effectiveness, after what toggles drain); the share of the previous tier's upgrades done at each threshold (the example: 80% of T1's at Lv 6).
      - **Each target Effectiveness is then built from the tier's sources:** upgrades (e.g. a T1 Work Yard upgrade's 20%) and toggles. A toggle's listed Effectiveness is set above its effective share, by the math of what its inputs drain. (Now: the split is the designer's 2026-11-18 one, section 0; a tier step is +10%; a toggle shows twice its net, D-1024.)
      - **What in the table is tunable** (Claude's answer to the designer's second test; the designer: "ok good"). Tunable: the WP increment a level, and the target Effectiveness at Lv 6, 11, 16, 21. Fixed: Lv 1 (1 WP, 0%) and the threshold levels with their tiers. Derived, never set: the base WP at each threshold (1 + increment × (level − 1)) and the merc WP a week (base × (1 + target Effectiveness)). Outside the table: the share of the last tier's upgrades done at each threshold is tunable; how a target splits between upgrades, toggles and relics is the balancer's, summing to the target; a toggle's listed Effectiveness is derived from its effective share and its drain.
      - **The old spine (section 5) is replaced by this table.** It held one expected Effectiveness by band (10 / 25 / 40 / 50%, the relic 0 / 0 / 5 / 5) on D-0300's band levels, as a check on the numbers in the code, nothing derived from it. Its relic share started at T3 although the building relic slot opens at T2, and its 5% sat far under the code's +15% cap.
      - **Example, relics** (Claude's answer to the designer's test, "with this principle, where does relic goes in balancing?"; the designer: "Correct."): a relic is a source of Effectiveness, so it takes a share of a threshold's target Effectiveness, never sits on top of it (at Lv 11 the 50% might split upgrade 10%, toggle 20%, the relics expected by then 10%; now ruled: steps 20, toggle 25, relics 5). Getting one is progression, and its value is the WP it adds for the weeks it is held (+5% on a merc making 9 WP is 0.45 WP a week). A combat relic is valued the same way through the quest's costs: the expected injury WP and injury cost it saves.
   **Balancing production, consumption, and growth** (the designer, 2026-11-18; Claude laid out today's game and E-0374's attempt, where production and consumption were never summed against each other and progression was a flat share). The designer, verbatim: "yup thats the issue. so the keyt unable here is how much progression do we want to give."
      - **The key tunable is how much progression the game gives:** production − consumption, the WP a week left for progress at each threshold. The production table and the consumption follow from it.
      - **Lv 1 gives no progression; Lv 2 is a row of its own.** The designer, verbatim: "at level 1, progression WP should be 0. do you know why?" and, on Claude's answer (the T1 needs take the whole 1 WP; progress then comes from levelling and the starting stock): "yes, because intiially we want pressure on them, and that the pressure is immediatley eased on elvel 2. so we should have a level 2 row in tah table instead." So the table's rows are Lv 1 (progression 0: the pressure), Lv 2 (the pressure eased at once), then 6 / 11 / 16 / 21.
      - **No progression share: consumption = production at each level.** The designer, verbatim: "ok i think do this isntead. we DONT want progression share -- we want consumption = production on each level. th ereason is because these are actually "one level higher". so in practice, player consuption will be at the level one below it, and the "gap" will be their progression share." So the table sets consumption equal to production at every row; a merc at level L makes P(L) but consumes the level below's, P(L − 1), and progression is the gap, P(L) − P(L − 1): one level's growth (the increment and the Effectiveness gained). At Lv 1 there is no level below, so the gap is 0 (the pressure); at Lv 2 it is the first level's growth (the pressure eased).
        The designer, on the table so built: "yup thats what we aim for."
      - **The next key tunable: the proportion between the consumption types.** The designer, verbatim: "Alright, next, is another key tunable: What is the PROPORTION between the different types of consumption varieties. for level 1, its just going to be 100% morale. to simplify balancing, lets just ignore wages and decay, theyre minor values. in that way, tell me what are the consumption varieties we have". So each row's consumption is split between the types by a proportion the balancer sets; Lv 1 is 100% Morale; wages and decay are left out of the balance as minor.
        Claude listed Morale, Prestige and Terror; the designer, verbatim: "didnt i tell you morale and prestige are combined? theyre the same, morale for merc, terror for thralls?" Read as: Morale and Terror are one type (Morale for mercs, Terror for thralls), so **the consumption types to proportion are two: Morale/Terror and Prestige.**
      - **Target completeness: a type's budget is split over the share of its kinds a tier needs done.** The designer, verbatim (correcting Claude's per-point price for an Entertainer): "a bit incorrect. i told you earlier right we have this number the "target completeness", for each tier. This is the "how much of maximum if we do all the previous tier morale stuffs we need to complete to advance to next tier". so for example, if we set this to 50% in T1 for morale (this % is different for each tier combination with morale/prestige), that means the consumption WP allocated to that (say 10 wp is allocated to morale), are equally dividied into HALF Of the morale types (therse 7 morale types), so meaning each morale type gets a budget of around 3 WP. then if at that tier we have 4 consumables and 1 worker, youll have to divide between them -- probably this is a balancing "failure" here because 1 worker there already produces more than 3 WP, so meaning something has to be adjusted (either the budget increase, or we remove the woerker, or we remove the consumables)."
        - **Target completeness** (a tunable, one per tier and per type, Morale or Prestige): the share of everything a tier offers that must be done to advance to the next.
        - **A kind's budget** = the type's consumption WP ÷ (completeness × the number of kinds). Morale: 10 WP at 50% over 7 kinds = 10 ÷ 3.5 ≈ 3 WP a kind.
        - **Inside a kind, the budget is split between what the tier offers there:** its consumables and its workers.
        - **A worker that alone makes more than its kind's budget is a balancing failure:** raise the budget, remove the worker, or remove the consumables.
      - **Prestige is per company, not per merc.** The designer, verbatim (after Claude's worked Prestige-toggle example, which took the Prestige share per merc and multiplied by 20 mercs): "now i think there is a KEY gap here for prestige. Prestige is NOT consumption per week per merc. its PER company." So Morale is a per-merc consumption (every merc draws its needs), while Prestige is one company-wide consumption (the Prestige buildings' staff and toggles serve the whole company), and it is not scaled by the headcount.
        The designer, verbatim: "so somewhere you have to multiply/divide it by the expected MANPOWER at that level." So the table carries the **expected manpower** at each level: the company's production and consumption are manpower × merc WP; Morale is the per-merc Morale WP × manpower; Prestige is the company's WP, and a merc's share of it is that ÷ manpower.
        The designer, verbatim: "its the same for the morale-providing worker slots, its not consumption per merc". So the need buildings' staff (Server, Barkeep, Attendant, Launderer, Doctor, Entertainer) are a company consumption too, like Prestige; **only the goods the needs draw are per merc.**
      - **This table is the key to every other number.** The designer, verbatim (on the table with the expected manpower, the company WP and the Morale / Prestige split by level): "you undersatnd this table is KEY to balancing the rest right? including "how much prestige shoudl the next prestige tier unlock be, and how much manpower it unlocks"?" So the Prestige ladder is derived from it: a rung's Prestige is what the company's Prestige WP at that level holds, and the manpower the rungs give is what takes the company from one row's expected manpower to the next.
        The designer, on Claude's expected manpower (3 / 5 / 10 / 15 / 20 / 25): "21 expected manpwoer is 30."
        Then: "the manpower should be smoother btw". So the expected manpower climbs at an even pace from the 3 starters to 30 at Lv 21 (about 1.35 a level), not in uneven steps. (Now: 33 at Lv 21, the designer's later split; the key table.)
      - **A Prestige toggle counts per company.** The designer asked: "question: for prestige toggleables, do they count per merc or per company?" Claude: per company, inside its building's share of the company's Prestige budget, its inputs following that building's staff, not the headcount. The designer: "good."
      - **The table is completed for every level.** The designer, verbatim: "pls remember that you HAVE to make this table more complete (i.e., list everything), only listing 1, 6, 11, 16, 21, is the first step of balancing." The threshold rows are the first step; a pass then lists every level from 1 to 21, each row with every column (merc WP, progression, manpower, company WP, the Morale / Prestige split and the kinds' budgets).
      - **When to adjust, and which number.** The designer, verbatim: "yes: if a slot doesnt fit budget, or if nubmer looks completely off. if that happens, how do you decide which number to adjust?" Then, on Claude's answer (the smallest, least disturbing change): "i think instead you should figure out not with "which one is easiest" but "which one is most correct". for example, say somehow you cause consumption of linen to only be 0.01 per week, which is not possible. how do you fix?" Claude: trace the chain and find the number wrong by its own meaning; a draw in units = the good's budget in WP ÷ the WP a unit is worth; the budget comes from the table and is right by construction, so the wrong number is the unit's size (a unit is an arbitrary size): make a unit of linen smaller (its makers yield more units a WP, recipes ask more units), so the same budget draws about one a week and nothing else moves. The designer: "correct."
        - **The indicator:** a slot that does not fit its budget, or a number that looks completely off.
        - **The fix:** the MOST CORRECT number, never the easiest: trace the derivation back and change the number that is wrong by its own meaning, leaving the numbers that are right.
      - **What is still to balance, and how** (the designer, on Claude's list of what the method decides and what it does not yet; verbatim): "level against time is correct, -- progression speed. this should be a NUMBER too and adjusting this should adjust the FIXED, ONE TIME COST of stuffs. the "how many weeks of progression ..." depends on this. Thralls has an added cost: it requires a full time thrall master, which is part of their "per thrall consumed WP". you can group it in morale if needed. their consumption is balanced with this in mind, othewrise same rules. Gold is mainly progression so thats minor. wages and decay are also minor can ignore i think -- once this starts distirbuing actual game balance (ie when you math != when you actually bench with playtest), you can start reducing the fraction of morale/prestige in consumption and add a miscelanous consupmtion. but until then, don't do that. Combat side, for this purpose of balancing, should just be maknig sure the goal they produce is proportional to the "WP" spent on it. Quest is basically a "WP multiplier" that serves as the main driver for progress -- its one of the key reasons why we can have production = consumption throughout. the "surplus" is used for progress. captives, relics, droppables are all just valued in gold, which in turn is valued in WP, so it can be "deducted" form the quest reward balance that drop it for example. research is progress?? do you need guide how to balance goods wp value?"
        - **Progression speed is a number** (a tunable): the weeks a merc spends at each level. It sets the fixed, one-time costs: a purchase costs a number of weeks of progression, and that number follows the progression speed. (Now superseded by the designer's "you SHOULD NOT decide number of weeks": the tunable is purchases a week, 2 / 1.5 / 1 / ½, and weeks a level are derived; below, "Designing time".)
        - **Designing time** (2026-11-18, the designer stopped the quick pass to design it first). The designer, verbatim: "balancer: we havent designed time isnt it? so meaning the balancer has no idea how to price building costs, research costs, and in general has to idea how to price the progress items?" … "if thats the case, turn off the balancer and we should design this first."
          - **What pays for progress.** The designer, verbatim: "WP pays for progress from quest surplus and other "side incomes", e.g., request boards, relic requests." The progress pool is the quests' surplus (the budget above the squad's own WP) plus the side incomes' surplus (the request board, relic requests); the key table's level gap is NOT a progress pool (production = consumption at each level).
          - **Pricing by purchases a week, never by weeks.** The designer, verbatim: "in general, the rule of thumb for pricing stuffs is that for early tiers (up to and including T2), TOTAL PRICE (gold cost + goods cost, if any) of any research option plus its building cost, if building shoudl be <= this progress WP. so that way, you can BUY one progress per week. number of weeks should just be proportional to the number of upgrades you need to buy. so you SHOULD NOT decide number of weeks, insetad you should DECIDE the "number of purchases per week" in that table. for example, at T1 and T2 it can be one or two. For T3, it can be (1/2) or (1/3) (means need two weeks of sving before upgrading), etc." So the tunable is **purchases a week** by tier (a row of the key table), and a purchase's total price (gold + goods, a research option plus its building if it has one) = the progress WP a week ÷ purchases a week at the level it unlocks. Weeks a level is not set: it follows from how many purchases a level needs.
          - **Progress keeps its share.** The designer, verbatim: "the progress WP should get increasingly higher, and the percentage should not drop, ideally should remain roughly the same". Progress WP a week is a set share of the company's week (a tunable, 25%); the weekly quest's expected surplus is one part (it pays a squad of 2-3 while the company grows to 33, so its share falls), and the side incomes were first derived as the rest (now: pegged at ½ the quest surplus, below; 25% is only a check target, the table's "Multiplier the target needs"). The side incomes are the Contracts Office board (Supply, merc loans, Captive and Relic buyers; only the premium above value counts). The designer, verbatim: "side income should NEVER exceed quest surplus." and "the share can fluctuate a bit", then "for now peg side income to be half or a third of quest surplus." (pegged at half). The designer on the nightmare's odds, verbatim: "nightmare odds should be fixed is all" and "when mercs are all "fitting optimized mercs" with full items it should reach 80-90%": its multiplier stays 2.5×; its odds with the balanced pack rise to ~60 (section 6), matched 80-90. The peg prices the board: "this "peg" number (eg say the peg is 1.5x of quests) should be how you derive what is the multiplier for good request prices, mercenary borrowing prices, etc." (the table in balance-numbers.md).
          - **Effectiveness to revisit.** The designer, verbatim: "(also i just rmb, we NEVER discussed effectiveness starting point breakdown. we should revisit)". (Now discussed and ruled, 2026-11-18/19: section 0 and balance-numbers.md "The target split over the sources"; traits are out.)
        - **Thralls:** the same rules, plus a full-time Thrall master, part of each thrall's consumed WP (it may be grouped in Morale); their consumption is balanced with it in.
        - **Gold is mainly progression**, so minor here.
        - **Wages and decay are ignored** (in the table; the balancer keeps them small in the engine). Only when the math and the bench or playtest disagree because of them, the Morale / Prestige fractions of consumption are cut and a miscellaneous consumption is added; not before.
        - **Combat:** the reward a quest produces is proportional to the WP spent on it.
        - **Quests are a WP multiplier, the main driver of progress:** that is why production = consumption can hold throughout; the quests' surplus is what goes to progress.
        - **Captives, relics and drops are valued in gold, and gold in WP,** so a drop's value is deducted from the reward of the quest that drops it.
        - **Research is progress** (a one-time cost).
        - **The WP to gold rate is a key tunable.** The designer, verbatim: "a key tunable is that you must decide what is the conversion rate from WP -> gold. 10? 100?" The balancer decides it; every gold number is a WP number times it.
      - **Balancing goods' WP value** (the designer teaching, 2026-11-18). A good is worth the WP of its inputs plus the work that makes it; recipe inputs ride inside the good, never counted again.
        - **Every recipe is equally effective; no "cheapest recipe".** The designer, verbatim: "cheapest recipe notion shouldnt exist. all recipes should be equally effective. if the ingredients are cheaper, then it should "produce less"." A good has one WP value whatever recipe makes it; a recipe with cheaper ingredients yields fewer units for the same work, so every recipe turns the same work into the same WP. (Supersedes the "cheapest source" reading of D-0800.)
        - **The formula, checked on a subset** (Claude, the designer: "ok i think looks good."): a gathered unit is 1 WP of work; a made good is its inputs (one unit each unless the recipe says more) plus 1 WP of work, at its dearest recipe, so every recipe has work in it and a cheaper one makes fewer units; a need good's draw = its kind's goods budget a merc a week ÷ its value, and a draw far off one a week (feast and sweets at 0.15) means the unit is too big: the recipe amounts are fixed, not the budget.
        - **A production bonus a step.** The designer, verbatim: "just add a small "production bonus) for reach production (eg 5%/10%), e.g., for flax its 2.1 instead of 2 for example. for higher tier things like gems for exmaple you can just make its base value higher if needed, but yea thats balancer stuff." Each production step multiplies its value by (1 + the bonus): linen from flax is (1 + 1) × 1.05 = 2.1, not 2. A raw good of a higher tier (gems) may get a higher base value; both are the balancer's numbers.
      - **Manpower allocation** (the designer, verbatim, the last thing the balancer needs before it can run): "after this, last balancer needing thing is: manpower allocation i n order to calculate the morale vs prestige consumption. fo rexample, for T6, how many prestige buildsing do we expect? one, or two? how many are there, eight? does that mean the prestige completion % for level 6 is 25%? how many manpower in t6? so 2 allocated there? things like that. this is PARTICULARLY IMPORTANT for morale because morale i think unlocks worker slots too right, most buildings? and i dont think you have enough manpower to fillt hem all." The key table's manpower is split by level over its uses (the squad, producers, Morale staff, Prestige staff, the service Jobs); the Prestige and Morale completeness follow from the staff the split affords (Lv 6: 2 Prestige workers of 8 buildings = 25%), never set apart from it.
        - **Producers are what the goods need, never what is left over.** Claude's first split put 2 producers at Lv 6; the designer: "at level 6 only two producers seems extreme?" Producers = (Morale goods WP − the squad's quest WP spent on goods) ÷ merc WP; the service Jobs come out of the progression gap.
        - **No Morale staff at Lv 6.** The designer, verbatim: "i think moralse staff should still be 0 there." Lv 6 (10 manpower at 7.2 WP then; now 11 at 6.60, producers 7, the key table): Prestige staff 2 (14.4), Morale staff 0, the squad 2 (14.4) and producers 6 (43.2) cover the 57.6 of Morale goods.
        - **The baseline table** is in [balance-numbers.md](balance-numbers.md) "Root targets" (designer: "ok thats a good baseline. pls save and record."); its notes hold the rulings that shaped it (a threshold row is its tier's peak; Effectiveness 0 / 0 / 10 / 50 / 120 / 250%, the designer's 2026-11-18 split; the splits at Lv 16 and 21; Prestige places 9, D-1017; Morale completeness a target).
      - **Reminders before balancing** (the designer, verbatim): "(1) remember goods can be "tiered up" yea? so they should be balanced together for the upper tiers. for example, say you have budget of 10 WP for T2 goods. it should also COUNT the T1 goods because they can be "tiered up" to T2. and make sure not to double count. (2) for balancing combat, u try first, similar principles we want to math it. pls separate balancing REWARD and COMBAT BALANCE -- reward is part of this WP callculation. quests should naturally have MULTIPLIER (eg 2x) making them the extra "oomph" you get. (3) for consumables etc, do put some gold values on them, we/i can rebalance them later. just attach the gold value in the item ui so i can tell u if its too high/low from when i play the game. (4) any other thing you are still unsure how to balance from these guide/lessons?"
        - **Tiered-up goods share the upper tier's budget.** A lower-tier good raised to tier T on its spending bar is a tier-T option: a tier's goods budget is spread over its own goods AND the lower goods that can be tiered up to it, each WP counted once (a tiered-up T1 good's draw sits in T2's budget, not also in T1's).
        - **Reward and combat balance are two passes.** Reward is part of the WP calculation: a quest pays the WP the squad spends on it times a quest multiplier (e.g. 2×), the extra "oomph" that drives progress. Combat balance (odds, difficulty, injuries) is separate, also mathed first by the balancer.
        - **Consumables get gold values now,** shown in the item UI, so the designer can call them too high or too low in play; they are rebalanced later.
      - **Everything that can be computed from the table is computed, never asked.** The designer, verbatim: "morale to level should be computed from the table. why do you even ask this? - same for prestige rungs, etc. no thrall count -- thralls should work by PEGGING them to merc. they are merc alternative." Morale points to the level they support, each Prestige rung's price and the manpower it grants, and the like are derived from the key table. Thralls get no count of their own: a thrall is a merc alternative, pegged to a merc (its work, consumption and manpower read off a merc's at the same level, Terror for Morale, plus the Thrall master).
      - **Principles from the Effectiveness design** (2026-11-18, the designer on Claude's toggle examples: "ok yup that sounds correct. saven and record esp. the principles."):
        1. **A row's Effectiveness target counts NET, effective Effectiveness:** what the player keeps after a source's upkeep. A source with an upkeep shows its gross, and the split counts its net (D-1024: a toggle shows +50%, draws goods worth 25% of W, counts 25).
        2. **An upkeep that buys Effectiveness is priced on base WP (W), never × the Effectiveness.** A source adds x × W because Effectiveness sources add up, so its cost must scale the same way. Otherwise the cost outgrows the gain as Effectiveness climbs, and the source stops paying (at ½ × W × E, a toggle eats more than it adds from T3).
        3. **A row's target is split over named sources, each with a size a step, a count a tier and an opening tier.** What opens when (a relic slot, a toggle step) is derived from that split, never set apart from it ("relic slot opening in tier should be DERIVED from the effectiveness table.").
        4. **One control for one kind of thing.** A toggle's upgrade is the Needs goods' −/+ spending level, each step locked behind an upgrade (D-1023).
        5. **Only what the company owns counts toward the target.** A trait that nets to zero across a company stays out ("traits should not be in the table."); endless sinks come last, in T4 only ("gold levels should only appear in T4.").
        6. **Morale and Prestige ARE WP; there is no rate.** The designer, verbatim (2026-11-19, on Claude's "WP → Morale ×40, from staff ×0.4" and a proposed ×10): "are you dumb? didnt we go through this? morale is WP. it doesnt matter if its from staff directly or from goods, which is also WP from goods who are made by staff???" A Morale point is a WP spent on Morale, whether as a staff's work or as goods (themselves staff's work); a Prestige point is a WP staffed in Prestige, likewise. The key table's Morale WP and Prestige WP are the numbers; the Morale a level needs, the rungs and the Prestige a purchase holds read them directly. Only gold has a rate (10 a WP).
      - **Quest reward balancing** (the designer teaching, 2026-11-18; the combat part and battle items are Claude's to work out later, the same way: "the combat part / battle item u should do it yourself later / figure out the concepts like this yourself"). The designer, verbatim: "so the concept is this. we still awnt like current system, quest should stil SHOW what it rewards are. the only question is what is the BUDGET for it." A quest keeps showing its concrete rewards as today; the balance sets only the reward's BUDGET in WP, and the shown rewards (gold, goods, relics, captives at their values) fill it.
        - **Time and progress, what is settled** (Claude's close of the time design, 2026-11-18; the designer: "ok once you write all these, make sure nothing else is missing or left undecided on this"). Everything below is in `tools/balance-table.mjs` and balance-numbers.md:
          - **The pool.** Progress WP a week = the weekly quest's expected surplus + the side incomes (pegged at ½ of it). The level gap is not a pool.
          - **The weekly quest.** One quest a week: the one with the best expected surplus among those the company can pack for. That is medium in T1-T2, hard from T3, nightmare from T4 (at 60%).
          - **Losses.** A loss pays 0 in the table (KISS). The engine pays a failed quest by nodes passed, so the table is slightly conservative.
          - **A purchase.** Any one-time buy: a research option plus its building (if it has one), a building's upgrade or tier step, a room or bed (manpower growth is bought as housing; recruits come from tickets), a Forge upgrade. Its TOTAL price (gold + goods at their values, at 10 gold a WP) = progress WP a week ÷ purchases a week at its TIER's middle level, one price a tier (designer, verbatim: "i think you should derive it at the middle. for example, T1 is level 1-5 right? so pick elvel 3."; T1 Lv 3, T2 9, T3 14, T4 19): T1 32 gold, T2 166, T3 1,057, T4 6,191 (with 2 / 1.5 / 1 / ½ purchases a week and the Arsenal's discount; were 32 / 253 / 2,164 / 9,342, and 33 / 261 / 2,029 / 8,621 before the 2026-11-18 Effectiveness row). The goods are part of that price, never on top (designer, verbatim: "(for the upgrade cost, rmb the price should INCLUDe material cost. for example, 33 gold can be 20 gold + 1 wood)"). **The opening is smoothed by the starting stock** (designer, verbatim: "the level 1/2 part should be smoothed out by starting stock/gold"): below the T1 middle, progress a week falls short of two T1 purchases a week (Lv 1: 1.2 of 6.4 WP, Lv 2: 4.2); the starting gold and goods are DERIVED as that shortfall over the weeks spent at Lv 1 and 2 (weeks from the purchases those levels open): about 5.2 WP a week at Lv 1 and 2.2 at Lv 2, so at the derived weeks a level (about 5 a level in T1 by the even spread, balance-numbers.md "Weeks a level") it is about 37 WP (about 370 gold in gold and goods), on top of the opening rations; the balancer may give Lv 1 fewer weeks so the early pressure eases quickly.
          - **Purchases a week** (tunable): 2 / 1.5 / 1 / ½ in T1-T4. **Game length is not a target** (designer, 2026-11-19, verbatim: "game length is fine", "longer better as long as progress i amde", "that was the old AI who set it. length of game ISNT a target.", "no that 417 purchases thing is wrong."; D-1032): the purchases are counted from the tree, need items and servings included, and the weeks are only derived. How the tunable was reached: The designer, verbatim (2026-11-19, on the tree's 417 purchases (Morale portions excluded) taking ~570 weeks at the first set): "change game length to 1 / 1 / 1 / (1/2)." (~420 weeks), then "ok try 2 / 1.5 / 1 / 0.5." Before it: 2 / 1 / ½ / ⅓, from the designer's ranges "one or two" for T1-T2 and "(1/2) or (1/3)" for T3.
          - **Weeks a level are derived, never set.** Weeks at a level = the purchases that level opens ÷ purchases a week. The count comes from the content: every unlock placed at its level. The XP to the next level, merc and skill, is then derived so a merc levels at that pace (quest XP + work XP a week × weeks at the level).
          - **The gold split of a purchase** (gold vs goods): Claude's, per item, the total fixed by the rule.
          - **Not a purchase:**
            - the endless gold levels (T4 only, +10% each; their ladder in balance-numbers.md "Gold levels");
            - the Prestige rungs (Prestige held, derived from Prestige WP);
            - goods bought at the Market (an exchange).
          - **The side incomes** are the Contracts Office's premiums (the table derives S per offer, the Supply bundle at 1.5×, the loan fee in merc weeks, the Relic and Captive premium), scaled by the office's Effectiveness (D-1019).
          - **The Effectiveness design** (was open here; now ruled, below and in section 0): gold levels give 30% at Lv 21, three levels.
          - **The Effectiveness split** (2026-11-18, the designer on Claude's first split at Lv 1 / 6 / 11 / 16 / 21):
            - **Gold levels open only in T4.** The designer, verbatim: "(1) gold levels should only appear in T4." T1-T3 targets come from the capped sources alone.
            - **Traits are out of the split.** The designer, verbatim: "traits should not be in the table." A worker's trait stays a per-worker ±, never counted toward a row's target.
            - **The relic's Effectiveness comes from two slots.** The designer, verbatim: "so this effectivenss from relic comes from two places: building relic and merc equip relic." The split's relic column is the building slot plus the worker's room or cell relic, through its Job skill (D-1022 removed the equipped slot and folded its bonus into the room and cell relic: "so basically fold them together").
            - **When a relic slot opens is derived.** The designer, verbatim: "relic slot opening in tier should be DERIVED from the effectiveness table." A slot (building, room, cell) opens at the tier whose row needs its share of the target.
            - **The target and its split by source** (verbatim in balance-numbers.md, "The target split over the sources"): Effectiveness 10 / 50 / 120 / 250% at Lv 6 / 11 / 16 / 21. Tier steps +10% each, T1 to T4; one toggle a tier from T2, each upgraded every tier (+25 / 35 / 45%); relics, building + room, 5 / 20 / 45%; gold levels 30% at Lv 21. The key table is regenerated.
            - **A toggle's upgrade is a −/+ spending level; a gold level is +10%** (D-1023). The designer, verbatim: "the upgrade for running toggle should use the same UI / system as the goods, i.e., a "+" "-" for each, and each is locked behind an upgrade. gold upgrades should be +10% each."
        - **The War Room's Effectiveness raises the reward budget** (2026-11-18). The designer, verbatim: "war room effectiveness should be change to nicrease the reward budget instead -- as usual the value for things should be derived." Derived (Claude): the War Room is the squad's building, so its Effectiveness is the squad's Effectiveness; the budget reads mercs × BASE WP × (1 + the War Room's Effectiveness), and the War Room's target is the key table's Effectiveness row like any building's (its tier steps, gold levels and relic its sources; no toggles then, now one a tier of quest supplies, D-1026). The table's numbers do not move (merc WP at the row already holds the target), nothing is counted twice (the squad's WP never took a production building's Effectiveness), and a company that neglects the War Room earns quests at base WP. Replaces the Effectiveness-to-star-odds mapping (`P.quest.warRoomEffPerStep`, D-0639).
        - **The Contracts Office the same.** The designer, verbatim: "same with contract office, effectiveness should incraese reward budget too. ok both tables look ok, i think i can work with that". The office's Effectiveness (its target the key table's row; tier steps, gold levels, relic, and its toggles, D-1026) scales the side-income budget: each offer's surplus S × (1 + the office's Effectiveness) ÷ (1 + the row's target), so an office at its target pays the table's S (balance-numbers.md, the office table). Replaces the Broker-output pay factor (`P.contracts.payPerWp`, `payCap`); the Broker keeps its WP-to-gold work. "Both tables" (progress a week with purchases a week, and the office's prices from the peg) are accepted as the working baseline.
        - **The budget's starting point.** The designer, verbatim: "the starting point first: number of mercs TIMES the WP. the WP depends on threat level?" Budget = the mercs the quest takes × a merc's WP, the WP read from the key table at the level the quest's threat stands for (Claude's reading, to be confirmed), not the squad's own.
        - **Easy, then medium and up.** The designer, verbatim: "number of mercs TIMES the wp TIMES the quest multiplier boost. for easy quest this is all i think, so for easy its just that. Now for medium+, first, add the extra "cost" by the "average of one battle item". there is another tunable here: how much battle item is consumed." Easy budget = mercs × WP × the quest multiplier. Medium and up add the battle items' cost: the average value of one battle item × the battle items a quest consumes (a tunable).
        - **Hard and nightmare use the upper-tier items.** The designer, verbatim: "for hard and nightmare, they each should ocnsume at least one of the tier 3 and tier 4 battle item consumables right? the WP for those should be different, i.e., the T3 and T4 battle items should consume mroe wp and hence make the quests more rewarding". A hard quest consumes at least one tier-3 battle item, a nightmare at least one tier-4; those items are worth more WP (their goods' values), so the items' cost in the budget, and the reward, rise with the difficulty.
        - **The battle items a difficulty is balanced with.** The designer, verbatim: "for medium, we balance with ONE T1 battle item. for hard, two T1/T2 and one T3 battle item. for nightmare, one T3, one T4, and one T1/T2." Medium: one T1 item. Hard: two T1/T2 items and one T3; then "actually hard should be balanced to one T1 and two T3", then "nvm two T1 and one T3 is the way": two T1 and one T3. Nightmare: one T1/T2, one T3 and one T4. Easy: none. Each counts at its item's value.
        - **A battle item's budget, in merc WP.** The designer, verbatim: "ok lets assume that T1 is budgeted at (1/4 the WP of a merc), T3 item at (1/2 WP of a merc), and T4 item at (1x wp of a merc). give example calcs". At the threat's level: a T1 item ¼ of a merc's WP, a T3 item ½, a T4 item 1×. Then, verbatim: "ok i think the share is too generous then. let's make T1 and T2 share at 1/3 of a merc Wp, T3 at 1x merc WP, and T4 and 3x merc WP." Then: a T1 or T2 item ⅓ of a merc's WP, a T3 item 1×, a T4 item 3×. Now, with the Arsenal's discount in the budget (designer: "if it makes quest reward too low you can increase the T3/T4 WP cost multiplier"): T3 1.3×, T4 4.2× before the discount.
        - **The items are multiplied too.** The designer, verbatim: "shouldnt the item share be part of the calc? for example, say on medium 6. it has a battle item costing 1/4 of the merc wp right? so the calc should be: (2 x 7.2 + 1/4 * 7.2) x 2.5?" Budget = (mercs × merc WP + the balanced pack's items) × the difficulty's multiplier: the items spent are WP spent on the quest, and the quest multiplies all of it.
        - **A danger multiplier by difficulty.** The designer, verbatim: "finally, ther is an inherent danger multipleir so the "2x" multiplier for quest should differetn based ond ifficutly. for example, i can set 2x for easy, 3x for medium, 4x for hard, 6x for nightmare as baseline. then we can tune these later." The quest multiplier rises with difficulty: baseline 2× easy, 3× medium, 4× hard, 6× nightmare (tunable) Then, verbatim: "i think realistically should be 2x easy, 2.5 medium, 3x hard, 5x nightmare": the baseline is 2 / 2.5 / 3 / 5×. Then, verbatim: "multiplier should be decreased across the board, try: 2x, 2.25x, 2.5x, and 3x.": the baseline is 2 / 2.25 / 2.5 / 3×. Then: "ok still too high. how about 1.75, 2x, 2.25, and 2.5x?": the baseline is 1.75 / 2 / 2.25 / 2.5×.
        - **The quest reward budget, in full:** (mercs × the merc WP at the threat's level + the value of the difficulty's balanced pack) × the difficulty's multiplier (1.75 / 2 / 2.25 / 2.5×); the balanced pack (the one quest table, section 6 "Combat odds", holds the multipliers and the packs; the lines above are its source). The rewards a quest shows fill it; drops (captives, relics) count inside it at their value.
      - **No benchmarking until the numbers are in decent shape.** The designer, verbatim: "also add to notes: NO BENCHMARKING until numbers are in a decent shape. first should be mathing only, then math-based simulations (fast so you can iterate quickly), and only once you are relatively sure the numbers are about correct you can do ONE bench, and its optional." The order: math only; then fast math-based simulations, iterated; then, once the numbers are about right, at most ONE bench, and it is optional.
      - **Every source of Effectiveness, tabled** (the designer, verbatim: "also i think we need to figure out the effectiveness, i almost forgot. eg where does it come from, what are ALL sources of effectiveness.", then "it should be tabled out too"). The table (every source, its size, where it opens, and its share of the target Effectiveness at each row) is in [balance-numbers.md](balance-numbers.md) "Root targets"; the sources sum to the row's target, the split is the balancer's.
        - **Unlock and price match the table's timing.** The designer, verbatim: "notes: do put the research options / upgrade locations / pricing apprporpiately with the table. for instance, say for tier step we only want it to be purchased ideally from T3, then it shoudl either unlock on T3 or priced so that T3 players will start to afford ot or both (probably both)." Every research option and upgrade has a level in the table where it should first be bought; it unlocks there, and its price is what a player at that level starts to afford (now: one price a tier from purchases a week), usually both.

   _Items 4 to 7 are the first lesson's chain (a T1 good at 0.2 WP, WP per level from the T2 good): kept as the record of how the method was taught. The key table and section 0 replace its numbers._
   4. **The balancer sets the targets itself.** The designer, verbatim:
      > "no proposing target to me isnt the way to balance. instead, its what you should do. Ok here are key things that we want to setup as initial targets. Things like market price, supply request gold, quest gold, are LATER, they should be derived by how valuable gold is. same with wages. you are still missing the concept."

      The root targets come first, and only the WP side: the WP a Lv 1 merc makes; the level each tier's needs START (designer: T2 ~Lv 6, T3 ~Lv 11, T5, endgame, Lv 21); the Effectiveness at each start level (designer: 10-15% at Lv 6, ~30% at Lv 11); the WP of one tier-1 good (designer: 0.2, five needs take a Lv 1 merc's whole work) and one tier-2 good (designer: 0.5, "0.7 is too high"); the share of a merc's work left for building, Prestige and toggles (the weekly progress). They are written in [balance-numbers.md](balance-numbers.md) "Root targets".
   5. **Derive every other number** in a script that takes the targets as inputs and prints the results, so a changed target re-derives at once: WP per level (from the tier-2 good's WP: the spare work at the T3 start level, after tier 1 and the free share, over the tier-2 goods, Entertainment counted apart as an assigned slot); then each higher tier's WP a good the same way; forLevel's Morale steps from the start levels. **The gold side comes LATER and is derived from how valuable gold is:** once the WP chain stands, set what gold is worth (what a week of gold should buy against the company's work), and derive from that the Market price, the Supply and request gold, the quest gold and the wages; none of them is set by hand. Fold in mercs away on quests (their WP is their combat, paid as quest pay; step 3.2) and that W reads the Job skill, not the level.
   6. **A derived number that feels wrong moves a target, never the number itself** (the designer's example: 0.3 a T2 good "kinda low", so the WP per level goes from 0.5 to 1.0 and the math is redone).
   7. **Only then measure:** the paper scripts check the existing rows against the derived budget, and the simulation (step 5) checks the derived numbers over the whole game.

   **The designer's worked example (2026-11-18, verbatim):**
   > "ok here are some initial starting balancing, so you can learn. at level 1: mercs product 1 WP eachright? so with 5 needs, setting eachto 0.2 WP should give immediate pressure. with 0.5 inc per level, it should ease by level 2, and by level 3 it should have spare 1 WP per merc. so id target certain level, e.g., maybe level 6, as the "level theyll start needing T2 needs". at this level, they shold have a surprlus of 5 * 0.5 = 2.5 WP. lets say at lthis point we want the effectivnes to be around 10%-15%. then its actually 3.5 * (1.12) - 1 = around 2.8 WPs. i want them to start needing T3 needs on level 11. Then on 11 its effectivenses ay its 30%. then the WP there is 6 * (1.3) = 7.8. with the 1 wp consumed by T1 goods, they have spare 6.8 WP for all T2 needs. T2 has roughly 21 needs (u need to calc for entertainmetn separately since its a n assigned slot), so if we divide 6.8 WP / 19 = 0.3 WP per T2 goods. now at this point i look at this 0.3, thinking "its kinda low". so i adjust the 0.5 per level to maybe 1.0 per level and redo the mathing"

   So the chain is:
   - the WP a level makes (base + per level) and the band's Effectiveness, then the level each tier's needs start, then the WP per good of that tier = the surplus over the lower tiers ÷ the tier's goods (Entertainment counted apart, an assigned slot);
   - a per-good number that feels wrong sends the pass back to the per-level WP.

   The balancer also folds in: mercs away on quests still produce, their combat skill as their WP (step 3.2), but that WP comes home as quest pay, not as goods, so the home goods are made by the hands left home; the surplus must not go wholly to needs, or nothing is left for building, Prestige and toggles (the weekly progress); W reads the Job skill, not the level; and quest pay, wages and loan fees read W(level), so they move with the per-level WP.

   Then the designer, verbatim:
   > "yes derivation is correct. Set targets, then derive the rest. T4 at 11 too. T5 (endgame, not done) is at 21. i think 0.7 is too high, we want 0.5, so readjust. with this "target based, derivation later", do propose the targets first properly. rest should be derived."

   So a pass first sets its own TARGETS (the level each tier's needs start, the Effectiveness there, the WP of a tier-1 and a tier-2 good, the share left for progress), and every other number is derived from them.

   **Paper scripts** (section 4) check the tree against the budget: list where a number leaves its budget and decide which gaps are meant. No recipe may cost more than its good is worth (D-0915).
4. **Habits.** Trace a seed for dumb play before any number moves (section 2).
5. **Iterate fast, then verify slow.** The designer, 2026-11-18, verbatim:
   > "basically if im a balancer, im looking for rapid feedbacks / rough number first, until i get something thats sufficiently good after like 20+ iterations very fast, then i just run a few lsow ones to refine/verify. if the slow oenes show they dont work, i do more fast iterations"

   > "the fast rounds should NOT run full benchmarks"

   > "it should SIMULATE instead"

   > "ok so the issue with your prior balancing attmesp was using benchmark and uatoplayer where it should do simulation with target numbers etc. thes imulator the balancer can change / fix too. ok?"

   - **Tune against the TARGETS, not the auto-player.** Numbers are tuned against the targets (the spine, the bands' expected levels, squad sizes and Effectiveness) in a simulation the balancer owns and fixes, not against whatever the auto-player happens to do. The bench and the auto-player only verify (stalls, broken walls, dumb habits).
   - **The targets are the balancer's, set top-down.** The designer: "this means balancer can adjust things like whats the target work, then after that split into target effectiveness and target wp per week, then adjust the numbers to aim for this". First the target work a merc makes a week by band, then its split into the target Effectiveness by band and the target base WP by level, then the concrete numbers tuned to hit them.
   - **The simulation runs the whole game.** The designer: "with simulation you should be able to simulate until T4 even. eg 500 weeks or more". Every band through tier 4 gets its targets, not only the bench's 120 weeks.
   - **20+ fast iterations first, no bench at all,** on a fast economy simulation, well under a second a variant: a small script that steps the weeks for a model company from `P` and the ported data (mercs joining and levelling at the spine's pace, hands split between needs, production and quests, no fights, no auto-player search), built on the paper scripts, printing per band the WP made at the spine with the target Effectiveness, the WP drawn by tier, the WP left over, Morale reachable against needed, and cover with production stopped.
   - **Then a few slow runs to verify:** `bench --quick` against `--baseline main`; the full calibration. A failed slow run sends the pass back to fast iterations.
   - **A pass is budgeted by wall-clock, never by a count of rounds.**
6. **Confirm,** for a full rebalance or when the designer asks: 6 seeds x 120 weeks and seed 1 x 240, on the default and the thrall company. A small pass stops at the quick bench (AGENTS.md). Then the suite, and the golden file re-based only after its first differing week on each seed is the intended change.
7. **Record.** The verdict, the lessons in `findings.md`, the reason beside each number in `params.ts`, the targets and derived numbers in [balance-numbers.md](balance-numbers.md), and the decisions (a number: the balancer's, accepted; a rule: proposed to the designer).
8. **The designer plays.** Play decides balance. The bench only catches stalls and broken walls.

**How to judge a change.**
- Keep it when its target line moves toward its window on the confirm bench by more than the seeds' noise, no pass line is lost, neither playstyle is left behind and the pressure metrics are no worse.
- Know the noise: one seed's rungs at week 120 swing by 3 to 5, and hard's shown odds on 6 x 120 move about 5 points on nothing (E-0362). One seed is never evidence, and two seeds x 60 cannot judge a habit (E-0361, E-0362).
- Reject a change that buys one line with the ladder.
- Prefer the number that brings several lines in at once. Prefer a deletion to both.
- Say which way each moved number left its budget, and why (D-0921 point 4).

**When a pass is done.**
- Every pass line holds on the pass's last bench, for both playstyles where both were run (section 4).
- Each system's target is inside its window, or its miss is written down with the reason and the next lever (section 6).
- The player is not idle, rich or safe in any 30-week band, and scarcity holds (D-1007).
- No item in the pass is an unreviewed draft, the text UI plays the change, and the records are written.
- The designer's playtest is the last gate. Until the designer calls v5 feature complete, a pass stops at "everything feels playable" (designer 2026-11-13).

### 4. The simulator and the bench

**The tools.**

| Tool | What it does | Where |
|---|---|---|
| The fast simulation | steps the weeks of a model company from `P` (section 3, step 5); the balancer owns and fixes it | E-0374's `sim.ts`, `paper.ts`, `probe.ts` on `code/balance-quick` (reuse the simulator, not its numbers) |
| `spine.ts` | the spine and each budget against it, from `P` and the ported data; rerun after any number moves | `experiments/E-0364-*/` |
| `played.ts`, `measured.mjs` | one auto-played game, or a bench dump, read against the spine | `experiments/E-0364-*/` |
| `paper-budget.ts`, `paper-goods.ts` | every item, toggle and recipe against its budget | `experiments/E-0362-*/`, `E-0363-*/` |
| `paper-x.ts` | the draw per tier and the Morale it buys | `experiments/E-0368-*/` |
| `b50.ts` | each card's break-even enemy budget, for item power and card spread (findings: measure on the break-even, not mean odds) | `experiments/E-0371-*/` |
| `cli calib`, `cli curve` | shown odds against the real run (calibration bins); the board's odds for the auto-player's squad by week band | `v5/src/cli/` |
| `calib.ts`, `modwin.ts` | refit the analytic fight estimate whenever the foes, abilities or mods change | `experiments/E-0039-*/` |

**Running the bench (E-0199):** `npm run -s cli -- bench --quick` is the prototype pass: seeds 1-2 x 60 and seed 1 x 120 (designer 2026-11-13: "maybe 1-2x 60 and 1x 120"); `--full` (seeds 1-8 x 120) only on request; `--jobs N` runs seeds in parallel; `--baseline <commit>` prints another commit's bench from a cache; `--set path=value` overrides a param or a habit; `--dump file` writes every week. One heavy job at a time, inside the heavy lock.

**Events, logged per week by the engine:**
- **Big:** a recruit hired (or kept over a dismissed merc); a merc or thrall level-up (automatic at End week, D-0544); a building built; an upgrade bought (tier, toggle, yield, slot, room, cell, the relic-slot node); a research bought.
- **Small:** an Unknown gained (any source, the Inn included); a Material identified or forged, or a relic placed; Prestige held above last week's; any merc's Morale above last week's.

**Per week:**
- **Progress week:** at least one event. **No-progress week:** none.
- **Big drought:** weeks since the last big event.
- **Gap to the next goal:** the weeks to the auto-player's next wanted purchase: the largest of each short currency's shortfall ÷ its net income over the last 4 weeks (goods the stall stocks are also gold away; the nearer counts). A merc's level gap is XP short ÷ its recent XP, counted only if Morale already allows the level.
- **Walls:** a merc is **Morale-walled** if its XP is full and Morale is short of the next level; **XP-short** if Morale allows and XP isn't full. The wanted purchase is **Prestige-, gold- or goods-walled** by the currency that stops it (a missing material counts as goods). Goods bought at the Market count as a goods wall, printed apart ("of it bought at the stall").
- **Piles:** gold above 20 weeks of wages, or stock above 20 weeks of use, while the auto-player buys nothing with it that week (for stock: no build or upgrade that week).
- **Scarcity** (D-1007): each need's stock cover in weeks with production stopped, across the run, not only at the start.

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

The report also prints, per system, what section 6 reads. It should also print two spine reads: a production hand's work against the spine at the mean level, and the Effectiveness its workers stand in (E-0368).

### 5. The budget tool: the WP spine

One number runs under every budget: **the WP a merc of each level is expected to make in a week of home work** (D-0921 to D-0924). A consumption rate, a wage, a quest's pay or a price is then read as a share or a multiple of it. The spine is a guiderail: it shows which numbers sit far from their neighbours, and the balancer decides which gaps are meant. `spine.ts` prints the spine and every budget below from `P`; the root targets and derived numbers of the current pass are in [balance-numbers.md](balance-numbers.md).

**spine(Lv) = W(the Job skill the level implies) × (1 + the band's expected Effectiveness)** (D-0923, D-0924), with W(skill) = `base.wpBase` + `base.wpPerLevel` × (skill − 1). The spine's set inputs are the Job skill's star and the expected Effectiveness by band; both are starting points.

- **The tier band** is the Morale tier a level needs: every need through tier 1 / 2 / 3 / 4 supports about Lv 9 / 14 / 18 / 20 (D-0300's anchors). "A tier-N merc" below is the band's middle level: Lv 5 / 12 / 16 / 20. (The 2026-11-18 lesson sets new tier start levels; section 8.)
- **The expected Effectiveness by level band:** +10% / +25% / +40% / +50% for tier bands 1 to 4 (tier steps 5 / 10 / 15 / 15, toggles 5 / 10 / 15 / 20, gold levels 0 / 5 / 5 / 10, the relic 0 / 0 / 5 / 5). A merc works about half a tier ahead of its own band, because buildings are bought ahead of levels.
- **A merc that only works at home** levels at the home XP rate with Morale never short; one that quests every week levels about four times as fast, and Morale is then its gate.
- **W(Lv), a merc whose Job skill equals its level, is the ceiling.** Only training or a high-star skill gets there; a home-grown skill stands near three quarters of the level (findings, E-0368). Budgeting on W(merc level) overstates home output (findings).

#### The competent spine finds better workers (D-0937, D-0941, D-0942, D-0950, D-0951)

The designer: "yes so midgame/late you need to find better workers is part of the design" and "pls rmb that 4* recruits should still feel special -- if you make them too common it defeats. i think the goal is 3-3.5 stars" ("for "most" workers"). **Amended (D-1100 point 7):** "the key table is fine. the goal is 4* worker, pls update. so that reaching level 16-17, then trying to get to 21 is part of the "endgame"." The key table's base WP (Job skill = the merc's level) stands; 4★ workers (cap Lv 17) carry a base to Lv 16-17, and the way on to Lv 21 is finding 5★ workers: the endgame. The 3-3.5★ spine below is history.

- **The competent column's Job skill** is 2★ to Lv 9, 3★ at Lv 10-14 and 3.5★ from Lv 15 (caps 9 / 13 / 15), with a few key Jobs at 4★ (the rare 4★ recruit and about two items a run, D-0950), each grown by home work.
- **The 2★ worker never replaced is the floor.** The goods a level needs plus its wage take about the whole competent spine at Lv 20 and well over the floor's: the gap is what the climbing Morale table (D-0936) rewards. A well-run base reaches Lv 20 on its own work; a sloppy one needs quest gold late.
- Skill Star-up stays off (D-0632). The auto-player hires a recruit for the Job stars it brings (D-0941).

#### What is in the spine and what is not (D-0924)

Each multiplier is counted in one place.

| Multiplier | Side | How it is counted |
|---|---|---|
| Base work W(skill) | **in** | The Job skill a level implies: worked since the merc joined (`roster.skillXpWork` a week against the merc XP); never past the merc's level; slowed at its star's cap |
| Attribute and INT on the skill | **in, at x1** | An average 10. A good placement is the player's gain |
| Worker mods (Diligent, Lazy, a wanted trait) | **in, at 0** | They average out |
| Building Effectiveness: tier steps, toggles fed, gold levels, the building's relic | **in** | The level band's expected total |
| Morale | **in, as a condition** | The row assumes Morale supports the level. It is a gate, not a multiplier |
| Tiles | out | The spine assumes every WP finds a tile. Work no tile takes is a gap (section 6, goods) |
| Prestige dimming, the manpower overage, events | out | Deviations |
| A toggle's input, the wage, the baskets | out: costs | The spine is gross. Each cost is a share of it |
| A recipe's inputs | out | A WP of work adds a WP of value at the cheapest recipe (E-0362); the bench's "goods made in WP" counts inputs again, so it is not the spine |
| Prestige a WP (`prestige.buildingPerW`), the unique bonus, a relic's stars | out: the Prestige side | A conversion, used only under "Prestige" |
| Quest pay: difficulty, the level term, the W cap, the star | out: the quest side | Together they are the quest's multiple of the spine. The home side never adds them |
| The Market's markup, the Supply's price, the goods discount on drops | out: the gold side | Exchange rates between gold and goods |

#### What raises WP per merc (D-0936: the way up the levels)

With a flat price for Morale and Prestige and a climbing requirement, a company climbs by making more WP per merc. The levers, on a worker at the spine:

| Lever | Size | How the player gets it |
|---|---|---|
| The Job skill | `base.wpPerLevel` a skill level; a higher-star skill keeps climbing past a 2★ cap | keep a merc on one Job; place the high-star skills; find better workers |
| The attribute | `roster.skillAttr` of the skill level a point over 10 | placement |
| Worker traits | `base.diligentMod`, `base.wantedTraitMod` (`base.lazyMod` against) | placement |
| Tier steps | `base.tierStepMod` each, tier 1's Fittings upgrade too (D-1041) | Prestige and goods |
| Output toggles fed | `base.toggleShown` × its step's `base.toggleNet` each on the work its tiles take, for input worth the net of that work (D-1023, D-1024) | feeding them is the chain |
| Gold levels (a production building's per good) | `base.goldBranch.pct` a level | the endless sink (D-1018) |
| The building relic | `base.relicModCoef` × its slot score ^ `base.relicModPower`, no cap (D-1022, D-1041) | the Forge |
| Tiles | work no tile takes is lost | buy tiles, paint them |
| Chains | `base.chainPremium` more value a processing step (D-0930): a hand's WP on a deeper good is worth more | the chain's buildings and hands |
| Prestige held | a shortfall dims the newest upgrades | keep Prestige ahead of use |

A sloppy base loses the toggles (no inputs), the tiles (work idle), the skills (Jobs swapped) and the steps: about half its WP per merc (E-0364 measured the auto-player's production hands at 0.5-0.65 of the spine's base).

#### Budgets, each against the spine

The gold-side budgets below (quest pay, wages, gold shares, prices) are the working frame from before the method of section 3. Under it, gold is derived later from gold's value; these budgets stay as checks until a pass derives the gold side (section 8).

**Working calls on the frame** (E-0368): gold has its own ledger, since home work makes goods and quests make gold and only the Market and the Supply bridge them; prices and Effectiveness totals hang off a building's tier; tier 4 is the balancer's to judge (a luxury quest gold carries, or a lower draw). Combat odds, the pacing lines and the pressure principle are not WP budgets; they are tuned against windows (sections 4 and 6).

**Consumption: X per tier. Side: a cost, out of the spine** (additive draws D-0927, D-0928; spending bars D-0929, D-0931; X per tier D-0934; a flat price and a climbing requirement D-0936).
- Each item a unit gets draws its tier's X (`morale.itemWp`) a week whatever else is on, in units X ÷ its good's value. A good raised on its spending bar to tier T draws X[T] and gives tier T's points (`morale.itemPoints`).
- **A Morale point costs the same at every tier and step:** X[T] = c × T (D-0934, D-0936). At max spending every good draws the same WP and gives the same Morale (D-0929 point 4).
- **The climb is in `morale.forLevel`** (D-0936): each level past the opening needs more than the last, so the goods a level needs take a rising share of the spine. `paper-x.ts` prints the WP every need to each tier takes against the anchor level's spine.
- **Every merc draws every item that is on, whatever its level.**
- **Thralls draw alike:** a dread item draws X (no double draw since D-0927); Terror counts it twice (`morale.dreadFactor`). A thrall's upkeep is about two thirds of a merc's (D-0299).
- **The opening's clock** (D-0452) is kept by small starting stocks (`start.stock`).
- **Draws felt in units from week 1** (D-1007, BT-015): today's draws are too small to bite; restoring them means raising the draws in units, then re-tuning Morale's price, the Morale-walled window and the WP sources so a run still progresses.

**Production Effectiveness (D-0921 point 2). Side: the expected total is in the spine; only a building's distance from it is budgeted here.**

| | T1 | T2 | T3 | T4 |
|---|---|---|---|---|
| Budget: a building's expected total at its tier | +0% | +15% | +30% | +45% |
| of it the tier steps (`base.tierStepMod` each) | 0 | 1 step | 2 steps | 3 steps |
| left for goods fed, gold levels and the relic | the rest | | | |

The cards (which building has which toggle at which tier) are the designer's; the balancer's levers are the percentages. The six Morale buildings have no toggle by design (wp-model.md); gold levels are their only other source. `spine.ts` lists the buildings off this budget.

**Quest pay (principle 8). Side: the multiple holds every quest-side multiplier.** A goer's share of a 1★ quest's budget, in spines of a merc at the world level:

| | Easy | Medium | Hard | Nightmare |
|---|---|---|---|---|
| **Budget** | **3** | **6** | **12** | **18** |

- Held flat: a quest week is worth the same number of home weeks at every level. `budgetPerLevel` sets how the multiple climbs; leave it climbing only if late quests are meant to pull ahead, and then give the late gold something to buy.
- **The pay rises to cover the pack** (D-0991, E-0370): a packed quest nets what it paid before its items (`items.share` of the pay per item carried), so the multiple is read net of the pack.
- **Hard against medium:** hard's expected pay at its target odds is "a little" above medium's (E-0039).

**Wages and the gold ledger. Side: gold. Shares of the gold a week, not of a merc's home WP.**

| Use of gold | Budget |
|---|---|
| Wages | 20-25% |
| Builds and upgrades | 40% |
| The Market's goods | 15% |
| Healing, the Forge, tickets | 10% |
| Late sinks: gold levels, tiles, the Warehouse's Guild Vaults, premium tickets | 10-15% |

D-0526 aims wages at 25-30% of quest pay (section 8 lists the mismatch with the 20-25% share here).

**Prices. Side: the goods part against the spine, the gold part against quest pay. Prestige is apart.**
- Read a node's goods part in merc-weeks of a tier-N merc's spine, and its gold part in medium quests of a squad of 3 at that level.
- **Budget:** the 40% of gold that goes to builds and upgrades buys about one node a week at every stage (principle 2).
- No node costs more than one medium quest in gold; a tier step waits on Prestige and goods, not gold.
- Each tier costs about three times the last in merc-weeks.

**Payback: ways to buy more output (Song of Syx: the same ceiling for every industry). Side: what each adds is measured on the spine's base work.**
- **Budget: 5 to 25 weeks, longer at later tiers,** for a worker slot, a bought tile, an output toggle and a gold level alike. Price every +% as WP of goods to compare like with like.
- A gold level is one system (D-1018): per good on a production building, gold only; per building elsewhere (Prestige, Morale and quest buildings), where it also holds Prestige; on a Prestige building a WP is `prestige.buildingPerW` Prestige held.
- A tier step by itself is a gate, priced for what it opens, not by its payback.
- Gold levels are the late sink; their payback is not the point (BT-008).

**The Market, requests, healing, the Forge. Side: gold** (formulas in section 7). Read each in spine terms: the Market's markup against a goer's week (one hard quest's gold buys several merc-weeks of home goods, so only a large markup makes quest gold the worse way to get goods); a Supply as a home hand's week of goods sold; a Merc loan near a medium goer's week (E-0371); healing 5-12% of quest pay; a forge about 1% of gold; a 1★ Unknown about a merc-week at every level; the Forge's need met at 1★ by a low Forger in a bare Forge and at 5★ only by a skill-15 Forger in a whole Forge (D-0802, D-0803).

- **Home goods against the Market (D-0916).** A markup alone cannot make home goods the norm (findings): a hand moved from a Prestige building to a workshop gives up more in Prestige than the goods it saves in gold, and one goer's week buys several merc-weeks of goods. The levers, by size: the stall's stock (`roster.marketStandingQty`; it caps what gold can buy), less late gold (quest pay), a markup well above 3 on the upper tiers, and last the price of the makers' steps and yields.
- **Requests:** if requests are to be a way to play (BT-009), size the board as a share of quest pay.

**Prestige and manpower. Side: Prestige. One conversion: a Prestige building holds `prestige.buildingPerW` × its work.**
- **Budget:** Prestige takes about a fifth of the company's hands at rung 20 and two fifths at rung 50.
- A rung adds `prestige.manpower.perRung` to the limit and asks a growing step more Prestige. Past the rung where a rung asks more of a hand than the manpower it gives (about rung 55 to 65), the ladder has its soft end; a long game should end near it.
- Research and upgrade costs are small shares of one Prestige hand's hold (`prestige.tierStep`, `prestige.otherNode`, `prestige.research`); the Prestige research is the dear one.

### 6. Targets and levers by system

Each row: what to aim at and the first lever. A window with a decision or an experiment beside it has been used on a bench; the others are this guide's starting points. A miss is fine when the record says why. Today's reads are in the last pass's record and [balancer-todo.md](../balancer-todo.md).

#### Combat odds

Odds are not a WP budget. They are tuned on the shown odds of the squad a player would send, with the pack it would carry.

**The one quest table: reward multiplier, balanced pack and win rates by pack** (the designer: "pls unify this "batlte items required" with the combat probability wining table thing so it doesnt drift"; the multipliers and packs from section 3 step 3's quest reward lines; the win rates D-1006, with D-1005 for medium and D-0987 for hard's empty squad). The balanced pack is one column for both sides: the reward budget counts its items, and the odds with it are its target; the odds column it matches is Claude's reading. Win rates by pack: sent empty / with the T1-T2 basics / wrong counters / right counters / right counters and a squad matched to the mods.

| Quest | Quest multiplier (reward) | Balanced pack: the battle items the reward budget counts AND the pack the target odds assume | Odds with the balanced pack | Empty | Basics | Wrong counters | Right counters | Matched | Lever |
|---|---|---|---|---|---|---|---|---|---|
| Easy (won empty most of the time, D-0984; may carry items, D-1001) | 1.75× | none | ~95 (empty) | ~95 | ~97 | | | | `quest.enemyBudget` easy |
| Medium | 2× | one T1 | ~80 (= Basics) | ~50, injuring about 2 mercs in 3 | ~80, about 1 in 4 injured | ~80 | ~85 | ~92 | `enemyBudget` medium; medium mods at low stars |
| Hard | 2.25× | two T1 + one T3 (designer: "nvm two T1 and one T3 is the way") | ~70 (= Right counters) | ~10 (the matched squads; the rest near 0) | ~20 | ~30 | ~70 | ~85 | `enemyBudget` hard, the mods' stars and `fight.modThreat` |
| Nightmare | 2.5× | one T1/T2 + one T3 + one T4 | ~60 (= Right counters; derived: at 2.5× it then expects about 1.35× a hard quest's surplus, where 45 expected a third of it) | ~0 | ~5 | ~15 | ~60 | 80-90 (designer: fitting, optimized mercs with full items) | `enemyBudget` nightmare |

- **Medium is doable without items but injures; the counters are for hard quests** (D-1005). Deaths are rare.
- **The War Room ladder** (D-1006): tier 1 Medium quests (2 easy, 1 medium); tier 2 (1 easy, 2 medium); tier 3 Hard quests; tier 4 Nightmare quests (plus the standing nightmare).
- **Item sizes are now the balancer's** (were the designer's, D-0983; the designer, 2026-11-18: "the combat part / battle item u should do it yourself later"); with them the enemy budgets, the mods' severity and `modThreat`.
- **Measure item power and card spread on the break-even enemy budget** (`b50.ts`), not on mean odds: the cards are bimodal (findings, E-0371). Read the share of boards in each odds bin, not only the mean. Won rates say little, because a sensible player takes sure cards.
- **A battle item cannot carry a card while the cards' spread for one squad is wider than the whole pack's lift** (findings; BT-014 is open).

| Target | Window | Lever |
|---|---|---|
| Deaths | what a competent player accepts (D-0917); rare | the auto-player's death-aware choice; follows the budgets |
| A fight's length | normal 12-20 s, boss 19-35 s (D-0575) | `fight.foeHpScale`, `foeHitScale` |
| Readable fights (D-0363) | a normal fight resolves in fewer meaningful hits than a boss; readable watching over faster playback; measure sim time, action count and GUI wall-clock apart | the foe table, the timers |
| The board follows the squad | the world level within 1 of the squad's fighting level | `quest.worldBase`, `worldPerRung`, the clamps |

#### Quests

| Target | Window | Lever |
|---|---|---|
| Pay against home work (principle 8) | a goer earns several spines a week, more on harder cards, by about the same multiple at every level (section 5) | `quest.budgetDifficulty`, `budgetPerLevel` |
| Hard's share of the quests taken | 30-60% in every 30-week band once Hard quests stand | hard's odds and pay |
| The star is a richer quest, never a harder one (D-0518) | the all-in quest player earns more than the spread player | `budgetPerStar` |
| Avenues (BT-009) | requests are a real second way to earn gold | `P.contracts` (section 5) |
| Quest XP against Morale | fighters Morale-walled under half | `roster.questXp`, `morale.forLevel` |

#### Gold

| Target | Window | Lever |
|---|---|---|
| Gold is wanted | the goal is short of gold in most weeks 13-120; the wall under 3 weeks of income | prices and income together (D-0369) |
| Gold does not pile | at most 4 weeks of income held at a band's end | sinks the player wants |
| Idle gold after week 120 | under 5% of weeks | late prices, the late sinks (BT-006, BT-008) |
| Wages | 25-30% of quest pay (D-0526) | `roster.wagePerLevel`, or quest pay |
| The Market's goods | the dear path: a gap filler, not the main supply (D-0916) | the markup, the stall's stock, home output (section 5) |
| Healing | 5-12% of quest pay (E-0250) | `roster.healFee` |

#### Prestige

| Target | Window | Lever |
|---|---|---|
| The first rung | weeks 2-4 | `prestige.ladder.first` |
| Rungs by week 60 / 120 / 240 | about 21-25 / 33-39 / 52-57: slowing, never stopping | `prestige.buildingPerW`, the ladder's terms |
| Prestige is wanted | in use within 10% of held; Prestige the wall in 20-30% of blocked weeks | the Prestige costs |
| No dip spiral | a quest squad's absence never darkens half the Prestige in use | the auto-player's hold habits first |

#### Manpower

| Target | Window | Lever |
|---|---|---|
| The limit is the main gate, not the rooms (D-0854) | rooms full with the limit free in under a third of weeks 1-20 | `base.dormRooms`, `base.cells` |
| The limit binds in the mid-game, and a rung is the way past it | at the limit in about half the weeks to 60, most weeks after | `prestige.manpower` |
| The opening is not frozen (E-0355) | the company grows through weeks 1-20 | `prestige.manpower.base` |
| Neither company wins by headcount (D-0860), neither falls far behind | the thrall company's rungs within about 15% of the default's | `base.thrallHousing`, `captives.thrallsPerMaster` |

#### Morale and dread

| Target | Window | Lever |
|---|---|---|
| Morale-walled mercs | 10-40% | `morale.forLevel`, `morale.itemWp` |
| At the Morale gate (D-0512) | 25-40% in every band from week 31 | `forLevel` between the anchors |
| The anchors (D-0300) | every need through tier 1 / 2 / 3 / 4 supports about Lv 9 / 14 / 18 / 20 | `morale.itemPoints`, `servicePerWp` |
| Every tier is reached, in order | tier 4's goods drawn before week 120 | the tier's purchases, not its goods |
| A Morale point's price | flat at every tier and step (D-0936; it replaced D-0806's rising price) | `itemWp` |
| Scarcity (D-1007) | each need's stock short with production stopped, all game | the draws in units, the WP sources |
| No merc leaves over Food or Drink | 0 on every seed | the ration habits first |
| A thrall's upkeep | about two thirds of a merc's (D-0299) | `morale.dreadFactor` |

#### The Forge

| Target | Window | Lever |
|---|---|---|
| It stands early | by week 15-31 (E-0355) | the auto-player's research habit |
| Materials | 25-50 per 100 weeks once it stands (D-0808) | `quest.unknownKinds.material` |
| A forge meets its Material's need | about three in four in weeks 61-120; a 5★ only for a specialist in a maxed Forge | `forge.need` |
| No hoarding (BT-010) | a Material waits a median 1 week | the short-of-need cost |

#### Thralls and captives

| Target | Window | Lever |
|---|---|---|
| Semi-optional (D-0428, BT-011) | a company with no pens and no Forge reaches every rung, later | none: a check |
| Thralls are handled | weeks with thralls unhandled near 0 for the default company | the masters habits, then `thrallsPerMaster` |
| The Warden's pace | a captive broken in 1-6 weeks | `captives.slope` |
| Winning over is used | a particularly good captive is won over even at the limit (D-0919) | the auto-player's habit |

#### The goods economy

| Target | Window | Lever |
|---|---|---|
| Making goods at home is the norm (D-0916) | most of the Morale goods a company uses are made at home | section 5, "The Market" |
| Every recipe is worth running (D-0915) | no recipe costs more than its good | a value or an amount |
| Production work is used | under 10% of it idle | what the makers can make (steps, yields), tiles, the targets habit |
| A production hand works near the spine | section 5 | staffing habits, skill growth |
| The rations hold | a ration good out in under 5% of weeks; Food stock covers each winter | start stock, the ration habits |
| Decay bites late, not early (D-0790) | goods decayed under a fifth of goods made early | `base.decay` |
| The opening | Mess Hall by week 4; the first winter survived on every seed | `P.start` |

### 7. The engine's formulas

How the numbers a balancer tunes act, by their `params.ts` names; the decision named is the one each serves. Today's values are in [balance-numbers.md](balance-numbers.md) "In the code today" (add a key to its marker and run `node tools/rec.mjs index`); nested keys are read in `params.ts`. The mechanics behind them are on their own pages: [base.md](base.md), [mercs.md](mercs.md), [prestige.md](prestige.md), [quests.md](quests.md), [combat.md](combat.md), [forge.md](forge.md), [wp-model.md](wp-model.md).

**Value and work** (D-0302, D-0303, D-0800, D-0915, D-0930, D-0935)
- 1 WP = `base.wpToGold` gold. A good's value (`goodValue`) is its tier frame (`base.goodValueWp`) × (1 + `base.chainPremium`) a processing step in its longest chain; every recipe costs its good's frame at frame prices, so no recipe costs more than its good, and its own work is at least `base.minUnitWork`. Every price in WP or gold reads `goodValue`.
- W(skill) = `base.wpBase` + `base.wpPerLevel` × (skill − 1), at the skill level its attribute makes it (× (1 + `roster.skillAttr` × (attribute − 10)), D-0346; INT `roster.intSkill` a point, D-0334).
- Building mods (section 5's lever table; D-0639, D-0643) add up, then multiply the workers' sum; worker mods add up. A toggle's input is goods worth its step's net (`base.toggleNet`) of the base work it is charged on, half the output it adds (D-0800, D-1024). Service points are building output × `morale.servicePerWp`. A Morale building's place opens at `base.placeTier`; empty, it works `base.needStanding` (D-0760, D-0771, D-0780).

**Mercs** (D-0298, D-0300, D-0526, D-0711, D-0936)
- XP to the next level `roster.xpToNext` (D-0711). Merc XP a week: home `workXp` × (1 + `workXpPerLevel` × (L − 1)); Trainee `traineeXp`; a goer `questXp` × (1 + `questXpPerLevel` × (quest level − 1)). Skill XP: `skillXpWork` a week, `skillXpFight` a fight, `skillXpCheck` a check; the bar holds one level (`xpBank`, D-0390).
- Wage = round(`roster.wagePerW` × W(level) × (1 + `wagePerLevel` × (L − 1))), traits `traitWage`; thralls and captives none (D-0428). Wages and late Morale are coupled: a steep slope eats the gold that buys Morale goods (findings, E-0183).
- Morale to reach a level: `morale.forLevel` (Terror too). Lv 2 stays an early success (Food served); Lv 3 to 8 each take a deliberate improvement (BT-002); from there each level needs more than the last (D-0936).
- Food and Drink leave (D-0426, D-0449, D-0530): fed is at least `food.fedShare` of the basket; a merc leaves on its `food.leaveAt`-th short week in a row. Every merc draws the five basic rations from week 1 with no building (D-0450, D-0451).

**Baskets, Morale and Terror** (D-0299, D-0927 to D-0936)
- The draw is section 5's "Consumption". Durables draw at `base.durableRate` (D-0806). An unmet basic need costs `morale.unmetPenalty` (D-0546).
- Terror: each served dread item gives `dreadFactor` × its tier; Discipline's score × the handled share min(1, masters × `captives.thrallsPerMaster` ÷ thralls) (D-0812, D-0816).

**Prestige** (D-0366, D-0367, D-0426, D-0665, D-0666, D-0936)
- A staffed Prestige building holds `prestige.buildingPerW` × its work plus its unique bonus (`bonusShare`, `bonusK`); unstaffed it holds nothing; buildings and upgrades hold none (D-0363, D-0606); a relic its star.
- The ladder (`prestige.ladder`): rung k at first + linear × k + quad × k² (+ `afterFirst` from rung 1); the first rung just above a lone Library's starting Scribe, reached in weeks 2 to 4 ([prestige.md](prestige.md) "The ladder").
- Costs held: `prestige.research`, `tierStep`, `otherNode`, `slotBase` + copies (an unlimited Job's none, D-0455), `relicSlotNode`; rooms and cells none (`roomPrestige`, D-0854).

**Build and upgrade costs** (D-0301, D-0302, D-0549, D-0552, D-0554, D-0555, D-0644)
- `base.cost` by node tier: [WP of materials, gold] for Build, tier step, other node and slot. A building's Build tier is its intro tier (`base.buildTier` the exceptions; the Market 1, the early bridge from gold to goods). Materials pay one rung below (`base.costMaterials`). Moving a cost between goods and gold moves the wall the same way (E-0039).
- Copies: a slot × `slotCopyGrowth` (compounding), a room + `roomCopyStep`, past the cap × `extraRoomGrowth` (D-0809). A yield's seed `seedUnits` from tier `seedFromTier` (D-0644).
- Tiles: `base.tile.start` when built (D-0555: "three is weird"), a bought tile `tile.gold` by Build tier × `tile.growth`; goods' tiles need a Job skill (`tile.minSkill`; a skill requirement reads the BASE learned level, D-0369).
- Gold levels (D-0491, D-0549, D-1018: the end-game sink; BT-008, the designer: "they should ramp up much higher, theri intent is GOLD SINK"): `base.goldBranch`, the gold compounding, off production also Prestige held, about linear.

**Housing and manpower** (D-0813, D-0839, D-0840, D-0843, D-0847, D-0854)
- Rooms and cells `base.dormRooms`, `base.cells`; too many hands is answered by lowering the limit, never the rooms (D-0854). The limit: mercs + `base.thrallHousing` × thralls against `prestige.manpower` base + perRung × rungs; over it every unit supports ceil(points over × `overLevels`) levels fewer. Move `thrallsPerMaster` with `thrallHousing` keeping D-0843's anchor (a master and his thralls take one place fewer than the thralls).

**Quests** (D-0305, D-0604, D-0804, D-0991, D-1006)
- Budget (WP) = squad size × `quest.budgetDifficulty` × W(min(level, `budgetLevelCap`)) × (1 + `budgetPerLevel` × (level − 1)) × (1 + `budgetPerStar` × (star − 1)); gold = × `wpToGold`. Drops (`quest.drops`) are goods bundles, gold or Unknowns (`goodsDropShare`, `goldDropShare`, `unknownKinds`); a bundle counts at `goodsDiscount`.
- The world level = round(`worldBase` + `worldPerRung` × rungs), clamped to the squad's fighting level − `worldClampDown` .. + `worldClampUp`; cards at + `levelOffset`. The clamp is asymmetric because a level over the squad costs far more odds than a level under costs pay (findings, E-0175). The squad's fighting level is the level of its mean strength, not its mean level (E-0039).
- The enemy budget (`quest.enemyBudget`, D-0604): plain fights at the card's level, shared over its fights, the boss `bossShare`, × `sizeThreat`; each mod's star and `fight.modThreat` keep threat even (D-0310, D-1000). A 0.1 step moves a plain squad's odds about ten points (findings, E-0220).
- Checks (D-0324, D-0346): pass = `checkAt` + `checkSlope` × (level ÷ quest level − 1), clamped; a pass adds `checkReward` of the budget, a fail cuts `checkStake` of that; the deal never asks a skill nobody holds. A wipe keeps what was banked. A star raises the budget, not the foes (D-0518).
- Unknown value R(★, L) = `quest.unknownValue` base × perHalfStar^(half stars above 1★) × (1 + perLevel × (L − 1)); every sell price reads it (D-0464, D-0472).

**The Market** (D-0329, D-0795, D-0800, D-0916): buys goods at value × 2 / 3 / 4 / 5 by tier (D-1025, the designer: "do 2/3/4/5 for t1, t2, t3, t4 instead of 2/4/6/8") and Unknowns at `quest.marketMarkup` 2 × value, so it never sells under the making cost; standing goods in bundles of `roster.marketStandingQty` by tier (D-0916's first lever); without a Trader only a small stock sells; premium tickets at `quest.premiumMarkup` × value (the late gold sink).

**Decay** (D-0790, D-0850, D-0968): `base.decay` of goods, perishable goods and gold held is lost a week, the designer's trial rates raised for the Warehouse, whose Effectiveness divides them; Guild Vaults (`base.decaySlow`, at the Warehouse) is an endgame relief. A stock settles where the weekly surplus equals the rate × the stock; a flat decay bites hardest early (findings).

**Foes and the shown odds** (D-0297, D-0324, D-0575, D-0604)
- `fight.table`: foe HP and damage per squad member by level, from D-0297's growth with a lead past Lv 3 (the foes run ahead of skill alone, for relics, Morale and the answers to close); `foeHpScale`, `foeHitScale` set a fight's length.
- The shown odds are the real fight played out (`fight.oddsRuns`, HP carried, `healAfterFight`, each fight's luck `formSpread`); `cli calib` checks them. The analytic estimate (`fight.estimateCal`) only ranks squads; refit it with `calib.ts` and `modwin.ts` when foes, abilities or mods change.

**Healing, captives, the Forge, the Inn** (D-0427, D-0428, D-0451, D-0662, D-0671, D-0803, D-0946)
- A Patient bed heals one injury a week while its fee (`roster.healFee`) is paid. The Medicine shortage (D-0451): with every Medicine good out, the wounded stay wounded that week; keep it rare for a sensible player (BT-006). Open, the balancer's: whether "out" means every Medicine good or only Herbs, and whether all or part of the wounded stay wounded. *D-1047 (designer: "the "herbs heal wounded mercs" mechanic should be removed."): the Medicine-shortage exception is gone; the squad always comes home whole.*
- Captives and thralls draw no wage, captives in the pens no upkeep (D-0428); the pens' and the Captive buyer's numbers are BT-011's. A forge costs `forge.cost`; its need `forge.need`, each named upgrade + `forge.upgradeMod`. The Inn's star row rises with its output (`quest.innRowPerOutput`); its notices are free leans (D-0946).

**Starting state** (D-0309, D-0452, D-0478, D-0480)
- `start.gold` and the wood in `start.stock` buy the opening (the Library, the Farm, the water yield, the Mess Hall and a second Prestige building in weeks 1 to 4) plus the Hygiene ration and a few weeks of wages. The opening stock holds one tier-1 ration good per basic need, a runway before the makers stand (D-0452; whether Clothing's ration is linen or basic clothes is a placeholder, item 3).

### 8. Open with the designer

Nothing open. The earlier items (the tier start levels against D-0300, the draw per good against D-0936, the gold-side budgets, the wages share) were closed by the designer on 2026-11-18, verbatim: "close all of them, its not relevant to our lesson in teaching you balancing." A pass derives these from the method in section 3.


## Old docs/design/balance-numbers.md, its hand-written parts (to 2026-11-22)


The one home for the balance's current numbers: the root targets a pass sets, the numbers derived from them, and today's values in the code. The method is [balance.md](balance.md) section 3; this page holds only its numbers.

Rules:
- **Root targets are few and set by the balancer** (designer, 2026-11-18: "no proposing target to me isnt the way to balance. instead, its what you should do."). The WP side comes first; the gold side comes later, derived from how valuable gold is.
- **Every other number is derived** from the targets by a script, never hand-set. A derived number that feels wrong moves a target, and the chain is redone.
- **Today's values are never typed here.** The table under "In the code today" is generated from `v5/src/engine/params.ts` by `node tools/rec.mjs index`, and `check` fails when it is stale. It shows only the WP spine and the gold peg until the walkthrough sets the targets (designer, 2026-11-18: "dont put nubmers int too much yet"). balance.md's formulas name their `params.ts` keys; read any other value there, and add a key to the marker when a pass sets it.

### Root targets

_Being set in the balance walkthrough with the designer (2026-11-18); the method is balance.md section 3 step 3. Each row: the target, its value, and why._

**The key table, every level 1 to 21** (balance.md section 3 step 3; generated by `node tools/balance-table.mjs --doc` from the tunables in `tools/balance/tunables.mjs`: change a tunable there and re-run). Merc WP a week = (1 + increment × (level − 1)) × (1 + target Effectiveness). **Every row sums by construction** (pass 1, below "Tunables moved"): Prestige WP = what the Prestige staff make at the row (staff × merc WP) plus the goods their toggles turn into Prestige (staff × base WP × the toggles' net, D-1024); Morale WP = the producers' goods and the squad's quest WP, less those toggle goods, plus the Morale staff's work at the Morale buildings' Effectiveness; company WP = Morale + Prestige = consumption; producers = manpower − squad − Morale staff − Prestige staff; the Morale share is derived. The Morale to reach a level is the greatest convex minorant of 10 × what a merc on the row BELOW gets on the walkthrough (a merc at L consumes the level below's row: the designer's "player consuption will be at the level one below it"), floored, its steps never shrinking (D-1057, the designer: "the graph isnt snaky, just convex"); Terror's the same from a thrall's upkeep T (D-1060).

_(The generated block "key-table" lived here; it is now in docs/design/balance.md.)_

Notes on the table (set with the designer, 2026-11-18; the designer: "ok thats a good baseline. pls save and record." It is the balancer's starting table; its targets stay the balancer's to move):
- **Effectiveness** at the rows: 0 / 0 / 10% / 50% / 120% / 250% at Lv 1 / 2 / 6 / 11 / 16 / 21, linear between (designer, 2026-11-18, with its split by source: "(1) 6 target should be changed to 10 ... 16: eff should be increased to 120 ... 21: 250 target eff"; the split is below, "The target split over the sources"; before it the designer's try "try this: 0, 0, 20, 50, 100, 225"; before it Claude had 70 / 125 / 200% at 11+ after the designer's "the effectiveness seems too low at 11+, since we have relics etc"). The steep 16-21 slope makes the T4 levels the biggest progression (6.62 WP a merc at Lv 17, 8.70 at Lv 21).
- **A threshold row is its tier's PEAK** (designer: "6 is basically stil "T1", its Peak of T1"): T2 opens at Lv 7, T3 at 12, T4 at 17; the squad of 3 comes with T3 (Lv 12).
- **Allocation:** the squad is 1 at Lv 1, 2 from Lv 2, 3 from Lv 12 (the War Room's Squads of three, T3). No Morale staff until the bought worker-place upgrade (designer: 0 at Lv 6), then 2 / 5 / 7 at Lv 11 / 16 / 21 (of the 7 places). In T1 all Prestige is staff work (no toggles, so no Prestige goods). Morale staff work at the Morale buildings' Effectiveness, and the goods make up the rest, so each row's Morale sums. The service Jobs (Recruiter, Trainer, Broker, Trader) are progression and sit outside the split, in the gap.
- **Prestige staff are capped by the places:** 9 since D-1017 (one a building, the Colosseum 2 thralls-only Gladiators; was 12). The rest of the Prestige WP is the goods its toggles draw, made by the producers. Prestige completeness = Prestige staff ÷ the 8 buildings. Producers = manpower − staff − squad; there are 12 production buildings (5 gatherers, 7 workshops), and a worker fills one building's tiles at one WP a tile.
- **Morale completeness is a target** (the method: set completeness, derive the budget): the lower tiers 100% done, the current tier's 6 kinds rising from 25% at its first level to 75% at its peak (Lv 6 / 11 / 16 / 21). A done kind's budget a merc a week = the Morale WP a merc ÷ the kinds done, split into goods and Morale staff; the goods' unit sizes are then fitted to it (the linen rule). Claude first derived completeness from guessed good values and a one-unit-a-week draw (50% / 52% at Lv 16 / 21); the designer: "ok the weird thing is morale completeness, why is it 50% and 52%?", then "ok fix it then show the table".
- **What it shows, for the balancer:** a tier's Morale goods are pinned at its peak (the lower tiers' options all on, 75% of the tier's own), and split over every option the tier offers (its own items, the lower goods raised to it, its rooms): the "Morale" block under Derived numbers. Prestige staff reach all 9 places by Lv 21. (Before pass 1 the table carried a done kind's budget by level, 0.7-1.5 WP a merc a week, which dipped when a tier opened; an item's size cannot move by level, so the sizes are pinned at the peaks.)
- **Progress WP a week** (the designer: "WP pays for progress from quest surplus and other "side incomes", e.g., request boards, relic requests"; "the progress WP should get increasingly higher, and the percentage should not drop, ideally should remain roughly the same"): the weekly quest's expected surplus plus the side incomes, pegged at HALF of it (designer, verbatim: "for now peg side income to be half or a third of quest surplus."); 25% of the company's week is only a check target; the weekly quest's expected surplus over its 1x part (D-1055: the card's level, a loss keeping the gold banked so far; its spendable part is gold and materials, the rest goods drops and Unknowns) is one part, the side incomes are pegged at ½ of that whole surplus, never above it; the drops are forms of the surplus, never a deduction (D-1058: "quest surplus is quest surplus isnt it, the drops doesnt matter???") (designer, verbatim: "side income should NEVER exceed quest surplus."; then "the share can fluctuate a bit"), so progress is at most twice the quest surplus. The column "Multiplier the target needs" is the weekly quest's multiplier that would hold 25% with the ½ peg: the squad stays 2 (then 3) while manpower grows, so the share falls within each tier (11% at Lv 11, 15% at Lv 16, 16% at Lv 21; the designer: "the share can fluctuate a bit"). One quest a week, the one with the best expected surplus among those the company can pack for (hard from T3, nightmare from T4 at its fixed odds of 60%; at 45% it never paid: 35 WP at Lv 17 against hard's 103).
- **Side incomes set the Contracts Office's prices** (designer, verbatim: "this "peg" number (eg say the peg is 1.5x of quests) should be how you derive what is the multiplier for good request prices, mercenary borrowing prices, etc."): side incomes a week = the peg × the weekly quest's expected surplus, split over the office's offers that week; each offer pays what it takes (the goods' WP, the loaned merc's week, the item's floor) plus its share S. The engine reads S at the board's threat level (`contracts.surplusWp`, D-1035): a Supply pays 1.5× and its bundle is worth S ÷ 0.5 WP, a loan pays the merc's week + S, a Relic or Captive buyer the floor + S. By office tier, at the tier's middle level:

_(The generated block "office" lived here; it is now in docs/design/balance.md.)_

- **Purchases a week** (designer: "you SHOULD NOT decide number of weeks, insetad you should DECIDE the "number of purchases per week""): 2 / 1.5 / 1 / ½ in T1-T4 (designer, 2026-11-19, verbatim: "ok try 2 / 1.5 / 1 / 0.5.". The designer, 2026-11-19, on the weeks this gives and on the count of 417 purchases the first sets were tried on, verbatim: "game length is fine", "longer better as long as progress i amde", "that was the old AI who set it. length of game ISNT a target.", "no that 417 purchases thing is wrong." So the purchases are counted from the tree, need items and servings included (D-1032), and the weeks are only a derived number (the "Time" block)); a purchase's total price (gold + goods, a research option plus its building) = progress WP a week ÷ purchases a week at its unlock level.
- **One price a tier, at its middle level** (designer, verbatim: "i think you should derive it at the middle. for example, T1 is level 1-5 right? so pick elvel 3."): every purchase of a tier costs the progress WP a week ÷ purchases a week at the tier's middle level (T1 runs Lv 1-6, so Lv 3, the designer's pick; T2 Lv 9; T3 Lv 14; T4 Lv 19). Example: the Mess Hall's research + build (T1) = 3.2 WP = 32 gold total (today 2 wood + 25 gold = 45). The price INCLUDES the goods (designer, verbatim: "(for the upgrade cost, rmb the price should INCLUDe material cost. for example, 33 gold can be 20 gold + 1 wood)"): the gold part is the price less the goods at their values.

_(The generated block "prices" lived here; it is now in docs/design/balance.md.)_

- **The split at the rows** (the designer, verbatim: "ok so target is 12 workers minimum at level 16. also i think 30 is the right cap. ok show agn table. maybe increase manpower or somethign?", "16 manpower 25.", then "ok fix: scribe put to 1, salon put to 1, colosseum put to 2. so 9 insetad. then on 16: 3/12/4/6. for 21 is 3/14/7/9 (increase manpower accordingly)", then "16: 26/3/12/5/6"): squad / producers / Morale staff / Prestige staff = 3 / 12 / 5 / 6 at Lv 16 (manpower 26) and 3 / 14 / 7 / 9 at Lv 21 (manpower 33, so the cap moves to 33). Manpower at the rows 3 / 5 / 11 / 18 / 26 / 33, linear between; Morale staff 0 to Lv 7, then 2 / 5 / 7 at Lv 11 / 16 / 21 (7 = every place); Prestige staff 1 / 2 / 4 / 6 / 9 at Lv 2 / 6 / 11 / 16 / 21 (9 = every place, 2 of them thralls-only Gladiators; Lv 11 moved 3 → 4 in pass 1, "Tunables moved").

**Which numbers are tunable** (designer, 2026-11-18: "also please clarify which numbers are tunable wand whicn are not"). Fixed numbers are the game's design: a pass never moves them. Tunable numbers are the balancer's, including the ones the designer set in the walkthrough. Derived numbers are never set by hand; a wrong one moves a tunable.

| | Numbers |
|---|---|
| **Fixed** (design) | Lv 1 makes 1 WP at 0% Effectiveness, its progression 0 and its consumption 100% Morale; consumption = production at every level; the threshold rows 1 / 6 / 11 / 16 / 21, each the peak of its tier (T2 opens Lv 7); the 6 Morale kinds; the places (7 Morale, 9 Prestige, 12 production buildings, unlimited production slots); the squad's sizes (1, 2, 3 with the War Room's upgrade); which goods, recipes, toggles and Effectiveness sources exist and their tiers; 1 wood = 1 WP; Morale and Prestige ARE WP (shown ×10 like gold); progress = the weekly quest's expected surplus + side incomes; a loss pays 0; one price a tier, goods included; a toggle draws on base WP and shows twice its net (D-1024); the Prestige ladder is an outside bonus |
| **Tunable, set by the designer** | the quest multiplier and the balanced pack by difficulty (the one quest table, balance.md section 6 "Combat odds"), multipliers 1.75 / 2 / 2.25 / 2.5×; win odds with the balanced pack 95 / 80 / 70 / 60%; the battle items' budgets in merc WP (T1/T2 ⅓; T3 and T4 the designer's 1× and 3×, raised by Claude to 1.3× and 4.2× for the Arsenal's discount, as the designer allowed); Effectiveness 0 / 0 / 10 / 50 / 120 / 250% at the rows and its split by source (steps 10 / 20 / 30 / 40, toggles 25 / 70 / 135, relics 5 / 20 / 45, gold levels 30 at Lv 21); a toggle step +10% net; a gold level +10%; purchases a week 2 / 1.5 / 1 / ½; side incomes pegged at ½ the quest surplus, never above it; the Market's goods markup 1.5 / 2 / 3 / 4× (D-1085); manpower 26 at Lv 16 and 33 at Lv 21; the splits squad / producers / Morale staff / Prestige staff 3 / 12 / 5 / 6 at Lv 16 and 3 / 14 / 7 / 9 at Lv 21; 12 producers at least by Lv 16; the WP increment (1.0, now 0.5: D-1051), manpower, completeness and 10 gold a WP accepted as starting points (2026-11-19; the Morale share was one of them and is now derived, "Tunables moved") |
| **Tunable, set by Claude** (accepted or open to the balancer) | manpower at Lv 2 / 6 / 11; the staff targets at the other rows (Prestige staff 4 at Lv 11); Morale completeness at a tier's peak (75%; the lower tiers 100%) and 80% of the tree bought by a tier's peak; the production bonus a step (5%, from the designer's "eg 5%/10%"); the ×10 display of Morale and Prestige; the Contracts Office's offers a week (1 / 2 / 3 / 5); the unit-size floor (a need good's unit is halved until a merc-week draws over 0.1 of it) and any raw good's base value; the goods part of a price (a third); each Effectiveness source's size a unit and price inside its share of the split; the expected relic star (3 / 4 / 5★ at the peaks) and the share of workers with a matching room relic (25 / 50 / 75%); a rung every 3 weeks; the minor numbers' pegs (wages 10% of progress, an injury half a merc's week, 4 weeks of rations); the War Room's and office's toggle goods at T2 and T4 (D-1026). The full list with today's values is the "Tunables" block under Derived numbers |
| **Derived, never set by hand** | the Morale share (the Prestige WP is what its staff and toggles make; Morale is the rest); weeks a level and XP to next (from the purchases a level opens ÷ purchases a week); every one-time price (one a tier, from progress ÷ purchases a week at the tier's middle level); the starting stock (the Lv 1-2 shortfall); the Prestige a purchase holds (the tier peaks' Prestige ÷ the purchases bought in the tier); the Morale a level needs (Morale WP a merc); the rungs' spacing (a rung about every 3 weeks) and the manpower a rung grants (the manpower row ÷ rungs paid); the office's prices (from the peg); toggle draws; relic slot openings (from the split); the gold levels' ladder; goods' values; battle items' values; recruits a week (the manpower row's growth); a recruit ticket's and a relic's worth (one purchase of its tier) |
| **Tunable, still to set (the balancer's own)** | combat balance (enemy budgets and mods to the odds above) and the battle items' sizes; consumables' gold values (shown in the item UI for the designer's calls); wages and decay (ignored in the table; kept small in the engine, balance.md section 3); quest drops inside the budget |
| **Derived** | base WP and merc WP; progression a merc (the gap); company WP, Morale WP, Prestige WP; producers; Prestige completeness; a done kind's budget, goods and staff; every good's value and draw; every gold price (WP × the rate); every one-time cost (weeks of progression) |
| **By name** (`tools/balance/tunables.mjs`; `balance-table.mjs --check` flags a tunable missing here) | Fixed: `TIER_START` `TIER_PEAK` `TIER_MID` `SQUAD` `START_BUILDINGS` `STARTERS` `BASIC_NEEDS` (the five basic needs). Designer-set: `INCREMENT` `EFF` `STEPS` `TOGGLES` `RELICS` `GOLD_LEVELS` `TOGGLE_NET` `TOGGLE_SHOWN` `GOLD_LEVEL_PCT` `GOLD_LEVEL_GROWTH` `QUEST` `ITEM_WP` `PURCHASES` `SIDE_PEG` `GOODS_MARKUP` `MANPOWER` `MANPOWER_LIMIT` (D-1081) `MAX_LEVEL` `WP_TO_GOLD` `OPENING_OUT` (D-1046: no linen, no herbs at the start) `RELIC_ANCHORS` (D-1046: one 1★ relic at Lv 11, two 3★ at Lv 16, two relics at Lv 21; their 5★ is Claude's reading) `RAW_VALUE` (gems 4, D-1046) `LEVEL_WEEKS` (D-1046: "level 2 should be achieved after two quests not three") `THRALL_UPKEEP_SHARE` (D-1060: "lets put z = 3/4 then") `INN_IR_TOP` (D-1099 point 15: "lets aim for 300% at 21") `COIN_SHARE` (D-1099 point 16: "easy 70%, medium 60%, hard 50%, nightmare 40%"). Claude-set: `SOFT_CAP` (the designer: "level soft cap should remain 20") `GRIND` `POINTS_PER_WP` `TOGGLE_MIN` `TILE_STEP_GOLD` (D-1066: a tile's linear step, a formality price) `WALK_MEDIUM` `TRAIT_SHARE` `WALK_ORDER` `WALK_MAKERS` `WALK_OFFICE` (the walkthrough's plan) `MORALE_STAFF` `PRESTIGE_STAFF` `PRESTIGE_BUILDINGS` `UNMET_ITEMS` `ROOM_RELIC_SHARE` `PRODUCTION_BONUS` `DRAW_MIN` `SIZE_OVERRIDE` `PROGRESS_SHARE` `BOUGHT` `GOODS_SHARE` `UNLIMITED_COUNT` `OFFERS` `SUPPLY_MULT` `SUPPLY_SPREAD` `RUNG_WEEKS` `UNKNOWN_PER_LEVEL` `THRALLS_PER_MASTER` `HEAL_WEEKS` `WAGE_SHARE` `WORK_XP` `WORK_XP_PER_LEVEL` `SKILL_XP_WORK`. **New in pass 1, flagged to the designer:** `WALK_MEDIUM` (the Medium quests upgrade at Lv 1, D-1055), `TOGGLE_MIN` (was a hidden constant, D-1055), `TRAIT_SHARE` (a trait's old point = 10% of the next level's Morale, D-1054), `WALK_OFFICE` (the Contracts Office bought at Lv 2, D-1050), `OLD_MORALE_POINTS` (the traits' old points, D-1044), `BASIC_NEEDS` and `WALK_ORDER` (D-1045), `LV1_QUESTS` and `RELIC_ANCHORS` (D-1046) |

**Quest reward budgets** (balance.md section 3 step 3 "Quest reward balancing", the one quest table in section 6; the designer on these numbers: "looks good. save and record this."). Budget = (mercs × the merc WP at the threat's level + the balanced pack's items) × the difficulty's multiplier, the merc WP's Effectiveness being the War Room's (designer: "war room effectiveness should be change to nicrease the reward budget instead"; balance.md 3.3); multipliers 1.75 / 2 / 2.25 / 2.5× for easy / medium / hard / nightmare; items in merc WP: T1 or T2 ⅓, T3 1.3×, T4 4.2× before the Arsenal's discount (items ÷ its E = 1 + 0.1 a tier step, so 1.3 at Lv 16 and 1.4 at Lv 21: the pack's cost, and so the budget, lands where 1× and 3× had it; designer, verbatim: "(pls make sure quest result calculation takes into account arsenal "discounts" on items. if it makes quest reward too low you can increase the T3/T4 WP cost multiplier)"). Generated by `node tools/balance-table.mjs` (its second table). A quest shows its concrete rewards; they fill this budget at their values, drops included.

_(The generated block "quests" lived here; it is now in docs/design/balance.md.)_

**Loot, on paper** (E-0382 step 4; `tools/balance/loot.mjs`, the engine's own table P.loot.rows read through tree-dump): a quest pays half its budget in gold and half as a loot pull (D-1097 point 14). The expectation is exact up to a 3-point Gauss-Legendre quadrature of the ±10% variance and a 110-point log grid of the budget left (a DP over the non-gold draws made and the budget left; no Monte Carlo). A loss keeps the same share of the drops as of the gold (Claude's: the drops sit on the line's nodes). Its place in the key table: a quest reward, inside the quest's budget (balance.md section 0's last rule). The pull pays more than its budget in value (goods at the 0.8 price, a lootbox at 0.9). Its gold and the gold half pay the purchases' gold part with the side incomes. Its goods at home value pay the purchases' goods part first, and the stall buys the rest at the tier's markup. Its tickets and items are progress in kind, purchases paid in kind (D-1058: the tree's purchases a week are PURCHASES less their worth / the price). The ticket weights are fitted to the counts a game the rows need (D-1098 point 37, D-1099 points 9, 11). The box rungs and the Broker's Hall's numbers are derived in the same block.

_(The generated block "loot" lived here; it is now in docs/design/balance.md.)_

**Buildings with no toggles** (designer, 2026-11-19, verbatim: "morale buildings should not have toggles, and instead, just calc their mathing accordingly. this is fine because morale is basically "independent" of other maths. so for example, when calculating prestige, you calculate as if effectivesnss is like 120 for T3 right? for morale, you calc as if effectiveness is 35. for WAR ROOM and CONTRACT OFFICE, we should add toggles. pls propose. good catch. Arsenal and forge doesnt matter they dont have it i think, their effectivenss works very differently"):
- **Morale (and Captive) buildings have no toggles;** their Effectiveness is the row's target less the toggles' share (the key table's "Morale buildings' Effectiveness" column: 10 / 25 / 50 / 115% at Lv 6 / 11 / 16 / 21, tier steps + relics + T4 gold levels), and their staff's Morale WP is read at it. The designer's example said 35 for T3, then: "i meant 50" (30 steps + 20 relics).
- **Prestige buildings** run the full row (120 at T3).
- **The Arsenal and the Forge** keep their own Effectiveness (the Arsenal divides the items' goods, the Forge its +25% upgrades); the quest budget reads the Arsenal's discount (above).
- **The War Room and the Contracts Office get toggles** (D-1026): one a tier from T2 on the −/+ steps, each drawing a good of its own tier; the War Room's are quest supplies (rope, poison, medicines), the office's Hospitality, Client wine, Gifts of jewelry (juice, wine, jewelry); the War Room's W its squad's base WP, the office's its side income at 0 Effectiveness.

**Morale and Prestige in WP, the starting point** (designer, 2026-11-19: "ok lets get a WP -> morale and WP -> prestige conversion now to use as starting point. pls table it in the usual 1/6/11/16/21."; 1 Morale = 1 Prestige = 1 WP, balance.md section 3 principle 6). Read off the key table: a merc's Morale = merc WP × the Morale share (what it consumes in goods and staff work a week to hold its level); the company's Prestige held = its Prestige WP (staff and toggles' goods). **The display scale, Claude's pick** (designer: "so whats the wp -> prestige and wp -> morale you pick?"): ×10 for both, as gold, so 1 WP = 10 gold = 10 Morale = 10 Prestige; underneath they stay WP; every number shown is whole (a merc's Morale 10 / 53 / 116 / 229 / 441 at the rows, the company's Prestige 0 / 145 / 891 / 3,203 / 9,702, a purchase's Prestige 2 / 8 / 24 / 78 by tier). Engine today for comparison: `morale.forLevel` points (a point is 0.025 WP of goods) and 31 Prestige a WP.

Today's numbers (pass 1; the sentence above quotes the first table's, before the rows were made to sum):

_(The generated block "units" lived here; it is now in docs/design/balance.md.)_

**Every source of Effectiveness** (designer, 2026-11-18: "what are ALL sources of effectiveness", "it should be tabled out too"). **This table was the code before pass 1; the engine now runs the ruled rules at the starting numbers** (E-0376, `code/balance-2b`: `base.tierStepMod` 0.1 with a tier-1 step, `base.toggleNet` 25 / 35 / 45% shown × `base.toggleShown`, `base.relicModCoef` × score ^ `base.relicModPower` with no cap, `base.goldBranch` from tier 4 at +10%; D-1040, D-1041); the ruled design is the split below and section 0 of balance.md: tier steps +10% each T1-T4 (a T1 step added), toggles one a tier on −/+ steps at net 25 / 35 / 45 shown at twice the net drawing goods worth the net × base WP (D-1023, D-1024), relics building + room 5 / 20 / 45% (no equipped slot, D-1022), gold levels T4 only at +10%, traits out of the split. A building's Effectiveness E = 1 + its mods (base.md "Effectiveness E"; `buildingModParts` in `v5/src/engine/base/rules.ts`); sizes are today's `params.ts` values, the balancer's to move.

| Source | Size today | Applies to | Opens | Cap | Costs |
|---|---|---|---|---|---|
| Tier steps | +5% each (`base.tierStepMod`) | the building | T2, T3, T4 steps (Lv 7, 12, 17) | 3 steps: +15% | Prestige held + goods + gold |
| Toggles ("switched-on goods") | +25% each running (`base.toggleMod`) | the building | none at T1; T2+ (about one a tier) | about 3: +75% | its good drawn weekly (2× the good's value) |
| Building relic | +3% a slot-score point (`base.relicModPerPoint`) | the building | one T2 upgrade opens every slot | +15% (`base.relicModCap`) | the relic. Pass 1: steeper than linear in the score (designer: "15% cap for relic is kidan low.", "i think it should scale not linearly with the stars"), its size derived from its share of the split (Methods below), no hand-set cap |
| Gold levels (one system) | +5% a level: on a production building for ONE good's tiles (e.g. wood; was the "boost"), on any other building with output for the building | every building with output (not housing, the Warehouse, the Arsenal) | T4 only (designer, verbatim: "(1) gold levels should only appear in T4."; today the Library's research opens them) | none (Prestige buildings 5 a step) | gold ×1.5 a level everywhere; a non-production building's ALSO costs Prestige held, growing about linearly (D-1018) |
| Forge upgrades | +25% each (`forge.upgradeMod`) | the Forge only | one a tier | 4 | bought for good |
| Worker traits | Diligent +10%, Lazy −10%, a wanted trait +10% | that worker's work | recruits | per worker | none |
| Warehouse | +10% a step, Guild Vaults +10% a level (8) | divides decay, not output | its build | — | Prestige + gold |
| Passing | the Output event (`outputMult`); Prestige short dims (a penalty) | a building, a week | events / a Prestige shortfall | — | — |


The two endless sinks (the designer, verbatim: "nah i think do this: gold levels remain as before: effectivenss to a single production off aa building (eg +5% for wood). prestige is used for non production building, like for other prestige buildings or morale buildings. the prestige one still cost gold ofc and like any endless stuff they should still increase exponentially (the gold cost, prestige cost increase should be flatter/linear ish)."; before it: "i think we want to remove boosts?", "they should be unified. i think they were wrongly communicated. there should be two sinks, one pure gold, one gold AND prestige."), then "so what i want to say is, they are the same. its just, for non production buildings, in addition to the gold cost, it ALSO costs prestige"): ONE system, gold levels; on a non-production building its cost also holds Prestige.

Not Effectiveness: the Job skill and the level (in the base WP, W), Morale (it caps the level W reads), training.

**Effectiveness: what is fixed and what is tunable** (designer: "for tunable im asking about this effetiveness thing"). Fixed: which sources exist, what each applies to (the building, one good, a worker, decay) and what kind of cost it takes (Prestige held, goods drawn, gold, a relic). Tunable (the balancer's): each source's size a unit (a step's %, a toggle's %, the relic's curve, a gold level's %, a trait's %), its cap, its price and the price's growth, the level it unlocks at, how many toggles a tier a building has, and the split of each row's target over the sources below. Derived: a building's Effectiveness from what is bought and running.

**The target split over the sources** (the designer, 2026-11-18, verbatim: "(1) 6 target should be changed to 10. THe gain should be 10 from tier step (i.e., by level 6 you are expected buy the first tier of the ugprade but none of the T2 upgrade things yet). 11: 20 from tier steps, 25 from toggles, 5 from relics (just combine both relics). 16: eff should be increased to 120. 30 from tier steps, 70 from toggles, 20 from relics (both merc and room) -- note on toggles, similar to morale consumption goods, the lower tier consumption goods can be UPGRADED to consume more and grant more. this 70 is from that, so the 25 when upgraded becomes 35, and theres two of them. 21: 250 target eff. 40 from steps, 135 from toggles, 45 from relics, 30 from gold levels -- same, the toggleable becomes 45 per item and theres three so 135. -- we changed the target eff so youll have to redo the core WP table."). A typical production building at its tier's peak, in %:

| Lv | Target | Tier steps | Toggles | Relics (building + room) | Gold levels |
|---|---|---|---|---|---|
| 1 | 0 | 0 | 0 | 0 | 0 |
| 6 | 10 | 10 | 0 | 0 | 0 |
| 11 | 50 | 20 | 25 (one at 25) | 5 | 0 |
| 16 | 120 | 30 | 70 (two at 35) | 20 | 0 |
| 21 | 250 | 40 | 135 (three at 45) | 45 | 30 |

What follows from it:
- **Tier steps: +10% each, T1 to T4** (the T1 upgrade is bought by Lv 6; a step a tier, four in all, +40%).
- **Toggles: one opens a tier from T2, and every running toggle is upgraded with each tier**, drawing more of its good and granting more: +25% in T2, +35% in T3, +45% in T4. The upgrade is the Needs goods' −/+ spending level, each step locked behind an upgrade (D-1023; designer, verbatim: "the upgrade for running toggle should use the same UI / system as the goods, i.e., a "+" "-" for each, and each is locked behind an upgrade.").
- **Relics: the building's and the worker's room relic together**, 5 / 20 / 45% at Lv 11 / 16 / 21. None at Lv 6, so the relic slots open in T2 (derived, as the designer ruled: "relic slot opening in tier should be DERIVED from the effectiveness table.").
- **Gold levels: 30% at Lv 21**, three levels at +10% over T4 (D-1023; designer, verbatim: "gold upgrades should be +10% each.").
- **A toggle's draw is on base WP only; the split counts its net** (D-1024; designer, verbatim: "wait no, i was wrong. it hsould be based on WP only right? os for example, say we want a toggle to add 25% EFFECTIVE effectiveness. then we can make the tooltip say: "+50% effectiveness, and the cost is wp proporpitonal to 25% of the building WP?"; before it "the resource drain is proportional to the OUTPUT of the building right?" and "no WP only makes no sense."). A toggle at net n% shows +2n%, adds 2n × W and draws goods worth n × W a week (units = that ÷ the good's value). Steps: shown +50 / +70 / +90%, net 25 / 35 / 45%. Example, 3 workers at Lv 11 (W = 33), a wood toggle: shows +50%, adds 16.5 WP, draws 8.25 wood, nets +8.25 WP.
- **Prestige held is derived the same way** (Claude): Prestige is consumption, so the Prestige held at a tier's peak = the Prestige WP there (Prestige IS WP, no rate; shown ×10), and it is all held by what was bought. One Prestige price a tier, needing no weeks, from the tier peaks' Prestige (designer, verbatim: "for determining prestige cost, yea use the level 6, 11, 16, and 21 prestiges." "and divide into the buildings etc."): a purchase of tier T holds ΔPrestige WP over the tier ÷ the purchases bought in it (the tree's count, need portions excluded per D-0934 point 6, × the share bought, 80% for now). From the tree (2026-11-18 count: T1 76, T2 116, T3 121, T4 104 non-need purchases, an unlimited slot or room counted 3 times; at 80% 61 / 93 / 97 / 83) and the key table (ΔPrestige WP 14.5 / 74.6 / 231.2 / 649.9): 0.24 / 0.80 / 2.4 / 7.8 WP a purchase, Prestige is WP, no rate (balance.md section 3, principle 6: "morale is WP"), so a purchase holds 0.24 / 0.8 / 2.4 / 7.8 Prestige (today's engine: 31 Prestige a WP, `prestige.buildingPerW`; the Morale goods 40 a WP, `morale.itemWp`; the staff's service 0.4 a WP to each merc served, `morale.servicePerWp`: all go to the ×10 display scale, "Engine units" under the Methods). The rungs: an outside bonus, one about every 3 weeks (designer, verbatim: "nah prestige ladder shouldb e outside bonus. just scale it so the player keeps getting rewarded every few weeks."), each rung's step the Prestige held gained in that time; the manpower a rung grants = the manpower row's growth ÷ the rungs paid. (Pass 1: the counts are re-read from the engine's tree on every run and the Prestige rows changed with the staff; today's Prestige a purchase holds is in the "Time" block under Derived numbers.)

**Methods for the rest of the split** (Claude's, written 2026-11-19 after a cold read of the handover; the balancer applies them, the designer may overrule):
- **The relic share is a company average.** Relics 5 / 20 / 45% at Lv 11 / 16 / 21 = the building relics' % + the room relics' % × the share of workers holding one that matches their Job skill (Claude's set: 25 / 50 / 75%; so the room relics give about 2.7 / 5 / 7 and the building relics 2.3 / 15 / 38). The expected relic star at a tier's peak is 3★ / 4★ / 5★ at Lv 11 / 16 / 21 (the ladder's prizes run 3★ to 4★, drops and the Forge above). The room relic's % is fixed by its rule (+0.4 working level a star, so ≈ 0.4 × star ÷ L, the table below). The building relic's curve takes the rest. The relic SUPPLY (quest drops and the Forge; the ladder's are an outside bonus) is derived so the average lands on the share.
- **Gold levels, T4 only:** the first level costs one T4 purchase (6,191 gold); each next ×1.5 (the designer's "increase exponentially"). On a non-production building each level also holds Prestige: the first the T4 Prestige price (7.8 WP, shown 78), each next +half of that (linear, D-1018's "flatter/linear ish"). On a production building a level is per good (+10% to that good's tiles), so 30% on all its output is three levels on each good it makes.
- **A toggle's draw** (D-1024 rules where D-1023's wording differs): units a week = the net % × the building's base WP (W) ÷ the good's value; it shows twice the net.
- **Weeks a level:** a tier's purchases (the tree's count, 80% bought) spread evenly over its levels (T1 six, T2 to T4 five each); weeks a level = (the tier's purchases × 0.8 ÷ its levels) ÷ purchases a week; XP to next follows. Per-level counts from the tree replace the even spread when the balancer lists each node's level.
- **The opening rations:** the starters' Morale WP (3 mercs × 1 WP at Lv 1) × the weeks to the first need building (about 4, D-0452's runway), on top of the starting stock's purchase shortfall. (Pass 1 derives it as the Lv 1 Morale bridge and the rations of Lv 1 and 2: "Methods written in pass 1".)
- **Thralls** are pegged to mercs (D-1060, the designer's): one Thrall master to 4 thralls at equal levels, a thrall works by the merc's formula and Effectiveness, and its upkeep is ¾ of a merc's at the same row: T = ¾ (a merc's Morale goods + its Morale staff's service + its wage) (D-1064, the designer: "merc needs have entertainer slots right? did you put that into calculation?"); a thrall has no service and draws no wage, so all of T is dread goods. So 1 master + 4 thralls (3 manpower) net 4/3 of what mercs net a point of manpower (D-1061). **Control and Defiance** (D-1063): a thrall's Defiance = the row's Merc WP at its earned level (`captives.defiance`); Control = 4 (`captives.controlPerWp`) × the masters' WP at the Torture Chamber's Effectiveness; short, every thrall's Terror × Control / Defiance. The Torture Chamber is a building like any other (D-1069): on paper it stands at the table's Effectiveness, where a master of the row's level handles 4 thralls of its level and the group nets 4/3 of the mercs a point of manpower (`--check` asserts it from the written params). A thrall's Terror = its share of the Morale buildings' staff service (the same share a merc gets: the staff serve mercs and thralls alike, D-1067, the designer: "make entertainer provide BOTH MORALE AND TERROR") + its dread goods, T in all (the master's service is retired, D-1063); Terror to reach is Morale's method on T (D-1062). **The dread items** use the mercs' formula (D-1069): Y1 = a thrall's dread goods at the T1 middle row / the T1 dread items drawn there, Y_t = Y1 × P(mid_t) / P(mid_1); [+] raises an item to a higher level's size, as every item's. The thrall walkthrough is the "thralls" block below.
- **Battle items' values** are pinned at the tier's middle level, like prices (Lv 3 / 9 / 14 / 19): an item's share (⅓ / ⅓ / 1.3 / 4.2) × a merc's WP there. That is the item's VALUE (the "Battle items" block); a packed item's upkeep in the engine is the same share × the merc WP its card was dealt at (D-1035), so the pack costs what the budget pays for.
- **Engine units:** the engine stores what is shown, as it does gold: 1 WP = 10 Morale = 10 Prestige points, so `prestige.buildingPerW` = 10, a Morale point is 0.1 WP of goods, and a need building's staff give 10 points a WP split over the mercs it serves.
- **A higher-tier raw good's value** = its gather work at its tier, never under the T1 floor; the balancer sets it in step 1.

**The room relic's worth in %** (derived: a Job skill's working level +0.4 a star on a base WP of about L, so +0.4 × stars ÷ L; one matching Skill quality):

| Lv | 1★ | 3★ | 5★ |
|---|---|---|---|
| 6 | 7% | 20% | 33% |
| 11 | 4% | 11% | 18% |
| 16 | 2.5% | 7.5% | 12.5% |
| 21 | 2% | 6% | 9.5% |

**When the relic slots open is derived from this table** (designer, verbatim: "relic slot opening in tier should be DERIVED from the effectiveness table."): a slot opens at the tier whose row needs its share.

**Ruled:** gold levels open only in T4 (designer, verbatim: "(1) gold levels should only appear in T4."), so the Lv 6 / 11 / 16 rows' gold-level column goes to 0, to be re-split. Traits are out of the split (designer, verbatim: "traits should not be in the table."): a per-worker ±, never counted toward a target. The relic column is two slots (designer, verbatim: "so this effectivenss from relic comes from two places: building relic and merc equip relic."): the building's and the worker's room or cell relic, which now holds the equipped bonus (D-1022). The designer's split above replaces Claude's first set.

**Consumption = production at each level; progression is the gap to the level below** (designer, 2026-11-18: "we DONT want progression share -- we want consumption = production on each level ... player consuption will be at the level one below it, and the "gap" will be their progression share"). A merc at level L makes P(L) and consumes P(L − 1); progression = P(L) − P(L − 1), set by the increment and the Effectiveness gained a level.

**The proportion between the consumption types** at each level (designer, 2026-11-18): Lv 1 is 100% Morale; wages and decay are ignored as minor. Two types: Morale/Terror (Morale for mercs, Terror for thralls, one type) and Prestige. Set: the Morale share at the rows (the key table).

**Target completeness** per tier and per type (Morale, Prestige): the share of a tier's kinds done to advance; a kind's budget = the type's consumption WP ÷ (completeness × kinds). Set: the key table's completeness columns.

**The expected manpower at each level** (designer, 2026-11-18: "somewhere you have to multiply/divide it by the expected MANPOWER at that level"): Prestige and the need buildings' staff are company consumptions, the goods the needs draw a per-merc one; company WP = manpower × merc WP. Set: the key table's manpower row.

**Progression speed** (designer, 2026-11-18): the weeks a merc spends at each level; (Superseded: the tunable is purchases a week, 2 / 1.5 / 1 / ½, and weeks a level are derived from it; "Purchases a week" above.)

**The WP to gold rate** (designer, 2026-11-18: "you must decide what is the conversion rate from WP -> gold. 10? 100?"): every gold number = its WP × the rate. Claude's set: 10 (a Lv 1 merc's week is 10 gold, the endgame company's about 24,000: readable at both ends; a unit's size keeps small goods in whole gold).

**The production bonus a step** (designer, 2026-11-18: "eg 5%/10%"): a made good's value = (its inputs + its work) × (1 + the bonus). Claude's set: 5% (linen 2.1). A higher-tier raw good's base value may be raised (the balancer's).

(All set now: the increment 1.0, the Effectiveness row and its split, 80% of a tier bought by its peak.)

### Derived numbers

Everything below is generated by `node tools/balance-table.mjs --doc` (the derivation is `tools/balance/derive.mjs`, the tunables `tools/balance/tunables.mjs`, the game's content read from the engine's own tree). `node tools/balance-apply.mjs` writes these numbers into `v5/src/engine/params.ts` and `v5/src/engine/data/balance.json`; each number written cites its block here by name.

#### Tunables moved in pass 1 (E-0376: on paper, then in the write phase after the first text-UI games)

| Tunable | From → to | The indicator that forced it |
|---|---|---|
| The Morale share at the rows (`MORALE_SHARE`) | 100 / 75 / 80 / 70 / 65 / 60% → deleted (derived: 100 / 80 / 82 / 74 / 68 / 59%) | A row did not sum. D-1024 fixes a toggle's goods at its net × the building's base WP, so the Prestige a company can hold is what its staff and their toggles make: 57.75 WP at Lv 11 with 3 staff, against the 89.1 WP the 70% share left for Prestige (278 against 320 at Lv 16, 917 against 970 at Lv 21). The staff are real places; the share was the free number, so it is now computed from them. |
| Prestige staff at Lv 11 (`PRESTIGE_STAFF`) | 3 → 4 | The same row: with 3 staff the derived Morale share jumped back up at Lv 11 (82 → 81 → 70%). At 4 the staff climb 2 / 4 / 6 / 9 and the share falls evenly. Producers at Lv 11 go 11 → 10. |
| The unit-size floor (`DRAW_MIN`) | 0.5 → 0.1 units a merc-week | A draw completely off. A tier's Morale goods are split over 23 to 58 options, so one item draws about 0.2 WP a merc-week. At "about one a merc-week" (0.5) a feast was 1/64 of a standard one, its recipe 0.016 honey, and a T4 battle item 490 spirit essence. At 0.1 the units are 1, ½, ¼ or ⅛: a merc draws 0.1 to 0.2 of a good a week (the company of 15 to 33 a few units) and a T4 item takes 30 to 60 of its goods. |
| The purchases counted (`derive.mjs` section 5) | every priced node, need items and servings included (D-1032) | The paper phase had left the 105 need and dread items and servings out and unlocked them free (D-1031 point 1). The designer overruled it: "eh the goods should be one time purchases right?", "no that 417 purchases thing is wrong." They cost their tier's one price and are counted. |
| A ration's draw (`RATION_WP`) | 0.2 → 0.025 WP a need a merc-week | A broken formula, found in the first text-UI game: nobody left Lv 1. The Lv 1 row is 1 WP of consumption and all of it is the Morale that reaches Lv 2, so rations on top doubled it. A ration is a token draw outside the table. |
| The ration runway (`RATION_WEEKS`) | 4 weeks → deleted: the weeks of Lv 1 and Lv 2 | The linen ran out in week 3 and the unmet Clothing penalty (half a tier-1 item) held every worker under Lv 2's Morale, while Lv 1's Prestige cannot yet hold a Tailor and its flax. The starting stock smooths Lv 1 and 2 (designer), so the rations last those levels. |
| XP to next (`derive.mjs` section 7) | weeks × the company's average XP → weeks × a home worker's XP | The workers are the company; at Lv 1 (a squad of 1 in 3) the average made them take 8 weeks over a level the table gives 5, after the opening's food had gone. |
| The Prestige a purchase holds (`derive.mjs` section 8) | a tier's Prestige gain ÷ its purchases → what the tier's tightest level can hold | An unlock its level cannot afford. Prestige grows late in a tier and purchases are bought evenly, so the early levels could not hold their share: the first games stood at 4 purchases and 14 Prestige for 15 weeks. T1 3 → 2. |
| The soft cap (`SOFT_CAP`, `GRIND`) | new: 20, and Lv 21 takes twice Lv 20's weeks | The designer: "level soft cap should remain 20. 21 is achievable with grind" (D-1032). |
| The key row's Morale goods (`derive.mjs` keyRow; step 1 playable check, D-1044) | the squad's WP and the purchases' goods part one for one → bought at the Market's markup | A row did not sum in play: gold becomes goods only at the stall (2 / 3 / 4 / 5×, D-1025), so the squad's quest WP and the goods part of the purchases cannot be Morale goods one for one. Now the producers' goods pay the goods part and the gold left buys goods at the markup; the markup is its own column, so the row still sums. Morale WP a merc: Lv 2 1.60 → 1.06, Lv 6 5.40 → 4.59, Lv 21 39.7 → 31.2. |
| Prestige staff at Lv 1 (`PRESTIGE_STAFF`) | 0 → 1 | The game opens with the Library and its Scribe (held is 10 in week 1); the row had a third producer instead. |
| A level's share of the row's Morale (`MORALE_EFFICIENCY`) | new: 80% | The Morale a level asked was the row's whole make at perfect play: a recruit at Lv 1, a −5 trait, one week the squad took a maker froze every bar (seeds 3 and 7 sat at Lv 1-2 for ten weeks). Lv 2 / 3 / 4 ask 3 / 8 / 15 (were 10 / 16 / 25). |
| The old Morale point (traits, a Blessed relic: `OLD_MORALE_POINTS`) | written once at x5 → written each run at today's size (x3) | A bug: the apply rescaled the values already in params, so they stayed at x5 when the scale moved. A Depressive merc is −6 (was −10 against Lv 2's 3). |
| The squad step (`SQUAD_FIGHTER_LEVEL`) | a 2nd fighter at Lv 2 → at Lv 3 | The row's squad of 2 comes with Lv 2's manpower of 5; a fighter reaches Lv 2 on quest XP with 3 or 4 mercs, so the squad took a maker and the vegetables or the water ran out every other week. |
| The T1 item's divisor (`derive.mjs` section 2, D-1052, D-1053) | the 5 basic needs → the needs drawn at the Lv 3 anchor (4: linen comes at Lv 5) | The designer caught a T1 surplus column the walkthrough never ate: "you need to fix the table -- why is there a SURPLUS there? ... the idea is 1-6 starts with just food, water, wood. then add herbs. then add linen". X1 0.328 → 0.41 WP; Lv 1 123%, Lv 3 Morale + Prestige 100%. |
| The surplus's use (`derive.mjs` keyRow and section 2, D-1053) | T1 only, unnamed; past T1 a hidden slice → every row: the purchases' goods part (+ in T1 the stock carried, under 0 the opening) | The designer: "there can still be surplus but it has to be recomputed after the 0.5 change". Past T1 the producers paid the purchases' goods part (D-1048 point 5) out of the Morale column: the home cover was 66% at Lv 7. Morale shares past T1 fall by that part (Lv 7 79 → 65%, Lv 21 59 → 52%). |
| The opening by good (`derive.mjs` section 10, D-1053) | the sum of each level's shortfall, the producers spread evenly → each good's lowest point on a running ledger, the producers on each standing maker by its draw less the quest's goods (a good with no opening stock first) | A per-good ledger shows no good out before its maker is staffed. The T1 purchase as written (1 wood + 22 gold), not the unrounded split. |
| The rungs' manpower (`derive.mjs` section 8, D-1053) | linear on the timeline → the row's manpower at the level reached before the next rung pays; the Prestige a rung needs from the walkthrough's held (T1 a step a level) | Reproduced on paper: round 3's run had 4 mercs against the walkthrough's 6. The linear rungs gave 3 / 4 / 5 / 6 / 7 mercs at Lv 2-6 against the rows' 4 / 5 / 6 / 7 / 8 (T1's Prestige rises only when the Scribe levels). Now every level has its row's manpower when it is reached (`--check` flags a level without it). |
| Starting gold (`derive.mjs` the opening) | 245 → 445 | The first winter (weeks 9-11) stops the Farm while a T1 company cannot bank food (the Mess Hall serves the whole stock every week) and a merc leaves after 3 weeks short: the opening carries one Food bundle at the winter stall (200 gold), one fed week in the halt. The rule is the designer's question (E-0376). |

#### Tunables moved in E-0382 step 4 (the loot paper, 2026-11-22)

No tunable moved: once the loot model was in, `--check` showed no indicator. One tunable is new and two methods were rewritten:

| Tunable or method | From → to | Why |
|---|---|---|
| `COIN_SHARE` (new in round 2, the designer's) | 70 / 60 / 50 / 40% | D-1099 point 16: derives each difficulty's gold part `loot.questGold` from the loot model. |
| `INN_IR_TOP` (new, the designer's) | +300% at Lv 21 | D-1099 point 15, the designer: "lets aim for 300% at 21". Derives `roster.ticketIrPerWp` = 3 / (BASE(21) x the no-toggle Effectiveness at Lv 21) = 3 / (11 x 1.05) = 0.26. |
| The quest's pay (`derive.mjs` quest(), method) | old drop slots (materials, Unknowns, gold) → half gold, half a loot pull | D-1097 point 14. The loot half is the engine's own table, its expectation computed in `tools/balance/loot.mjs`. The surplus is the whole pay in value less the pack (D-1058). |
| The progress split (`derive.mjs` keyRow, method) | material slots at a discount → the pull's goods pay the goods part first, the stall the rest; tickets and items in kind | Goods at home value are work (D-1058). The gold balances as (1 - GOODS_SHARE) S + (GOODS_SHARE S - goods) x markup = gold. |
| The Unknown kinds and their drop share (method) | the rows' need over drop slots → the ticket rows' weights fitted to the counts a game | D-1098 point 37, D-1099 points 9 and 11. |
| `QUEST_MATERIAL_CAP`, `QUEST_DISCOUNT`, `MATERIAL_WEEKS` | retired (round 2) | the drop slots are gone; the Material count comes from the relic slots |

#### Methods written in pass 1 (each the closest written method; the designer may overrule)

- **Morale sizes.** A tier's full Morale goods a merc-week are pinned at its peak: the goods a merc needs there = the lower tiers' full goods + 75% of the tier's own. They are split evenly over the tier's options: every goods item whose own tier is at most the tier (a lower good raised to it on its bar is a tier option, the designer's "tiered up" rule) and the tier's no-upkeep rooms. So an item draws one option's WP for each spending level from its own tier up, and gives 10 Morale a WP. Thralls: the T1 dread item = T at T1's peak / the T1 dreads drawn there, a tier's slice x P(peak_t) / P(peak_1) (a choice, D-1062: a thrall draws its whole upkeep at every row); the engine sums a dread item's slices from its own tier up.
- **The Morale a level needs** = the greatest convex minorant of 10 × what a merc gets on the row below (its goods and its staff's service), floored, its steps never shrinking (D-1057). Terror the same on what a thrall gets: its dread goods and its master's service (D-1062).
- **The key row's Morale goods** (D-1044) = the producers' goods − the Prestige toggles' goods − the purchases' goods part + the gold left past the purchases' gold part (the squad's WP back and the goods part's gold) ÷ the tier's Market markup. The markup is a column of its own: Morale + Prestige + markup = the company's WP.
- **Staff service:** a need building's output × 10, split over the units it serves; an empty Morale building gives none.
- **Rations:** a token draw, 0.025 WP a need a merc-week (outside the table: the Lv 1 row's 1 WP is all Morale). A merc is fed when it eats a ration's worth of its Food (Drink) item.
- **Goods.** A gathered unit is its work (1 WP). A made good's standard unit = (its dearest recipe's inputs + 1 WP of work) × 1.05; every recipe makes the same value, a cheaper one with more work a unit. A consumed need good's unit is halved until a merc-week of its own tier's item draws over the floor; durables (bowls, tools) and build materials keep the standard unit. A recipe asks one standard unit of each input a standard unit made.
- **The purchases** are counted from the engine's tree: research + build (one purchase), every tier step, upgrade, toggle, yield, need item and servings, capped slot copy, the rooms the manpower row asks, three copies of an unlimited slot (one a tier). A tier's purchases are spread evenly over its levels up to the soft cap (20).
- **Prices by kind:** every kind's row is the tier's one price, a third of it in the tier's materials. An unlimited slot's copies open a tier each, so no copy growth.
- **Prestige held** = the company's Prestige WP × 10 on the table's timeline. One Prestige price a tier: what the tier's tightest level can hold (the Prestige held at the end of each level, less what the lower tiers' purchases hold, over the tier's Prestige-holding purchases bought by then). A rung every 3 weeks: its threshold the Prestige held that week, its manpower the manpower row's growth since the last; the table ends on a row that adds none.
- **XP to next** = weeks at the level × the XP a home worker earns a week; skill XP to next = weeks × the work skill XP, so a Job skill keeps pace with the level. The step from Lv 20 to 21 takes twice Lv 20's weeks (the grind).
- **The opening:** the Lv 1-2 purchase shortfall in gold and wood; the rations of Lv 1 and Lv 2's weeks; the Lv 1 Morale bridge in vegetables (the first item for the company over Lv 1's weeks, less what its producers make: at Lv 1 a merc's whole week is the Morale that reaches Lv 2); and one Food bundle at the winter stall in gold (the first winter's fed week).
- **Minor numbers** (the "Other numbers" block): wages, tiles, an Unknown's worth, training, an injury's treatment, the Inn's row, the Forge's need, the old Morale points.
- **The level cap is 21** (was 20; D-1031, D-1032): the T4 peak row is a level a merc reaches by grinding past the soft cap of 20.
- **A price's materials** are the build materials the goods ledger's guide lists one tier below (read from the ledger on every run).

#### Indicators

_(The generated block "indicators" lived here; it is now in docs/design/balance.md.)_

#### Morale and Terror

_(The generated block "morale" lived here; it is now in docs/design/balance.md.)_

**The thrall walkthrough** (balance.md section 0's paper walkthrough for the optional thrall company; derive.mjs section 6b): a company that builds the Prison when T2 opens, every captive broken into a thrall at the company's level (an upper bound), its masters whole people, compared with the same manpower in mercs.

_(The generated block "thralls" lived here; it is now in docs/design/balance.md.)_

#### Time: purchases, weeks, XP, the Prestige a purchase holds

_(The generated block "time" lived here; it is now in docs/design/balance.md.)_

#### Prestige and the rungs

_(The generated block "prestige" lived here; it is now in docs/design/balance.md.)_

#### Effectiveness sources

_(The generated block "effectiveness" lived here; it is now in docs/design/balance.md.)_

#### The opening

_(The generated block "opening" lived here; it is now in docs/design/balance.md.)_

#### Other numbers

_(The generated block "misc" lived here; it is now in docs/design/balance.md.)_

#### Goods: values, units and recipes

_(The generated block "goods" lived here; it is now in docs/design/balance.md.)_

#### Battle items

_(The generated block "items" lived here; it is now in docs/design/balance.md.)_

#### Toggle draws

_(The generated block "toggles" lived here; it is now in docs/design/balance.md.)_

#### Tunables

_(The generated block "tunables" lived here; it is now in docs/design/balance.md.)_

### In the code today

_(The params.ts table lived here; it is now in docs/design/balance.md.)_
