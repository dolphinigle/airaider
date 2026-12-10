# Balance: the one balance document
The one home for airaider's balance: how a pass runs, the core principles, every current rule with the designer's words and its check, the Core Balancing Table (Lv 1-21), the derived blocks and the open questions (D-1100 point 9).

The designer, verbatim (2026-11-22, D-1100 point 9): "have one key balance document that includes the balancing table, and ALL the latest updates / rules on it. whenever we make new one, put it there, and remoe obsolete ones as you do." / "ok name it Core Balancing Table." A rule lives here and nowhere else; its decision record is the evidence, not the rule. Retired methods, old passes, the old spines and the rejected patches are in [docs/archive/balance-history.md](../archive/balance-history.md): history, not rules.

**Contents**
1. Start here: how a pass runs, how a ruling enters, the tools
2. Core principles
3. The rules (R1 to R125), then "Notes, not checked" and "Who sets each tunable"
4. The Core Balancing Table, and `--check`'s indicators
5. Derived blocks
6. Open questions for the designer

## 1. Start here

**The goal** (the designer, 2026-11-18, opening the balance walkthrough): "Goal is for game to feel balanced: progress is made, nothing feels too cheap, and the fun in close calls or shortages." Every rule below serves it.

**How a pass runs, in order:**
1. **Read this document** in full: the principles, every rule, the table. A rule a pass did not touch still binds it (principle 9).
2. **Pen and paper only.** The paper is `tools/balance/` (the derivation and its math). No bench, no auto-player, no seed run and no text-UI run until the designer is playtesting (principle 4).
3. **Re-derive.** Move a tunable in `tools/balance/tunables.mjs` (the only numbers a pass moves), never a derived number; run the derivation; repeat. Every column re-derives after a tunable moves (D-1052).
4. **`--check` clean, with every rule passing.** `node tools/balance-table.mjs --check` lists the indicators; each rule below names the assertion that proves it, an indicator named by the rule's number (`tools/balance/rules.mjs`, or `bad('Rnn', ...)` in `derive.mjs`). A rule paper cannot check says so on its Check line.
5. **A fresh zero-context audit of the whole rule list**: an agent with no context reads this document and the paper and goes rule by rule (E-0383's briefs are the model). Its misses are fixed in the formula and re-derived; a miss no rule settles goes to section 6, never guessed.
6. **Write the game's numbers** (`node tools/balance-apply.mjs --dry-run` first, then without the flag; `--check`'s `apply` indicator is empty after it), **rebuild the Balance Book** (`node tools/balance-table.mjs --doc`, then `node tools/balance-artifact.mjs`, then republish `docs/design/balance.artifact.html` to its artifact, below), and **tell the designer it is ready to play.**
7. **Only while the designer plays, a little benching.** A run that disagrees with the paper goes back to the paper: reproduce it there first (principle 5), then fix the formula. The auto-player stands for a sensible player: a run that fails on a habit no person would have fixes the habit, never the numbers.

**Settled rules every balancer gets wrong first** (read before modelling the opening or any week-by-week plan; each is the designer's, never reopen it as a "gap"; D-1103 point 654: "make sure that rule is known btw, otherwise agents will "simulate" incorrectly"):
- **The squad's week is production; gold is progress.** On the table every merc's WP is production, the squad's included; a quest's surplus over its 1x part is progress. In play the quest pays gold, and the player turns gold into goods at the Market (at its markup) when short, or keeps the squad home: the player's choice, never a cost in the table (D-1100 points 10 and 23, R1; D-1103 point 614: "again didnt i tell u already to handle squad week as progress, player can manually convert gold to goods via market? why do you fixate on this?"). A paper-vs-engine difference here is not a gap and never a reason for a new rule (point 610: no quest "provisions").
- **The opening covers Lv 1-2; gold is the cushion.** The starting stock covers the early deficit (R24: negative surplus only at Lv 1-2); after the Market stands, a shortfall is bought at the stall with gold, so no starting stock bridges T1 (points 623 and 625: "lowest point derivation is terrible??? we have gold to "cushion" them right???"). The playtest's opening in params.ts is TEMPORARY (point 623) until the designer rules on section 6 point 27.
- **The opening simulation is a sketch; the paper's checks are the test.** `tools/balance/opening.mjs` writes T1 week by week from the engine's rules to inform the rows and catch missing formula lines; its quiet weeks and piles are shown, not checked (point 653: "dont bother simulation then as long as the paper one works."). It is paper: read the rules from the code, never run the game (point 612).
- **No played runs, no rules invented to fit play.** A text-UI, auto-player or seed run is benching (principle 4), a "playable check" played by hand included (point 610). When play and paper disagree, find the missing formula line, or bring the designer the question with the rulings it touches quoted; never add a game rule to make play match the paper.
- **Places are content; the staff fit them.** Every Prestige and Morale building has ONE Job place (D-1134; D-1103 point 532). The Gladiator is thralls only and the Steward mercs only, so a merc company leaves out the Colosseum and a thrall company the Guild Hall: the Prestige staff fit the Prestige places less one building's (R11). The paper once planned a 9th Prestige staff in a "second Gladiator place" that D-1134 had removed (D-1103 point 1268; the designer: "you made the CRITICLA MISTAKE ... you asusmed one of the prestige buildings still need 2 workesr"). Purchases in what a company spends on its own people (every Morale and Captives building, the Inn, the Training Ground, the Training Pit) hold no Prestige; their research does (point 1267).
- **The goal is the test, not a week count:** "there should be PROGRESS each week but you never feels like you have too much rss" (point 652); T1's length is whatever the derivation gives (D-1158).

**How a new ruling enters**, the same turn the designer gives it:
- it becomes a rule line here (the rule, the designer's words verbatim with the decision id, the row it reads, its check, its status), and its decision record keeps the full words;
- a CONTENT ruling is a ruling here too when it changes what the table counts: a building's places or Jobs, who may take a place, the number of buildings of a kind, which purchases hold Prestige. Its rule lines and `tools/balance` change in the same commit (D-1134 cut the Colosseum to one place and R11 kept "9 places": D-1103 point 1268);
- the rule it replaces is deleted from this document (its decision record stays as the evidence), and any paragraph that contradicts it goes;
- a number with no formula is the designer's target, flagged to the designer; a number the table derives is labelled derived (principle 11);
- before a pass starts, every tunable with no written method is brought to the designer as a question; none is parked as "still to set".

**The tools:**
- `tools/balance/tunables.mjs`: the tunables (who set each: "Who sets each tunable", section 3).
- `tools/balance/derive.mjs` (with `loot.mjs`, reading the engine's own content): every derived number.
- `node tools/balance-table.mjs`: every block; `--check` the indicators (exit 1 if any); `--trace` every key the apply writes, its value and the block it cites; `--doc` rewrites the generated blocks of this page.
- `node tools/balance-apply.mjs --dry-run`: what the apply would write into `v5/src/engine/params.ts` and `data/balance.json`; never run it without the flag except as step 6.
- Machine rules: one heavy process at a time under `flock /tmp/airaider-heavy.lock`; never `pkill -f`; the rest is in `AGENTS.md`.

**The Balance Book** (D-1103 point 1335, the designer: "put the core balancing table, balancing rules, efficinety table, efverything into one nice artifact, link it, and use it for balancing"): claude.ai/artifact/DCQWHkXGWZLJvK4AyxuHTC (slug 62c554b2-7511-432e-8b9c-f6675525397f), built from this page by `node tools/balance-artifact.mjs` into `docs/design/balance.artifact.html`: the `--check` flags, the Core Balancing Table, the Effectiveness split and per-level column, every rule with its status (searchable; `#R17` opens a rule), every derived block, this section and the principles, and the open questions. It is this page, laid out to read: never edit it by hand, rebuild and republish it after every change here (step 6). Read it first in a balance conversation with the designer.

**The key artifacts** (the designer, 2026-11-19: "among the ones you opened, only inventory and production chains are key"): the goods ledger, Airaider Production Chains (claude.ai/artifact/Lvj5kjWmbtN85Yg2YMHoZq, source `docs/production-chains.html`), and the Inventory System (claude.ai/artifact/GEYcpE5DyhhJgc5nnpkxHd, source `docs/design/inventory-system.artifact.html`). The repo copy is the source of truth.

**Working with the designer:** record every ruling verbatim in its home the same turn; while the designer teaches, record and answer in a line or two; set derived numbers yourself and never ask what the table computes (principle 3); the designer judges play, not tables.

## 2. Core principles

Each in the designer's words, with how a balancer breaks it.

1. **Derive, never guess.** Every number comes from the Core Balancing Table and the tunables by calculation; a playtest only checks the formulas.
   - The designer: "yes emphasize that the key to balancing is to MATH AND DERIVE, not "playtest and get a feel"." and "yes derivation is correct. Set targets, then derive the rest" (2026-11-18); "WHY IS BALANCER NOT DERIVING????" / "isnt that the CORE TENET Of balancing???" (2026-11-19, D-1045).
   - Broken by: picking a number because it played well, or moving a derived number by feel.
2. **Never invent.** A parallel system reuses the existing formula unchanged; a number with no formula is the designer's target, flagged to the designer.
   - The designer: "DO NOT INVENT, DERIVE!", "HOW MANY TIMES DO I NEED TO TELL U?", "the [+] is UNIVERSAL isnt it for ALL buildings??????????" (D-1069).
   - Broken by: the thralls' own "fill sizing" (D-1065, replaced by the mercs' formula in D-1069); the Fittings upgrade (D-1041, removed by D-1079).
3. **Don't ask the designer what the table derives.** Set the targets and derive the rest yourself.
   - The designer: "morale to level should be computed from the table. why do you even ask this? - same for prestige rungs, etc." and "no proposing target to me isnt the way to balance. instead, its what you should do." (2026-11-18).
   - Broken by: asking for Morale thresholds, rung prices or thrall counts. (A number with no method at all is a design question, and is asked: section 1.)
4. **Pen and paper, no benching.**
   - The designer: "I ALREADY SAID MULTIPLE TIMES AUTO PLAYER IS NOT HOW YOU BALANCE THE GAME. you balance the game by pen and paper." (E-0380, D-1087); "THE CORE MISTAKE IS AI IS BENCHING. no benching until numbers are confident. THIS IS THE CORE ISSUE." (2026-11-19); "rmb no benching, all pen and paper, then once done u let me know to play and then you can bench a bit while i play" (D-1100 point 15).
   - Broken by: bench variants or seed runs to find a number (four variants in 40 minutes before the walkthrough; six seeds × 30 weeks in E-0380). A text-UI or auto-player run is benching too.
   - Broken by (2026-11-23, D-1103 point 143): a per-fight solver that searched HP and damage until E-0386's fights fit their length. The designer: "we want everything to be derived from math, not from \"live testing\" or this \"bench\". thats not finding the root cause???" and "NEVER BALANCE BY BENCHING without figuring out the math cause". A solver or search loop that makes numbers fit is benching: find the wrong line of the formula (there R97's N mercs × the whole fight; mercs fall at the edge) and derive its correction.
5. **Reproduce a failure on paper first.** A failure in play is first reproduced in the paper walkthrough or the table; if the paper cannot reproduce it, the paper is missing something.
   - The designer: "if benching found it not playalbe, the fix is to go back to MATHING and REPRODUCE it in the mathing process. for this case, for example, i WOULD IN PEN AND PAPER simualte what a starting scenario is like: first 3 mercs at level 1 struggling. Then we build library and mess hall, unlocking level 2." (2026-11-19); "playtest is for smoothing out rough edges and checing if the math formula works. if playtest encounter big issue should figure out wher ein the math broke (eg missing formula  vairable) and fix it" (2026-11-18).
   - Broken by: patching the number that failed in play (pass 1's ration token, E-0376).
6. **No number outside the table:** no token draw, stock bridge, gold top-up or hidden slice in a row.
   - The designer: "RATION: 0.025 PER WEEK WHERE DID THIS COME FROM????" and "remove "lost to markup"???" (2026-11-19, D-1045).
   - Broken by: the ration token, the Lv 1 bridge, the winter top-up and the markup slice (all undone, D-1045; history in the archive).
7. **Every number traces to a Core Balancing Table row** by a one-line formula; `--trace` lists each, and the audit reads the list.
   - The designer: "you undersatnd this table is KEY to balancing the rest right? including "how much prestige shoudl the next prestige tier unlock be, and how much manpower it unlocks"?" (2026-11-18).
   - Broken by: a hand-set number in `params.ts`; `--check`'s `trace` flags a written key with no source.
8. **Fix the most correct tunable**, traced through the chain, never the easiest; tune a tunable, never a derived number.
   - The designer: "i think instead you should figure out not with "which one is easiest" but "which one is most correct"." (2026-11-18), on the linen example (R79).
   - Broken by: moving the number nearest the symptom.
9. **A pass checks every rule, not only the ones it touched.**
   - The designer: "can your ebalance paper and pen properly, that is a VERY CONCERNING miss. ensure you dont miss anything else." and "THE AVERAGING RULE IS THERE BUT YOU MISSED IT???" (2026-11-22, E-0383).
   - Broken by: E-0380, which moved the quests to gold and left the squad's WP out of consumption; `--check` stayed clean and the T1 item fell from 0.41 to 0.2 (R1, R30).
10. **One document.** Every rule is here; a new one is put here and the one it replaces is deleted (D-1100 point 9, quoted above).
    - Broken by: a rule left only in a decision record, or a stale paragraph left next to the rule that replaced it.
11. **A derivation is labelled derived, never "the designer's ruling".**
    - The designer: "D-1045 is not "my ruling" its DERIVATION from the table?????" (2026-11-19).
    - Broken by: citing a number the table computes as the designer's call. In the rules below, "Claude's" marks a reading or a choice the designer has not ruled.
12. **The jump levels guide, then smooth.** A level-by-level number is set at Lv 1 / 6 / 11 / 16 / 21 first, the jump levels where a tier ends and the next opens (T1 is 1-6, T2 6-11, …), and then smoothed over the levels between. A per-tier single number (a tier's price, an item's size) is read at the tier's middle row, Lv 3 / 9 / 14 / 19 (R15).
    - The designer: "the rule is we use 1, 6, 11, 16, 21 to guide first, THEN smooth it over all the other levels. this is because theyre the "jump" levels, i.e., 1-6 is T1, 6-11 is T2, etc." (D-1100 point 16).
    - Broken by: anchoring a level-by-level number on a level inside a tier (pass 1's Prestige "at the tier's tightest level").

## 3. The rules

Each rule: the rule; the designer's words (verbatim, with the decision); **Reads** (the row or level); **Check** (the `--check` indicator that proves it, or "not yet checked"); **Status** ("holds", or "BROKEN (E-0383)" with the numbers the audits found). The audits are E-0383's `report-audit-A.md` and `report-audit-B.md`.

### 3.1 The Core Balancing Table rows

**R1. Production is every merc's WP, whatever the merc does, the squad's included.** A week the squad does not quest, it works the production buildings. The Morale staff count at the Effectiveness they work at, the row's less the toggles' share (R12; Claude's derivation, D-1100 point 19).
- Designer: "it doesnt matter for balancing at all. When balancing, all we care is a weekly input/output as principle. the production is merc WP all summed up. doesnt matter what the merc does, quest etc." (2026-11-18); "its by NOT doing quest for that week and assigning the quest doers to production buidigns? gold and quests are mainly for PROGRESS." (D-1100 point 10).
- **Reads:** every row: production = (manpower − Morale staff) × merc WP + Morale staff × base WP × (1 + E − the toggles' share).
- **Check:** `R1` (production = (manpower − Morale staff) × merc WP + Morale staff × base WP × (1 + E − the toggles' share) = Morale + Prestige + decay + surplus at every row; the Morale goods are (producers + squad) × merc WP less the Prestige toggles' goods; a need building with output toggles would run at the full row, none since D-1103 point 983).
- **Status:** holds (re-derived 2026-12-09): production 3 WP at Lv 1 (the three starters), 10.25 at Lv 3, 1,193.5 at Lv 21 (at 250%), every WP counted once (was 4 / 10.25 / 1,205, E-0383).

**R2. A merc's WP = (1 + 0.5 × (L − 1)) × (1 + the row's target Effectiveness).** Lv 1 is fixed at 1 WP and 0%.
- Designer: "base WP is 1, each additional level adds 0.5?" (D-1051); "this "merc WP" already includes the target effectiveness" (2026-11-18).
- **Reads:** every row's Merc WP (`INCREMENT`, `EFF`).
- **Check:** `R2` (every row's merc WP, and `roster.mercWp` as written).
- **Status:** holds.

**R3. Consumption = production at every row; progression is the gap to the level below.** A merc at L makes P(L) and consumes the row below's.
- Designer: "we DONT want progression share -- we want consumption = production on each level. th ereason is because these are actually "one level higher". so in practice, player consuption will be at the level one below it, and the "gap" will be their progression share." (2026-11-18).
- **Reads:** every row.
- **Check:** `R1` (the sum) and `R3` (progression a merc = P(L) − P(L − 1)).
- **Status:** holds (E-0383).

**R4. Every row's shares sum to 100% of production:** Morale + Prestige + decay + surplus, each a column, no hidden slice.
- Designer: "so say morale was 50% and prestige was 50%, then turn to 49% morale 49% prestige 2% decay." (E-0380, D-1087).
- **Reads:** every row.
- **Check:** `R4`: each share is its part over the production (computed apart, R1), decay its own column, and they sum to 100%.
- **Status:** holds (E-0383): Lv 3 reads Morale 74% + Prestige 24% + decay 2% + surplus 0% (D-1101 point 5: the Prestige staff smoothed).

**R5. Decay is a share of every row: half the average decay rate comes from Morale and half from Prestige** (Claude's reading of the designer's "1% from morale 1% frmo prestige", whose example was 2% decay).
- Designer: "pls compute AVERAGE decay, including appropriate warehouse upgrades there. average the perishable/non perishables." / "decay is PERCENTAGE right? just put the asme percentage as decay in table." (E-0380, D-1087 point 3); "it comes from both? 1% from morale 1% frmo prestige???" (D-1100 point 13).
- **Reads:** every row: (the goods rate + the perishable rate) / 2 ÷ the Warehouse's Effectiveness.
- **Check:** `R5` (decay = the rate × production, half from Morale and half from Prestige; Prestige's half at most what Prestige makes, so Lv 1's comes from Morale).
- **Status:** holds (E-0383).

**R6. Prestige and the need buildings' staff are company consumption; only the goods the needs draw are per merc.**
- Designer: "Prestige is NOT consumption per week per merc. its PER company." / "so somewhere you have to multiply/divide it by the expected MANPOWER at that level." / "its the same for the morale-providing worker slots, its not consumption per merc" (2026-11-18).
- **Reads:** every row's Prestige WP, Morale staff WP and Morale WP a merc.
- **Check:** `R6` (Prestige = the Prestige staff's WP and toggles, a company number; the Morale staff's service a merc = their WP / manpower).
- **Status:** holds.

**R7. Prestige WP is what the Prestige staff and their toggles make; Morale is the rest** (the Morale share is derived, D-1031 point 3).
- Designer: "yes. Prestige is CONSUMPTION. for example, the library staff is the prestige consumption for early game." (2026-11-18).
- **Reads:** every row: Prestige = staff × merc WP + staff × base WP × the toggles' net (D-1024).
- **Check:** `R7` (past T1 Morale = production − Prestige − decay).
- **Status:** holds.

**R8. Manpower and its split are the designer's rows:** manpower 3 / 3 / 5 / 6 / 7 / 8 at Lv 1-6 (Lv 1-2 the three starters, D-1144), 18 at Lv 11, 27 at Lv 16, 34 at Lv 21, whole numbers between; squad / producers / Morale staff / Prestige staff 3 / 13 / 5 / 6 at Lv 16 and 3 / 15 / 7 / 9 at Lv 21; producers are the rest.
- Designer: "the manpower should be smoother btw" (2026-11-18); "11 merc at lv 6 is a tad too high i think, i think 8 isprobably better. so progression early is nicer, e.g., 3 -> 4 -> 5 -> 6 -> 7 -> 8" (D-1046); "the initial manpower should be 4 i think?" (D-1073); "ok i think +1 manpower at 16 and 21 with this change" (D-1070).
- **Reads:** every row (`MANPOWER`, `MORALE_STAFF`, `PRESTIGE_STAFF`).
- **Check:** `R8` (the designer's manpower rows, Lv 1-2 `STARTERS`, and the Lv 16 / 21 splits; manpower never falls; no row under 0 producers).
- **Status:** holds (D-1144): Lv 1-2 read the engine's three starters (`STARTERS` 3, `start.starters`): D-1073's 4 at Lv 1 was the starting limit too ("three starters and room for one hire"), which `MANPOWER_LIMIT` is since D-1081 (5), so the company's row reads the starters; the 4th merc comes with the Inn at Lv 3 on the opening simulation (R118), so Lv 2 is 3 as well (D-1046's row was 3 / 4 / 5). Housing is 4-bed hold slots since D-1200 (R121): the Dormitory's build holds 4 beds, and the paper buys the next slot (8 beds) at Lv 3 for the 4th and 5th mercs.

**R9. The squad is the quest's difficulty's: easy 2 (1 until the company has 5 manpower filled, then 2 for good, D-1103 point 925), medium, hard and nightmare always 3; the row's squad column is its weekly quest's squad (R44), all the gold-gaining work** (quests and captive lessons, up to 3 units). With R44's weekly quest and R8's manpower row (3 / 3 / 5 at Lv 1-3) the column is 1 at Lv 1-2, 2 at Lv 3-6 (easy), 3 from Lv 7 (medium, then hard and nightmare). A 4th merc is special events only (R88).
- Designer: "medium pack agnet: make hard/nightmare not possible to do with two mercs." / "> paper prices easy at 3 mercs from lv 12 -- fix this" / "easy always 2" / "ok i think you should REMOVE the "upgrade" that unlocks merc third slot. instead, merc third slot is ALWAYS NECESSARY for medium/hard/nightmare quests." / "so third slot is "unlocked" when you pick a medium+ quest" / "anyways just do that." (D-1105); "week 1 easy quest still take 1 merc" / "the current system of 1 merc until a while is fine" (D-1106: the engine's step, 1 until a 2nd fighter reaches Lv 2, replaced by point 925); "feedback; switch to 2 mercs should only happen once you have 5 manpower", "5 FILLED manpower", "its a one off switch, once turned on, doesnt go back even if later manpower decrease" (D-1103 point 925: the engine counts the manpower in use, mercs and thralls at their share; the paper reads the manpower row, `SQUAD_MANPOWER` 5); "so for the pillar just fold into the squad one, assume player spend 3 units on "gold gaining activies" basically." (D-1094 point 36a).
- **Reads:** `SQUAD` (by difficulty and level); every row's weekly quest.
- **Check:** `R9` (each difficulty's squad at every level is the ruling's: easy 2 where the row's manpower holds `SQUAD_MANPOWER`, else 1; the row's squad is its weekly quest's, true by construction: keyRow reads `wq.n`).
- **Status:** holds (D-1105): replaces the rows 1 / 2 / 3-from-Lv 12 and the War Room's Squads of three upgrade (D-0940, removed; the 2026-11-18 reading "for 11 its still T2 and hence squad is likely still 2" read the squad by tier, the ruling reads it by difficulty). T2's row squad 2 → 3 (its weekly medium); easy is priced at 2 from Lv 12 (was 3). Point 924 moved easy's step from Lv 2 to Lv 3 (the manpower row's 5): Lv 2's squad 2 → 1, so its easy reward 65 → 32 gold (`loot.easyReward`), its side offer 1 → 0.5 WP (`contracts.surplusWp`) and the Unknown kinds' weights by 0.03 or less; R35's Lv 3 progress dip under Lv 2 is gone with it.

**R10. Producers are what the goods need, never what is left over;** the worker places bought follow from the goods (D-1069 point 4).
- Designer: "at level 6 only two producers seems extreme?" (2026-11-18); "bought worker places: pls see my guide earlier." (D-1069).
- **Reads:** the tier peaks: the goods the producers and the squad make (and every production worker's own toggles' goods, a fixed point), (producers + squad) × merc WP as R1 counts them (the Morale goods and the Prestige toggles' goods; T1 the walkthrough's draw), spread by the walkthrough's composition (R36, R123: the T1 basics at X1, then each tier's own items at their size, a tier's share even over its own options; the Prestige goods even over the Prestige toggles open), each good's work traced up its recipe (R80); each building's producers = its work / the merc WP.
- **Check:** `R10` (the places read (producers + squad) × merc WP; T1 the walkthrough's draw).
- **Status:** holds (re-derived 2026-12-09; the Prestige toggles' goods, 6 / 38.3 / 148.5 WP at Lv 11 / 16 / 21, spread only over the buildings a merc company staffs, so the Colosseum's are out, D-1103 point 1273). The places at the peaks, with the production buildings' own toggles in (E-0447's second audit: each worker works base × (1 + E + tog) and draws base × tog of its toggles' goods, solved as a fixed point; the squad's share runs toggles like a producer's, so the places sum to the producers + squad): Lv 11 the Work Yard 1.94, the Tailor 1.72, the rest 0.33-1.30; Lv 16 the Tailor 2.15, the Work Yard 1.66, the rest 0.10-1.43 (the Mage Tower 0.10, the Smithy 0.42: their goods open late); Lv 21 the Tailor 1.97, every other building 0.78-1.40 (R125) (12 / 16 / 18 in all, the producers + squad). Places bought 1 / 2 / 2 / 2 by T1-T4.

**R11. No Morale staff until the bought place (0 at Lv 6); Prestige staff fit the Prestige places less one building's** (D-1017; D-1134: one place a building; D-1103 point 1268: ten Prestige buildings, a merc company leaving out the Colosseum and a thrall company the Guild Hall).
- Designer: "i think moralse staff should still be 0 there." (2026-11-18).
- **Reads:** `MORALE_STAFF` 0 to Lv 7, then 2 / 5 / 7 at Lv 11 / 16 / 21; `PRESTIGE_STAFF` 1 / 2 / 4 / 6 / 9 at Lv 2 / 6 / 11 / 16 / 21.
- **Check:** `R11` (the staff rows at the bought places and anchors, `rules.mjs`; and in `derive.mjs`, read from the content: the Prestige staff at every row at most the Prestige places a company can fill, each company's places counted by who may take each place (a Job's `who`): a merc company fills the places open to mercs (no Gladiator), a thrall company those open to thralls (no Steward), and the staff fit the smaller; the Morale staff at every row at most the need buildings' worker places the same way, D-1103 point 1273). Built with the re-derive (points 1272, 1273; was "within the 9 places", stale since D-1134).
- **Status:** holds (re-derived 2026-12-09): 10 Prestige buildings, 9 places for a merc company and 9 for a thrall company, so at most 9 Prestige staff (the row's 9 at Lv 21); 7 Morale places (the row's 7 at Lv 21). The Prestige staff between the anchors are smoothed linearly and not rounded to whole mercs (principle 12; D-1101 point 5, the designer: "option 1 is fine."; E-0383 had rounded them), so the Prestige held climbs evenly level to level and follows a tier's purchases (R40); the rungs priced on it pay every 3 weeks (R41).

**R12. Morale (and Captive) buildings have no toggles;** they run at the row's Effectiveness less the toggles' share, their staff's Morale WP is read there, and production counts their staff there (R1; Claude's, D-1100 point 19). The exception keeps its toggles: the Torture Chamber (D-1068; the Captive Market's were removed, D-1103 point 1069: "inn and captive market: toggles on these buildings doesnt work, remove them"). The Dormitory's T2-T4 items (candles, books, and at T4 armour: Armour stands, where point 982 had "mail"; D-1103 points 982, 983) are Quarters need items, not toggles: "isnt it a need building now?". Prestige buildings run the full row; the Arsenal and the Forge keep their own Effectiveness.
- Designer: "morale buildings should not have toggles, and instead, just calc their mathing accordingly. this is fine because morale is basically "independent" of other maths." (2026-11-18T17:29); on the Dormitory, "(also, pls change the comfort needs. right now, each merc has TWO needs per tier right? change to just one need, then propose what toggles to use as T2, T3, T4 to replace it in dormiotry)" and "candle for T2, books for T3, mail for T4. change the mail in clothing to jewelry. this good?" (D-1103 point 982).
- **Reads:** every row's "Morale buildings' Effectiveness" (10 / 25 / 45 / 100% at Lv 6 / 11 / 16 / 21: the row's 10 / 50 / 120 / 250% less the toggles' net 0 / 25 / 75 / 150%, D-1238; was 10 / 25 / 50 / 105%).
- **Check:** `R12` (the Morale buildings at E − the toggles' share, their staff's WP there; one Morale staff never over its need's goods budget, the tier's full set over the needs: its own items at X_t, the lower ones at X_t−1, R123).
- **Status:** holds (re-derived 2026-12-09): seven Morale buildings, the Dormitory serving Quarters with its Maid (D-1136); the need buildings have no toggles, as the page's DEFAULT has it (its toggles are need items).

**R13. Morale and Prestige ARE WP; only gold has a rate.** Shown ×10 like gold: 1 WP = 10 gold = 10 Morale = 10 Prestige; the engine stores the shown numbers.
- Designer: "are you dumb? didnt we go through this? morale is WP. it doesnt matter if its from staff directly or from goods, which is also WP from goods who are made by staff???" (2026-11-18T17:05); "a key tunable is that you must decide what is the conversion rate from WP -> gold. 10? 100?" (2026-11-18; 10 a WP accepted by the designer as a starting point, 2026-11-19: `WP_TO_GOLD` is the designer's).
- **Reads:** `POINTS_PER_WP`, `WP_TO_GOLD`.
- **Check:** `R13`.
- **Status:** holds.

### 3.2 The tier anchors

**R14. A threshold row is its tier's peak:** Lv 6 / 11 / 16 / 21 are the peaks of T1-T4; a tier opens the level after (T2 at Lv 7, T3 at 12, T4 at 17).
- Designer: "6 is basically stil "T1", its Peak of T1." (2026-11-18).
- **Reads:** `TIER_PEAK`, `TIER_START`.
- **Check:** `R14`.
- **Status:** holds.

**R15. The middle-level anchor: a per-tier number is read at the tier's middle row, Lv 3 / 9 / 14 / 19** (a tier's one price, an item's size, a battle item's value). An upgrade's price is its half-tier's, read at the half's middle week (R122, D-1103 point 669); the tier's one price stays for a worker slot (D-1066) and the numbers pegged to a tier's purchase (the gold levels, the Auto tiles, the office's buyer).
- Designer: "i think you should derive it at the middle. for example, T1 is level 1-5 right? so pick elvel 3." (2026-11-18); "didnt we mention we are balancing on the AVERAGE? i.e., T1 is 1-6, and use level 3 numbers, etc???" (the designer, 2026-11-22: E-0383's README, "Question").
- **Reads:** `TIER_MID`.
- **Check:** `R15` (the tier middles; each tier's price = its middle row's progress / its purchases; a battle item's value read there).
- **Status:** holds (E-0383): the Lv 3 row has the squad in, X1 0.379 (R30).

**R16. Target Effectiveness 0 / 0 / 10 / 50 / 120 / 250% at Lv 1 / 2 / 6 / 11 / 16 / 21, linear between.**
- Designer: "(1) 6 target should be changed to 10 ... 16: eff should be increased to 120 ... 21: 250 target eff" (2026-11-18); on D-1079's 240%: "fix it" (D-1100 point 17).
- **Reads:** every row's Effectiveness (`EFF`).
- **Check:** `R16` (the rows at the designer's 0 / 0 / 10 / 50 / 120 / 250%) and `R17` (the sources sum to the target).
- **Status:** holds (E-0383: `EFF[21]` 2.4 → 2.5).

**R17. The target splits over named sources; a tier step is bought in the tier before its own.** By source, a typical production building at its tier's peak:

| Lv | Target | Tier steps | Toggles (net) | Relics (the merc's) | Gold levels |
|---|---|---|---|---|---|
| 6 | 10 | 10 | 0 | 0 | 0 |
| 11 | 50 | 20 | 25 (one at 25) | 5 | 0 |
| 16 | 120 | 30 | 75 (two at 37.5) | 15 | 0 |
| 21 | 250 | 30 | 150 (three at 50) | 30 | 40 (four levels; Claude's, D-1100 point 17) |

**A Prestige building's split** (D-1103 point 1189, the designer: "i think you can increase their shares from 20% to 30%. pls add half of this into the core balancing table and make note of it", then "the 15% addition is only added for T4 in the core balancing table -- subtract it from the "repeatable upgrade" contribution"): its unique bonus (up to +30% Effectiveness, `P.prestige.bonusEff`) counts half, +15%, at T4 only (none at Lv 16, the whole at Lv 21, ramped as the gold levels), and comes out of its gold levels (40% → 25% at Lv 21), so its row's target, and every derived number, holds. Production buildings keep the whole gold levels; the bonus's other half sits outside the table (section 5's notes).

No building holds a relic (D-1179); the relic a unit holds carries the whole relics' share (D-1103 point 711). Since D-1237 that share is a typical held relic's, 5 / 15 / 30% at Lv 11 / 16 / 21 (`RELICS` = `RELIC_SHARE`, R72; the designer: "probably change to 5, 15, 30", "lower the end game relic eff target to 30"), and the 5 and 15 points it freed at Lv 16 / 21 went to the toggles, so the targets hold: net 25 / 37.5 / 50% a step, two at Lv 16 and three at Lv 21 (D-1238, Claude's reading; R18). Was 20 / 45% relics and 70 / 135% toggles at Lv 16 / 21.

- Designer: "11: 20 from tier steps, 25 from toggles, 5 from relics (just combine both relics). 16: eff should be increased to 120. 30 from tier steps, 70 from toggles, 20 from relics (both merc and room)" (2026-11-18); "so at T6, you should be doing all the T1 stuffs PLUS UPGRADING IT TO T2 but not purchase any of the T2 upgrades. same with level 11, 16" (D-1079). The T2 step is a T1 purchase, a T1.5 one (R122), the last of its building's T1 buys, priced at the T1 peak row (Lv 6), between the T1 and T2 prices, and paying its line's T1.5 materials (clay + stone Yard, wood + stone Works, clay + hides Halls; D-1165, was `step1`); every tier step likewise a T(k−1).5 purchase at its tier's peak row (D-1103 points 619, 620; Claude's reading, D-1144, to confirm; R49). Fittings is removed (D-1079 point 2).
- **Reads:** the tier peaks (`STEPS`, `TOGGLES`, `RELICS`, `GOLD_LEVELS`); `RELIC_SHARE` (the designer's whole relic share).
- **Check:** `R17` (the sources sum to the target; the split at Lv 11 / 16 / 21 is the table above, `rules.mjs`'s 20 / 25 / 5 / 0, 30 / 75 / 15 / 0 and 30 / 150 / 30 / 40%; `STEPS` = the steps bought by each peak, +10% a tier to T4; a Prestige building's split, its gold levels less `bonusEff / 2` plus that bonus at Lv 21 only, sums to the same target) and `R72` (`RELICS` = `RELIC_SHARE` at Lv 11 / 16 / 21).
- **Status:** holds (D-1238, re-derived 2026-12-09): the table above (was toggles 70 / 135% and relics 20 / 45% at Lv 16 / 21).

**R18. A row's target counts net Effectiveness; a toggle shows twice its net and draws goods worth its net × the building's base WP.** One toggle a tier from T2, raised a step each tier: net 25 / 37.5 / 50%, shown 50 / 75 / 100% (D-1238: the 5 and 15 points the relics' cut freed, R17; was 25 / 35 / 45%). Its upgrade is a −/+ spending level, each step behind an upgrade (D-1023).
- Designer: "it hsould be based on WP only right? os for example, say we want a toggle to add 25% EFFECTIVE effectiveness. then we can make the tooltip say: "+50% effectiveness, and the cost is wp proporpitonal to 25% of the building WP?" (D-1024); "toggle inputs, for example, are NOT consumptions. they are just effectiveness boost" (2026-11-18).
- **Reads:** `TOGGLE_NET`, `TOGGLE_SHOWN`; the toggles block.
- **Check:** `R18` (net 25 / 37.5 / 50%, shown twice; one worker's draw at every step between `TOGGLE_MIN` (0.2) and 60 units of the good, in R79's units).
- **Status:** holds (D-1238).

**R19. A toggle draws a good of its own tier or lower.**
- Designer: "pls rmb to try and match the tier to the goods, BUT, it is okay forlower tier goods to fill higher tier ones. pls keep the core principles: believability too" (D-1103 point 591); the default company's toggles are ruled (point 596: "it looks good now"). Replaces D-1043's "T2 on T3 is a mistake in general".
- **Reads:** the toggles block (DEFAULT's toggles, one a tier T2-T4).
- **Check:** `R19` (no toggle draws a good of a higher tier than its own).
- **Status:** holds (D-1139): 18 of DEFAULT's toggles draw a lower-tier good (point 591). The Embassy's are DEFAULT's too (point 596's ruling of the whole table supersedes points 503 and 506's linen, cloak and gems): Sealed Letters (ink, T2), Diplomatic Wine (wine, T3), Gifts of State (jewelry, T4), each its own tier.

**R20. Gold levels open only in T4, +10% each, each next ×1.5 in gold;** off production a level also holds Prestige (one system, D-1018). Four levels by Lv 21 (40%: they give the 10 points the tier steps no longer give; Claude's, D-1100 point 17).
- Designer: "(1) gold levels should only appear in T4." (2026-11-18); "gold upgrades should be +10% each." (D-1023).
- A Prestige building's gold levels on paper are 25% by Lv 21 (2.5 levels): the unique bonus's +15% takes the rest (D-1103 point 1189, R17).
- **Reads:** `GOLD_LEVELS`, `GOLD_LEVEL_PCT`, `GOLD_LEVEL_GROWTH`; `P.prestige.bonusEff`.
- **Check:** `R20` (none before T4, +10% each, ×1.5, four by Lv 21; `base.goldBranch.fromTier` 4; a Prestige building's, less the bonus, none before T4 and never under 0).
- **Status:** holds.

**R21. Traits are out of the split.** A worker's trait stays a per-worker ±.
- Designer: "traits should not be in the table." (2026-11-18).
- **Reads:** the split.
- **Check:** `R21` (no trait source in the split).
- **Status:** holds.

**R22. The worker star goal is 4★; the table keeps Job skill = the merc's level.** 4★ workers (cap Lv 17) carry a base to Lv 16-17; going on to Lv 21 needs 5★ workers, and finding them is the endgame.
- Designer: "the key table is fine. the goal is 4* worker, pls update. so that reaching level 16-17, then trying to get to 21 is part of the "endgame"." (D-1100 point 7); "yes so midgame/late you need to find better workers is part of the design" (D-0937).
- **Reads:** Lv 16-17 (the star cap, D-0298: 4 levels a star + 1).
- **Check:** `R22` (a 4★ skill caps at Lv 17, a 5★ at 21; printed in the indicators' "Left open").
- **Status:** holds.

### 3.3 The opening

**R23. Lv 1 gives no progression; the pressure eases at Lv 2.**
- Designer: "at level 1, progression WP should be 0. do you know why?" / "yes, because intiially we want pressure on them, and that the pressure is immediatley eased on elvel 2. so we should have a level 2 row in tah table instead." (2026-11-18).
- **Reads:** Lv 1 and Lv 2.
- **Check:** `R23`.
- **Status:** holds.

**R24. Lv 1 and Lv 2 may run a negative surplus (their Morale share over 100%); the derived starting stock and gold pay it. From Lv 3 on a row's surplus is not negative.**
- Designer: "the morale share at level 1 and 2 should be more than 100% then. it is compensated by starting goods." (D-1045); "the level 1/2 part should be smoothed out by starting stock/gold" (2026-11-18); "didnt we had a long discussion before where we are OK with early games (level 1-2) being "negative", i.e., the suprlus is negative, since its covered by starting goods?" / "yes take today." (D-1100 point 8).
- **Reads:** Lv 1-2 (and Lv 3+ for the floor); the opening block.
- **Check:** `R24`: a surplus under 0 only at Lv 1-2; from the written opening no good and no gold goes under 0 on the T1 ledgers (the opening is each good's lowest point on the level ledger or the weekly ledger through the winters, R104, R105).
- **Status:** holds (re-derived 2026-12-10): Lv 1 Morale 114%, surplus −16%; Lv 2 76%, −10%; Lv 3 0%; Lv 4-6 +16 / +15 / +25%. On the T1 ledger the squad's week counts as goods every week (R1, D-1100 point 23), and from the written opening no good and no gold goes under 0, through the calendar's winters (R104) on every base's biome (R105). The opening is each good's lowest point over T1 on the opening simulation (R118; every biome, a fixed point from the written stock): 10.94 vegetables, 14.11 water, 26.38 wood (R26's floor), 0 clay, 0 stone, 0 hides and 430 gold (was 39.82 vegetables, 32.77 water, 35.15 wood, 4.55 clay and 260 gold, D-1144). No T1 purchase pays clay, stone or hides (they enter with the T1.5 purchases, R25), so none is held at the start. The reward check is booked passed, as R101 has it; at the engine's odds the same plan ends T1 about 817 gold lower (1,209 against 2,026 gold; section 6 point 7). The simulation's company reaches Lv 7 at week 34 (the table: week 48.6). The written `start.*` keys are the designer's since D-1103 point 1277; the paper no longer writes them.

**R25. The opening is a ledger by good:** each good's opening stock is its lowest point; no good runs under 0; food, water and wood from Lv 1, herbs next, linen last; no linen and no herbs at the start; the Market's stall only once the Market stands. **The building materials are goods of the ledger too** (D-1136, FT-048; D-1165, R122): a T1 cost (Lv 1-3, a build, a yield, a room) pays its goods part in wood on every line, a T1.5 cost (Lv 4-6, the T2 steps among them) in its line's T1.5 row (clay + stone Yard, wood + stone Works, clay + hides Halls); before the stall the walkthrough buys its own named purchases (the Library, the Mess Hall and the Farm, the Work Yard's clay yield at Lv 1, `WALK_MATERIALS`; the Tavern and the Work Yard's water yield, the Contracts Office and the Market at Lv 2: eight, Halls and Yard, so wood and clay), at least the tree's rate; from the stall the tree's T1 purchases' mix. Clay has a maker from the clay yield (nothing the company starts with makes it, and every Halls and Yard cost pays half in it); D-1165: clay, stone and hides enter only with the T1.5 purchases (D-1144's `step1` folded into the T1.5 row), the stone and the hides from the stall; the stall buys first the materials no standing maker makes, for their draw past the pull's of them, the rest of its buys wood and clay.
- Designer: "the idea is 1-6 starts with just food, water, wood. then add herbs. then add linen (the order of herb/linen doesnt matter)" (D-1052); "(1) start with 0 linen and make it "normal" for when starting out to be missing out of linen needs." and "to smooth out early game, i think i also want to make herbs by default have zero stock." (D-1046).
- **Reads:** Lv 1-6, the opening block.
- **Check:** `R25` (no herbs or linen at the start; no stall goods on the table or the ledger before the Market stands).
- **Status:** holds (E-0383): the walkthrough buys the Market at Lv 2, its stall from Lv 3 (`WALK_MARKET`, Claude's); the stall buys only the purchases' goods part past the pull's goods (D-1087 point 2), never Morale goods (D-1100 point 23). D-1139: the T1 materials on the stall are the Materials family's tier 1, open with the Market (D-1138); the opening holds no clay, stone or hides (re-derived 2026-12-09: no T1 purchase pays them since D-1165, so their lowest points are 0; was 3.05 clay, D-1139; section 6 point 24).

**R26. Starting wood is about 10 WP** (the designer's 10 wood at 1 WP a wood, read as 10 WP: Claude's reading, D-1103 point 977, to confirm; a wood is X1 since R79's consumption unit, so the floor is `START_WOOD` ÷ X1 = 26.38 wood), or the derived value if it is higher; the other starting goods as derived.
- Designer: "wood is particularly important because it gates buildings, so you have to have a decent supply at first. i suggest starting with 10 wood as starting point." (D-1100 point 5).
- **Reads:** the opening's starting stock.
- **Check:** `R26` (the written starting wood at least max(`START_WOOD` ÷ the wood's value, the derived lowest point), in wood units; the stock is the designer's since D-1103 point 1277).
- **Status:** holds (re-derived 2026-12-10): the written wood is the floor, 26.38 wood (`START_WOOD` 10 WP ÷ X1 0.379 WP a wood); wood's own lowest point, 7.47 WP on the level ledger, is under it, so no fixed point raises it (was 32.39 wood, 12.28 WP, raised over the floor, D-1103 point 980). The other T1 materials as derived: 0 clay, 0 stone, 0 hides (R25).

**R27. A path a player can skip stays viable;** the paper models the standard path.
- Designer: "a company can FORGO linen if they instead tunnel focus to, say, mess hall upgrade and providing T2 goods early. but yea for balancing do the above instead." (D-1045).
- **Reads:** the T1 walkthrough's "With no linen ever" column.
- **Check:** `R27` checks only that the "With no linen ever" column is computed; whether the Morale is made another way is the player's and is shown, not checked.
- **Status:** holds.

**R28. Lv 1 → 2 takes one week, 2 → 3 two, 3 → 4 four;** T1's other levels share the rest of its weeks.
- Designer: "you need to make leveling to level 3 a lot faster. I suggest: 1->2: one week. 2->3 two weeks. 3->4: four weeks." (D-1079).
- **Reads:** `LEVEL_WEEKS`; the time block.
- **Check:** `R28`.
- **Status:** holds.

**R29. Gold always has a use** at every level (purchases, the backlog, the next tier's first buys).
- Designer: "w/e. the point is there MUST be something player wants to buy with gold, be it resources, upgrades, etc." (D-1046 point 2b).
- **Reads:** the walkthroughs' gold column.
- **Check:** `R29` (every walkthrough level buys; T4 has its gold levels).
- **Status:** holds (D-1103 point 669, R122): with each half as long as its purchases take, every walkthrough level buys (was broken under D-1165's middle-level boundary: Lv 9, 14 and 19 bought nothing).

**R103. A basic need is unmet only when the merc got none of its goods; a ration drawn meets it, Food too.** The walkthrough charges the unmet penalty (`UNMET_ITEMS`) only for a basic need whose good the opening holds none of (`OPENING_OUT`) and whose building does not serve yet: Clothing until the Tailor's linen (Medicine has no penalty). Food serves from Lv 1 (the Mess Hall with the Library), so Food's old rule (unmet while on rations) never entered the paper: the first Morale step (0 to reach Lv 2, R34's leeway: a Lv 1 merc gets 3.8 − 1.9 for Clothing) and everything after it stand. In the engine a week before the Mess Hall is built now reads −1.9 (Clothing) instead of −5.7: Lv 2 still waits on the Mess Hall.
- D-1103 point 1006 gates weekly Clothing and Medicine demand on the Laundry and Infirmary respectively. Thrall Wellbeing starts at the Captive Yard. The opening paper checks the standing room before charging these goods; `rations.test.ts` verifies each room independently.
- Designer: "the small questions up to u. ok pls recap what you going to build" (D-1103 point 497: Claude's call, one rule for every need); asked, "ok" / "keep" (point 499).
- **Reads:** the T1 walkthrough's needs served and out (Lv 1-6).
- **Check:** `R103` (every penalty the walkthrough charges is an out need's with no good and no serving building; Food first in `WALK_ORDER`).
- **Status:** holds (D-1128): no key moves.

**R104. The T1 ledger runs the engine's calendar: in a winter week the halt buildings make none of their Food goods, and a sensible player stocks them on the forecast.** The weekly whole-producer ledger reads `P.calendar` (a 12-week year from its second week: winters at weeks 9-11, 21-23, ...; the Farm, the Pasture and the Hunter's Lodge make no Food-group goods then: on the T1 walkthrough the Farm's vegetables stop, the Lodge's herbs go on). A hand's maker is the one whose goods hold the fewest weeks of draw, a good the coming winter stops counting the winter's weeks fewer once the forecast names it (`forecastWeeks` 4: from week 5). The opening holds each good's lowest point of this ledger (R24, R25). Winter is no cost in the table: a share of the year moves into the stock ahead of it; the Market's winter food (×2, at the T1 markup ×1.5: 30 gold a vegetable) is a gap filler, never planned (R47).
- Designer: "add calendar system where food production may be halted at certain weeks. the goal is like in rimworld, its to jumpstart the early game." (D-0426; "stockpiling and the Market's dearer winter food are the answers", its decision); principle 5 ("if benching found it not playalbe, the fix is to go back to MATHING and REPRODUCE it in the mathing process").
- **Reads:** the T1 rows by week (the weekly ledger; the winter block).
- **Check:** `R104` (a winter falls in T1; no halted good is made in a winter week; from the written opening no good goes under 0 through it).
- **Status:** holds (D-1128). Reproduced: D-1126's seed 7 emptied in its first winter with about 100 gold against Food at ×2. The paper had no calendar; with it, the old opening's company (3.16 vegetables, the hands by this week's stock alone) runs about 3.7 vegetables short by week 11, about 112 gold at the winter stall against the 47-51 gold the walkthrough holds then: it cannot buy its winter, it can only stock it. Stocking on the forecast (weeks 5-8, a hand on the Farm), the company holds 8.5 vegetables at week 8 and 2.1 after the winter (the second winter, at Lv 6: 18.3 → 9.9); the dips that moves into water and wood the opening holds (R26). Without the forecast stocking the opening would need 17.5 vegetables. So the paper holds with a stocking player: seed 7's empty winter is the auto-player's habit (no autumn stocking), not a number. D-1139: on the goods rework the first winter (weeks 9-11) takes the Plains company's vegetables from 8.8 to 2.0 and the second from 13.8 to 5.9; the opening's vegetables 7.15 (its lowest, 7.14, on a Waterside base, the Work Yard up and the Hunter's Lodge down: the hands' choice by weeks of stock moves with the biome). Re-derived 2026-12-10: the opening's vegetables 10.94 (4.15 WP, its lowest on a Savanna base, the Work Yard down).

**R105. The base's biome is ±10% on two gatherers' goods; the table's WP and its budget are unchanged, and the opening holds every biome.** The multiplier (`P.worldMap` 0.1 / 0.1, D-1125) is on the goods a tile makes, never on the work: a producer's WP is what the table counts (R1, R80). Over the cells a base can settle on (276), the Farm is ×0.9 on 42% and ×1.1 on 12% (mean ×0.970), the Work Yard ×1.016, the Hunter's Lodge, the Pasture and the Mine ×1.004-1.005: over T1's makers the goods per WP net about 0. A base's biome is random, so the opening holds each good's lowest point over every land biome (the winter block): a Farm-down base needs up to 4.11 WP of vegetables against 4.00 on Plains.
- Designer: "forest can add +10% to hunting grounds but -10% to mines. Plains +10% to farms but -10% to hunting grounds, etc." (D-1103 point 451; Plains got no effect in the page's table, point 464).
- **Reads:** the T1 weekly ledger by biome.
- **Check:** `R105` (the biome is the designer's ±10%; the written opening holds each good's lowest point on every biome).
- **Status:** holds (D-1128). D-1139: a hand's maker is chosen by what the hand makes there, the biome in (a sensible player sees the yield): a Hunter's-Lodge-down base ran herbs 0.08 short with no opening herbs (R25) while the choice read the work at face value. The lowest points by biome (re-derived 2026-12-10, from no stock, WP): vegetables 3.85-4.15, water 4.38-5.35, wood 5.83-7.47 (under R26's floor, 10 WP), clay, stone and hides 0 (R25); the opening holds the highest, 10.94 vegetables, 14.11 water, 26.38 wood (D-1139: vegetables 4.54-7.14, water 6.62-8.40, wood 6.46-9.13, clay 2.59-2.91, with the written clay 3.05).

**R118. The opening simulation: T1 is written week by week from the engine's rules, and it sets the opening.** A sensible player's plan (`tools/balance/opening.mjs`, Claude's): the three starters as the engine deals them (the founder's 4★ battle skill and Leadership, Lore 2★ to the Librarian, Cooking 1½★ and, in 75% of starts, a battle skill to the third); whole people, each merc's Job skill growing by the engine's XP (its own level's bar over the key table's weeks there, faster under its level cap by R120, banked to one bar past Morale's support, cut past the star cap: the common skills cap at Lv 5); the purchases at the tree's rate, the need buildings and the Inn ahead of it, each research and node gated on the Prestige free at the last End week (none in week 1); the Librarian always, the Garden staffed once Prestige binds; the founder (the Leadership merc) on the Inn in a week the company is under the next level's manpower row (no quest that week), a recruit a staffed week, the ladder's recruit prizes, every recruit at Lv 1 (R68), a specific skill from the recruit whose expected count reaches one half (16% a recruit: Survival with the 4th, Tailoring with the 5th); the squad's week as the table counts it (R1: its 1x part as goods, the surplus as gold); the reward check at the engine's odds (3 easy cards; the squad's battle skill on 1 in 9 locations' gold curios); tiles, rooms, wages and the stock's and gold's decay as the engine charges them; the calendar's winters and the biomes (R104, R105).
- Designer: "yes. paper only. no played run, instead, you should have a "simulation" of what the first few weeks look like. for example, week 1 build library and staff library with work yard, week 2 build inn, week 3 hire and xxx, etc" (D-1103 point 612); "again didnt i tell u already to handle squad week as progress, player can manually convert gold to goods via market?" (point 614). The goal it is checked against, the designer (D-1103 point 652, D-1158): "its fine. the main goal ISNT the number of weeks requirement, but rather, that there should be PROGRESS each week but you never feels like you have too much rss".
- **Reads:** the T1 rows, the written thresholds and rungs, the engine's start, XP, Prestige, ladder and stall rules (E-0414's rule sheets).
- **Check:** `R118` (in use never over held but on grace); a week with no progress (no purchase, no skill level) is shown in the simulation block, not checked (D-1103 point 653, the designer: "dont bother simulation then as long as the paper one works."); `R24` and `R104` on its ledger. The piles (each good's and the gold's largest stock over T1 in weeks of use) are shown in the simulation block, not checked: no rule sizes "too much" yet (section 6 point 35). The old check (Lv 7 within 2 weeks of the table's T2 week) is retired: T1's length is not the goal (point 652).
- **Status:** holds (re-derived 2026-12-10; point 653: the progress weeks are shown, not checked). 9 of the 34 T1 weeks show no progress (weeks 18, 19, 26 and 28-33: no purchase and no skill level). With D-1158 (R120) Morale is the T1 clock: the leading merc reaches Lv 2 / 3 / 4 / 5 / 6 / 7 at weeks 2 / 2 / 3 / 12 / 20 / 34 (the table 1 / 3 / 7 / 20.9 / 34.7 / 48.6), which stands (point 652). Rung 0 (◆24, a recruit) pays at week 4; the limit reaches 10 at week 8 (rung 4, ◆47: +1 a rung, D-1103 point 1052); the company is 7 at week 8, 8 at week 14 and 10 at week 22, when it buys its third hold slot (12 beds, R121); no grace week is spent. The largest stocks over T1, in weeks of use: vegetables 6.2 (week 32), water 4.4 (week 34), wood 6.4 (week 3); gold 29.1 weeks of T1's mean spend (39 gold a week) at week 34. The paper's opening is 430 gold and R24's stock (was 790 gold on the paper, D-1161). The written `start.*` keys are the designer's since D-1103 point 1277 (`start.gold` 200; the stock 35 vegetables, 25 water, 30 wood, 10 clay): the paper no longer writes them, so no apply lists them.

**R119. The Prestige grace pool (the designer's): a week the company is short of Prestige (in use over held, or the held under a paid manpower rung) spends one grace week, and that week nothing dims and no manpower falls; the pool holds 3 weeks, starts full and regains one every 12 weeks.**
- Designer: "ok i think the key thing is manpower. pls fix so not having enough prestige causing manpower issues have a grace period. the grace period is 3 weeks, and 1 week of grace period is refilled every 12 weeks to prevent abuse." and "actually its for prestige overall, not just pretigse -> manpower" (D-1103 point 612).
- **Reads:** `P.prestige.grace` { weeks: 3, refillWeeks: 12 } (the designer's numbers, not derived); the simulation's held and in use.
- **Check:** `R119` (the written pool is the designer's 3 and 12); the engine's `test/prestige-grace.test.ts`.
- **Status:** built (D-1144): `base/week.ts recountPrestige` spends it once a resolved week (previews never), both UIs show "grace n/3" and warn ("Prestige short: grace 2 of 3 weeks left"). On the simulation no week is short (R40's gate), so the pool is the player's cushion, not a planned cost.

**R120. Skill XP is faster far under the skill's level cap (the designer's).** A Job's and a quest's skill XP are read at the skill's own level (its bar over the key table's weeks there, `organicXp`), and each level they fill goes at x1 while the skill's level cap (the lower of what Morale supports and its star's soft cap, D-0298) is at most one level up, x (1 + (h - 1)) at h levels under it, at most x3: x2 two levels under, x3 from three (`P.roster.xpHeadroom` { perLevel: 1, max: 3 }: the designer's, D-1103 point 1013; was 0.5 and x2.5, Claude's); a lesson keeps its own rate (`P.training.xpPerWp` a point of its Trainer's work).
- Designer: "if the morale is high and their level cap is FAR from their current level, Xp gain should be faster." / "(the boos should be disabled ofc if they already hit their level soft cap)" / "there is the "expected week on that level" right? that should ONLy be true if the morale cap is like only 1 away. for example, say my merc is level 4, morale caps it at level 5. and requires 4 weeks. then yes 1/4 xp per week. but if my merc is level 3, morale caps at 5, the 3->4 should be faster." / "we still want training grounds etc to be useful, so dont overdo it, but we want low lever skills to level up fast" / "also i said morale cap, should have been skill elve cap (the minimum b/w morale cap and soft cap)" (D-1103 point 644, D-1158).
- **Reads:** the key table's weeks a level (`P.roster.levelWeeks`) and the skill XP table; the simulation's XP (R118).
- **Check:** `R120` (a week of work at x3 is at most a week of a lesson by a Trainer one level up at every level: Lv 1 15 against 15 XP (a tie, the designer's x3), Lv 2 10.6 against 20.5, Lv 3 5.3 against 26.3, from Lv 4 a fifth or less); the engine's `test/xp-headroom.test.ts`.
- **Status:** built (D-1158). On the simulation T2 opens at week 34 against the table's 48.6 (re-derived 2026-12-10, R118's status; at D-1158 it shortened T1 by 7 weeks, week 31 against 38); the table's weeks are kept, so Lv 3-7 come early on paper.

### 3.4 Morale and items

**R30. The T1 item X1 = the Lv 3 row's Morale goods a merc ÷ the basic needs drawn there (4), with the squad's WP in: about 0.38 WP.**
- Designer: "you can do the level 3 anchor, i think its fine." (D-1052); "(1) why does gold become morale? but yes generally through market with markup, but i thought the main way isnt by converting gold. its by NOT doing quest for that week and assigning the quest doers to production buidigns? gold and quests are mainly for PROGRESS." (D-1100 point 10). The formula is D-1053's derivation (X1 over the needs drawn at Lv 3, with the squad in).
- **Reads:** the Lv 3 row, the T1 middle: X1 × 4 × manpower = manpower × merc WP − Prestige − decay.
- **Check:** `R30` (X1 = (the Lv 3 row's Morale goods with the squad in − decay's Morale half) / manpower / 4).
- **Status:** holds (E-0383): X1 0.379 WP (was 0.199; 0.405 before D-1101 point 5's smoothed Prestige staff). D-1139: unchanged on the goods rework: the basic needs (a ration each) are still five of the seven needs (data `BASIC_NEEDS`, read from the content; Entertainment and Quarters have no ration), four drawn at Lv 3.

**R31. An item at spending level t draws X_t = X1 × P(mid_t) / P(mid_1);** a higher-tier item never draws less than a lower one.
- Designer: none beyond R15 and R30; the formula is D-1048's derivation.
- **Reads:** Lv 3 / 9 / 14 / 19.
- **Check:** `R31`.
- **Status:** holds (D-1101 point 5): 0.379 / 1.239 / 2.664 / 5.513 WP.

**R32. Consumption rises only with what the player turns on;** an item draws its spending level's whole size, and [+] raises any item, on every building, as far as its need's servings allow (R123: a tier later).
- Designer: "(2) thrall items -- what do you mean [+] does nothing???? shouldnt the formula is exactly the asme with mercs??? in fact, the [+] is UNIVERSAL isnt it for ALL buildings??????????" (D-1069).
- **Reads:** the Morale block.
- **Check:** `R32` (`morale.levelWp` as written = the item sizes).
- **Status:** holds.

**R33. Tiered-up goods share the upper tier's budget,** each WP counted once.
- Designer: "remember goods can be "tiered up" yea? so they should be balanced together for the upper tiers. ... it should also COUNT the T1 goods because they can be "tiered up" to T2. and make sure not to double count." (2026-11-18).
- **Reads:** the Morale block's options (a tier's items + the lower goods + its rooms); since R123 a lower good is raised at most to the size one tier below, so a tier's full set is its own items at X_t and every lower one at X_t−1 (T2 27.44, T3 86.74, T4 235.45 WP a merc, re-derived 2026-12-09; was 26.2 / 82.8 / 224.6).
- **Check:** `R33` (a tier's goods options = every lower tier's own once + its own).
- **Status:** holds (R123's full set, E-0447's audit).

**R34. The Morale to reach a level = the greatest convex minorant of 10 × what a merc on the row below gets on the walkthrough, less the leeway,** floored, its steps never shrinking. The leeway is one everyday moodlet's Morale at the row below (Beside a rival, a fixed 1 Morale at every level, D-1103 point 516; R109), at most 2 (`LEEWAY_MAX`, the designer's "1-2"), read on the hull without it: 1 Morale for every level-up (Lv 2-21).
- Designer: "lv 1 morale couldnt be met they should have made level 1 morale met by just building mess hall for example? like adjust the morale threshold??" (2026-11-19); "60 -> 70 -> 90 would be much beter because the graph isnt snaky, just convex (convex is fine)." (D-1057); on the moodlets' floor: "5) its fine. if neede you can give 1-2 morale leeways to the leveling requirements." (D-1103 point 504); "rival should cost fixed moral at 1 i think" (point 516).
- **Reads:** every row below the level; `P.moodlets` (the rival's fixed Morale, `kinds.rival.morale`).
- **Check:** `R34` (what a merc gets reads the row's Morale goods; the hull's three checks; on the written table the walkthrough's merc with one everyday moodlet against it, up to 2 of it, still reaches each level).
- **Status:** holds (re-derived 2026-12-10): `morale.forLevel` [0, 0, 0, 3, 6, 9, 13, 17, 26, 35, 44, 53, 62, 72, 83, 94, 105, 117, 133, 149, 166, 184] (was [..., 94, 106, 118, 135, 153, 171, 190] from Lv 16, D-1103 point 983: Lv 16-21 now ask 1 to 6 less, as their rows' Morale goods a merc came out smaller on the re-derived paper). The leeway is 1 Morale at every level (the rival's fixed 1, point 516; the cap of 2 does not bind). The T1 walkthrough turns on five goods (R36), one need building a level, so its merc gets 1.9 / 5.7 / 9.5 / 13.3 / 19.0 / 19.0 Morale at Lv 1-6 and each T1 level asks one more T1 item. With no moodlet the walkthrough's merc clears its next level by 1.90 / 2.69 / 3.48 / 4.27 / 5.96 / 1.96 at Lv 2-7, 23.25 / 6.92 / 5.39 / 3.70 at Lv 8-11, 2.26 / 1.39 / 1.93 / 1.63 / 1.69 at Lv 12-16 and 1.12 / 1.12 / 1.57 / 1.43 / 1.06 at Lv 17-21, so **one rival along holds no level-up at any level**; two Morale against it would hold Lv 2, 7 and 13-21 (margins under 2). Lv 2 asks 0: a merc's −1.9 before the Mess Hall (Clothing unmet, R103) still holds it at Lv 1, so the Mess Hall stays Lv 2's gate. `morale.roomRelicPerPoint` 1.75 (5% of Lv 16's Morale, misc block).

**R35. No row falls behind the one before it:** the progress a week, the quest surplus and the Morale a merc only rise.
- Designer: "actually it DECREASES from 6 -> 7???" (D-1058).
- **Reads:** consecutive rows.
- **Check:** `R35` (the progress and the quest surplus never fall) and `R34` (the Morale a merc).
- **Status:** holds (re-derived 2026-12-10): nothing is flat, Lv 20 to 21 included (progress 265.3 → 300.0 WP; was flat there, the cap).

**R36. Target completeness is a rough guideline, not an input:** the walkthrough sets each level's Morale (what a merc has turned on), and the share of a tier's Morale things that implies is shown by tier as a guideline (the morale block); it should come out about the same as the designer's %.
- Designer: "i told you earlier right we have this number the "target completeness", for each tier. This is the "how much of maximum if we do all the previous tier morale stuffs we need to complete to advance to next tier"." (2026-11-18); "target completeness: i mean its should e the same right? there is a % on each levela s a ROUGH GUIDELINE?" (D-1100 point 20).
- **Reads:** the tier peaks: a merc's Morale goods there over the tier's full set (R33, R123: own items at X_t, lower ones at X_t−1): 71 / 20 / 11 / 7% at T1-T4 (re-derived 2026-12-09).
- **Check:** the completeness itself none (a guideline, shown in the morale block); the seventh need's counts `R36` (below).
- **The seventh need, Quarters** (D-1103 point 607): the designer, verbatim: "so for example, with the seventh need, prior to it we need 5/6 of the T1 goods to advance to T2 i think? with 7 we still want to require 5/7 instead for starters, but for T2 -> T3 youll have to see if its better to +1 or just keep same as b4." So at T1 a merc still turns on 5 goods to reach T2, now 5 of 7 (71%; was 5 of 6, 83%); from T2 on, the goods pass decides on paper whether the count is one more or the same, with the Core Balancing Table holding (point 606).
- **The counts, settled on paper (D-1139):** at T1 the walkthrough serves the five basic needs (`WALK_ORDER`: Food, Drink, Medicine, Hygiene, Clothing, one need building a level), so the Lv 7 threshold (17) asks 5 T1 goods of the 7 (four give 15.2); Entertainment's smokeleaf and Quarters' hides are the two a merc may leave (any five reach it). **From T2 on the count is the same as before, not one more:** a tier's count is the row's Morale goods a merc over its item size X_t (R31), and neither moves with the seventh need (the table holds, point 606): at the T2 peak a merc's 5.59 WP of goods is its five T1 basics (1.90 WP) and 3.0 T2 items on (the T2 walkthrough), as it was with six needs. One more would need a smaller X_t, a size rule of its own that no formula gives (principle 2), or more Morale WP a merc, which the table does not have. The seventh need's options lower the completeness instead (the guideline: T2 20%, T3 11%, T4 7%, re-derived 2026-12-10), so a merc has more ways to the same Morale. Quarters' per-merc picks (point 540; one a tier at T2-T4 since point 982, was two) are optional extras outside the options, so every threshold is reached without them.
- **Since R123 (D-1103 point 974):** a merc keeps what it drew at the tier before's peak at those sizes, so a tier's own items on are (the row's goods a merc − the tier before's peak's) ÷ X_t: 2.98 / 1.48 / 1.14 at the T2 / T3 / T4 peaks (2.46 / 0.99 / 0.77 at the middles, re-derived 2026-12-10; the T2 walkthrough was already this, the T1 basics at X1).
- **Check:** `R36` (the T1 items the Lv 7 threshold asks are 5 of the 7 T1 options; Quarters' items are its fixed goods, 1 at T1 and 2 at each of T2-T4 (hides; furniture and candles; cushions and books; luxury furniture and armour, D-1103 points 982, 983), none from the picks' pools, so no pick enters the options).
- **Status:** holds (D-1139).

**R37. Thralls are pegged to mercs, and a thrall's upkeep share is derived from company parity:** one master to four thralls at equal levels, a thrall works by the merc's formula, and its upkeep T = z × (a merc's Morale goods + its share of the staff service + its wage). The share z is derived, never set: the share at which a thrall company (the squad and the masters, (m − squad) / (1 + k h), are mercs; every other place a thrall's, the Morale and Prestige places too; the Guild Hall left out) leaves what a merc company leaves on the same row, counting the masters' Torture Chamber toggle goods (base × tog a master) and the Prestige and Dormitory toggles' goods and the decay as the row has them: z = [supply − mercs U + W − dM − pGoods − dGoods − the masters' toggle goods − mercs w + m w] / [N (U + w)], read at Lv 11 / 16 / 21 (principle 12, the rows thralls live on), the lowest, rounded down to the hundredth (D-1103 point 1337; was the tenth), so a thrall company comes out very slightly ahead. The Morale staff's service W splits by weight, a merc 1 and a thrall z: a merc gets W / (mercs + z thralls), a thrall z W / (…) as Terror; all of W is given out, so the split never changes the company's total. A thrall's dread goods are T less its share in the thrall company (the least a thrall gets).
- Designer: "make entertainer provide BOTH MORALE AND TERROR" (D-1067); on the service, "a merc counts as (1), a thrall counts as (3/4). so say you have 2 mercs 2 thralls, then a 100 wp entertainer effect on a merc is: 1 / (2 + 2 * 3/4), while effect on thrall is (3/4) / (2 + 2 * 3/4), yea?"; then "so now say that this number "3/4" should instead be DERIVED from this mathing, not fixed. if the facts change (eg we change thrallmaster to support 3 instead of 4) this should be re-derived. 0.7 is fine i think, make thralls very slightly better yea?" and "just make sure the mathing is correct, like taking care the torture chamber toggles etc" (D-1103 point 1269; replaces D-1060's fixed ¾, whose 4/3 consequence, D-1061, left out the masters' toggle goods and how the service spreads); on the leeway (point 1337: at 0.7 a thrall company sat 1.2-1.5 mercs of WP over a merc company on every difficulty, 6.0 at Lv 21 on Normal against the mercs' 3.5): "ok restore is to 0.75" (the hundredth gives it: Lv 16's parity 0.754).
- **Reads:** every row; the morale and thralls blocks; `morale.thrallWeight` (the engine's weight, `base/wp.ts servicePoints`).
- **Check:** `R37` (U = the merc's Morale goods with the squad in + its staff service; 1 master : 4 thralls; z the lowest parity at Lv 11 / 16 / 21 rounded down to the hundredth, at or under each; the engine's `morale.thrallWeight` = z; a master handles 4 thralls in the engine with the Chamber's toggles on).
- **Status:** holds (D-1103 point 1337, re-derived 2026-12-10): parity 0.783 / 0.754 / 0.765, so z = 0.75 at the hundredth (was 0.7 at the tenth, point 1269): `morale.dreadLevelWp` 0.202 / 0.661 / 1.42 / 2.938 (was 0.189 / 0.617 / 1.325 / 2.742), `morale.terrorForLevel` up 7-8% (Lv 21 141, was 131), the cell relic's Terror a point 1.35 (was 1.27). A thrall company now leaves 1.0-1.3 mercs of WP over a merc company on Hard at Lv 11-21 (was 1.9-2.4) and 5.2 at Lv 21 on Normal (was 6.0; the leeway block).

**R38. The dread items use the mercs' formula:** Y1 = a thrall's dread goods at the Lv 3 row ÷ the T1 dread items drawn there; Y_t = Y1 × P(mid_t) / P(mid_1).
- Designer: "shouldnt the formula is exactly the asme with mercs???" (D-1069).
- **Reads:** Lv 3 / 9 / 14 / 19.
- **Check:** `R38` (the mercs' formula; Terror's hull).
- **Status:** holds from T2 (re-derived 2026-12-09): the room check reads from T2, the designer on T1's few thralls: "eh its fine, T1 usually thrall is very few / non existant" (D-1103 point 1276); late in T1 a thrall's 1.40 WP of dread goods outgrow T1's items (1.13), accepted.

**R39. A thrall's Defiance = the row's Merc WP at its earned level; Control = 4 × its masters' WP at the Torture Chamber's Effectiveness,** a building like any other.
- Designer: "yes defiance should read its earned level." (D-1063); "torture chamber toggle SHOULD BEHAVE EXACTLY LIKE OTHERS: ITS EFFECTIVENESS. at the GUIDE TABLE's standard level + effectiveness it should handle 4 thralls????" (D-1069).
- **Reads:** every row.
- **Check:** `R39` (Defiance = the row's Merc WP in the engine; `captives.controlPerWp` 4).
- **Status:** holds.

**R109. Moodlets are Morale outside the table:** a point is 1% of the Morale to reach the merc's level (`P.morale.forLevel`), rounded, at least 1 (D-1123), and Beside a rival is a fixed 1 Morale at every level (D-1103 point 516, `kinds.rival.morale`); they draw no WP, so production and consumption are untouched, and the thresholds stay the walkthrough's less the leeway (R34: a merc with no ties reaches every level, and with one rival along every level). In steady state a merc carries about +1 to +2½ points on average (With a friend +2 on a quest or at a building together, about 1 friend a merc at the page's 4-6 friendships in 10, along most weeks; Beside a rival a fixed −1 Morale, about 0.3 rivals a merc, so −0.3 Morale on average at every level; a couple's My love about +5 for the 2 in 10 coupled; Got married +20 over 24 weeks, about 250 point-weeks a wedding, and its mirror Divorced), so 1-2½% of the level's Morale, positive-leaning: inside the trait band (a trait point is 5% of the next level's Morale; the walkthrough shows the gloomy merc) and never counted. A heartbreak (−15, 12 weeks) holds a merc about a level while it lasts, as designed (D-1103 point 445).
- Designer: "the mood penatly should be slight btw so its not "annoying" to micromanage. the moodlet penalty is mostly just flavor." (D-1103 point 442); "Say at level 10 the morale is expected at 50. each "point" of morale penalty/bonus is a PERCENTAGE of this. so for example, 1 point is 0.01 * 50 = 0.5, rounded to 1. etc." (point 444); on the floor at T1: "5) its fine. if neede you can give 1-2 morale leeways to the leveling requirements." (point 504); "rival should cost fixed moral at 1 i think" (point 516).
- **Reads:** `P.morale.forLevel`; `P.moodlets.kinds.rival.morale`; the walkthrough's margins (R34).
- **Check:** none for the moodlets themselves (outside the table, like a room relic's Morale); the leeway is R34's.
- **Status:** holds (D-1132, D-1133). The "at least 1" floor stays (point 504): below Lv 8 a friend's +2 points is +1 Morale, 6-100% of a T1 level's Morale. The rival is a fixed 1 Morale (point 516: it was −2 points, 1 Morale to Lv 14, 2 at Lv 15-18, 3 at Lv 19-21), and the thresholds carry its 1 Morale of leeway at every level (R34), so a rival along holds no level-up at any level; a friend along still carries a gloomy merc, and a second Morale against it or a bigger moodlet still bites (a heartbreak, Raided). The friend's +2 points stay points (point 516 names the rival only): +2 Morale from Lv 14, +3 from Lv 18 and +4 at Lv 21, so at T3-T4 a friend along weighs 2-4 times a rival.

**R123. A need's (and a dread's) goods are raised a tier later: to level 2 at T3, to level 3 at T4; level 4 is a T5 upgrade, outside the table.** The Second and Fine servings (`special:portions2`, `3`) of every need building and of the dread buildings (Thrall Mess, Discipline Yard, Captive Yard) open a tier after their level; the Lavish servings (level 4) sit in the building's T5 slot (priced at T4.5 like the T5 upgrade, behind the building's own T5 blueprint, which no faction gives a need building yet, FT-072; D-1103 point 981), like the T5 upgrade (R108) no purchase of the table. At tier t a merc's lower goods draw at most level t − 1 and the tier's own items level t. **The item sizes do not move** (Claude's reading of the designer's "readjust", D-1103 point 977, to confirm, section 6 point 47; R30 and R31 never read the raise): the walkthrough keeps what a merc drew at the tier before's peak at its own sizes and adds own-tier items, 2.46 / 0.99 / 0.77 a merc at the T2 / T3 / T4 middle rows (R36), so the Morale share of every row, the points and the thresholds stay; the worker places spread the goods by that mix (R10). Keeping every lower good and raising it all would draw 9.89 WP a merc at Lv 14 (the basics and the T2 peak's items at X2) against the row's 8.22, so a raise is the player's choice, not the walkthrough's plan. The dread items' full set follows the same rule (R38's room).
- Designer: "Do remember that we have a "increase consumption" toggle for lower goods right? so the wood consumption is increased. BTW, after playtesting, this "increased consumption" toggle is too OP, can you re-balance so this toggle is unlocked on tier higher? for example, the "increase wood consumption to tier 2" value toggle is unlocked at T3, and similarly the "increase to tier 3 amount" is at T4. at T4, you can also buy the increase to t4 amount, but thats locked behind blueprints (put them inside factions like the T5 unlocker blueprints for now). by re-balance, i mean to go back to the core balancing table, see how many % of wp goes to morale each week, and readjust with the notion that on Tier 3 for eample, player have access to all the tier 2 and lower morale needs at Tier 2 wp, and the Tier 3 needs at tier 3 wp. this is because the toggle is otherwise too OP: player can just keep making MORE of the base items without making the newer, harder items." (D-1103 point 974).
- Designer (point 981): "i like the previous compromise of upgrade that allows consumption of goods to be increased to be unlockable only on tier T(X+1). so previously i said that the T4 is unlockable at T4 too right with blueprint? ditch that idea, make it a T5 unlockable (for when we do T5 later, which is a todo for release or after)".
- **Reads:** the engine's tree (the servings' node tiers); the Morale block.
- **Check:** `R123` (the Second and Fine servings sit at T3 and T4, as the engine's tree reads them; the Lavish servings in the T5 slot (T4.5) and among no purchases).
- **Status:** holds (D-1103 points 977, 981). The other reading of "readjust" (the same number of new items each tier) would give sizes 0.379 / 1.239 / 1.358 / 2.357 WP (E-0447 round 2).

**R124. The designer's law: the Morale WP a merc needs is each row's, whatever the goods and their units.** The item sizes come from the rows alone (R30, R31) and every need and dread item draws its size in WP whatever its good's unit (the units it draws × the unit = its size), so no recipe, unit or yield moves the Morale share of a row.
- Designer: "the LAW part is that (1) morale should still take the same amt of WP to fulfill, (2) we want roughly even workers at the production buildings at T4" (D-1103 point 980).
- **Reads:** `morale.levelWp`, `morale.dreadLevelWp`; the goods block.
- **Check:** `R124` (X_t is the law's, `LAW1_LEVEL_WP` 0.379 / 1.239 / 2.664 / 5.513 as HEAD derived them when the law was given, and comes from the rows alone; every item's good × the units it draws = its size; a row's Morale WP moves only by the Dormitory toggles' share).
- **Status:** holds (D-1103 points 980, 983): `morale.levelWp` 0.379 / 1.239 / 2.664 / 5.513, unchanged by the goods pass, and the Morale WP a merc unchanged at every row (Lv 21 20.32, re-derived 2026-12-10; was 21.10): point 982's Dormitory toggles became Quarters need items (point 983), so no row's Morale moves.

**R125. The designer's law: the production buildings need roughly even workers at T4.** At the Lv 21 row, with every toggle on (the production buildings' own and those of the Prestige buildings a merc company staffs, R10's places), each production building's places sit inside `LAW2_BAND`: 0.6-1.45 workers, the Tailor 1.6-2.4 (two, point 976), the Scriptorium 0.35-1.45 (its 0.4 accepted, point 977). The band is Claude's (section 6).
- Designer: (point 980, R124's words) "(2) we want roughly even workers at the production buildings at T4".
- **Reads:** R10's places at Lv 21; `LAW2_BAND`.
- **Check:** `R125` (every production building inside its band).
- **Status:** holds (re-derived 2026-12-09), with jewelry made at the Atelier (D-1103 point 982: the designer's "you can move jewelry to atelier if it makes the WP more balanced") and the production buildings' own toggles in (E-0447's second audit): at Lv 21 the Tailor 1.97, the Alchemy Lab 1.40, the Smithy 1.30, the Pasture 1.25, the Work Yard 1.21, the Mine 1.14, the Atelier 1.13, the Kitchen 1.09, the Workshop 1.07, the Apothecary 1.06, the Farm 1.04, the Brewery 1.03, the Mage Tower 0.90, the Shrine 0.84, the Hunter's Lodge 0.80, the Scriptorium 0.78 (18 in all, the producers + squad). Was the Tailor 2.06 and the rest 0.48-1.38 (D-1103 point 983). The Dormitory's Quarters items (candles, books, armour) are need items (point 983), so their goods sit in the Morale goods, not a toggle draw.

### 3.5 Prestige

**R40. The Prestige a purchase holds = the tier peaks' Prestige ÷ the purchases bought in the tier.**
- Designer: "for determining prestige cost, yea use the level 6, 11, 16, and 21 prestiges." / "and divide into the buildings etc." (2026-11-18).
- Designer: "the rule is we use 1, 6, 11, 16, 21 to guide first, THEN smooth it over all the other levels. this is because theyre the "jump" levels" (D-1100 point 16).
- **Reads:** Lv 6 / 11 / 16 / 21, smoothed over the levels between.
- **Check:** `R40`: a tier's hold = the Prestige held at its peak's end, less what the lower tiers' purchases hold, over the holding purchases it buys; a tier never holds less than the one below; on the walkthrough a holding purchase is bought once the Prestige held covers it (the engine's gate), in use never over held, and at each peak at most one purchase still waits.
- **Status:** holds, one flag left (2026-12-09, D-1103 point 1310, the designer: "it feels 1 is too low for T1. 8 and 20 feels about right", then "yes." to 2 / 7 / 20 / 45): a T1 purchase holds at least 2 (its raw 1.95 had rounded down to 1, half its share); T2 re-derives to 7 (raw 7.17 re-derived 2026-12-10, 7.30 at point 1310: T1 now holds more of the Prestige held at its peak), T3 and T4 stay 20 and 45. Re-derived 2026-12-10: 73 / 76 / 86 / 65 of T1-T4's 120 / 170 / 198 / 144 purchases hold Prestige; mid-tier the walkthrough waits on Prestige for at most 25.9 T2 (Lv 8), 20.6 T3 and 10.7 T4 purchases' worth. The paper's opening walkthrough gated its tree buys on 1 Prestige free, right only while T1 held 1; it now gates on the purchase's own hold. The flag: at T1's peak 3 Prestige (1.5 T1 purchases) still wait, over R40's one; it is the designer's target, under a week of T2's Prestige. Before that (re-derived 2026-12-09 again, D-1103 points 1289 and 1294: a Prestige building's research, upgrades and gold levels hold none, the designer: "prestige buildings should not cost prestige to build/upgrade, otherwise they can lock you in a death spiral"; the Market's fourteen stall upgrades are gone, "market has no upgrades except for direct tier upgrades" / "this also reshuffles some prestige, so do rebalance it"): **1 / 8 / 20 / 45** Prestige by tier, written to the game (`prestige.purchase`, and the gold levels' ◆ 45 + 23 a level), the other 15 keys the re-derivation moved left for the next full pass (a feature pass writes only its own keys). Before them, 1 / 5 / 15 / 33 (points 1267-1268), was 1 / 3 / 9 / 21 in the game (E-0383's 2 / 3 / 10 / 23): the people buildings' purchases hold none (92 / 102 / 120 / 89 of 122 / 174 / 202 / 148 purchases hold, after point 1273's fixes), so each holding one holds more of the same Prestige; the Armory's and the Port's purchases join. Mid-tier the walkthrough then waited on Prestige: at most 15.8 T2, 15.9 T3 and 6.5 T4 purchases' worth, and at each peak at most one. The Prestige staff are smoothed linearly between the jump levels (R11). It reads the held at the end of each peak level (the next row's start), Claude's choice (D-1102 point 12, the designer: "up to u"): a tier's purchases are bought through its peak, so the held at its end covers them. D-1139 (the goods rework): 1 / 3 / 9 / 21 (raw 1.58 / 3.29 / 9.66 / 21.92): T1's purchases nearly double (98, was about 50: every production building opens at T1 now, D-1103 point 526, their research, Build, T1 yields and T2 steps), so the Prestige held at the T1 peak (74) spreads over more of them; T2-T4 hold a little less as their purchases grew too (214 / 210 / 157). The Market's 14 stall upgrades (D-1138's "12 today" was written before the goods port) are purchases like any node of their tier, holding its Prestige.

**R41. The Prestige ladder is an outside bonus:** its prizes sit outside the progress and the quest budget; a rung lands about every 3 weeks at every level; the manpower the rungs give is the row's manpower at the level reached. **A rung's price is the Prestige held the week it falls due** (the rows' held, linear in weeks between the levels' reach; the Prestige staff smoothed, R11), so prices and pacing are both even. **The limit follows the held (D-1076):** a rung's manpower counts only while the Prestige held, read with everyone home, reaches it; its prize stays paid. On the table the held never falls (the Prestige staff smoothed, R11), so the limit at a level's reach is the rungs paid by then.
- Designer: "nah prestige ladder shouldb e outside bonus. just scale it so the player keeps getting rewarded every few weeks." (2026-11-18); "manpower limit falls when prestige falls: should be yes." (D-1076, D-1103 point 609; held with everyone home, Claude's option 1); "the 20 -> 50 prestige gap is very noticable in the ladder, why?" / "there are some really weird ones too like 19 20 23 50 51???" (D-1101 point 1); "option 1 is fine." (D-1101 point 5).
- **Reads:** the rows' Prestige held and manpower; `RUNG_WEEKS`.
- **Check:** `R41` (a level without its row's manpower when reached; a rung not above the one before, a +1 twin; a rung paying under RUNG_WEEKS − 1 or over RUNG_WEEKS + 1 weeks after the one before; D-1076: a row's Prestige held under the row before's, which would drop the limit).
- **Status:** holds (re-derived 2026-12-10, D-1103 point 1334: the paper re-applied after point 1310's T1 hold of 2): 151 rungs, one every 3 weeks (rung 149 at week 450; Lv 21 is reached at week 452); the prices 24, 34, 40, 43, 47, 50 ... 67 (rung 9), 103 (14), 153 (19), 293 (29), 526 (39), 988 (59), 1,717 (79), 2,655 (99), 4,883 (150). Every rung adds at most 1 manpower (D-1103 point 1052: "all should give +1, if it used to give +2, just space it out instead"; `spaceManpower`): rungs 0-4 add 1 each, so the limit is 10 at rung 4 (◆47, week 15), then the row + 1 and 36 at the end (R77). Was 318 rungs on the longer game (D-1139; rung 1 then +3 manpower, D-1161). Replaces D-1053's T1 step a level (+1 twins 19, 20 / 50, 51) and D-1101 point 1's line over the jump levels alone (a rung every 1.4 to 6 weeks from T2). In play the Prestige held jumps when a Prestige staff is added (whole mercs), so a player may pass two rungs in a week there.

### 3.6 Quests and progress

**R42. The quest budget = (mercs × the merc WP at the threat's level + the balanced pack's items ÷ the Arsenal's Effectiveness) × the difficulty's multiplier;** the merc WP's Effectiveness is the row's target, x the War Room's own over the row's tier steps (D-1103 point 1014: `rowPay`; the War Room has no toggles, so on schedule it pays the row's). The balanced pack is one item a merc of the difficulty's squad of 3 (R9): medium three T1, hard two T1 + one T3, nightmare one T1/T2 + one T3 + one T4; easy carries none. The last column is the share of the difficulty's quests winnable with the balanced pack: that share is won for sure, the rest cannot be won; no in-fight luck is budgeted. The multipliers are D-1169's: the designer's 1.75 / 2 / 2.25 / 2.5 × about 1.22, the reward check booked at its 30% pass (`REWARD_CHECK_PASS` 0.3). The one quest table:

| Quest | Multiplier | Balanced pack | Quests winnable with it |
|---|---|---|---|
| Easy | 2.15× | none | ~95% |
| Medium | 2.45× | three T1 (one a merc) | ~80% |
| Hard | 2.75× | two T1 + one T3 | ~70% |
| Nightmare | 3.05× | one T1/T2 + one T3 + one T4 | ~60% (80-90% matched and fully packed) |

- Designer: "shouldnt the item share be part of the calc? for example, say on medium 6. it has a battle item costing 1/4 of the merc wp right? so the calc should be: (2 x 7.2 + 1/4 * 7.2) x 2.5?" / "ok still too high. how about 1.75, 2x, 2.25, and 2.5x?" / "nvm two T1 and one T3 is the way" / "nightmare odds should be fixed is all" (2026-11-18); "war room effectiveness should be change to nicrease the reward budget instead" (D-1019); "pls rebalance the core balancing table so that quests on MEDIUM difficulty is balanced assuming all mercs there are given an item, for hard, two mercs with T1 item and one with T3, for nightmare, one T1, one T3, and one T4. afaik on medium its currently balanced by only having an item on one merc." (D-1104); "medium pack agnet: make hard/nightmare not possible to do with two mercs." / "> paper prices easy at 3 mercs from lv 12 -- fix this" / "easy always 2" / "ok i think you should REMOVE the "upgrade" that unlocks merc third slot. instead, merc third slot is ALWAYS NECESSARY for medium/hard/nightmare quests." / "so third slot is "unlocked" when you pick a medium+ quest" / "anyways just do that." (D-1105); "the "80% odd" is incorrect. it means that 80% of that quests have 100% chance, the other 20% has 0% chance is what it meant. pls fix whatever gave you that wrong impression. so luck thing should not be budgeted." (2026-11-22).
- **Reads:** the threat's row and the difficulty's squad (R9); `QUEST`; the quests block.
- **Check:** `R42` (each difficulty's budget at Lv 3 / 9 / 14 / 19 by the formula, its squad R9's, the pack computed apart; the multipliers and packs are the table's; a packed difficulty's pack is one item a merc of its squad at every level it can be packed).
- **Status:** holds (D-1105; re-derived 2026-12-10): medium at its squad of 3 with three T1 everywhere (D-1104 priced it at 2 mercs and 2 T1 in T2): its budget at Lv 6 36.9 WP (369 gold; D-1105 30.1 / 301, was 20.1 / 201), at Lv 11 84.5 (845; D-1105 68.4 / 684, was 45.6 / 456); its expected surplus 10.5 / 24.2 WP (D-1105 11.2 / 25.2, was 7.5 / 16.8). Easy at 2 from Lv 12: its whole reward at Lv 16 804 gold (D-1105 577, was 865), Lv 21 1,656 (D-1105 1,191, was 1,786). The per-merc flag is gone (`QUEST.medium.pack` [1, 1, 1]). Hard and nightmare unchanged. D-1139: easy's whole reward at Lv 16 was 655 gold (the card at its own level, E-0410's dropped offset).

**R43. A battle item's budget is ⅓ / ⅓ / 1.3 / 4.2 of a merc's WP by tier, its value read at the tier's middle row;** the T3 and T4 shares are raised from 1× and 3× for the Arsenal's discount.
- Designer: "let's make T1 and T2 share at 1/3 of a merc Wp, T3 at 1x merc WP, and T4 and 3x merc WP." / "if it makes quest reward too low you can increase the T3/T4 WP cost multiplier" (2026-11-18).
- **Reads:** Lv 3 / 9 / 14 / 19 (`ITEM_WP`); the items block.
- **Check:** `R43`.
- **Status:** holds.

**R44. One quest a week, the best expected surplus the company can pack for:** easy through T1, medium from T2 (Lv 7), hard from T3, nightmare from T4.
- Designer: "medium is not doable at those levels anyways isnt it?" / "(1) easy through T1." (D-1100 point 26: medium in T1 assumed a battle item the T1 walkthrough never buys); the rest Claude's close of the time design (2026-11-18), the walkthrough's plan (`WALK_MEDIUM` 7, D-1055, D-1100 point 26).
- **Reads:** every row's "Weekly quest".
- **Check:** `R44` (the weekly quest is the best expected surplus of the difficulties the company can pack for, and never one the board does not deal yet: the engine's unlock, its War Room upgrade's tier).
- **Status:** holds (E-0383, D-1100 point 26: `WALK_MEDIUM` 2 → 7). The War Room's Medium quests upgrade moved from tier 1 to tier 2 (E-0383, the final audit), so the board deals medium from T2 as the table plays it. D-1105: medium at its squad of 3 (expected surplus 12.8 WP at Lv 7, re-derived 2026-12-10) is still the best from Lv 7, over easy at 2.

**R45. A quest's surplus is its whole expected pay over its 1x part (the squad's WP and its pack: budget ÷ multiplier), in whatever form it is paid.**
- Designer: "quest surplus is quest surplus isnt it, the drops doesnt matter???" (D-1058); "gold and quests are mainly for PROGRESS." (D-1100 point 10). "Over its 1x part" is D-1058's derivation.
- **Reads:** every row's "Quest surplus expected".
- **Check:** `R45`: the surplus against quantities computed apart from `quest()`: the 1x part from the squad, the card's level and the pack (R42's formula), the gold's keep from the engine's fights, the drops' keep from the board's placing; the expected surplus never over a win's.
- **Status:** holds (re-derived 2026-12-10): 2.74 / 18.12 / 49.07 / 169.75 WP at Lv 3 / 9 / 14 / 19 (easy through T1, then medium, hard and nightmare; was 2.9 / 19.0 / 49.8 / 160.0, D-1139).

**R46. Side incomes are pegged at ½ the quest surplus and never exceed it.**
- Designer: "for now peg side income to be half or a third of quest surplus." / "side income should NEVER exceed quest surplus." / "the share can fluctuate a bit" (2026-11-18).
- **Reads:** every row from the Contracts Office's purchase (Lv 2, `WALK_OFFICE`).
- **Check:** `R46` (side = ½ the surplus from `WALK_OFFICE`, never over it).
- **Status:** holds (re-derived 2026-12-10): 1.37 / 9.06 / 24.53 / 84.88 WP at Lv 3 / 9 / 14 / 19 (was 1.5 / 9.5 / 24.9 / 80.0, D-1139).

**R47. Progress = the quest's surplus + the side incomes; gold and quests are for progress.** Goods a pull deals past the purchases' goods part are no progress: goods cannot be sold, and a looted good frees producer work (D-1100 point 11), the Morale budget's (E-0383, the final audit). The table converts no gold into Morale; the Market at its markup is a gap filler.
- Designer: "WP pays for progress from quest surplus and other "side incomes", e.g., request boards, relic requests." (2026-11-18); "(1) why does gold become morale? but yes generally through market with markup, but i thought the main way isnt by converting gold." (D-1100 point 10).
- **Reads:** every row's "Progress WP a week".
- **Check:** `R47` (with R49): each tier's walkthrough affords the purchases the time block counts: the gold in pays their gold part and, past the pull's goods, their goods part at the stall; at each tier's last level at most one purchase waits on gold (T4's, the cap's: shrinking over Lv 20 and paid at Lv 21, R50); progress = the spendable surplus + things in kind.
- **Status:** holds (re-derived 2026-12-10): 3.63 / 23.45 / 59.75 / 232.55 WP at Lv 3 / 9 / 14 / 19 (was 4.1 / 27.3 / 71.9 / 176.2, D-1139). The T2-T4 walkthroughs pay the stall's markup on the purchases' goods part, as the T1 ledger does; each tier has bought its bought purchases by its peak (none waits on gold), and T4's rate finds nothing to buy for 28.8 purchases (39.8 weeks of the grind, R50), its gold going to the gold levels. The table never buys goods with the squad's gold (D-1100 point 23). The walkthroughs buy the purchases' materials at the stall from a tier's first level, though bricks and furniture wait on "Stall: Materials, T2", rugs on "Cloth and Remedies, T2" and velvet, steel and glassware on their T3 upgrades: those upgrades are counted purchases of their tier (R51), bought with the tier's first buys (Claude's reading). The pull's goods pay the goods part first in WP whatever good they are (R80's freed producer work), and the stall buys the rest: 8.5 / 10.4 WP a week of a goods part of 16.1 / 56.0 at Lv 14 / 19 (section 6 point 26).

**R48. Progress grows; its share of the company's week may dip inside a tier.** The table's progress is one quest a week and the side incomes pegged to it; in play the Contracts Office, relic forging and captive selling are progress too, so the company has more progress "slots" than the table's one quest, and the in-tier dip is fine.
- Designer: "the progress WP should get increasingly higher, and the percentage should not drop, ideally should remain roughly the same" (2026-11-18); "(1) its fine. in practice you get more "slots", since contract office, relic forging, and captive selling is progress too. do write there." (D-1100 point 22).
- **Reads:** every row's "Progress WP a week" and "Progress / company WP".
- **Check:** `R35` (the progress never falls); the share is shown in the Core Balancing Table, not an indicator.
- **Status:** holds (D-1100 point 22; re-derived 2026-12-09): the share is 47% at Lv 2 to 22% at Lv 6, 37% → 20% over T2, 24% → 16% over T3, 30% → 25% over T4 (was 65% → 25%, 41% → 23%, 27% → 19% and 23% → 19%, D-1139).

**R49. Purchases a week are 2 / 2 / 1.5 / 1 in T1-T4 (D-1103 point 979; were 2 / 1.5 / 1 / ½); a purchase's total price (gold + goods) = the progress a week ÷ purchases a week at its half-tier's middle week (R122; a worker slot at its tier's middle row); a tier step's the same at its tier's peak row (Lv 6 / 11 / 16; tier nodes run to T4, the postgame T5 upgrade is a T4.5 special at `cost.half`).** The goods are inside the price (a third, Claude's). The designer on the step: "in general, the T1->T2, T2->T3 etc upgrade that gives 10% ef should be priced between the two tier prices" and "it should be the final upgrade purchased for that" (D-1103 point 620): 3.4 / 15.6 / 51.1 WP at Lv 6 / 11 / 16 (`base.cost.tierStep` [1.1, 23] / [5.2, 104] / [17.0, 341]: WP of materials, gold; re-derived 2026-12-10). The T1 steps are 47 of T1's 120 purchases (`D.stepT1`); the stall mix and the opening simulation pay them at their price and materials.
- Designer: "pls fix T2, T3, and T4 so ithe bought per week is roughlY: T1 is perfect at 2. T2 should be increased to 2 (its a bit too slow). T3 increased to 1.5, T4 to 1. so weeks in tier goal is roguhly, 50, then 60, then 100, then 300-400 (this is the "endgame")" (D-1103 point 979); earlier "so you SHOULD NOT decide number of weeks, insetad you should DECIDE the "number of purchases per week" in that table." / "ok try 2 / 1.5 / 1 / 0.5." / "(for the upgrade cost, rmb the price should INCLUDe material cost. for example, 33 gold can be 20 gold + 1 wood)" (2026-11-18; "ok try …" 2026-11-19).
- **Reads:** Lv 3 / 9 / 14 / 19; the prices block.
- **Check:** `R49` (`PURCHASES`; each tier's goods part + gold part = its price); `R122` the same by half.
- **Status:** holds (re-derived 2026-12-10, D-1103 point 1334): a tier's purchase 1.8 / 11.7 / 39.8 / 232.6 WP, 18 / 117 / 398 / 2,326 gold (2026-12-09: 40.0 / 233.6 at T3 / T4; was 1.8 / 12.0 / 42.7 / 253.0 WP, D-1103 points 979, 982); the tier steps 3.4 / 15.6 / 51.1 WP. The goods part (a third) is paid in its line's materials by half-tier, an even split (D-1136, D-1165: R122's table; the prices block). The stall's markup on them is each material's own tier's (base/tree.ts stallGold).

**R122. Upgrades by half-tier: every upgrade is T1, T1.5, T2, T2.5, T3, T3.5, T4 or T4.5. TX opens a tier's content and pays the tier before's goods; TX.5 improves it and may pay its own tier's; each half is priced at its middle row** (D-1165). By kind (`base/tree.ts` `nodeHalf`, one function for the engine, both UIs' cost text and the paper): TX is a building's build (at the tier it opens), every yield, the Dormitory's rooms and the Prison's cells, the War Room's Medium / Hard / Nightmare quests and every upgrade of a gold building (the Contracts Office, the Broker's Hall, the Market, the Captive Market) but its tier steps; TX.5 is everything else (Effectiveness and its toggles, relic slots, notices and targeting, the Super lean, the Arsenal's battle items, the Forge's benches, the Warehouse's upgrades, Fine and Lavish supplies, need items, servings and places, every other upgrade of a non-production building, the T5 upgrade at T4.5). The step that buys tier k is T(k−1).5, the last of its tier. A worker slot keeps its own price ladder (D-1066) and pays its tier's TX row (Claude's: the tier before's goods). A node is clamped to its building's opening tier's TX (the Broker's Hall's tier-1 Medium Requests is T2; a T2 building's step to T2 is T2, bought with its build: D-1103 point 669). **A half lasts as long as its purchases take** (D-1103 point 669): in a tier of W weeks, TX takes W × tx ÷ (tx + tx5), tx and tx5 its halves' bought purchases (`BOUGHT` of each count) over their tree rates; TX ends at that week, a fractional level by the paper's cumulative weeks (Lv L begins at its reach). A level split by the boundary buys TX purchases in its TX weeks and the TX ones left, then TX.5's, in its TX.5 weeks. A half's price is the key table's at its middle week, read at a row coordinate where row L stands at the middle of its level's weeks, linear between rows (the paper's `lerp`; two even levels 10-11 have their middle at 10.5, as before), split into goods and gold as a tier's price is (R49). The boundary is circular (the prices move the rates, the rates the boundary), so the previous pass's boundary prices each pass of the derivation's fixed point; it is derived, never a tunable. The materials by half and line (`DEFAULT.materialLines.halves`, every one required, an even split):

| | Yard (gatherers) | Works (workshops etc.) | Halls (the rest) |
|---|---|---|---|
| T1 | wood | wood | wood |
| T1.5 | clay, stone | wood, stone | clay, hides |
| T2 | planks | planks, iron | planks |
| T2.5 | planks, bricks | bricks, iron | planks, furniture |
| T3 | bricks, iron | bricks, furniture | furniture, rugs |
| T3.5 | steel, glassware | steel, glassware | rugs, velvet |
| T4 | steel | steel, glassware | velvet, rugs |
| T4.5 | machinery, steel | machinery, glassware | luxury furniture, rugs |

- Designer: "i think you need to classify ALL the upgrades to: T1, T1.5, T2, T2.5, T3, T3.5, T4, and T4.5. the "1.5" means its intended to be purchased closer to after you are settled at that tier. the T2 means its purchase at initial T2. For example, T1 should only require wood. T1.5 can require wood, clay, stone, or hides. T2 requires planks. T2.5 requires bricks too. in General TX should only require T(X-1) goods, while TX.5 can require Tx. what do you think" (D-1103 point 661); "The GOLD value should also be adjusted. so previously, we balance by only having core balancing table at T1 till T4 and the price is jsut flattened per tier right? now you should classify to T1, T1.5, ..., and propose in the core balancing table where is the T1, T1.5, etc." (point 662); "ok the above is fine. go ahead" (point 668); on the boundary by purchase length and the clamp reading: "yup" (point 669).
- **Reads:** the rows at each half's middle week (row 3.99 / 5.74 / 7.38 / 9.88 / 12.17 / 14.67 / 17.34 / 19.67, re-derived 2026-12-10); the weeks a level (R50) and each half's tree rate; the prices and time blocks; each half's purchases (the paper counts the engine's `nodeHalf`).
- **Check:** `R122` (each tier's boundary where its TX purchases run out; the boundary the prices read is the one the purchases give, to 1% of the tier's weeks; each half's price its middle week's row; its goods part + gold part = its price; each tier's purchases its two halves'); the engine's `test/half-tiers.test.ts` (the classification, every node's price and materials by its half, and the loop-free invariant: every material a purchase at half h pays, and every good feeding its recipe, is unlocked before h, read from the ledger's recipes).
- **Status:** built (D-1165, point 669; re-derived 2026-12-10). The boundary: T1 at week 27.6 (Lv 5.48, 57% of its 48.6 weeks), T2 at week 74.8 (Lv 8.77, 35% of 74.1), T3 at week 157.5 (Lv 13.34, 27% of 129.9), T4 at week 319.9 (Lv 18.69, 34% of 199.5). Prices (WP / gold; goods WP + gold): T1 2.3 / 23 (0.8 + 15), T1.5 3.3 / 33 (1.1 + 22), T2 9.3 / 93 (3.1 + 62), T2.5 13.4 / 134 (4.5 + 89), T3 32.6 / 326 (10.9 + 217), T3.5 43.5 / 435 (14.5 + 290), T4 183.8 / 1,838 (61.3 + 1,225), T4.5 254.5 / 2,545 (84.8 + 1,697) (`base.cost.half`); the slots' tier prices and the steps' unchanged in method. Purchases on paper by half: 68 / 52 / 60 / 110 / 53 / 145 / 48 / 96 (632 in all). The walkthrough buys every tier's bought purchases by its peak; the gold left at the boundary 94 / 249 / 12,804 (T2 / T3 / T4), the TX.5 weeks' purchases 7,832 / 33,640 / 130,330 gold against 7,972 / 34,039 / 172,335, the peak's gold 140 / 399 / 42,005; a few levels wait on gold for a moment (at most 5.8 purchases). T4's weeks hold the grind (Lv 20 twice, R50), so its rate finds nothing to buy for 28.8 purchases (39.8 weeks), and its gold goes to the gold levels. Was (the middle level as the boundary, D-1165): TX idle at Lv 9, 14 and 19 with gold piled up and T2.5 / T3.5 short.

**R50. Weeks a level are derived from the purchases a level opens, never set, except Lv 1-3 (R28, D-1079 point 1); game length is not a target; the soft cap is 20 and Lv 21 is a grind** (twice Lv 20's weeks, Claude's).
- Designer: "game length is fine", "longer better as long as progress i amde", "that was the old AI who set it. length of game ISNT a target." / "level soft cap should remain 20. 21 is achievable with grind" (D-1032).
- **Reads:** the time block.
- **Check:** `R50` (Lv 20 is `GRIND` × its pace, Lv 21 has no end; `SOFT_CAP` 20).
- **Status:** holds (re-derived 2026-12-10): T1 48.6 weeks (Lv 1-3 the designer's 1 / 2 / 4, Lv 4-6 13.9 each; 120 purchases), T2 74.1 (14.8 a level; 170 purchases), T3 129.9 (26.0; 198), T4 199.5 to Lv 21's reach (39.9 a level, Lv 20 79.8; 144); Lv 20 at about week 372, Lv 21 at week 452 (was 478 after the Prestige rework, D-1103 point 1272; point 1273's 4-bed hold slots cut 4-7 purchases a tier). The designer's weeks goal (50 / 60 / 100 / 300-400, D-1103 point 979) was settled on the derivation's: "49 75 133 207 is fine" (section 6 point 43). Game length is not a target (D-1032).

**R51. Every purchase counts, goods unlocks included;** a thing in kind (a ticket, an item) is a purchase paid in kind, so the tree's purchases a week are `PURCHASES` less its worth ÷ the price (D-1058). The T5 upgrade is no purchase of the table (R108).
- Designer: "eh the goods should be one time purchases right?" / "no that 417 purchases thing is wrong." (D-1032).
- **Reads:** the time block.
- **Check:** `R51`.
- **Status:** holds.

**R52. An unlock opens, and is priced, at the level the table says it is first bought.**
- Designer: "do put the research options / upgrade locations / pricing apprporpiately with the table." (2026-11-18).
- **Reads:** each purchase's tier.
- **Check:** `R52` (no purchase counted before its building's tier).
- **Status:** holds.

**R53. The War Room's Effectiveness raises the quest budget; the Contracts Office's raises the side incomes; the Broker's Hall's its requests** (each pays at the row's Effectiveness target × (1 + the building's E) ÷ (1 + the row's tier steps, `STEPS`): D-1103 point 1014, `rowPay`; none of the three has workers or toggles, so its E is its tier steps and T5, and on schedule it pays the table's); its prices come from the peg. Quest stars are retired.
- Designer: "same with contract office, effectiveness should incraese reward budget too." / "i think we can retier starred quests?" (D-1019); "this "peg" number ... should be how you derive what is the multiplier for good request prices, mercenary borrowing prices, etc." (2026-11-18).
- **Reads:** Lv 3 / 9 / 14 / 19; the office block.
- **Check:** `R53` (an offer's S = the side incomes / the tier's offers).
- **Status:** holds (re-derived 2026-12-10): T2's side incomes 9.06 WP a week over its 2 offers (one written in `contracts.byTier`, the other point 1164's Second Offer upgrade), S 4.5 an offer (T3 12.3, T4 42.4; the office block). The office has no toggles (D-1103 point 1014), so it has no toggle work to price (was 9.5 / 4.8 and a W of 7.1, D-1105).

**R54. A captive request pays like a quest, with its own multipliers:** easy 1.75, medium 2, hard 3, nightmare 4.
- Designer: "captive trainer "income" should be the same as quests" (D-1094 point 32); "hard multiplier should be higher then. maybe 3x. and nightmare 4x. (different from quests)." (D-1094 point 31).
- **Reads:** the loot block's captive request table.
- **Check:** `R54`.
- **Status:** holds.

**R55. Wages stay out of the table and small in the engine** (10% of progress at the T2 middle, Claude's).
- Designer: "wages and decay are also minor can ignore i think" (2026-11-18; decay since entered the table, R5).
- **Reads:** Lv 9 (`WAGE_SHARE`).
- **Check:** `R55`.
- **Status:** holds (re-derived 2026-12-10): 0.33 gold a point of base work (was 0.34, 0.39 at D-1105); the engine's whole-gold wage is 0 at Lv 2 (round(0.33 × 1.5)) and reaches 1 gold a merc a week at Lv 3 (round(0.33 × 2)); the starting gold is R24's (430 on the paper).

### 3.7 Loot and rewards

**R56. Every reward pays its difficulty's share of its budget in gold, flat: easy 70%, medium 60%, hard 50%, nightmare 40%; the loot engine spends all the rest. In the pull, Gold is a rarity tier of its own below Common: each draw is Gold with its source difficulty's chance, easy 50%, medium 40%, hard 25%, nightmare 10%,** and a Gold draw pays the budget left in gold and ends the pull. A Supply reads easy's chance, a Broker request its difficulty's, a quest's or a request's box contents its source's; the Prestige ladder's boxes have no Gold tier (no source; Claude's).
- Designer: "the quest reward (and likely every other reward, eg reqeuest reward) should all be: "70% is gold, then 30% is GIVEN to the loot engine" for easy, 60 50 40 for other difficulties" / "loot engine is correct that it should put ALL of its budget to use. the FAULT is in the quest" (D-1100 point 1); "i think GOLD should be a TIER of its own under common, its GOLD. then factor in the GOLD PROBABILITY so everything should feel the same" / "so lootbox contains nothing but gold has no rarity but the "gold" rarity with fixed percentage or something" / "make it: 50%, 40%, 25%, 10% i think." (D-1100 point 28).
- **Reads:** every quest and request (`COIN_SHARE`, `P.loot.questGold`, `P.loot.goldChance`).
- **Check:** `R56` (`questGold` = `COIN_SHARE` = 70 / 60 / 50 / 40%; `goldChance` = 50 / 40 / 25 / 10%).
- **Status:** holds (E-0383, D-1100 point 28 built in the engine, `loot/index.ts`, and the paper, `loot.mjs`): the gold share of a reward's value (the gold half and the pull's gold over the gold half and the pull's value; re-derived 2026-12-10) at Lv 3 / 9 / 14 / 19 is easy 86 / 85 / 85 / 85%, medium 77 / 78 / 78 / 78%, hard 64 / 65 / 66 / 67%, nightmare 48 / 50 / 52 / 54%.

**R57. At most two non-gold draws a pull.**
- Designer: "also i think loot engine right now can roll up to 3 non gold reward. make it two at most instead of three." (D-1100 point 2).
- **Reads:** the pull (`P.loot.draws`).
- **Check:** `R57`.
- **Status:** holds (the second non-gold draw ends the pull, the rest in gold; a Gold draw ends it too, R56).

**R58. Each difficulty's rarity odds are the designer's table, in %, Common / Uncommon / Rare / Epic / Legendary / Mythic:** easy 90 / 10 (no Rare); medium 39.5 / 39.5 / 10 / 1; hard 30 / 30 / 30 / 9 / 1; nightmare 25 / 25 / 25 / 20 / 4.9 / 0.1 (D-1103 point 1114; replaces D-1100 point 3's words: medium Rare about 10% and Epic about 1%, hard Epic about 5%, nightmare Epic about 10%).
- Designer: "(1) change medium odds to 39.5 / 39.5 / 10 / 1 / 0 / 0, hard odds to 30 / 30 / 30 / 9 / 1 / 0, and nightmare to 25/25/25/20/4.9/ 0.1"; asked whether the quest odds still stood: "Yes, apply them too" (D-1103 point 1114). Easy is D-1100 point 3's: "easy: 90% common 10% uncommon."
- **Reads:** `P.loot.odds`.
- **Check:** `R58` (each named word of `P.loot.odds`, as a share of its row's total, within 0.5 points of the designer's: easy 90 / 10 / 0, medium Rare 10 and Epic 1, hard Rare 30, Epic 9 and Legendary 1, nightmare Rare 25, Epic 20, Legendary 4.9 and Mythic 0.1).
- **Status:** holds (2026-12-09): medium 44.5 / 44.5 / 10 / 1, so Rare is 10% (point 1114's 39.5 each added to 90; the designer: "up to u, its w/e", D-1103 point 1276).

**R59. The base odds: Rare + Rare+ 10%, Epic + Epic+ 2%;** Common takes the rest. They serve the Prestige ladder's boxes (no source difficulty) and the Inn and the Captive Market.
- Designer: "lower the base odds a bit so that E and E+ are 2%." / "and R and R+ are 10% (both combined btw)" (D-1100 point 4).
- **Reads:** the base odds.
- **Check:** `R59`.
- **Status:** holds. The ladder's boxes read the base odds at their star's increased rarity, with no Gold tier (R56).

**R60. Easy quests pay mostly gold and goods.**
- Designer: "easy quests etc should mostly give eneric rewards, i.e., mostly just gold and goods." (D-1100).
- **Reads:** easy at Lv 1-11.
- **Check:** `R60` (easy at Lv 1-11: things in kind under 5% of its pay).
- **Status:** holds (re-derived 2026-12-10): easy's things in kind are 0.4 / 0.7 / 0.6% of its pay at Lv 1 / 3 / 6.

**R61. A lootbox is at most about 10% of rewards, its contents draw at the source's odds, and a box is never forced:** a quest's or a request's box draws at its source's odds and Gold chance (an easy box stays Common or Uncommon); a ladder box, with no source difficulty, at the base odds (R59). A rarity whose only fitting thing is a lootbox rolls down a tier like one where nothing fits, and below Common it lands on Gold (the rest in gold), so a box is never the only choice. The box row's weight is fitted on paper so no difficulty deals a box in more than 10% of its quests at any level the table plays it.
- Designer: "(5) yes thats too much boxes??? boxs should appear as reward like 10% of the time or less." (D-1100 point 14); "i keep getting RARE lootboxes from easy. change easy so it can no longer drop rate, and just max at uncommon" (D-1100); "i think GOLD should be a TIER of its own under common, its GOLD. then factor in the GOLD PROBABILITY so everything should feel the same" / "so lootbox contains nothing but gold has no rarity but the "gold" rarity with fixed percentage or something" / "make it: 50%, 40%, 25%, 10% i think." (D-1100 point 28) (the roll-down past a box-only rarity to Gold is Claude's, shown in the Quest Reward Simulator).
- **Reads:** every difficulty at every level the table plays it, and the Supplies; the loot block's "Lootboxes a week".
- **Check:** `R61`: no difficulty, at any level the table plays it, and no Supply deals a box in more than `BOX_SHARE` of its pulls; no forced box ever (only a box fits the rarity drawn).
- **Status:** holds (re-derived 2026-12-10): the box row's weight 1.16 (the weights' scale moved with the orb rows, D-1238), read at every level the board deals a difficulty (the engine's unlock): easy 5.8-9.8% of its quests (Lv 1-21, the fit's binding case at Lv 1), medium 6.5-6.9% (from Lv 7), hard 7.9-8.5% (from Lv 12), nightmare 9.4% (from Lv 17); a Supply at most 9.8%. No forced box. Loot deals 52.2 boxes a game (was 142.1 at the box weight 0.312, D-1139).

**R62. A thing's price from the budget, per gold of its value:** goods 0.8, recruit, captive and relic tickets 1.0 (D-1178: the relic ticket took the Material's place), Skill XP and every item 1.0, a lootbox 0.9; gold is no row (R56).
- Designer: "recruit and captiev tickets should be 1.0 multiplier with the new system, theyre very cheap. material ticket should be 1.0. skill xp should be 1.0 all the items should be 1.0. lootbox should be 0.9." (D-1098 point 36); "i think GOLD should be a TIER of its own under common" (D-1100 point 28).
- **Reads:** the loot table's rows.
- **Check:** `R62` (each row's price; no gold row).
- **Status:** holds (E-0383: the gold row removed).

**R63. The ticket rows' weights are fitted so loot deals the counts a game the rows need:** recruits = the manpower the rows add (the Lv 21 row's 34 less the 3 starters) × `RECRUIT_FACTOR` (2.5, D-1169) less the ladder's 2; captives = half the manpower the rows add less the ladder's recruits (the unfactored count, D-1169); relic tickets (D-1179; were D-1178's anchor relics in the slots) = `RELICS_PER_MERC` (1.5, D-1103 point 1073) relics a merc on the manpower row at each tier's anchor star (1★ T2, 3★ T3, 5★ T4; the row holds no thralls, who hold one from the Reliquary's tier 2 outside it), less the ladder's, each tier floored at 0; the Reliquary's tickets sit outside the count, as the Inn's recruits do (R69; D-1103 point 710) (one weight; the tiers' gaps accepted).
- Designer: "captive, recruit and material ticket weighting should be tuned by balancer so that they hit its rarity goal (the how many we want per game thing)." (D-1098 point 37); "lets put captive tickets per game to be half of mercs for now." (D-1099 point 11); "3 is fine, material scarcty is fine." (D-1099 point 24); "loot tables (eg the one used for quests) should give more recruits i think. whats the probability now and why?" / "factor is like 2-3 i think" (D-1169, D-1103 point 676); "im not getting enough relics in my game. pls incrase its chance in the loot table." / "ok up to u" (D-1103 point 1073).
- **Reads:** the whole game; the loot block's ticket table.
- **Check:** `R63` (the engine runs the fitted weights, within 3%; and a count off its target).
- **Status:** holds (re-derived 2026-12-10, D-1103 point 1334: the fit re-run after point 1310 moved the weeks): `loot.ticketWeights` recruit / captive / relic / box 1.54 / 0.295 / 6.63 / 1.16 (on the scale of the orb rows, which weigh the relic row's, D-1238): 74.6 recruits, 14.3 captives and 103.6 relic tickets a game against the targets 75.5 / 14.5 / 106.5, each inside the fit's 3% deadband (2026-12-09: 1.42 / 0.273 / 6.13 / 1.16; the ladder's relic tickets by tier 1 / 2 / 4 / 6; the Reliquary deals none, D-1236). Was 0.183 / 0.0804 / 0.181 / 0.236 for about 35 relic tickets a game (D-1179, before `RELICS_PER_MERC` and `RECRUIT_FACTOR`).

**R64. The drops a loss keeps on paper are what the engine banks.** Every drop sits in the chest after the last fight (R101), so a loss keeps none; the gold a loss keeps is the fights' won before it, a loss equally likely at each fight: the mean of (f − 1) ÷ (2f) over the engine's fights (`P.foes.fights`: easy 1, medium 2, hard 2 or 3, nightmare 3; the table models the engine, D-1055).
- Designer: none; the engine's rule (Claude's derivation).
- **Reads:** every difficulty's drop factor.
- **Check:** `R64` (the drops' keep is the odds; `quest()` pays the pull's drops at it) and `R45` (the gold's keep from `P.foes.fights`).
- **Status:** holds (D-1129, E-0410's audit): the paper read the fights from `P.quest.length`, gone since E-0387 moved them to `P.foes.fights`, so every quest had 1 fight and a loss kept no gold, and the drops sat on the old boss node. Re-derived on D-1129's paper: the expected surplus at Lv 9 / 14 / 19 17.0 / 41.9 / 126.6 → 19.0 / 49.8 / 159.8 WP, the prices T2-T4 16.8 / 51.9 / 183.9 → 18.1 / 71.8 / 353.1 WP, a T4 level 217.5 → 101.1 weeks (re-derived 2026-12-10: the surplus 18.1 / 49.1 / 169.8 WP, the prices 11.7 / 39.8 / 232.6 WP, a T4 level 39.9 weeks). No key written (the quest keys are the parked drift); the reward check's prize passed before a loss is section 6 point 7.

**R65. Every lean works the same: a leaned row weighs 4 plain rows of weight 1, 6 with the Strong lean (T3), 8 with the Super lean (T4), ticket rows included** (D-1103 points 1070, 1078, 1138; was 3 and 5, D-1099 point 17); the fitted ticket weights do not shrink a lean (D-1099 point 22). A lean's ticket flood and coin shift are accepted.
- Designer: "Lean should truple. A t4 upgrade give an option for super lean at 5x." / "Uea lean 3x and 5x good. Isnt that for all leans?" (D-1099 points 17, 22); "(2) its fine." (D-1099 point 27); "make quest reward leans stronger. right now its 2x right? make it 4x." (D-1103 point 1070); "super lean should be 8x then 16x" (point 1078); "pls change the quest leans, i think right now its 4x 8x 16x. change it to 4x 6x 8x" (point 1138).
- **Reads:** the loot table (`P.loot.leanMult` 4, `strongLeanMult` 6, `superLeanMult` 8).
- **Check:** `R65` (`leanMult` 4 and `superLeanMult` 8; the Strong lean's 6 is not checked yet).
- **Status:** holds (D-1103 points 1070, 1078, 1138): 4 / 6 / 8 (was 3 / 5).

**R66. Item levels:** a consumable is priced by a level (the easy quest's gold reward there); Raise a skill from Lv 11 (every raise from 2½★), Skill XP items from Lv 1, Annul a skill and Add a skill at Lv 16; an item with no star gets one fixed star. **A Skill XP item holds its value in XP: the easy reward at its level × its form's scale, so that each form's 4★ fits the lowest nightmare draw at nightmare's first level** (Lv 17, the loot part × (1 − the ±10% variance): every nightmare draw fits a 4★; derived, `P.loot.skillXpScale`: Specific 3.39, Random 4.41, Generic 2.46, never above D-1097 point 32's ×5). A 1★ Random or Specific Skill XP item is half its form's (`P.loot.skillXpOneStar`).
- Designer: D-1097 points 8-12, 20, 25 and 32 (the designer's words are in D-1097); "i suggest lowering the 1* random/specific skill xp item to be half that." (D-1100 point 25); "you want to rebalance skil xp so that nightmare gives 4* skill XP instea dof 3.5* skill xp (by rebalance i mean reduce its contained xp thereforer educing its value)" (D-1100 point 29).
- **Reads:** the tier rows Lv 1 / 6 / 11 / 16 / 21; the nightmare quest at Lv 17 (its budget × (1 − 40%) × (1 − the variance)).
- **Check:** `R66` (the first levels of Raise, Annul, Add a skill and Skill XP; the 1★ half; the lowest nightmare draw at Lv 17 fits each Skill XP form the nightmare rows deal at 4★, its scale never over ×5).
- **Status:** holds (re-derived 2026-12-10): the scales Specific 3.39 / Random 4.41 / Generic 2.46 (each under the ×5 cap), the 4★ anchored at Lv 17's lowest nightmare draw (E-0383, the final audit: was Lv 19's mean, a coin flip); was 3.24 / 4.21 / 2.34 (D-1139).

**R67. A ticket's value rises with its star:** a fresh captive worth 10 gold at 1★ to 100 at 5★ (10 + 22.5 × (star − 1)).
- Designer: "fresh captive should worth a value depending on their star, for example, id put 10 for a one star, and 100 for a five star captive." (D-1094 point 32).
- **Reads:** the ticket values.
- **Check:** `R67`.
- **Status:** holds. A star's worth over 1★ (a lean's, a skill's: `starWorth`) reads this line (E-0383: the old Unknown worth, `P.quest.unknownValue`, retired with its fit).

### 3.8 Units, captives, thralls

**R68. Every recruit and every captive starts at Lv 1** (training buildings stay valuable).
- Designer: "fix recruits so that all recruits always start at level 1 -- making training building more valuable." (D-1087 point 4); "didnt we rule that ALL MERCS AND CAPTIVES START AT LEVEL 1???? to make training rooms valuable." (D-1096 point 48).
- **Reads:** the units dealt.
- **Check:** not on paper: the engine's rule (its unit tests).
- **Status:** holds.

**R69. The Inn is an outlier, balanced on its own;** nothing else is pegged to the Inn.
- Designer: "INN IS OUTLIER. we can come back to it, but the rule of thumb is to balnce inn separately for now." (D-1090).
- **Reads:** none (a rule of what not to read).
- **Check:** not on paper (a rule of what not to read): checked by reading `writes.mjs`'s cites.
- **Status:** holds.

**R70. The Inn's and the Captive Market's increased rarity = k × the staff's WP × the building's whole Effectiveness (1 at 100%, the Prestige-short dimming in; neither building has toggles, D-1103 point 1069), `INN_IR_TOP` +450% at Lv 21 (D-1103 point 1131).**
- Designer: "ok looks good. but just smooth it out so the formula is just simple like WP * effectiveness * [fixed number] for the rarity." / "so lets aim for 300% at 21." (D-1099 points 14-15); "(3) fix it." (D-1100 point 12); "inn: rarity use the whole eff ofc???? whyw ouldnt it???" (D-1101 point 6); "inn and captive market: toggles on these buildings doesnt work, remove them." (D-1103 point 1069); "(3) double the increased rarity from inn and captive markets." (point 1114, +600%), then "can you reduce it a bit, so it is still increased but by 50% instead of 100%." (point 1131: +450%, the first +300% × 1.5).
- **Reads:** the Lv 21 row (`INN_IR_TOP` 4.5).
- **Check:** `R70` (k × the Lv 21 base WP × the building's whole E, 1 + 250% with no toggles, = `INN_IR_TOP`, +450%, within 2%).
- **Status:** holds (re-derived 2026-12-09): k 0.117 at the whole Effectiveness 3.5 (1 + 250%) at Lv 21, so +450% there; an Inn at 100% with one worker gives +12% at Lv 1, +45% / +105% / +219% at Lv 6 / 11 / 16 (the loot block). Was k 0.056 with the toggles in (D-1101 point 6), before point 1069 removed them.

**R71. Deriving one system leaves the others alone:** a tunable that is independent stays independent.
- Designer: "just to be clear: this does NOT change how long it is for mercs to level naturally right, that TUNABLE is independent from this right?" (2026-11-20, D-1094 point 30).
- **Reads:** n/a.
- **Check:** not on paper.
- **Status:** holds.

### 3.9 Relics and Values

**R72. The relics' share of the split comes from the designer's anchors:** one 1★ relic at Lv 11 (5%), two 3★ at Lv 16 (building + room, 10% each), two at Lv 21 (45%; their 5★ is Claude's reading). D-1179, D-1103 point 711 (the designer: "for buildings with worker: do NOT change. instead, buff relics to give the same amount of eff as it was before (basically doubling them i think?). for buildings WITHOUT worker, keep 10%, just make them slightly wear and rebalance around it"): no building holds a relic, so ONE relic on its unit carries each anchor's whole share (`RELIC_ANCHORS` n 1, their share read from `RELIC_SHARE` since D-1237: 3★ 15% at Lv 16, 5★ 30% at Lv 21; the star table 5 / 9 / 15 / 22 / 30% at 1-5★), and a staffed building's Effectiveness through its workers is as before; the toggles are unchanged (R18); the Arsenal and the Warehouse, staffless, lose their relic share (`ARSENAL_E` = 1 + the tier steps). The relics' share starts at the tier whose row first needs it (T2); no slot opens (the Reliquary opens the Relic menu at T1).
- **Since D-1237 and D-1238 (BT-025):** with the rolled mods the share is a typical relic's, never the ideal one: `RELICS` = `RELIC_SHARE` = 5 / 15 / 30% at Lv 11 / 16 / 21, an average over every merc (E-0449 `sim/map2.mjs`: the held skill mod about 20 / 21 / 26 with the relic's star setting the mods' rarity). The Effectiveness targets hold (R16): the toggles took the 5 and 15 points the cut freed (R17, R18: net 25 / 37.5 / 50%). The relic anchors and star table below are kept only for the Morale mod's size (5% of Lv 16's Morale at 3★) and the relic ticket count (R63); no engine number reads the star table.
- Designer: "in level 11 relic share 5* its like 1 star relic. 20% is like TWO three star relics, one in the building, one in the merc, each contributing 10%. same with 45%." (D-1046); "relic slot opening in tier should be DERIVED from the effectiveness table." (2026-11-18).
- **Reads:** Lv 11 / 16 / 21 (`RELIC_ANCHORS`); the effectiveness block.
- **Check:** `R72` (the anchors; the share from T2; the star table meets the anchors; the merc's relic (`RELICS`) = the relics' share (`RELIC_SHARE`) at Lv 11 / 16 / 21, D-1237; no building tree holds a relic node).
- **Status:** holds (D-1237, D-1238): 5 / 15 / 30%.

**R73. Retired (D-1179): no building holds a relic.** Was "every building with Effectiveness has a relic slot (the Warehouse and the Arsenal included)" (D-1069, the designer: "make sure ALL BUILDINGS THAT HAVE EFFECTIVNESS HAVE RELIC SLOTS, otherwise the formula will be wrong?"). The Arsenal's and the Warehouse's Effectiveness carry no relic (`ARSENAL_E`: 1 + its tier steps); their building relic's half is not moved into toggles they do not have (Claude's reading).
- **Status:** retired.

**R74. No Forge (D-1178): a relic drops finished and keeps its ticket's whole value; no Forge building, no Type pick's cut, no Forge upgrades' value.** (Was: the Forge a tier-2 building, its upgrades +10% to a forged relic's value, D-1099 points 12 and 19.)
- Designer: "delete all forge-related features i think: forge, forger, type order, etc." and "craftsmanship is just removed i think." (D-1103 point 694).
- **Reads:** the content (no Forge building; `P.relic` without `pickCut` or `forgeUpgradeValue`).
- **Check:** `R74`.
- **Status:** holds (D-1178).

**R75. A relic's (D-1178; was a Material's) Value bands are fixed gold bands from the quest rewards: 1★-4★ the easy quest's reward at Lv 1 / 6 / 11 / 16, 5★ a full nightmare reward at Lv 21, its whole budget (Claude's reading of "a full nightmare gold reward" with "its fine that not even 21 can get 5* materia value", flagged); 5★ is extremely hard to get.**
- Designer: "in genearl it should be derived from quest reward result, e.g., 5* is like a full nightmare gold reward at 5*." / "value star should be fixed gold band yeah, with 5* being extmreley, extmreley hard to get. most of the games youll stuck with 4* at most." (D-1096); "its fine that not even 21 can get 5* materia value." (D-1099 point 26).
- **Reads:** Lv 1 / 6 / 11 / 16 easy, Lv 21 nightmare (its whole budget).
- **Check:** `R75` (the bands as written; the mean Lv 21 relic at most 4★).
- **Status:** holds (re-derived 2026-12-10): the bands 22 / 166 / 387 / 804 / 8,792 gold (the 5★ band a nightmare's whole budget at Lv 21); the mean Lv 16 relic 1,045 gold (4★), the mean Lv 21 relic 5,044 (4★). Was 18 / 135 / 315 / 655 / 6,569 (D-1139).

**R76. A relic made outside loot is worth the easy quest's loot part, 1 − 70% of its reward** (Claude's derivation, D-1100 point 19), in every place that prices one; a relic from loot keeps its ticket's whole value (D-1178).
- Designer: none (the formula follows D-1100 point 1's flat split).
- **Reads:** the ladder's later relic prizes.
- **Check:** `R76`: at every level the weekly quest's loot deals no relic, the paper's value is the easy card's loot part, 1 − its gold share; at every level a relic's value is its ticket's (no cut); the engine's `tickets.ts` reads `outsideValue` (unit tests).
- **Status:** holds (E-0383: `tickets.ts` used the easy reward ÷ 2).

### 3.10 The ladder and manpower

**R77. The manpower limit starts at 5 and climbs a rung at a time to 10 early** (+1 a rung at most, a bigger step spaced over the rungs before it: D-1103 point 1052, "all should give +1, if it used to give +2, just space it out instead"; 10 at ◆47, 7 at Lv 4); past it the rungs give the larger of 10 and the company's manpower + 1, and Lv 21's limit is 36, Lv 17-20 smoothed from Lv 16's (principle 12): 5 / 6 / 7 / 10 / 10 / 10 at Lv 1-6, 19 at Lv 11, 28 at Lv 16, 30 / 31 / 33 / 34 / 36 at Lv 17-21 (the manpower block).
- Designer: "game should start with 5 manpower, and unlock 8 early. the prestige to unlock 8 manpower was too late. then after 8 you can slow down." (D-1081); "also i recommend increasing manpower limit, first one from 8 -> 9, susequent ones just +1 to everything" (D-1103 point 611); "we increased manpower by about 1 to 9 right early? so new room price should remain same 1->9. actually lets just use 10 for good number." and "the above table should finish as 36." (D-1161, D-1103 point 648).
- **Reads:** Lv 1-4 (`MANPOWER_LIMIT` 5 / 6 / 7 / 10), past Lv 4 the row + `MANPOWER_LIMIT_OVER` (1), Lv 21 `MANPOWER_LIMIT_TOP` (36, the designer's); the manpower and prestige blocks.
- **Check:** `R77` (the limit row's designer values 5 / 6 / 7 / 10; the limit row whole, never falling, at least the row + 1 from Lv 5, 36 at Lv 21; from Lv 5 the rungs paid by a level's reach give its row + 1).
- **Status:** holds (re-derived 2026-12-09): the limit row 5 / 6 / 7 / 10 / 10 / 10 at Lv 1-6, 19 at Lv 11, 28 at Lv 16, 30 / 31 / 33 / 34 / 36 at Lv 17-21. On the ladder +1 a rung (point 1052): 10 at rung 4 (◆47, week 15, inside Lv 4; 7 when Lv 4 is reached at week 7). T1's beds: the build's 4 and one hold slot bought at Lv 3 (8 beds; the company is 8 at Lv 6); the limit's 9th and 10th places take the next slot (12 beds), which the paper buys at Lv 7 and the opening simulation at week 22, at the designer's gold (R121). Was 10 one-bed rooms at T1 at the T1 price (D-1161), before the 4-bed hold slots (D-1200, D-1103 point 1273).

**R121. A room's (and a cell block's) price rises room by room, D-1066's way: bought room k costs the key table's price at the first level whose manpower row passes the beds it adds to; the Prison's cells the same.** Housing is hold slots of `base.housing.beds` (4) beds, one with the build (D-1200); room k (0-based) brings beds 4(k+1)+1 to 4(k+2), so it is bought at the first row whose manpower passes 4(k+1): Lv 3 / 7 / 9 / 11 / 13 / 15 / 18 / 21 (the company 5 / 10 / 14 / 18 / 21 / 25 / 29 / 34), past Lv 21 the last for every further room (D-1066). `base.cost.room` holds those rows' prices split as a tier's (R49). **The engine charges the designer's gold instead (D-1103 point 933: "ok make it like: 12, 100, 200, 400, 800, 1600, 10k, 20k each after"; point 937: the second at half, 50; `base.housing.gold`, the last for every further room, the Dormitory and the Prison alike), and `cost.room` gives each room's materials their share of that gold** (was x `base.housing.price` 4, the Dormitory's first x ¼ (point 929), past the top band x `extraRoomGrowth` 2 a room (D-0809 point 3)). The bands of `band` (3) slots stay the tier gate (T1 12 beds, T4 48); a room pays its gate tier's TX materials (R122).
- Designer: "in general you should make so dorm prices go progressively up instead of on ladders. also it should be built from the build menu not upgrade / researhc menu" (D-1103 point 930); "thrall rooms should be the same" (D-1161, D-1103 point 648); D-1066's precedent: "the slot prices should increase each time, so when i say T1 T1 T1, should be like T1 early, T1 mid, T1 late".
- **Reads:** the manpower row (R8), the key table's price, `base.housing`; the manpower block.
- **Check:** `R121` (each room's level is the first row whose manpower passes its beds; the written `base.cost.room` rises room by room; the company's Lv 21 manpower within the top band's 48 beds).
- **Status:** holds (D-1103 point 930; re-derived 2026-12-09): the opening simulation and the purchase counts now buy 4-bed hold slots at `base.housing.gold` (D-1200, D-1103 point 1273; they had bought D-1161's one-bed room a manpower unit, 4-7 purchases a tier too many, and `ROOM_BANDS` is deleted).

**R78. The ladder's prizes:** every relic prize is a relic ticket (D-1103 point 1168; the first was a finished relic, D-1027; D-1178: were Material tickets); its first two unit tickets are recruits and its later recruit prizes are boxes (D-1028, D-1099 point 25); a ladder box is worth one week of progress at the level where its rung lands, 1★ to 5★ (D-1099 point 23).
- Designer: "4 yes agree" (D-1099 point 25, keeping only the first two recruit prizes); the box worth is D-1099 point 23's call (the designer's words are in D-1099).
- **Reads:** the box rungs at Lv 1 / 6 / 11 / 16 / 21: worth = the row's progress × 10.
- **Check:** `R78` (two recruit prizes; each box rung a week of progress where it lands).
- **Status:** holds (re-derived 2026-12-10: the 2★ recruit boxes, rungs 12 and 24, are worth 69 / 206 gold, a week of progress where each lands; D-1105 had 193 / 272 / 316, were 128 / 180 / 209). Each star box's Prestige is the held at its level's reach (at least 1), so it pays the week its level (Lv 1 / 6 / 11 / 16 / 21) is reached (D-1101: midway between two rungs it paid a level late).

### 3.11 The market and goods

**R79. A need good's unit is one merc-week of its own tier's item (the consumption unit), a gathered need good a T1 unit; every other good's unit is set by its chain so each recipe reads at most one unit of each input and its product is worth at least each input.** A need good (one a need or dread item draws) is pinned at X_t of its own tier (R31: 0.379 / 1.239 / 2.664 / 5.513 WP at T1-T4), a gathered need good at X1 (coal included). A gathered good no item draws is free like any other: most land on X1, five in a window (flowers, eggs, mushrooms, salt, fertilizer; point 977's "coal and fertilizer at T1 size" is superseded for fertilizer by point 980). Every other good's unit is free inside the window its recipes allow: worth at least its own inputs and at most each product (hard), and where it can, small enough that its products take at most one unit of it and large enough that it takes at most one of each input (soft). It takes its own tier's consumption unit (a gathered good X1) when that fits, else the window's middle (Claude's pick), the free goods settled together from the pinned ones. Where two units ask more than one input a unit, the recipe takes one unit and its maker works the rest (R80). A unit's size cancels out of every WP and worker count (E-0447 round 2) except where the one-unit cap binds: there (29 recipes, e.g. steel tools' planks, bread's grain, holy water's water) the input's share falls under the quarter and its maker works more, which moves at most about 0.1 of a worker a building at Lv 21 (toward the Smithy, the Kitchen, the Apothecary). Otherwise it only sets how a recipe reads: raw goods plenty and cheap, processed goods fewer and dearer a unit. Replaces the linen rule (a need good's unit halved until a merc-week of its item drew over `DRAW_MIN`) and its toggle twin (D-1051).
- Designer: "i think we should base it on CONSUMPTION so its easy to remember. For example, say we want at Tier 1, wood consumption per merc is 1 wood per merc per week. Then at Tier 2, we want 1 furniture per merc per week. On Tier 3, one cushion per merc per week. on Tier 4, one luxury furniture per merc per week." (D-1103 point 974); "a core question is: this is counter intuitive i think. from player persepctive, raw goods is "plenty", and processed goods is rare, this is doing the reverse right?" (point 973); "ok i think im fine with the rest. go ahead and implement eveyrthing, and make sure paper balancing works etc." (point 977: every gathered good a T1 unit, Claude's pick); "1/4 input to work split is NOT a law." and "so for example, say wood is being fed both as a need and material. with the preivous formula, it means we require DOUBLE wood production, therefore making workyard a very resource intensive workplace. instead we want the work to be shifted to the new building, e.g., furniture, it should be "efficient" in that a small piece of wood produces a lot of runiture, but its hidden simply by making 1 piece of furniture worth more?" (point 980).
- **Reads:** R31's item sizes (`morale.levelWp`); the goods block (each good's unit: pinned, its tier's, or its window's).
- **Check:** `R79` (a need good's unit is its tier's item size; every recipe takes at most one unit of each input and its product is worth at least each input; a free good's window is not empty; a merc-week of a need good's item draws over `DRAW_MIN`, 0.1 units) and `R18` (a toggle's draw in these units).
- **Status:** holds (D-1103 points 977, 980): 82 need goods pinned, 19 other goods at their tier's unit, 12 in their window (flowers, eggs, mushrooms, salt, leather, iron, armaments, steel, tea, charms, mana, magic scrolls; re-derived 2026-12-10); 29 recipes take one unit of an input where the ¼ split asks more (a smaller input share, R80). Every merc item draws one unit a merc-week or more (a lower good raised 2.15-3.27), a thrall's 0.50-1.63 units; the toggles draw 0.87 to 13.19 units a worker. No yield upgrade costs its own good (no seeds, D-1103 point 1293).

**R80. A good's value is exactly the WP that makes it; every recipe is equally effective; a recipe takes a quarter set of its inputs per WP of the maker's work, or a smaller input share, never a larger one** (the ceiling is Claude's reading of the designer's "1/4 input to work split is NOT a law" and point 980's "we want the work to be shifted to the new building"). The quarter is per WP of work (in standard units), not a share of value: the inputs are 20% of leather's value, 46% of mail's, 54% of luxury furniture's. In standard units (a gathered input 1 WP) a recipe turns one set of its inputs (one standard unit each) into `RECIPE_YIELD` (4) standard units at 1 WP of work a unit, so a made standard unit costs its dearest recipe's inputs ÷ 4 + 1 WP of work, with no chain bonus (`PRODUCTION_BONUS` 0). The standard unit only carries that split; a recipe is written per unit made in R79's units (leather, T1: 0.539 hides + 0.818 WP of tailoring → 1 leather; boots, T2: 0.289 leather + 0.944 WP → 1 boots; furniture, T2: 0.78 planks + 0.94 WP); where R79's units would ask more than one unit of an input, it takes one and the maker's work is the rest (point 980: "1/4 input to work split is NOT a law"), so the work moves downstream, never up (steel tools: 0.69 steel + 1 planks + 3.83 WP). A cheaper recipe of the same good makes the same value with more work a unit. A good from loot is worth its WP (it frees that much producer work), and the opening's ledger credits each looted good as itself.
- Designer: "We will value things by WP. for example, we can try to set 1 wood = 1 wp, etc." / "cheapest recipe notion shouldnt exist. all recipes should be equally effective. if the ingredients are cheaper, then it should "produce less"." (2026-11-18); "(2) ??? why is this question even here? isnt goods value derived from WP????" (D-1100 point 11); "dont look at how engine values goods now" (2026-11-18: the values come from the goods ledger, never the engine's); on the yields, "1 hide -> 2 leather ... at maximum efficiency at T4, one worker per production building is sufficient (maybe 2 on some very high demand places)" and "actually with this change i think you can ditch the 5%" (D-1103 point 972); "i think "n" is correct, but it should instead be things like 0.25 wood -> 1 clothes instead of 1 wood -> 4 clothes, so the value is hgiher because its harder to make?" / "and do check the math agan before you implement later." (point 973).
- **Reads:** the goods block (`RECIPE_YIELD`, `PRODUCTION_BONUS`, `RAW_VALUE`: gems 4, D-1046, read by no gathered good since gems are made).
- **Check:** `R80` (each written recipe's inputs at their values plus its work make its good's value a unit, within the rounding, and its work is positive: every recipe equally effective, no bonus; the loot model's goods by name sum to its tier-1 goods, kept apart, and the ledger credits that split at the drops' keep).
- **Status:** holds (D-1103 point 977, E-0447; the paper's places, R10): at Lv 21 with every toggle on (R125: the production buildings' own and the Prestige buildings') the Tailor needs 1.97 workers and every other production building 0.78-1.40 (jewelry at the Atelier) (18 in all, the producers + squad; R125; re-derived 2026-12-09), with glassware at the Workshop, bombs and dye at the Alchemy Lab, rugs at the Atelier and lotions at the Apothecary (the goods block). The goods need exactly the producers + squad of each row (no bonus); the 5% bonus had made the same goods about 5 / 8 / 11% cheaper in work at Lv 11 / 16 / 21 than the table counts, and Hard's 95% draw (point 975) is the cushion now. E-0383, D-1139: the ledger credits the pull's ration goods and T1 materials as themselves (`K.t1` in `loot.mjs`, every tier-1 good by name); every one of the 113 goods valued by the rule (`data/balance.json`).

**R81. The Market's goods markup is 1.5 / 2 / 3 / 4× by tier;** a Supply pays halfway to the stall, (1 + the markup) / 2 (Claude's rule, D-1085).
- Designer: "fix market markup: T1 goods markup should be 1.5, T2 2x, T3 3x T4 4x." (D-1085).
- **Reads:** `GOODS_MARKUP`; the office block.
- **Check:** `R81`.
- **Status:** holds.

**R82. Blocking prices are formalities:** a tile costs 10 + 1 gold a tile already bought; an unlimited Job's places cost the one price of T1 T1 T1 T2 T2 T3 T3 T4 T4, then T4.
- Designer: "for tile i suggest non exponential / derived price, just a base plus linear increase, basically formality price. othewrise it RESTRICTS playstyle that wants to hyper focus on a certain gods." / "actually for worker slot it should be T1 T1 T1 T2 T2 T3 T3 T4 T4 T5..." (D-1066).
- **Reads:** the prices at the tiers' start, middle and peak rows; the misc block.
- **Check:** `R82`.
- **Status:** holds.

**R83. Production and consumption count each WP once:** toggle inputs, battle items and injury treatment, recipe inputs, exchanges (the Market, a Supply) and the weekly events are not consumption.
- Designer: "toggle inputs, for example, are NOT consumptions." / "same with battle items." / "same with injury treamtent" / "do NOT double count wp" (2026-11-18).
- **Reads:** every row.
- **Check:** `R1`.
- **Status:** holds.

**R84. A pull deals goods of tier T once the source's level is in tier T − 1:** T2 goods from Lv 1, T3 from Lv 7, T4 from Lv 12, read from the source's level (a quest's card, a request's, a box's source; the ladder's box at the company's median level). Replaces D-1099 point 7's "once the base's top building tier is T − 1" for goods. **D-1103 point 1000:** the good itself is now the source level's tier (a tier lower when none fits the budget left), whatever cell drew it; the gate above still sets which cells can draw, so how often goods drop and their worth are unchanged.
- Designer: "(2) no should wait." (D-1100 point 21, on tier-3 goods from loot at Lv 2).
- **Reads:** every level (the loot model's unlocks, `lootUnlocks`; the engine's `loot/index.ts` `unlocked`, by `levelTier(opts.level)`).
- **Check:** `R84` (the paper's goods tiers = the level's tier + 1).
- **Status:** holds (E-0383, built in the paper and the engine).

**R85. A weekly quest's odds assume only a pack the walkthrough has bought.** The T1 walkthrough buys no Arsenal, so no T1 weekly quest packs an item (easy through T1, R44).
- Designer: "medium is not doable at those levels anyways isnt it?" / "(1) easy through T1." (D-1100 point 26).
- **Reads:** every T1 row's weekly quest and the walkthrough's purchases.
- **Check:** `R85` (no T1 weekly quest has a pack).
- **Status:** holds (E-0383).

**R86. An event's free Unknown draws its star at the rarity odds of the hardest quest the board deals now** (easy in T1, then medium, hard, nightmare as the War Room opens them; R57's tables), not the Inn's. Quick and dirty, to be redone with the events.
- Designer: "can you do a quick balancing on events, just quick and dirty since itll be redone later. in particular, i just got a ticket with guaranteed 4.5 star on intimidation from an event, that seems too OP for starting out (im still in T1)" (D-1101 point 3).
- **Reads:** the board's open difficulties; `P.loot.odds`.
- **Check:** not on paper (events sit outside the table); the engine's `dealNow` (events/director.ts).
- **Status:** holds: T1 events give 1★ 90%, 1.5★ 5.7%, 2★ 4.3% (a captive 1★ 95.7%, 1.5★ 4.3%).

**R87. The ladder's consumable rungs pay a fixed table** (D-1103 points 3, 333 and 1278, E-0406; `P.prestige.ladder.rewards`, written by `experiments/E-0406-*/rescale.mts` from the paper's ladder (was `rewards.mts` from the proposal docs/design/prestige-ladder.artifact.html)): every consumable rung, once each, pays its row: `item:kind[:form][:star]` (a specific Skill XP item's skill drawn from the rung's own stream) or `gold:N`. Was a draw by rarity (D-0976, mostly healing potions) and seven fixed generic raises.
- **The raises at the cusps:** an X★ raise lifts (X−½)★ to X★, so it lands on the first consumable rung at the level the (X−½)★ star cap is reached (`levelStarCap`: 7, 9, ..., 19). The best-skill raise (2½★ to 5★) is at the cusp, Raise any skill (2★ to 5★) a level after; the 2★ exists only as Raise any skill, at Lv 7.
- **Rare copies:** 3 Attribute trades (Lv 11, 14, 18), 3 Reroll an attack (Lv 12, 15, 19), 2 Annul a skill (Lv 16, 20), Add a craft skill 1★ and 3★ (Lv 16, 19), Add a martial skill 1★ and 3★ (Lv 17, 20), each on the first free consumable rung of its level (the proposal's levels, each at or after its own `P.loot.itemLevel`).
- **Potions:** 18, two of each star 1★ to 5★, from the level the weekly quest first deals that star or more (its injury cap x its reward, D-1112; 5★ at Lv 20, the last level with rungs), the second copy midway to the next star's first.
- **The rest:** Skill XP, Skill XP, gold in turn (47 and 23 on today's 151 rungs); the XP forms specific, random, generic in turn, each at its form's star nearest the rung's value; gold the value. A rung's value = 0.876% of the company's week (the key table's Company WP x `WP_TO_GOLD`) at the level the paper reaches the rung, at least 20 gold. Past the table a consumable rung pays the last gold rung's gold. Claude's rules on the designer's split ("18 healing potions (2 copies of each star), 50 gold, 100 skill XP or something like that"). Then D-1237: each gold rung an orb, every fifth an exalt (19 rerolls, 4 exalts), at the star of the last best-skill raise before it (2★ before rung 26); and D-1103 points 1149, 1152: the specific and random Skill XP rungs lootboxes (32, worth the item, star by the landing level), the any-skill ones Skill XP (15).
- **Total:** 64,233 gold over the game at today's `itemValue` (potions 16,250, Skill XP 3,240, boxes 1,376, rerolls 18,785, exalts 4,127, raises 12,695, rares 7,760; point 1278's 116 rows on the 155-rung ladder: 65,767). The 239-row table it replaces held 124,586, of which the 116 rows on the ladder paid 41,237; in November (278 rungs, before D-1237) 38,148; the drawn ladder paid 24,349.
- **Check:** `R87` (the table covers every consumable rung once; 18 potions two a star; Raise any skill 2★ to 5★ and Raise main skill 2½★ to 5★, each best one first). balance-apply writes nothing for it; re-run rescale.mts (`--write`) when the rungs are re-applied.
- **Status:** holding (D-1103 point 1334, 2026-12-10: re-placed by rescale.mts on the re-applied 151-rung ladder, 113 consumable rungs, each once; point 1278 had 155 and 116). The raises at rungs 17 (Lv 7) to 125 (Lv 20): best 26 / 35 / 49 / 66 / 85 / 110, any 17 / 31 / 41 / 58 / 75 / 97 / 125, so each tier's first consumable rung (Lv 7, 12, 17) pays a raise. One rule bent: Lv 7's three consumable rungs hold the 2★ raise and the 2★ potions, so the 2½★ potions start at Lv 8 (rung 21). Was BROKEN (section 6 point 41): 239 rows from D-1139's 318-rung ladder, 123 past the end.

### 3.12 The fight

The fight's budget is designed from the fundamentals up (D-1103 points 46-61; the key page is Quest Play, claude.ai/artifact/9vTR4x1u9P2BFGgMpFFnka, source `docs/design/quest-play.artifact.html`). The engine's combat numbers were never decided and are no input (D-1103 point 52: the class rows' %/s and cooldowns, the moves' numbers, the foe table and scales, the enemy budgets, the squad-size factor, the mod threats, the boss share, the mods' star values, the estimate's calibration, the 1.2 a level). Pen and paper; the combat paper is not built yet.

**R88. A fight's goal is R42's share of winnable quests, the same at every level** (a winnable quest is won for sure, the rest are not; no luck, R95); fights a quest: easy 1, medium 2, hard 2 or 3 at random (each length priced apart), nightmare 3; every card at the squad's level (no level offset); the squad is R9's (4 only in special events).
- Designer: "the iwn odds have nothing to do with the "weekly at" level, correct? for example, at level 10 and at level 20 the win odds for medium should still be 80%" (D-1103 point 47); "number of combats in quests: easy = 1, medium = 2, hard = 2/3 (random), nightmare = 3" (point 49); "squad of 3: pls ust follow existing design. - drop level offset." (point 51).
- **Reads:** `QUEST` (R42); the squad (R9).
- **Check:** not on paper yet (the combat paper).
- **Status:** accepted and built: the engine deals hard 2 or 3 fights at random (`P.foes.fights`) and no level offset (E-0410's audit; the paper reads the same fights, R64).

**R89. The fight's relationships, one merc against Z foes:** foe i (from the front) lives tᵢ = (h₁ + … + hᵢ) ÷ Y; the merc takes D = Σ dᵢ × tᵢ, the damage the foes deal before they fall; it wins if D < X, ending on X − D. The foe budget is R95; no margin becomes odds, since no luck is budgeted (D-1103 point 82).
- Designer: "come back to the definition of merc HP, merc DPS, enemy HP, enemy DPS< enemy count. pls math out, say we have ONE merc, with X HP, and Y DPS. if we want to have Z enemies, how to allocate HP and DPSes to them?" (D-1103 point 56); "no foe budget isnt decided yet??? didnt we just started from understanding the relationship between merc hp, enemy, merc dps, and enemy dps???" (point 62).
- **Reads:** the merc's HP and damage; the foes' HP, damage and order.
- **Check:** not on paper yet.
- **Status:** accepted as the relationships; a squad of several mercs is next. tᵢ reads damage as continuous; the sim lands it in hits, and R100 step 5 takes the steps' expected waste out of the dealt line (D-1111).

**R90. Merc damage converts to foe HP by the fight's expected length:** the foes' total HP = T × the squad's damage a second, T = 10 s a normal fight, 20 s a boss fight. For Z equal foes: each foe's HP = T × Y ÷ Z, each foe's damage a second = 2D ÷ (T × (Z + 1)) for the damage D they are to deal (R89). A foe's HP : damage is derived, never set.
- Designer: "hp:dps should be DERIVED by the "expected length" of the fight. we want fights to last 10 seconds for non boss, 20 for boss," (D-1103 point 57); "DPS to HP conversion is, merc DPS to ENEMY hp, not merc hp." (point 58).
- **Reads:** the merc's damage a second; R89's D.
- **Check:** not on paper yet.
- **Status:** accepted; since R100 step 4 the HP is the budget ÷ λ (mercs fall one by one at the edge, so the plain line ran λ × T) and the damage × λ (D-1103 point 143, E-0387).

**R91. Merc damage comes from the ability's skill; merc HP = a multiplier × merc damage a second** (D-1103 point 86: "merc HP just put another multiplier from merc DPS to merc HP. eg 100x" "or 10x"), read before combat Effectiveness: merc HP = the multiplier × base WP × 5 (point 87: "it should be before yes. so in general, enemy hp scales FASTER than merc hp"), so foe HP ÷ merc HP = 1 + combat Effectiveness in a normal fight. The multiplier is 10× (point 88: "ok"): merc HP = 50 × base WP, 50 / 175 / 300 / 425 / 550 at Lv 1 / 6 / 11 / 16 / 21; R92's healing 1 : 1 in a 10 s fight.
- Designer: "base DPS should be DERIVED from the skill that the ability is derived from, correct?" (D-1103 point 49); "merc hp i think should be balanced separately" (point 58).
- **Reads:** the skill's level and attribute.
- **Check:** not on paper yet.
- **Status:** accepted; merc HP's own balance is open.

**R92. Healing equals damage at the edge of the win:** 1 damage a second converts to (the merc's HP ÷ the foes' total HP) = X ÷ (T × Y) healing a second, so a merc that wins on exactly 1 HP at full damage still ends on 1 HP when it trades damage for healing, the fight only longer. Healing past the damage taken is wasted; a damage cut or a block counts as healing.
- Designer: "the healing multiplier should be so that its "equal" to DPS, i.e., say you have a full DPS without healing, and it wins win exaclty 1 hp left. then with healing, yous hould still have exaclty 1 hp left, with the fight dragging out. what is the multiplier if this is the case?" (D-1103 point 60).
- **Reads:** the merc's HP and damage; R90's T.
- **Check:** not on paper yet (worked: 100 HP, 10 a second, 10 s, multiplier 1).
- **Status:** accepted.

**R93. A squad's combat Effectiveness = (1 + its room relic) × (1 + its ability mods) × (1 + its battle items): in a fight every factor multiplies.** The merc's own by level: the relic it holds 0 / 0 / 5 / 15 / 30% at Lv 1 / 6 / 11 / 16 / 21 (R72's share, a typical held relic, D-1237; `P.foes.relic`, D-1238; was R72's anchors whole, 0 / 0 / 5 / 20 / 45%, D-1103 point 711); the ability mods +10% each at the count table's mean at the star the star cap needs (1 / 1½ / 2½ / 4 / 5★: 0.5 / 0.95 / 1.95 / 3.41 / 4.1 mods, D-0294, D-0298), one factor 1 + 10% × the count (Claude's reading); together 5 / 9.5 / 25.5 / 54.2 / 83.3% (D-1238; were 5 / 9.5 / 25.5 / 60.9 / 104.5% at D-1103 point 711's relic). The battle items by difficulty, not by level: the balanced pack's items multiplied, an unconditional T1 / T2 +15% on its carrier, a T3 counter +25% and a T4 counter +35% for the whole squad when it meets its mod (it disables the mod and deals that much more to the foes with it): easy × 1, medium × 1.15 (three T1), hard × 1.375 ((1.15 + 1.15 + 1) ÷ 3 × 1.25), nightmare × 1.772 ((1.15 + 1 + 1) ÷ 3 × 1.25 × 1.35). D-1103 point 321 (the designer: "battle items should be slightly stronger in power. instead of 10/20/30 make it 15/25/35."; asked, the foes grow with the items) raised them from +10 / 20 / 30% (× 1.1 / 1.28 / 1.612); the numbers below are the old +10% wordings, each now +15%. Attributes and traits are static, Morale's cap, injuries and a short start only lower: none is a source. An ability gives none (it is on the ability budget, D-0306). The work's sources still add (R17). **The T1 / T2 items at +10% on their carrier** (E-0387, derived: the fight rests on HP × damage, so +10% of either is +10%; read at medium, the pack's difficulty, 2 fights): Whetstone +10% damage (was 25%); Padded jack +10% max HP (was 25%); Bandages +10% of max HP over the quest (D-1103 point 1250: 25%), spread over its between-fight heals, 25% ÷ (fights − 1) each (was 20% each; medium's one heal +25%, a 3-fight quest's two +12.5%, point 1250; the audit's fix); Healing draught 30% of max HP once, below half (D-1103 point 1074; was 15%, 10%, 50%); Smelling salts up at 10% HP once, no injury (D-1103 point 1249; was 15%, and 30% before); Map: every squad check's chance x 2 while a squad merc carries it, one Map a quest (points 1079, 1072; x 1.5 on its carrier's checks at point 1071; was +15% on its effective level, +30% added to the odds).
- Designer: "so effectivenses is just relic + mods i think." and "thats good." (D-1103 points 71-72); "battle items is PER difficulty, and DOES NOT SCALE WITH LEVEL." (point 71); "yes it should stay at 10/20/30" (point 78); "its an EXTRA MULTIPLICATIVE MULTPLIER" (point 79); "actually for combat i think the factors above are all multiplicative with each other" (point 80); asked whether a T3 / T4 counter gives the table's hard and nightmare numbers, the pack's factor rising to × 1.28 / × 1.61: "t3 20%. t4 30%. for example, t3 coating can be: deal 20% more damage to enemies with thorn and disable it" (point 122). How an item reaches its share: an unconditional T1 / T2 item a generic share, a T3 / T4 item when it counters the exact mechanic (point 76).
- **Reads:** R72's anchors; the mod count table by star; the star cap; the difficulty.
- **Check:** not on paper yet (the combat paper).
- **Status:** accepted (point 122 raised hard from × 1.2 and nightmare from × 1.3; point 321 the items to +15 / 25 / 35%; D-1238 the relic to 5 / 15 / 30%); at each difficulty's own tier, read before D-1238 at the relic's 20 / 45% (not re-read: the combat paper is not built): easy 5-9.5%, medium 40.9% (Lv 11), hard 102.8% (Lv 16), nightmare 206% (Lv 21) (E-0410's audit; were 34.7 / 88.8 / 178.4% at the old +10 / 20 / 30%, as the foe budgets below still are). The foe budgets a merc (R95, Quest Play 5h) at Lv 1 / 6 / 11 / 16 / 21: hard 67 / 245 / 470 / 802 / 1216, nightmare 85 / 309 / 592 / 1011 / 1531.

**R94. A merc's damage a second = its base WP × 5 × (1 + its combat Effectiveness, R93); every HP and damage number is a whole number.** So a Lv 1 merc deals 5.25 a second at easy, a Lv 21 merc 101 to 179 (easy to nightmare, R93's factors at +15% items and D-1238's 30% relic: 11 × 5 × 1.833, × 1.772 at nightmare; was 95 to 168, E-0410).
- Designer: "damage numbers / hp etc are NOT FLOATING and are ALL INTEGERS, so make sure it is sufficient for that." and "ok put multiplier as 5 then for wp -> dps." (D-1103 point 82).
- **Reads:** R2's base WP; R93.
- **Check:** not on paper yet. Whole numbers show one +10% ability mod on a hit only when a Lv 1 hit is at least 10, so at ×5 a hit every 2 s or slower (Claude's derivation; the hit timing waits for the combat rework).
- **Status:** accepted.

**R95. The foe budget = the balanced foe's HP, an engine number; a winnable quest is a sure win at the edge, no luck budgeted; the foe hits the front merc, a wipe loses; easy's budget × a random leeway 0.8 to 1.0.** R42's share is the share of a difficulty's quests winnable with the balanced pack; the rest are not winnable. A fallen merc is out with an injury (the quest line as built), and a balanced fight may cost one. Archetypes later turn a budget into HP and damage by their own multipliers, and mods spend it; their effects multiply, so the budget is spent multiplicatively.
- Designer: "budget multiplier doesnt really matter tbh, its NOT VISIBLE to the player." and "(2) sure." (the budget = the balanced foe's HP, Claude's pick); "the "80% odd" is incorrect. it means that 80% of that quests have 100% chance, the other 20% has 0% chance … so luck thing should not be budgeted."; "the effects on this enemy mods etc are MULTIPLICATIVE with each other, so budget also consumed multiplicatively this way."; "yes use foe hitting front merc by default. the consequence is fine. for EASY, we want to give a "leeway" multiplier … a random number from 0.8 to 1.0" (D-1103 point 82).
- **Reads:** R89-R94; the squad (R9); the quest line (HP carries between fights, a won fight heals 15%).
- **The edge:** the balanced fight is the wipe edge, the squad's last merc ending on 0 after the quest's fights; a later simulation may add a slight multiplier to each. A squad under the fight's budget likely loses, over it likely wins: a tendency, not a hard rule (D-1103 point 84: "if you have LESS wp than the fight is budgeted, you likely lose. toerwise likelyw in. dont bother with making sure this is hard rule"). What makes the other quests unwinnable is not designed; the leeway's base is left for later (at the wipe edge easy's front merc takes 1.5 × u × edgeMargin of its HP: the leeway is on the foes' HP, their damage a second derived apart from it, R100 step 4; the old 1.5 × u² predates it, E-0410).
- **Check:** not on paper yet.
- **Status:** accepted; the budget B is the fight's HP before R100's ÷ λ (the last fight's damage × λ, then × `edgeMargin` 0.85, R100 step 5).

**R96. The budget drives the reward:** the engine rolls the quest (difficulty, level, …), then its budget; the enemy generator builds the foes from the budget; the reward is a function of the budget that keeps the Core Balancing Table's rewards. The rolled variance moves the foes' strength a little (about ±5%) as well as the reward.
- Designer: "reward should be a function of the budget. … the variance should also vary the enemy strength, not just the rweard. just a little, e.g., +- 5%" (D-1103 point 83).
- **Reads:** R42-R45 (the rewards); R95.
- **Check:** not on paper yet.
- **Status:** accepted; a +5% roll at the edge is left as it is (D-1103 point 84).

**R97. Several mercs, foes and fights (the core balance's model):** the fight's budget = the foes' total HP = N × the one-merc budget (R90, R95), each of Z equal foes holds the budget ÷ Z; each foe's damage a second = k × the merc's HP ÷ T, with one fight k = (N + 1) ÷ (Z + 1). Over a quest's fights (HP carries, the survivors heal 15% of max HP between fights, a fallen merc stays out, D-0324) every fight deals the same share, and k falls to (one foe; Z foes × 2 ÷ (Z + 1)): N = 1: 1 / 0.575 / 0.433 at 1 / 2 / 3 fights; N = 2: 1.5 / 0.825 / 0.575; N = 3: 2 / 1 / 0.75. The boss fight's foes have twice the HP (20 s) and half the damage a second (k read with the fight's own T).
- Designer: "ok its fine ish. -- "boss fight lasts 20s rather than 10" works like this: it doesnt hit as hard. each quest may have several battles, and you only heal 15% between fights. so youll have to adjust the budget to fit this. same here. these system is just in place for the CORE balance." (D-1103 point 85).
- **Reads:** R89, R90, R95; the quest line (D-0324's 15%).
- **Check:** not on paper yet (worked by stepping through each fall, Quest Play 5i).
- **Status:** accepted for the core balance; its fight length is broken for 2-3 mercs at the wipe edge (1.33-1.83 × T, E-0386), its equal shares lapsed (D-1103 point 135): the generator is R100.

**R98. A starred enemy mod multiplies one of its foe's budgets by f(★) = 1.2 + 1.8 × ((★ − 1) ÷ 4)², the relic curve, half stars on it:** 1.2 / 1.23 / 1.31 / 1.45 / 1.65 / 1.9 / 2.21 / 2.58 / 3.0 at 1★ to 5★ by half stars. A starred mod is an ability mod amplified: worth f(★) − 1 where an ability mod is worth 0.1, so its effect is the ability mod's × (f(★) − 1) ÷ 0.1. On the HP budget: Tough (HP × f), Resistant (takes 1 ÷ f of every hit). On the damage budget: Strong (hit × f), Fast (cooldown ÷ f), Poisonous (a DoT of 1.1 × (f − 1) of the hit, whiff included). It is never countered, and the fight's budget pays for it (the line is scaled to the wipe edge).
- Designer: "the ones that have stars for example have a Tough mod that MULTIPLIES its HP budget. for example tough one star is +20% hp and 1.2 hp budget, etc. similary a Strong mod that multipleis its damage budget, a Fast mod that multiplies its damage budget (by reducing its cooldown)." (D-1103 point 121); "5* is like +200% HP, while 1* is like +20% HP" (point 40); "relic curve (btw both curves have half stars too right?)" (point 122); "for these mods, take inspiration from ability mods and just amplify them. for eample, i can add a mod that make their attacks inflict additional dot damage (for these starred mods). basically starred mods are not meant to be countered and just flavor to make them scary. also add a Resistant mod that reduces damage taken and paid by hp mod multiplier." (point 123); "remove berserking and executioner." (point 124).
- **Reads:** D-1046's relic quadratic (5 / 6 / 9 / 14 / 20%), its shape through the designer's two anchors.
- **Check:** not on paper yet.
- **Status:** accepted; who carries them and the mods left out (Keen, Stunning, Weakening stop scaling) are Claude's draft (the artifact "Enemy Mods").

**R99. A counter mod has no stars and sits outside the fight's budget; its counter item is worth +20% (T3) or +30% (T4) Effectiveness (R93's pack): a T3 disables its mod and deals +20% more damage to the foes with it; a T4 mitigates its mod from × 2 to × 1.3 and deals +69% (1.3 ÷ 1.69 = 1 ÷ 1.3).** Every hard quest carries one T3 counter mod, every nightmare quest one T3 and one T4 (R42's packs); easy and medium none. **Its danger budget:** left on, a T3 mod is priced as if the squad needed +50% Effectiveness, a T4 +100% (R89's threat × 1.5 and × 2), each mod's numbers set to it on the reference fight (3 against 3); a mod on some classes priced on two mercs of three. The exceptions keep the same +20%: a ward scroll cuts its element to 5/9 against a touched mod's +50% (1.5 × 5/9 = 1 ÷ 1.2); a bomb breaks a skin (⅔ of all damage taken until a bomb of its element hits; only a bomb breaks it) and hits every foe for 5% of the squad's damage a second, × 2 on the broken skin (its element's bombs only), all-target hits counting × 2. Touched: Fire, Frost, Storm; skinned: Physical, Spirit, Dark (D-1103 point 128). **Damage cuts multiply, never add** (D-1103 point 127).
- Designer: "The ones that dont and counterable eg Regen dont have stars and have a fixed, devastating effect if not countered. pls see the efficiency table -- these when countered should give that amount of extra efficiency." (D-1103 point 121); "t3 20%. t4 30%. for example, t3 coating can be: deal 20% more damage to enemies with thorn and disable it" (point 122); "regenerating should heal each second by a percentage of merc's DPS each one independently. ethereal should take 1/2 less (halve it). for the T3 mods, do balance them in the same way, think of a "danger budget" for the effect if its not disabled. For example, id pick 50% efficiency (i.e., increasing difficulty by as if the merc needs an additional 50% efficiency). and its 100% efficiency for T4 mods." (point 123); the skins and bombs, the ward scrolls, "rmb for reduced damage most sources are multipliciatve not additive otherwise it can reach 0%" (points 125-127); "for T4 mods, it shouldnt "disable it" but mitigate it. for example, deal double damage -> deal 30% more damage. in exchange, you deal 60% more damage for example." (point 129); "we want three items of each, so melee now has four should reduce. i suggest removing volatile." (point 130).
- **Reads:** R42 (the packs), R89 (the threat), R93.
- **Check:** not on paper yet.
- **Status:** accepted (the counter's +20% / +30%, raised by D-1103 point 321 to +25% / +35%: the engine's T3 gain 0.25, its T4 gain 0.8225, the ward 8/15; the numbers in the rule above are the old ones, E-0410; the danger budget, Regenerating per foe, Ethereal halved); each mod's number at the reference (Regenerating 100% of a merc's damage a second, Thorns and Mirrored ¾ of the foe's hit on two mercs of three, Ambush 10 s) is Claude's derivation.
- **The enemy type's Resist (D-1185):** no star; the resisted element's damage × 0.5 (`P.fight.typeResist`), as Weakness is a flat × 2 (`P.fight.typeWeak`). Designer: "enemey reisstances having star is not good. pls remove and just make resistance = halve damage." (D-1103 point 746). Was × 0.7 / 0.5 / 0.3 / 0.1 / 0.01 at 1★ to 5★, the star by difficulty (easy 1★, medium 1-1½★, hard 2½-3½★, nightmare 3½-4½★; D-1000, D-1006), so a card's Resist cut × 0.7 on easy, × 0.7-0.6 on medium, × 0.4-0.2 on hard and × 0.2-0.055 on nightmare; now × 0.5 on every card. Like the counter mods, Weak and Resist sit outside the fight's budget: no row prices them (R89-R100 build the foes from the balanced squad's untyped damage, and the paper never read the star table), so the flat × 0.5 moves no derived number; it is the player's matchup, the squad picking its damage types against the card.

**R100. The enemy generator (Claude's, the designer's trust, D-1103 point 142): deal the line, weigh it, spread the fight's budget by weight, then set its HP and damage by the derived fight length (point 143), no per-fight solve.**
1. **Deal** (the engine, then one AI call names the whole set, point 136): the count random 1-3 for every difficulty (2-4 until D-1103 point 310: "4 is too much clutter"; the derivation takes any count); the lead first in its strongest rank (easy an elite in a 12 s fight, point 138; the boss fight's boss); each empty rank by rank want × the enemy type's lean (Foe Archetypes section 6); elites none on easy, medium one in 50% of quests (its first normal fight), hard and nightmare one in each normal fight (Claude's, point 143); ability mods by version (a normal foe on the 1★ odds, an elite the 2★, a boss the 3★, point 141); starred mods on the leads (R98: an elite one, a boss Tough and the rest of the count); the card's counter mods (R99, outside the budget).
2. **Weigh:** every foe starts at 1 (point 139); its version × (1 + 0.5 a rarity step: an elite 1.5, a boss 2; Claude's); its mods multiply their part: weight = version × (HP share × its HP mods + damage share × its damage mods), an ability mod × 1.1 on damage (point 135), a starred mod × f(★) on its part (R98); then × a roll of 0.9-1.1 (point 139).
3. **Spread:** a foe's share = the fight's budget B × its weight ÷ the line's weight; it splits into HP and damage points by its own two parts (the designer's example: 50 at 0.7 : 0.3 → 35 HP, 15 damage, point 137; the page's Guardian is 0.75 : 0.25, Claude's, point 105). More mods make the line heavier, so the base before multipliers is smaller and the total after them is the budget (point 142).
4. **The derived length (point 143; E-0387):** R97 sets the foes' HP to the squad's damage × the length, but at the wipe edge mercs fall one by one, so the plain line lasts λ × T: λ = 2N ÷ (N + 1) for one foe, H_N = 1 + ½ + … + 1/N for N against N, 1 for one merc or a fight nobody falls in (3 against 3: 1.833). Dividing the foes' HP by λ and multiplying their damage by λ plays the same fight λ times faster, so it lasts T and keeps its edge. So: **foe i's HP = (B ÷ λ) × its HP points ÷ the line's**, and **its damage a second = u × its damage points**, u = d_ref × B × (Z + 1) ÷ (2λ × Σ damage points_i × C_i), C_i the HP of foe i and every foe in front of it (R89's threat sum, matched to the plain line's), d_ref = k × X × λ ÷ T the plain foe's damage a second. A normal fight deals the share s of the squad's max HP (the tunable, Claude's 15%) and nobody falls: k = 2sN ÷ (Z + 1), λ = 1, exact. The last fight is the wipe edge at the squad's state (the front merc worn by the earlier fights' shares, the survivors healed 15%): k and λ are the plain line's, a derived table by N, Z and the fights before it (worked event to event, E-0387 `edge.py`; at s = 15%, 3 mercs, 4 foes: k 0.80 / 0.68 / 0.56 and λ 1.83 / 1.93 / 2.05 after 0 / 1 / 2 normal fights). The table is computed on the plain line only, never on the dealt line; the dealt line reaches the edge through the threat sum.
5. **Finish:** **the steps' waste out (D-1111, E-0392):** the paper's damage is continuous and the sim's lands a hit a cooldown, so the generator takes the expected waste out of the dealt line (`fight/steps.ts`). Every foe after the first loses half a merc hit (the overkill on the one before it, the last kill's costing no time); front first, the line loses N × Y × the mercs' late start (their first use at 1.4 s against half the 2 s cooldown); in the last fight, back first, it also loses (n − 1) × Y × a felled merc's lost bar. The foes' damage is × g: their early first hits (0.55 s a foe at 2 s, the phases locked) are part of a normal fight's share, g = D ÷ (D + l); in the last fight they and each fall's overkill (half the size-biased foe hit) move into the squad's state, and the edge's closed form, linear in the state, gives g = 1 ÷ (1 − n ((n − 1) w ÷ 2 − l) ÷ (S × X)), S = Σ (n − j + 1) hⱼ. The phase constants are expectations over the sim's own timing, never fitted. Then whole numbers; the ±5% roll (R96); the last fight's damage × `edgeMargin` 0.85 (the designer, point 84: "balanced fight is othe wipe edge is fine. if the simulation we do later confirms this we can add a slight multiplier to each"). Derived from E-0387's bands: at the bare wipe edge the balanced squad of 3 wins with 2-3 mercs down; the squad needs × 1.17-1.18 the table's damage to lose only one and × 1.77-1.87 to lose none, so × 1 ÷ 1.18 ≈ 0.85 on the foes' damage puts the balanced quest at one injury, R95's "a balanced fight may cost one", with the loss below 0.85 × the table. Claude's reading of the two R95 texts, flagged to the designer.
- Designer: see D-1103 points 135-143 (verbatim there).
- **Reads:** R89, R93-R99; Foe Archetypes (splits, ranks, leanings); combat.md's mod count odds.
- **Check:** E-0387's `spread.py` (300 lines a quest shape, continuous stepping): every normal fight lasts exactly T and deals exactly s; every last fight ends on the wipe edge (the squad on 0 as its last foe falls; ±0.5% of the foes' damage flips it), lasting 0.85-1.16 × T (the mix moves the length, not the edge). Step 5's waste: E-0392's `steps.py` plays the same lines under the sim's timing: as built, normal fights 11.26 s dealing 1.18 of the share (E-0390's 11.4 s reproduced); corrected, 0.99 of the share (9.75 s: they end on the 2 s grid) and at margin 0.85 the balanced squad wins 97-99% with 1.7-2.0 downs against the continuous paper's 100% and 1.94-2.00 (at the bare edge 2-fight quests centred, 3-fight quests 4-7% off with the sign set by the line's shape, cause open; the fresh audit's list of approximations is in D-1111). The engine's own check is the one confirming run (E-0387; after step 5, E-0392: easy, medium and hard packed 12/12, nightmare packed 10/12, 0.4-1.75 downs a quest).
- **Status:** Claude's (point 142), step 4 derived (point 143), step 5's step waste derived (D-1111). Tunables: the version bonus, the roll, the count range, the normal fights' share, the fight lengths, the edge margin. Replaces R97's "every fight deals the same share" and its HP = the squad's damage × the length.

**R101. The quest's checks: one reward check guards the quest's most valuable piece; the rest are hazards, each a share h of a normal fight's budget.** Checks a quest: easy 1, medium 1-2, hard 2-3, nightmare 2-3, rolled and shown on the card; the first is the reward check, and every check is a curio of the quest's LOCATION (D-1114). **The prize:** the quest's most valuable loot piece worth at most 40% of the reward budget (`prizeCap`), else 30% of the budget in gold (`prizeGold`); a pass takes it, a fail loses it. The engine picks the prize's kind, then a curio holding it, then the skill from the curio's own skills by the check lean. **A hazard:** its kind first (a Gate on hard and nightmare at 15% of hazards, `checkFailChance`; a Wound at 15%, `woundShare`; the rest evenly over Healing, Injure, Strengthen, Weaken), then a curio holding it, then its skill. Its h = 0.5 / 0.75 / 1.0 on medium / hard / nightmare (`hazardH`), rolled evenly ±0.1 (`hazardRoll`); easy has none. **The effects, derived:** the outcome rests on the foes' HP × damage ÷ the squad's HP × damage (R93, R95), so h more foe budget (R100: HP, the damage a second unchanged) is exactly the squad's damage ÷ (1 + h); a normal fight deals exactly s = 15% of the squad's max HP (R100 step 4), so h more budget deals h × s more. Injure: a fail costs every merc h × s of its max HP. Weaken: a fail sets the squad's damage ÷ (1 + h) for the whole next fight. Healing (a boon): the fight before it gets × (1 + h) budget, a pass heals h × s of the squad's total max HP, the most hurt first. Strengthen (a boon): the next fight gets × (1 + h) budget, a pass sets the squad's damage × (1 + h) for it. So a boon's fail costs what a bane's does, and every pass is the balanced quest. **Next to the boss** (a Strengthen or Weaken whose next fight is the boss's) h is converted to equal cost by the edge's closed form, linear in the squad's state: at the plain line's state entering the boss, S = Σ (n − j + 1) × h_j, S′ the same after every merc loses h × s, and 1 + h′ = S ÷ S′ (3 mercs, 2 fights: h 0.5 → 0.097, h 1 → 0.214). Gate: a fail ends the quest (binary); a Gate the board's squad passes under `gateMinChance` 50% is dealt again as another kind (the built guard). Wound: a fail gives the merc who tried a plain injury, off the budget. **No luck is budgeted** (R95): the reward reads the budget before the hazards, the edge does not count the checks (settles section 6's old point 6), and the shown odds read every check as passed. The intermediate fights drop gold only; the rest of the reward opens at a treasure node after the boss (presentation).
- Designer: "there should only be one reward checks. other checks (on harder quests) should just be deterrent, e.g., losing it = lose hp, or even fails quest. intermediate fights drop gold only. the content of the skill check present should be either the most valuable loot of the quest, or 30% of the total quest reward budget amount of gold." (D-1103 point 154); "so order is, engine picks athe prize first (not all prizes are allowed, it picks whats allowed to be in skill checks, i.e., the ones that has \"entries\" in the prize -> node)." (point 156); "checks per difficulty: easy 1, medium 1-2, hard 2-3, nightmare 2-3." (point 158); "hazard should just be a (semi-random) percentage. for eample, you can set it to be 0.25 for medium. meaning if you \"fail\" it it adds 0.25x extra budget for the (next or  previous) fight." / "a skill check prize is at most 40% of the budget" (point 212); "for harzard formula and shares i leave to u, pls look at combat balancing principles etc, it should all be DERIVED> the only thing you can propose to me are the \"fractions\"." (point 216); "for fraction: sure. why does gate has share of hazards? isnt gates binary?" (point 217); "check effect yes it was finished planned no? build them." (point 289).
- **Reads:** the quest's reward pull (R56-R63); R93, R95; R100's s and its edge state (`fight/edge.ts`).
- **Check:** the derivation is exact on the plain line (E-0398 page sections 2-3); the engine's `bossShare` reproduces S ÷ S′ (test/quest-places.test.ts). Not benched (pen and paper, AGENTS.md).
- **Status:** the counts, the prize's two forms, the order, the 40% cap and the fractions the designer's; the effects derived (point 216); the gold fallback, the lean, the Gate's re-deal, a Wound injuring the merc who tried, the heal to the most hurt first and the shown odds as all passed are Claude's (D-1114).

**R102. Abilities and mods are one system for foes and mercs, priced together.** Every ability is worth 100 on the one rule (Foe Archetypes section 4): an effect keeps its standard size, the damage part takes what it leaves, and an effect's worth is read from its user's own damage against its allies' (a merc's damage × is 1, R94; a foe's its archetype's share). A class's merc pool is its four archetypes' pools, less the designer's cuts (point 166): Melee 13, Ranged 9, Magic 11, Spirit 14; Mark is foe-only, Empower in no merc pool. Derived for a merc (damage × 1, its allies alike): Rally worth 19 (damage 81), Inspire 27 (damage 73). The mercs take the same ability-mod pool (Foe Archetypes 5b) plus the passive mods (mercs only). One name set; the AI names each merc's own ability as before and never a foe's.
- Designer: "from now one make sure to balance the abilities TOGETHER. abilities are only ONE SYSTEM, used for both enemies and mercs." / "IN GENERAL UNIFY THE ABILITY/MODS SYSTEM. its ONE system now." / "so balance will happen for both." / "names should be the same. AI will name merc ability as before." / "AI SHOULDNT NAME FOE AIBLITYES" (D-1103 point 165); "remove empower, area dot, guard from ranged. remove mark, thats enemy only. remove guard and brace from magic." (point 166).
- **Reads:** Foe Archetypes sections 2, 4, 5, 5b; R94.
- **Check:** not on paper yet.
- **Status:** ruled; the build is D-1109 (in progress).

### 3.13 Factions and postgame (D-1128)

**R106. One Embassy worker at a value step's jump row holds the step, on the full row; a tier's two lanes take 1 to 1.1 workers.** A favour point is a good worth 0.5 WP (an Embassy tile makes 2 a WP). The value steps 40 / 160 / 640 read the jump rows Lv 11 / 16 / 21; the free lane's upkeep is 0.1 of a worker at its step's row (20 / 80 / 320 / 1000: Lv 6 / 11 / 16 / 21); a step's decay is the value lane's WP plus the free lane's upkeep reached, over 0.5 (the first step's 1 a week is the designer's). The Embassy has a toggle a tier like every production building (R18, R19: Guest Linens T2 linen, Travelling Cloaks T3 cloak, Jewelled Gifts T4 gems; D-1103 points 500, 503, 506), so its worker runs the row's Effectiveness, toggles in: the row's Merc WP, 9 / 18.7 / 38.5 WP at Lv 11 / 16 / 21, so the value steps pay 9 / 18.7 / 38.5 WP a week and a value reward (8 weeks) is 72 / 149.6 / 308 WP (720 / 1,496 / 3,080 gold).
- Designer: "(1) faction favor are GOODS. meaning they have value. negative standing is similarly negative value. so balancing balance them with respect to the core bablancing table." (D-1103 point 358); "thresholds are the usual, at T11 (T2 price), T16 (T3 price), T21 (T4 price)." (point 366); "^ for the embassy worker we want exactly 1.0" (point 370); "so DECAY for favor works differently than goods, its not FRACTIONAL its fixed value." (point 377); "remove the 0.8 penatly, seems pretty moot now" (point 379); "yes adjust the table so its like 1.1 -- the exxtra "0.1" is from things like quset rewards etc." (point 382); "ok ready for /compact. but before that: (2) that placeholder is fine." (point 425, the first step's 1 a week); "(1) embassy should have toggles. wtf pls fix it. pls propose the toggles. then fix the balance" (point 500); "actually linen, parchment, gems" (point 503); "ok change the T3 goods to like clothes or something" (point 506: cloak).
- **Reads:** Lv 6 / 11 / 16 / 21 (the row's Merc WP); the Embassy's tree (its toggles); the factions block.
- **Check:** `R106` (favour 0.5 WP; the Embassy has one toggle a tier, T2-T4; each value step's WP is the row's Merc WP; each value step (40 / 160 / 640) takes 1 to 1.1 workers at its row; the written decay curve is the derivation's; each free step's `share` is its 0.1 worker).
- **Status:** holds (D-1132): `factions.value` wp 7.5 / 12.75 / 23.65 → 9 / 18.7 / 38.5, `factions.decay` [1, 0.8, 15.8, 16.5, 27, 28.1, 49.9, 52] → [1, 0.8, 18.8, 19.8, 39.2, 41.1, 80.7, 84.7]: D-1128's toggle-less reading undone, and on D-1132's table the full row gives the page's numbers back exactly (1.04 / 1.10 / 1.05 / 1.10 / 1.05 / 1.10 workers from 40 to 1000; re-derived 2026-12-10 on point 1239's curve: 1.06 / 1.43 / 1.04 / 1.42 / 1.05 / 1.30 at 40 / 80 / 160 / 320 / 640 / 1000). D-1139: the Embassy's toggles are DEFAULT's now (point 596: Sealed Letters, ink; Diplomatic Wine, wine; Gifts of State, jewelry; one a tier T2-T4, so the full row still holds); no number moves. D-1103 point 1239 (the designer: "pls propose how to make the decay rate smooth insted of laddering at certain checkpoints"; "for 1000 should be 100"; "we want decay rate at 40 to be maintained"): `factions.decay` (one value a step) gave way to `factions.decayCurve`, straight lines through (10, 0), (40, 19), (160, 39), (640, 81), (1000, 100), the three value steps the formula's and the ends the designer's; the gift lane fills by the decay's worth less the unit lane's `share`, so the two match at every favour (between the value steps the decay takes up to 1.4 workers, the gift taking the rest). D-1103 point 1248 (the designer: "20 should be the new threshold for decays, no decay at 20 or lower"): the first point is (20, 0), was (10, 0). D-1103 point 1252 (the designer: "make it so favour decay also at like -1 or -2 per week at 40 ... up until 40, the only route is gift route which takes very little"; "pls figure out the math properly. as usual derive not guess"): from 20 to 40 only the free lane runs, so the decay there is its upkeep over favourWp, whole favour: 0.385 / 0.5 = 0.77, 1 a week; the curve is (20, 1), (40, 1), (40, 19), (160, 39), (640, 81), (1000, 100), a point's own value holding from its favour on (40 reads 19, the value lane's).

**R107. Quest favour is free, outside the budget, and pays the free lane's extra 0.1:** a faction quest's win gives 10% of its budget in favour (30% with a weird mod, half of them: 20% on average), a request 10% of its surplus S; one faction's share of the faction deals at the cap (1 a week over 9 factions, quests 2 : requests 1) pays at least the free lane's 0.1 worker at Lv 11 / 16 / 21.
- Designer: "in general, i suggest for faction quests, it rewards the usual budget, but it has a free, out-of-calc bonus of like 20% as FAVOUR." (D-1103 point 365); "for requests, the favor bonus should be reduced to 10% since it does not add difficulties. for quest, it should be 10%, but ones with weird mods gets increased to 30% (so average stays at 20%)." (point 402); "so on average, should have ONE non relation event quest/contract per day is good." (point 407).
- **Reads:** the quest budgets at Lv 11 / 16 / 21 (medium 84.5, hard 232.1, nightmare 879.2 WP), S (the office block), the factions block.
- **Check:** `R107` (the shares 10 / 30 / 10%; one faction's deals a week at least the 0.1 worker).
- **Status:** holds (D-1128; re-derived 2026-12-10): a quest's favour 8.5 / 25.4 WP at Lv 11, 23.2 / 69.6 at Lv 16 (the page had 21.8 / 65.5 on the old hard budget 218.2), 87.9 / 263.8 at Lv 21; a request 0.60 / 1.58 / 5.51 WP; one faction's deals 1.27 / 3.50 / 13.23 WP a week against the 0.1 worker's 0.9 / 1.87 / 3.85 on the full row (D-1132; 0.75 / 1.28 / 2.37 on D-1128's toggle-less reading) (relation events add 0.5 deals a week each, more).

**R108. The T5 upgrade is postgame: no purchase of the table, outside the split.** Its blueprint comes only from a faction's 1000 step (the T4 cap; one building a faction, the rest have no source), so like the ladder's prizes (R41) it sits outside the table: the purchases do not count it (R51) and its +10% is no source in R17.
- Designer: "(wait im wrong. blueprint should be for T5 buldings, which is "future todo")", "for POSTGAME buildings" and "i think for now, we can IMPLEMENT T5 upgrade on all buidlings, which just adds a flat 10% effectiveness. they are LOCKED behind blueprints" (D-1103 point 368).
- **Reads:** the purchases (the time block).
- **Check:** `R108` (no T5 upgrade among the purchases).
- **Status:** holds (D-1128): counted, the 42 buildings' T5 upgrades had made 42 T4 purchases (T4 143 → 184, its weeks a level 94.9 → 272 on today's paper). The Market lost its Trader slot, its toggles and Effectiveness (D-1122): no paper line read them; the tree count follows the engine (T2's toggles 27 → 26), and the Market's plain Unknown (10% at tier 1, 50 / 75 / 100% at tiers 2-4, now unstaffed) is a recruit source outside R63's fit, as the Inn is (section 6 point 3).

### 3.14 Events (D-1129)

The events sit outside the table (R83: an event's goods are no consumption); these rules say what they cost or give a tier's week, on the engine's own director, rows and clocks (the "events" block, section 5). The design's line: "Balance: the director's good and bad weeks and the raids' expected loss against their pay are worked out on paper after the design (math, no bench)." (the Events page, "Rules"); the designer, on the events' numbers: "the above i'll leave to you." (D-1103 point 495).

**R110. The director's star scheme is D-0406's own: a type's weight × 3/8 a star from its family's plain row, its gate 10 weeks a star from week 10 at 2★.** D-0406's weights go 1★ 8 → 2★ 3, its gates 2★ (the strong output) week 10 → 2½★ (Blood Moon) week 15. So the −100% and the +100% (3★) weigh 8 × (3/8)² = 1.125 from week 20, the 4½★ catastrophe 8 × (3/8)^3.5 = 0.258 from week 35, the rarer free tickets 3.5 × 3/8 = 1.313 (3★) and 3.5 × (3/8)² = 0.492 (4★) at Prestige tiers 2 and 3 (the rungs' world level, D-1126: about week 126 and week 240 on the re-derived ladder, 2026-12-10). The scheme is symmetric by star (D-0406's mild 8 / 8, strong 3 / 3): "the more of them are bad" at the higher stars has no rule in it (section 6 point 17). Dread Fog's week-20 gate is D-0406's own, off its 2★ (D-1126's star).
- Designer: "for the goods -x%, add a  -100% and +100% 3* events. add a 4.5* event of these thats -100% and lasts for 4 weeks -- in general for higher tiers, events should be "scary", like in rimworld where most of the endgame events are scary with ocassional good ones." / "For the free ticket one, it should have several versions each with rarer versions of the ticket, and correpsondily rarer chance of happening (the hgiher ones locked behind high prestige and the event should say it is attracted by your prestige or something)." (D-1103 point 478).
- **Reads:** `P.events.weights`, `P.events.minWeek`; the Event list's stars (the engine's rows).
- **Check:** `R110` (each derived weight within 0.5% of the scheme's, each derived gate the scheme's).
- **Status:** holds (D-1129): the 4½★ 0.42 → 0.258, its gate 20 → 35; the good +100% 0.42 → 1.125, its gate 15 → 20; the bad −100%'s gate 15 → 20; the tickets 1.3 / 0.49 → 1.313 / 0.492 (D-1126's placeholders); Refugees (2★, new in D-1126) from week 10 (none, E-0410). The free tickets' plain row keeps D-0406's free recruit's no gate, as Dread Fog keeps its 20.

**R111. The director on paper: one random roll a week from week `FIRST_EVENT_WEEK` (10), no event on `NO_EVENT_SHARE` (0.2) of the weeks; its weeks a tier in closed form, its WP by what each event bends at the tier's middle row.** The roll is the engine's pacing (events/director.ts, D-1153): from week 10 a week deals an event at e = 0.8, its side (bad, good, company mood) by `P.events.sides` (D-0406's roll chances bad 0.3 and good 0.45, D-1127's mood 0.2, in their ratio) among the open sides; the bad side is shut the week after a bad event (the 2-week spacing), so on an open week bad comes at pb = e × 0.3 ÷ 0.95 = 0.253 and bad events come at pb ÷ (1 + pb) = 0.20 a week, good 0.41 and company mood 0.18 (a shut week gives its share to good and mood). Nothing random before week 10; the pools' gates and fits pick only which events those are (no calm: D-0406's skipped bad slot after a hard week is removed, D-1103 point 502). The events a player's own doing causes (milestones, the calendar, threats, the factions', the relationships', the moments) are not the roll's and sit outside this rule. What an event does: a production event ±10 / 50 / 100% of one building's week (the row's producers' WP over the buildings the tier stands: T1 the walkthrough's three makers at Lv 3, then R10's places by the peak, a whole worker or more), the 4½★ four weeks of it; a need event one need's week (the row's Morale goods over the needs drawn); Market Closed nothing (forecast a week ahead, the stall's buys come a week early); a quest danger the week's quest surplus (the table's squad is under edgeMargin of the danger's card, so it skips it and works at home, R1, R117); a regional one only when no card of the weekly difficulty lies outside its region (one of six a card); the Windfall Cart its goods, 1-2 × the row's Merc WP (the engine's base WP × (1 + the row's Effectiveness) at the board's world level, D-1103 point 505: 3.1 / 10.1 / 21.6 / 44.7 WP at the middles); a free ticket its loot value (R67, a Material its outside value too, R76) at the hardest open difficulty's odds, one or two up for the rarer ones; Refugees 2.5 recruits at easy's. By tier: bad events 0.20 a week, good 0.41, company mood 0.18; the net **gives** +0.36 / +0.83 / +1.43 / +1.81 WP a week at T1-T4 (3.5 / 0.9 / 0.4 / 0.2% of the company's week, 9.9 / 3.6 / 2.4 / 0.8% of its progress; re-derived 2026-12-10). By count the good outnumber the bad about 2 : 1 at every tier, and 3★ or bigger bad events come about once in 20 weeks from T2 (mostly the escape), flat from week 35 (section 6 point 17).
- Designer: the design's line above; "turning winter into an event/condition is a good idea. ... in general for higher tiers, events should be "scary"" (D-1103 point 478); "yes one random event a week AT MOST. sometimes can be no events too (liek 20% of the time or something?) -- also events should only start from like week 10." (point 635).
- **Reads:** `P.events.sides`, `noEventShare`, `firstWeek`, `spacing`; the tier middles Lv 3 / 9 / 14 / 19 (T1's weeks 10 to Lv 7); the events block.
- **Check:** `R111` (`P.events.noEventShare` and `firstWeek` the designer's 0.2 and 10; at every tier bad events pb ÷ (1 + pb) a week and all events 0.8).
- **Status:** holds (D-1153: one roll a week, point 635; the two rolls and the mood roll gave bad 0.22, good 0.47-0.52 and mood 0.2 a week, up to three events a week, from week 6 with scripted events in weeks 3 and 5; their net +0.44 / +1.32 / +2.61 / +4.48 WP a week, D-1139). D-1131: the calm removed (point 502): D-1129 found it read every week as hard (a balanced quest costs about one down, R95, R100 step 5, easy's included), so the director dealt no bad event from the first quest and gave +0.57 / +2.31 / +5.51 / +11.93 WP a week. The Windfall Cart fixed (point 505): it paid 1-2 × the base WP at the raw rungs' world level, 1.5 / 3 / 6 / 16.5 WP at the middles, a third to a half of the row's; with no calm and the old cart the net was +0.36 / +1.06 / +2.13 / +3.51. D-1139: the net gives +0.44 / +1.32 / +2.61 / +4.48 WP a week at T1-T4 (4 / 1 / 1 / 1% of the company's week, 11 / 5 / 4 / 3% of its progress).

**R112. The escape attempt's weight deals it 1 in `ESCAPE_WEEKS` (24) weeks on the one roll with the bad side's spacing: w = r W0 ÷ (1 − r), r = (1 + pb) ÷ (24 pb).** pb is R111's 0.253 (the bad side on an open week), W0 the other bad types (Market Closed out of its halt weeks: 26.88): bad events come at pb ÷ (1 + pb) a week and the escape is w ÷ (W0 + w) of them (the pool has no "none" entry: the none is the roll's 20%). w = 7. The escape's own 4-week target rule only makes it rarer, which the designer allows.
- Designer: "(3) 1 every 24 weeks, can be less -- it should "share" pool with the other events." (D-1103 point 487).
- **Reads:** `P.events.weights`, `sides`, `noEventShare`; R111's pb.
- **Check:** `R112` (the written weight the derivation's; the chain deals it 1 in 24 within 5% at T2-T4).
- **Status:** holds (D-1153): 6.26 → 7 on the one roll (6.26 was the two rolls' ((1 + c) W0 + n) ÷ (c × 24 − (1 + c)), c the bad roll's 0.3, n its none weight 2; on the one roll it would come about 1 in 26). D-1129: 4.85 → 6.26 (D-1127's 0.3 w ÷ (W0 + 2 + w) = 1/24 left the spacing out: 1 in 30 with it). D-1131: with the calm removed the director deals it 1 in 24.0 at T2-T4; the weight does not move (its formula never read the calm; with the calm as built it never came from T2).

**R113. A faction in debt raids 1 in `DEBT_RAID_WEEKS` (18) weeks: its chance a week p = 1 ÷ (18 − (raidWeeks − 1)) = 1/15**, since its own card, left to its deadline, blocks the roll the 3 weeks after it is dealt.
- Designer: "(1) debtor raid should not be affected by how big it is. on average maybe one raid every 18 weeks. not sure if you want to use the meter filling or just random chance." (D-1103 point 487).
- **Reads:** `P.threats.debtChance`, `raidWeeks`.
- **Check:** `R113`.
- **Status:** holds (D-1129): 1/18 → 1/15 (1/18 dealt a debtor's raid every 21 weeks). Its card is the raid's (R114), so a debtor costs a raid ÷ 18 a week; its faction's weird mod half the time swings it (easy with the answering merc), which the paper does not price.

**R114. Raids on paper: the clock opens at the Prestige the table holds at Lv 6 (or while a faction's favour is below 0) and deals a raid every 15-21 weeks (`P.threats.raidEvery`, D-1103 point 1257); at the world level the table's squad wins a raid at its difficulty's odds, so a sensible player answers it; a lost or left one takes `RAID_TAKE` (2) × its pay, never more than the gold held: a company short of the take loses what it holds and every merc is Raided at −20 instead of −10 (`P.threats.raidedShort`, D-1166).** A raid (and a debtor's, which takes its form) is the board's top open difficulty (the nightmare aside) at the world level, paid as the time's ordinary quest (D-1103 point 501; point 486's level above dropped): the table's squad is the card's balanced squad (× 1 the threat, over R100's 0.85 loss line), so it wins at the difficulty's odds, 95 / 80 / 70 / 70% at T1-T4 (easy, medium, hard, hard), and a win costs the balanced quest's one down, its fee inside the table's pay (R95). Answering is the week's send (point 483), so the weekly quest is forgone; a loss keeps the card's fights' gold (R45) and pays the rest of the squad's downs at the fee its reward deals (D-1112). Left or lost, the raiders take 2 × the card's value (point 638: 34.1 / 130.3 / 373.1 / 764.9 WP at Lv 6 / 9 / 14 / 19), at most the gold held (D-1166, reversing point 515's debt; the paper caps it too since D-1103 point 1276, section 6 point 51). Against a week with no raid, answering gains 1.4 WP at T1 and costs 4.4 / 37.8 / 168.2 WP at T2-T4, and leaving costs the take, the gold held at most (34.1 / 43.1 / 96.4 / 282.8 WP at T1-T4): **answer at every tier**. The clock (point 637) opens once the Prestige held reaches the table's at Lv 6, the T1 peak (a jump level, principle 12): `P.threats.raidFromHeld` 73, rounded down so the table's company at Lv 6 meets it, held the week Lv 6 is reached (week 35); the debt route (any faction below 0 favour) is off on the table, which holds no debt. Then a raid every 18 weeks on average: a gain of 0.08 WP a week at T1, a cost of 0.24 / 2.10 / 9.35 WP a week at T2-T4 (0.3 / 0.7 / 1.1% of the company's week, 1.0 / 3.5 / 4.0% of its progress; T1's row is its Lv 6 weeks only).
- Designer: "(1) yes, the warning ist he deadline. no "advance warning" for this. the deadline should be longer, eg, 4 weeks ish. ... (5) 2-3x i i think it should bite." (D-1103 point 486); "cut it. raid level is just based on prestige, which is the "ladder" in our game." (point 485); raids "start once the company holds a set Prestige (about week 10)" (the Events page, point 487); "pls fix raid so its not one level above the world then?" (point 501); "raids should only happen from T2 OR if you have negative favor. early raids too devasataing" / "raids should only start at certain prestige" / "that roughly correspond to level 6 mercs" (point 637); "losing a raid should be 2x its pay" (point 638); "failed raid should NOT put the company at debt -- if company has less gold that it would have taken, it just increase the raided debuff from -10 morale to -20" (point 670, D-1166; reverses point 515's "(1) lost raid should put you in debt if you have insufficient gold."); "raiders at the gate is a little too often. pls increase time btween it by 50%" (point 1257: 15-21 weeks, was point 515's "10-14*").
- **Reads:** the Prestige held at Lv 6 (the prestige block), the quests at the tier middles (T1 at Lv 6, the first raid's), R100's margin, `P.threats.raidEvery`, the T1 weekly ledger's gold, the injury fees (the misc block).
- **Check:** `R114` (`P.threats.raidFromHeld` the table's held at Lv 6; `P.threats.raidTake` the designer's 2). The cap at the gold held and the Raided −20 are the engine's (D-1166); the paper prices both since D-1103 point 1276 (not checked).
- **Status:** holds as the paper's reading (a tendency, D-1103 point 84; re-derived 2026-12-10 at one raid every 18 weeks). Since D-1103 point 1276 the paper caps the take at the gold held, as the engine does (D-1166; section 6 point 51): T1's purse is the weekly ledger's gold at the raid (132.3 WP, over the 34.1 take), from T2 the week's gold coming in (43.1 / 96.4 / 282.8 WP against the takes 130.3 / 373.1 / 764.9), so from T2 the table's company is short and a lost raid is Raided −20 (R115). On the full take (2026-12-09) answering cost 21.8 / 120.8 / 313.1 WP a raid at T2-T4, 1.21 / 6.71 / 17.40 a week. Was a raid every 12 weeks on average (point 515), 0.13 / 2.23 / 9.83 / 24.38 WP a week. D-1153 moved the clock from the third rung (43 held, week 9, a T1 card at Lv 4) to the held at Lv 6 (point 637) and the take from 2-3× rolled to 2× (point 638).

**R115. A moodlet's Morale, the raids' included: a point is 1% of the Morale to reach the merc's level, rounded, at least 1, fading evenly (R109).** Raided (−10 points over 8 weeks; −20 when the company held less than the take, D-1166) at Lv 6 / 9 / 14 / 19 is −1 every week / −4 → −1 / −8 → −1 / −15 → −2 (in all −8 / −17 / −36 / −67 Morale), its first week 25 / 44 / 73 / 88% of the level's step (Lv 6's step 4, its margin with the leeway 1.96: it holds no level-up); a level's step is 30.8 / 25.7 / 13.3 / 11.4 points (the Events page's "15 points cost about a level" holds at T3). At the walkthrough's margin with R34's leeway (1.96 / 5.39 / 1.63 / 1.43) it holds a merc's next level 0 / 0 / 7 / 8 of its 8 weeks; with raids answered (R114) it lands only on a lost one (5 / 20 / 30 / 30% of the raids, one every 15-21 weeks, point 1257), and its 8 weeks end before the next raid (15 weeks at the soonest). From T2 the table's company is short of the take (R114, D-1103 point 1276), so a lost raid is Raided −20 there: −7 → −1 / −17 → −2 / −30 → −4 at Lv 9 / 14 / 19 (in all −32 / −74 / −134 Morale), holding a merc's next level 2 / 8 / 8 of its 8 weeks; about −0.02 / −0.36 / −1.23 / −2.23 Morale a merc-week on average at T1-T4.
- Designer: "(4) ill guesswork 10 (see how the point -> morale translates though)." (D-1103 point 487); point 444 as R109; point 670 as R114.
- **Reads:** `P.morale.forLevel`; the walkthroughs' margins; the events block.
- **Check:** none (outside the table, R109).
- **Status:** shown, not checked (re-derived 2026-12-10; section 6 point 16 settled). Was −0.03 / −0.28 / −0.9 / −1.7 Morale a merc-week at one raid every 12 weeks (point 515).

**R116. Company mood is even and slight; the solo moments lean good and are slighter still.** Mood: the one roll's mood side (R111), 0.18 a week from week 10 (D-1153; was its own roll, 1 in 5), good or bad evenly; a good event gives 2.9 point-weeks a merc (everyone +3 for a week; A Holy Day +5 over 2 weeks to one race, about a third of the company), a bad one 3.2 (The Dread Hum to one gender, about half): −0.03 points a merc-week, about 0 (D-1131: the calm that skipped its bad side, +0.29 from T2, is removed with the bad roll's, R111). A ±3 swing is 1 / 1 / 2 / 4 Morale at Lv 6 / 9 / 14 / 19 (Lv 6 since D-1153, the first raid's level): 8 / 3 / 2 / 3% of the level's Morale, 11-25% of its step, for one week (re-derived 2026-12-09: Lv 19 asks 149, was 153). Solo moments: 1 in 3 a week to one merc, evenly among the moments that fit it, so one with kin and an origin faction gets +2 point-weeks a moment, one with an origin faction only +6 (An Old Comrade has no bad twin outside a conflict), kin only 0; spread over the company that is under 0.1 points a merc-week.
- Designer: "nah this is not that. this is like rimworlds' random aurora etc events. its just a random mood gain/loss. minor 1-1.5 star hotline events" (D-1103 point 494); the solo moments "1 in 3 a week, a merc not again within 6 weeks, ±3 Morale" (point 492).
- **Reads:** `P.events.sides.mood`, `P.events.mood`, `P.moments`, `P.moodlets.kinds`; the tier middles.
- **Check:** `R116` (mood's expected points a merc-week within ±0.1).
- **Status:** holds (D-1129; re-derived 2026-12-09: −0.03 points a merc-week). One race's third and one gender's half of the company, and Worried's 5 weeks left of a conflict, are Claude's readings.

**R117. A quest danger pays its threat's share on a one-fight quest: its foes +x is the fight's budget +x (the foes' HP, R95), so its rewards +x keep the pay a budget (R96); Dread Fog's start at a share s of HP is × 1 ÷ s the threat (the edge's state × s, R101), so its rewards +(1 ÷ s − 1), +100% at half HP.** On 2-3 fights the stronger normal fights wear the squad more, and that wear moves into the boss's state (R101's S ÷ S′): Blood Moon × 1.57 on 2 fights (a merc falls before the boss on 3), a regional danger × 1.34 / 1.49, Dread Fog × 2 on 2 (a merc falls on 3), against the pay's × 1.4 / 1.25 / 2: section 6 point 19.
- Designer: "all the scary quest mods like blood moon and dread fog should have exta reawrds, actually if you incraese foes, add extra rewards." (D-1103 point 478; the Events page: "by the same share ... the balance pass checks it on paper").
- **Reads:** `P.events` (`bloodMoon`, `regionFoes`, `dreadFogHp`, `dreadFogRewards`); R95, R96, R101.
- **Check:** `R117` (each danger's threat on one fight equals its pay; 2-3 fights shown in the events block); the engine's `makeFoes` scales the HP only (test/quest-places.test.ts).
- **Status:** holds (D-1129): the engine scaled the HP and the hits (× (1 + x)² the threat: Blood Moon × 1.96 for × 1.4 the pay) and scales the HP only now; Dread Fog's rewards +30% → +100%. For the table's squad a danger's card is still a loss (1 ÷ 1.4, 1 ÷ 1.25 and ½ of it, under edgeMargin), so it costs the week's quest (R111); a stronger company gets the same pay a budget.

### Notes, not checked

The designer, verbatim (2026-11-22, on the 11-17 lessons): "the rest are kinda meh you can just clean them up etc" (D-1100 point 18). They are notes, not rules, and nothing checks them:
- **Consumable counts a game** (Common 50-100 down to Mythic about 1 in 20 games; D-0970, D-0972, D-0973).
- **Raise-to-4★ supply:** about two raise-to-4★ items a run, a 5★ raise about never (D-0952, D-0953).
- **Home goods are the norm;** the Market is the dear path (D-0916).
- **The soft push:** no difficulty requires the Arsenal or any item; the smaller share of winnable quests without them is the only push (D-0979; R42's last column).

### Who sets each tunable

`balance-table.mjs --check` flags a tunable in `tools/balance/tunables.mjs` missing from this list. A tunable added in a pass is flagged to the designer. Today's values are the "tunables" block (section 5).
- **Fixed by the design** (a pass never moves them): `TIER_START` `TIER_PEAK` `TIER_MID` `SQUAD` and `SQUAD_MANPOWER` (the designer's 5, D-1103 point 925) `START_BUILDINGS` `STARTERS` `MAX_LEVEL` (`PRESTIGE_BUILDINGS` deleted, D-1103 point 1268: the Prestige places are read from the content, R11) (`BASIC_NEEDS` deleted, D-1139: the basic needs are read from the content).
- **The designer's:** `RELICS_PER_MERC` (the relic tickets loot deals a tier, per merc on the manpower row: the designer's "im not getting enough relics in my game", Claude's 1.5, D-1103 point 1073) `RECRUIT_FACTOR` (2.5, loot recruits a game over the manpower the rows add, D-1169) `REWARD_CHECK_PASS` (0.3, the reward check's pass rate the quest pay is booked at, D-1169) `ROUTE_SHARE` (0.9: the captive route earns "slightly less" than questing, the designer's, 0.9 Claude's, D-1173) `SKILL_GATE` (a good's skill gate by its tier, [1, 3, 6, 10], D-1167) `INJURY_FIRST` (the fee ladder's 1★ at 20 gold, D-1112; geometric up to the Lv 21 weekly quest's cap, D-1113) `TRAIT_SHARE` (0.05: ±1 / ±2 points ±5% / ±10% of the next level's Morale, D-1102 point 10) `INCREMENT` (D-1051) `EFF` (2026-11-18; Lv 21 250%, D-1100 point 17) `STEPS` `TOGGLES` `RELICS` `GOLD_LEVELS` (2026-11-18; Lv 21 40%, four levels, Claude's, D-1100 point 17; D-1237: `RELICS` = `RELIC_SHARE`, a typical held relic's; D-1238: `TOGGLES` took the 5 and 15 points the relics' cut freed, R17) `RELIC_SHARE` (the designer's relics' share 5 / 15 / 30%, D-1237, was 5 / 20 / 45%, D-1046; the anchors read it) `RELIC_VALUE_STAR` (4: the anchors' share is met at a 4★ Value, D-1103 point 766: "re-paper the relic effects, so that the OLD effect aim (45% i think) is assuming 4* value"; since D-1238 a relic's Value no longer multiplies its effect, `P.relic.valueBonus` gone, so it moves no number) `TOGGLE_NET` `TOGGLE_SHOWN` (D-1024; net 25 / 37.5 / 50%, D-1238) `GOLD_LEVEL_PCT` `GOLD_LEVEL_GROWTH` (D-1023) `QUEST` `ITEM_WP` (2026-11-18) `PURCHASES` (2 / 2 / 1.5 / 1: "T1 is perfect at 2. T2 should be increased to 2 (its a bit too slow). T3 increased to 1.5, T4 to 1", D-1103 point 979) `SIDE_PEG` (2026-11-18) `GOODS_MARKUP` (D-1085) `MANPOWER` (D-1046, D-1070, D-1073) `MANPOWER_LIMIT` (D-1081; Lv 4 10, D-1161) `MANPOWER_LIMIT_OVER` (1, the limit past Lv 4 the row + 1, D-1103 point 611, D-1144) `MANPOWER_LIMIT_TOP` (36 at Lv 21, D-1161) `WP_TO_GOLD` (accepted 2026-11-19) `OPENING_OUT` `RAW_VALUE` (D-1046) `RELIC_ANCHORS` (D-1046; the Lv 21 5★ Claude's) `LEVEL_WEEKS` (D-1079) `THRALLS_PER_MASTER` (D-1060; the thrall's upkeep share is derived from parity since D-1103 point 1269, R37: `THRALL_UPKEEP_SHARE` deleted) `INN_IR_TOP` (D-1099 point 15's +300%; 4.5, D-1103 point 1131) `COIN_SHARE` (D-1100 point 1) `START_WOOD` (D-1100 point 5; read as 10 WP since D-1103 point 977, Claude's) `PRODUCTION_BONUS` (0: "you can ditch the 5%", D-1103 point 972) `BOX_SHARE` (D-1100 point 14) `ESCAPE_WEEKS` (the escape attempt "1 every 24 weeks, can be less", D-1103 point 487) `DEBT_RAID_WEEKS` (a debtor "on average maybe one raid every 18 weeks", point 487) `NO_EVENT_SHARE` (0.2: "sometimes can be no events too (liek 20% of the time or something?)", D-1103 point 635, D-1153) `FIRST_EVENT_WEEK` (10: "events should only start from like week 10", point 635) `RAID_TAKE` (2: "losing a raid should be 2x its pay", point 638) `LEEWAY_MAX` (2: "if neede you can give 1-2 morale leeways to the leveling requirements", point 504; R34's leeway is one everyday moodlet's Morale, at most this; D-1132; with the rival a fixed 1 Morale, point 516, the leeway is 1 at every level and the cap does not bind, D-1133).
- **Claude's** (open to the designer): `INJURY_CAP_SHARE` (⅔ of a won quest's profit share, accepted by the designer, D-1112) `SOFT_CAP` (the designer's 20) `GRIND` `POINTS_PER_WP` `TOGGLE_MIN` `TILE_STEP_GOLD` (D-1066) `WALK_MEDIUM` `WALK_OFFICE` `WALK_MARKET` `WALK_ORDER` `WALK_MAKERS` `WALK_MATERIALS` (the walkthrough's plan, D-1045, D-1050, D-1055; `WALK_MARKET` E-0383; `WALK_MATERIALS` D-1139: the Work Yard's clay yield at Lv 1) `MORALE_STAFF` `PRESTIGE_STAFF` (beyond the designer's Lv 16 / 21 splits) `OLD_MORALE_POINTS` (D-1054) `OLD_FORGE_MODS` (D-1178: the Forge's tier-step and upgrade mods 0.05 / 0.25, frozen as the Warden's Resistance's inputs when the Forge went) `UNMET_ITEMS` `ROOM_RELIC_SHARE` `DRAW_MIN` (R79's check) `LAW1_LEVEL_WP` (R124: the item sizes as the designer's law found them, point 980, HEAD's derivation then) `LAW2_BAND` (R125's band, 0.6-1.45, the Tailor 1.6-2.4, the Scriptorium 0.35-1.45: Claude's, section 6) `RECIPE_YIELD` (4: E-0447's best whole number, under the designer's "i think "n" is correct", D-1103 points 973, 977) (`SEED_WP` deleted, D-1103 point 1293: no seeds) `PROGRESS_SHARE` (a check target only) `BOUGHT` `GOODS_SHARE` `UNLIMITED_COUNT` `OFFERS` `SUPPLY_SPREAD` `RUNG_WEEKS` (from "every few weeks") `WAGE_SHARE` `WORK_XP` `WORK_XP_PER_LEVEL` `SKILL_XP_WORK`.

## 4. The Core Balancing Table

Generated by `node tools/balance-table.mjs --doc` from the tunables; never edited by hand. One row a level, Lv 1 to 21. **The columns:** the level and its tier; the row's target Effectiveness (R16) and the Merc WP it gives (R2); progression a merc (the gap to the row below, R3); manpower (R8); the company's WP: production, every merc's WP with the Morale staff at E − toggles, and consumption (R1, R3); the Morale, Prestige, decay and surplus shares of the production (R4, R5: in T1 the Morale share is the walkthrough's draw and the surplus the stock carried, under 0 paid by the opening at Lv 1-2, R24); Morale WP, the Morale buildings' Effectiveness and their staff's WP (R12); Prestige WP and its toggles' goods (R7); the split into squad, producers, Morale staff and Prestige staff (R8-R11) and the Prestige completeness it gives; Morale WP a merc and the Morale to reach the level (R34); the weekly quest, its surplus on a win and expected, the side incomes and the progress a week (R44-R47) and its share of the company's week (R48); purchases a week and the price of a purchase in WP and gold (R49); the multiplier the 25% progress check would need; weeks at the level and the week reached (R50).

<!-- balance:key-table:start -->
| Level | Tier | Effectiveness | Merc WP | Progression a merc | Manpower | Company WP = production = consumption (R1) | Morale share (T1: the walkthrough's draw) | Prestige share | Decay share (half from Morale, half from Prestige, R5) | Surplus share = stock carried (T1; under 0 the opening stock pays, R24) | Morale WP | Morale buildings' Effectiveness | Morale staff WP (at it) | Prestige WP | Prestige goods WP (its toggles) | Squad | Producers | Morale staff | Prestige staff | Prestige completeness | Morale WP a merc | Morale to reach this level (shown) | Weekly quest | Quest surplus on a win | Quest surplus expected | Side incomes (½ the quest surplus) | Progress WP a week (the quest's whole surplus + side incomes, D-1058) | Progress / company WP | Purchases a week | Price of a purchase (WP, its tier's one price) | Price of a purchase (gold) | Multiplier the 25% check needs | Weeks at the level | Week reached |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | T1 | 0% | 1 | 0 | 3 | 3 | 114% | 0% | 2.0% | -16% | 3.4 | 0% | 0 | 0 | 0 | 1 | 2 | 0 | 0 | 0 of 9 = 0% | 1.14 | 0 | Easy | 1.2 | 0.7 | 0 | 0.9 | 30% | 2 | 1.8 | 18 | 1.58x (has 2.15x) | 1 | 0 |
| 2 | T1 | 0% | 1.50 | 0.50 | 3 | 4.5 | 76% | 32% | 2.0% | -10% | 3.4 | 0% | 0 | 1.5 | 0 | 1 | 1 | 0 | 1 | 1 of 9 = 11% | 1.14 | 0 | Easy | 1.8 | 1.0 | 0.5 | 2.1 | 47% | 2 | 1.8 | 18 | 1.58x (has 2.15x) | 2 | 1 |
| 3 | T1 | 3% | 2.05 | 0.55 | 5 | 10.3 | 74% | 24% | 2.0% | 0% | 7.6 | 3% | 0 | 2.5 | 0 | 2 | 1.8 | 0 | 1.3 | 1.3 of 9 = 14% | 1.52 | 3 | Easy | 4.9 | 2.7 | 1.4 | 3.6 | 35% | 2 | 1.8 | 18 | 1.49x (has 2.15x) | 4 | 3 |
| 4 | T1 | 5% | 2.63 | 0.58 | 6 | 15.8 | 58% | 24% | 2.0% | 16% | 9.1 | 5% | 0 | 3.8 | 0 | 2 | 2.5 | 0 | 1.5 | 1.5 of 9 = 17% | 1.52 | 6 | Easy | 6.4 | 3.5 | 1.8 | 4.7 | 30% | 2 | 1.8 | 18 | 1.58x (has 2.15x) | 13.9 | 7 |
| 5 | T1 | 8% | 3.22 | 0.60 | 7 | 22.6 | 59% | 24% | 2.0% | 15% | 13.3 | 8% | 0 | 5.4 | 0 | 2 | 3.3 | 0 | 1.8 | 1.8 of 9 = 19% | 1.90 | 9 | Easy | 7.8 | 4.3 | 2.2 | 5.7 | 25% | 2 | 1.8 | 18 | 1.67x (has 2.15x) | 13.9 | 21 |
| 6 | T1 | 10% | 3.85 | 0.63 | 8 | 30.8 | 49% | 24% | 2.0% | 25% | 15.2 | 10% | 0 | 7.4 | 0 | 2 | 4 | 0 | 2 | 2 of 9 = 22% | 1.90 | 13 | Easy | 9.3 | 5.2 | 2.6 | 6.9 | 22% | 2 | 1.8 | 18 | 1.75x (has 2.15x) | 13.9 | 35 |
| 7 | T2 | 18% | 4.72 | 0.87 | 10 | 47.2 | 74% | 24% | 1.8% | 0% | 35.0 | 13% | 0 | 11.4 | 0.5 | 3 | 4.6 | 0 | 2.4 | 2.4 of 9 = 27% | 3.50 | 17 | Medium | 27.9 | 12.8 | 6.4 | 17.4 | 37% | 2 | 11.7 | 117 | 1.79x (has 2.45x) | 14.8 | 49 |
| 8 | T2 | 26% | 5.67 | 0.95 | 12 | 68.0 | 74% | 24% | 1.8% | 0% | 50.3 | 16% | 0 | 16.5 | 1.3 | 3 | 6.2 | 0 | 2.8 | 2.8 of 9 = 31% | 4.19 | 26 | Medium | 33.4 | 15.4 | 7.7 | 20.6 | 30% | 2 | 11.7 | 117 | 1.89x (has 2.45x) | 14.8 | 63 |
| 9 | T2 | 34% | 6.70 | 1.03 | 14 | 93.8 | 74% | 25% | 1.7% | 0% | 69.1 | 19% | 0 | 23.0 | 2.4 | 3 | 7.8 | 0 | 3.2 | 3.2 of 9 = 36% | 4.94 | 35 | Medium | 39.3 | 18.1 | 9.1 | 23.4 | 25% | 2 | 11.7 | 117 | 2.01x (has 2.45x) | 14.8 | 78 |
| 10 | T2 | 42% | 7.81 | 1.11 | 16 | 123.9 | 73% | 25% | 1.7% | 0% | 90.7 | 22% | 6.7 | 31.0 | 4.0 | 3 | 8.4 | 1 | 3.6 | 3.6 of 9 = 40% | 5.67 | 44 | Medium | 45.6 | 21.0 | 10.5 | 27.2 | 22% | 2 | 11.7 | 117 | 2.11x (has 2.45x) | 14.8 | 93 |
| 11 | T2 | 50% | 9 | 1.19 | 18 | 159 | 73% | 26% | 1.7% | 0% | 115.7 | 25% | 15 | 40.7 | 6 | 3 | 9 | 2 | 4 | 4 of 9 = 44% | 6.43 | 53 | Medium | 52.4 | 24.2 | 12.1 | 31.3 | 20% | 2 | 11.7 | 117 | 2.21x (has 2.45x) | 14.8 | 108 |
| 12 | T3 | 64% | 10.66 | 1.66 | 19 | 198.0 | 70% | 28% | 1.6% | 0% | 139.4 | 29% | 16.8 | 55.3 | 10.0 | 3 | 9.6 | 2 | 4.4 | 4.4 of 9 = 49% | 7.34 | 62 | Hard | 90.5 | 36.7 | 18.3 | 48.1 | 24% | 1.50 | 39.8 | 398 | 2.39x (has 2.75x) | 26.0 | 123 |
| 13 | T3 | 78% | 12.46 | 1.80 | 21 | 255.4 | 70% | 29% | 1.6% | 0% | 178.4 | 33% | 18.6 | 72.9 | 15.1 | 3 | 11.2 | 2 | 4.8 | 4.8 of 9 = 53% | 8.49 | 72 | Hard | 105.2 | 42.7 | 21.4 | 53.4 | 21% | 1.50 | 39.8 | 398 | 2.49x (has 2.75x) | 26.0 | 149 |
| 14 | T3 | 92% | 14.40 | 1.94 | 23 | 318.8 | 69% | 29% | 1.6% | 0% | 219.9 | 37% | 30.8 | 93.8 | 21.5 | 3 | 11.8 | 3 | 5.2 | 5.2 of 9 = 58% | 9.56 | 83 | Hard | 120.9 | 49.1 | 24.5 | 59.7 | 19% | 1.50 | 39.8 | 398 | 2.58x (has 2.75x) | 26.0 | 175 |
| 15 | T3 | 106% | 16.48 | 2.08 | 25 | 391.2 | 68% | 30% | 1.6% | 0% | 266.7 | 41% | 45.1 | 118.3 | 29.1 | 3 | 12.4 | 4 | 5.6 | 5.6 of 9 = 62% | 10.67 | 94 | Hard | 137.6 | 55.9 | 28.0 | 67.9 | 17% | 1.50 | 39.8 | 398 | 2.67x (has 2.75x) | 26.0 | 201 |
| 16 | T3 | 120% | 18.70 | 2.22 | 27 | 473.0 | 67% | 31% | 1.5% | 0% | 318.9 | 45% | 61.6 | 146.8 | 38.3 | 3 | 13 | 5 | 6 | 6 of 9 = 67% | 11.81 | 105 | Hard | 155.4 | 63.2 | 31.6 | 76.6 | 16% | 1.50 | 39.8 | 398 | 2.76x (has 2.75x) | 26.0 | 227 |
| 17 | T4 | 146% | 22.14 | 3.44 | 28 | 579.4 | 65% | 34% | 1.5% | 0% | 375.5 | 56% | 70.2 | 195.3 | 53.5 | 3 | 13.4 | 5 | 6.6 | 6.6 of 9 = 73% | 13.41 | 117 | Nightmare | 362.9 | 125.3 | 62.6 | 174.0 | 30% | 1 | 232.6 | 2326 | 2.64x (has 3.05x) | 39.9 | 253 |
| 18 | T4 | 172% | 25.84 | 3.70 | 29 | 699.5 | 62% | 36% | 1.4% | 0% | 436.7 | 67% | 79.3 | 252.9 | 71.8 | 3 | 13.8 | 5 | 7.2 | 7.2 of 9 = 80% | 15.06 | 133 | Nightmare | 423.8 | 146.9 | 73.4 | 202.6 | 29% | 1 | 232.6 | 2326 | 2.67x (has 3.05x) | 39.9 | 293 |
| 19 | T4 | 198% | 29.80 | 3.96 | 30 | 834 | 60% | 38% | 1.4% | 0% | 502.3 | 78% | 89 | 320.4 | 93.6 | 3 | 14.2 | 5 | 7.8 | 7.8 of 9 = 87% | 16.74 | 149 | Nightmare | 488.9 | 169.8 | 84.9 | 232.6 | 28% | 1 | 232.6 | 2326 | 2.70x (has 3.05x) | 39.9 | 332 |
| 20 | T4 | 224% | 34.02 | 4.22 | 32 | 1003.6 | 59% | 40% | 1.3% | 0% | 592.2 | 89% | 119.1 | 398.3 | 119.1 | 3 | 14.6 | 6 | 8.4 | 8.4 of 9 = 93% | 18.51 | 166 | Nightmare | 558.2 | 194.2 | 97.1 | 265.3 | 26% | 1 | 232.6 | 2326 | 2.76x (has 3.05x) | 79.8 | 372 |
| 21 | T4 | 250% | 38.50 | 4.48 | 34 | 1193.5 | 58% | 41% | 1.3% | 0% | 691.0 | 100% | 154 | 487.5 | 148.5 | 3 | 15 | 7 | 9 | 9 of 9 = 100% | 20.32 | 184 | Nightmare | 632.0 | 220.3 | 110.1 | 300.0 | 25% | 1 | 232.6 | 2326 | 2.82x (has 3.05x) | 0 | 452 |
<!-- balance:key-table:end -->

**What `--check` finds today** (the indicators, then what is left open as a rule rather than a number):

<!-- balance:indicators:start -->
- **R40**: Lv 6 (T1's peak): 3 Prestige of purchases still wait for the Prestige held (tunable: the Prestige a purchase holds (the peaks, R40))

Left open, a rule and not a number:
- T2: 17.7 relics come (loot 15.7 + the ladder 2; the Reliquary's 0 at the anchor's star or above sit outside, D-1103 point 710) against the 27 the anchors give the mercs (one each, D-1179; accepted, D-1099 point 24)
- T4: 56.8 relics come (loot 50.8 + the ladder 6; the Reliquary's 0 at the anchor's star or above sit outside, D-1103 point 710) against the 51 the anchors give the mercs (one each, D-1179; accepted, D-1099 point 24)
- The star cap (D-0298: a skill stops at 4 levels a star + 1) holds a Job skill under the merc's level for low-star workers: skill = level needs 2.5★ at Lv 11, 3.8★ at Lv 16, 5★ at Lv 21. By design (D-1100 point 7): 4★ workers carry the table to Lv 16-17, and 5★ workers for Lv 18-21 are the endgame's find.
- Quarters' per-merc picks (D-1103 point 540: "optional extras"; 1 a tier at T2-T4 from pools of 20 / 20 / 16) sit outside the options and the walkthrough, so every threshold is reached without them; a merc's pick drawn is Morale over its row, like a room relic's.
- A Prestige building's unique bonus (up to 30% Effectiveness, D-1103 points 1188, 1189) is half in the table: +15% at T4 only (none at Lv 16, the whole at Lv 21, as the gold levels), taken out of the Prestige buildings' gold levels (40% -> 25% at Lv 21), so their Effectiveness row holds; its other half, and a relic's star in Prestige, sit outside the table, as the ladder's prizes do.
<!-- balance:indicators:end -->

## 5. Derived blocks

Generated by `--doc`, like the table. Each block keeps its marker name, which the cites in `params.ts` name (`balance-numbers.md "key-table"` and the like: that page now points here).

### The opening and the walkthroughs

The opening stock and gold (R24-R26), the paper walkthrough of T1 by level, by good and by week, and the walkthroughs of T2 to T4.

<!-- balance:opening:start -->
|  | Value | How (every term a row's) |
|---|---|---|
| Starting gold | 430 | the lowest point of T1's gold on the ledgers below (a week's spending before its pay): the quest's surplus gold over its 1x part and the side incomes, against the T1 purchases a week's gold part (3.0 WP: 1.97 x 15 gold at Lv 1-3, D-1165; the T1.5 price from Lv 4), the purchases' materials the row buys at the stall from Lv 3 (D-1087 point 2) and the wages, so gold never goes under 0 |
| Starting wood (the Hygiene draw and the purchases' goods part) | 10.0 WP | the larger of START_WOOD (10 WP, the designer's 10 wood at 1 WP a wood: 26.38 wood today, R26) and wood's lowest point (7.5 WP; the purchases' goods part 1.6 WP a week at Lv 1-3: 1.97 x 0.8 WP, all wood on every line, D-1165) |
| Starting building materials (the purchases' goods part, D-1136) | 0 clay, 0 stone, 0 hides | each its lowest point (R24-R26): before the stall stands (Lv 3) the walkthrough's own buys (the Library, the need buildings and their makers, the Contracts Office, the Market: builds and yields, T1 purchases, D-1165) pay their lines' T1 materials (wood 100% / clay 0% / hides 0% / stone 0%); from the stall the tree's T1 mix (wood 100%) at Lv 1-3 and its T1.5 mix (clay 36% / hides 31% / stone 19% / wood 14%) at Lv 4-6, the materials no standing maker makes bought there for their draw past the pull's |
| Starting goods (the ration goods drawn: not linen, not herbs) | 9.5 WP | each good's lowest point: its draw less its makers' work (the producers and the squad, its 1x part as goods, R1) and the pull's goods of it (the T1 goods by maker, below; the opening Librarian off Lv 1's producers) |
| Starting stock | 10.94 vegetables, 14.11 water, 26.38 wood, 0 herbs, 0 linen, 0 clay, 0 stone, 0 hides | at each good's value |
| Goods left at the T1 peak | 211.7 WP | the T1 surplus column's goods on the level ledger; drawn at Lv 7 over its weeks (1.43 WP a merc-week on top of its row's goods, counted in Lv 8's threshold) |
| Gold at the T1 peak | 75 | carried into T2: its price is pinned at its middle row, so its early levels need it (the T2 walkthrough); no separate tier-upgrade sink |
| Manpower limit at the start | 5 | the Lv 1 row; rung 0 adds 1 |
| Rooms (and cells) | Lv 3: 12 g / Lv 7: 58 g / Lv 9: 78 g / Lv 11: 104 g / Lv 13: 237 g / Lv 15: 302 g / Lv 18: 1351 g / Lv 21: 2000 g | D-1103 point 930: room k (a hold slot of 4 beds, the first with the build) at the key table's price at the first level whose manpower passes its beds, rising room by room; the last for every further room. D-1103 point 933: the engine charges the designer's gold (base.housing.gold: 12 / 50 / 200 / 400 / 800 / 1600 / 10000 / 20000, the last for every further room); this row gives each room's materials share |

**The paper walkthrough of T1** (balance.md principle 5: a failure is reproduced here first): a company that plays the table, one row a level. Morale needs: the Mess Hall with the Library at Lv 1, then one basic need building a level (Food, Drink, Medicine, Hygiene, Clothing); the company reaches T2 on 5 of the 7 T1 goods (D-1103 point 607): Entertainment (smokeleaf) and Quarters (hides) wait for later; no linen and no herbs at the start (D-1046), so Clothing is unmet (its penalty counted in the threshold) and Medicine undrawn (no penalty) until their buildings; a company that makes no linen is short where Clothing first counts, unless it makes the Morale another way (e.g. the Mess Hall's T2 goods early: no rule forces Clothing). Early producers: the Work Yard (Athletics), the Farm (Nature) and the Hunter's Lodge (Survival), common skills every merc has.

| Lv | From week | Weeks | Mercs (squad / Librarians / producers); the rungs' limit at its reach | Need buildings serving (out: no good yet) | Purchases this level (before) | Goods made a week (WP) | Drawn a merc-week (the item x needs drawn) | A tier-1 item's draw (WP) | Home cover | Morale a merc gets | Morale to reach the next level | A gloomy merc (−1 / −2 old points, a trait 10% / 20% of the next level's Morale): as is; with the next need building early | With no linen ever: Morale | Prestige held / in use at the end | Gold at the start | Stock at the start (WP) | XP to next: a quester's quests / a home worker's weeks |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 1 | 3 (1 / 1 / 1); 5 | 1 (Clothing, Medicine out: −1.9) | 4 (0) | 2 | 1.14 | 0.379 | 100% | 1.9 | 0 | 1.9 / 1.9; 5.7 / 5.7 | 1.9 | 15 / 6 | 430 | 26.7 | 15: 1 quests / 1 weeks |
| 2 | 1 | 2 | 3 (1 / 1 / 1); 5 | 2 (Clothing, Medicine out: −1.9) | 4 (4) | 3 | 1.14 | 0.379 | 100% | 5.7 | 3 | 5.5 / 5.4; 9.3 / 9.2 | 5.7 | 25 / 12 | 376 | 22.2 | 32: 2.0 quests / 2.0 weeks |
| 3 | 3 | 4 | 5 (2 / 1.3 / 1.8); 6 | 3 (Clothing out: −1.9) | 7.9 (8) | 7.7 | 1.52 | 0.379 | 100% | 9.5 | 6 | 9.2 / 8.9; 13.0 / 12.7 | 9.5 | 38 / 24 | 344 | 18.3 | 66: 4 quests / 4 weeks |
| 4 | 7 | 13.9 | 6 (2 / 1.5 / 2.5); 7 | 4 (Clothing out: −1.9) | 27.4 (15.9) | 11.8 | 1.52 | 0.379 | 100% | 13.3 | 9 | 12.8 / 12.4; 16.6 / 16.2 | 13.3 | 54 / 54 | 301 | 17.2 | 239: 13.9 quests / 13.9 weeks |
| 5 | 20.9 | 13.9 | 7 (2 / 1.8 / 3.3); 10 | 5 | 25.3 (43.3) | 16.9 | 1.90 | 0.379 | 100% | 19.0 | 13 | 18.3 / 17.7; 18.3 / 17.7 | 13.3 | 74 / 74 | 234 | 53.6 | 249: 13.8 quests / 13.8 weeks |
| 6 | 34.7 | 13.9 | 8 (2 / 2 / 4); 10 | 5 | 27.4 (68.6) | 23.1 | 1.90 | 0.379 | 100% | 19.0 | 17 | 18.1 / 17.3; 18.1 / 17.3 | 13.3 (short: linen, or the Morale another way, e.g. T2 goods early) | 114 / 114 | 170 | 105.5 | 260: 13.9 quests / 13.9 weeks |

**The T1 goods by maker** (D-1050, D-1053, R80): each basic good a week, WP: drawn (the mercs' items or rations, wood with the purchases' goods part of 1.6) = made (the producers and the squad on its standing makers, in proportion to its draw less the pull's goods of it: the squad's week counts as goods one for one, R1, D-1100 point 23) + the pull's goods of it (each looted good as itself, D-1100 point 11; the purchases' materials also what the row buys at the stall from Lv 3) + the stock. The opening holds each good's lowest point.

| Lv | Makers standing | Producers' and the squad's WP / the pull's T1 goods WP | vegetables: drawn / made / pull (+ stall); stock start → end | water: drawn / made / pull (+ stall); stock start → end | wood: drawn / made / pull (+ stall); stock start → end | linen: drawn / made / pull (+ stall); stock start → end | herbs: drawn / made / pull (+ stall); stock start → end | clay: drawn / made / pull (+ stall); stock start → end | stone: drawn / made / pull (+ stall); stock start → end | hides: drawn / made / pull (+ stall); stock start → end |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Work Yard, Farm | 2 / 0.06 | 1.14 / 0.41 / 0.01; 7.5 → 6.8 | 1.14 / 0 / 0.01; 7.9 → 6.8 | 4.34 / 1.59 / 0.01; 11.4 → 8.6 | not drawn; 0 → 0.0 | not drawn; 0 → 0.0 | 0 / 0 / 0.01; 0 → 0.0 | 0 / 0 / 0.01; 0 → 0.0 | 0 / 0 / 0.01; 0 → 0.0 |
| 2 | Work Yard, Farm | 3 / 0.08 | 1.14 / 0.68 / 0.01; 6.8 → 5.9 | 1.14 / 0.68 / 0.01; 6.8 → 5.9 | 2.74 / 1.64 / 0.01; 8.6 → 6.4 | not drawn; 0.0 → 0.0 | not drawn; 0.0 → 0.0 | 0 / 0 / 0.01; 0.0 → 0.0 | 0 / 0 / 0.01; 0.0 → 0.0 | 0 / 0 / 0.01; 0.0 → 0.0 |
| 3 | Work Yard, Farm, Hunter's Lodge | 7.69 / 0.23 | 1.90 / 1.75 / 0.03; 5.9 → 5.4 | 1.90 / 1.75 / 0.03; 5.9 → 5.4 | 3.48 / 2.33 / 0.03 (+ 0.96); 6.4 → 5.8 | not drawn; 0.0 → 0.1 | 1.90 / 1.87 / 0.03; 0.0 → 0.0 | 0 / 0 / 0.03; 0.0 → 0.1 | 0 / 0 / 0.03; 0.0 → 0.1 | 0 / 0 / 0.03; 0.0 → 0.1 |
| 4 | Work Yard, Farm, Hunter's Lodge | 11.81 / 0.30 | 2.28 / 3.02 / 0.04; 5.4 → 16.2 | 2.28 / 3.02 / 0.04; 5.4 → 16.2 | 3.85 / 3.54 / 0.04 (+ 1.19); 5.8 → 18.5 | not drawn; 0.1 → 0.7 | 2.28 / 2.24 / 0.04; 0.0 → 0.0 | 0 / 0 / 0.04; 0.1 → 0.7 | 0 / 0 / 0.04; 0.1 → 0.7 | 0 / 0 / 0.04; 0.1 → 0.7 |
| 5 | Work Yard, Farm, Hunter's Lodge, Tailor (+ the Farm's flax) | 16.93 / 0.36 | 2.65 / 3.84 / 0.05; 16.2 → 33.2 | 2.65 / 3.84 / 0.05; 16.2 → 33.2 | 3.46 / 4.02 / 0.05 (+ 0.68); 18.5 → 36.3 | 2.65 / 2.61 / 0.05; 0.7 → 0.7 | 2.65 / 2.61 / 0.05; 0.0 → 0.0 | 0.40 / 0.02 / 0.05 (+ 0.34); 0.7 → 0.8 | 0.22 / 0 / 0.05 (+ 0.17); 0.7 → 0.7 | 0.35 / 0 / 0.05 (+ 0.30); 0.7 → 0.7 |
| 6 | Work Yard, Farm, Hunter's Lodge, Tailor (+ the Farm's flax) | 23.10 / 0.45 | 3.03 / 5.55 / 0.06; 33.2 → 68.9 | 3.03 / 5.55 / 0.06; 33.2 → 68.9 | 3.35 / 5.72 / 0.06 (+ 0.22); 36.3 → 73.1 | 3.03 / 2.98 / 0.06; 0.7 → 0.7 | 3.03 / 2.98 / 0.06; 0.0 → 0.0 | 0.77 / 0.31 / 0.06 (+ 0.55); 0.8 → 2.8 | 0.42 / 0 / 0.06 (+ 0.36); 0.7 → 0.7 | 0.67 / 0 / 0.06 (+ 0.61); 0.7 → 0.7 |

**The T1 opening week by week, whole producers** (D-1054): each week every producer works one standing maker, the one whose goods hold the fewest weeks of their net draw (herbs and linen first until their week is covered: no opening stock); researched makers stand from week 2; the squad's members are hands among them (its 1x part as goods). Stock from the written opening (WP); the opening holds each good's lowest point of this ledger (from a zero stock) or the level ledger above.

| Week | Lv | Producers' work by maker (WP) | vegetables | water | wood | linen | herbs | clay | stone | hides | Gold |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | Library 1, Work Yard 1, squad 1 | 2.91 | 4.19 | 10.01 | 0 | 0 | 0 | 0 | 0 | 417 |
| 2 | 1 | Library 1, Work Yard 1, squad 1 | 2.00 | 3.03 | 6.53 | 0 | 0 | 0 | 0 | 0 | 341 |
| 3 | 3 | Library 2, Work Yard 2, squad 2 | 2.33 | 2.38 | 7.30 | 0 | 0 | 0 | 0 | 0 | 352 |
| 4 | 4 | Library 2.50, Work Yard 2.50 | 1.15 | 1.98 | 6.28 | 0 | 0 | 0 | 0 | 0 | 302 |
| 5 | 4 | Library 2.50, Work Yard 3.50, Farm 1 | 0.24 | 2.03 | 5.30 | 0 | 0 | 0 | 0 | 0 | 268 |
| 6 | 4 | Library 2.50, Garden 2, Work Yard 2, Farm 1, squad 4 | 2.87 | 0.60 | 2.56 | 0 | 0 | 0 | 0 | 0 | 283 |
| 7 | 4 | Library 2.50, Work Yard 4.50, Garden 2, Farm 2 | 2.50 | 0 | 1.53 | 0 | 0 | 0 | 0 | 0 | 247 |
| 8 | 4 | Library 2.50, Garden 2.50, Work Yard 2.50, Farm 2, Hunter's Lodge 1, squad 5 | 5.02 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 233 |
| 9 | 4 | Library 2.50, Garden 2.50, Work Yard 3.50, Hunter's Lodge 2, squad 5 | 2.28 | 0 | 1.19 | 0 | 0 | 0 | 0 | 0 | 257 |
| 10 | 4 | Library 2.50, Garden 2.50, Work Yard 4.50, Hunter's Lodge 2.50, squad 5 | 0 | 0.79 | 2.82 | 0 | 0 | 0 | 0 | 0 | 270 |
| 11 | 4 | Library 2.50, Garden 2.50, Work Yard 4.50, Hunter's Lodge 2.50, squad 5 | 0 | 1.73 | 4.29 | 0 | 0 | 0 | 0 | 0 | 259 |
| 12 | 4 | Library 2.50, Garden 2.50, Work Yard 2.50, Farm 2.50, Hunter's Lodge 2.50, squad 5 | 1.25 | 1.31 | 3.66 | 0 | 0 | 0 | 0 | 0 | 277 |
| 13 | 5 | Library 3, Work Yard 5, Garden 2.50, Farm 2.50, Hunter's Lodge 2.50 | 1.06 | 0.56 | 2.49 | 0 | 0 | 0 | 0 | 0 | 256 |
| 14 | 5 | Library 3, Garden 2.50, Work Yard 2.50, Farm 2.50, Hunter's Lodge 2.50, Tailor 1, squad 5 | 0 | 0 | 0.71 | 0 | 0 | 0 | 0 | 0 | 258 |
| 15 | 5 | Library 3, Garden 2.50, Work Yard 2.50, Farm 2.50, Hunter's Lodge 2.50, Tailor 2, squad 6 | 0 | 0 | 1.02 | 0 | 0 | 0 | 0 | 0 | 304 |
| 16 | 5 | Library 3, Garden 2.50, Work Yard 2.50, Farm 2.50, Hunter's Lodge 3, Tailor 2.50, squad 6 | 0 | 0 | 1.18 | 0 | 0 | 0 | 0 | 0 | 338 |
| 17 | 5 | Library 3, Garden 2.50, Work Yard 2.50, Farm 2.50, Hunter's Lodge 3, Tailor 2.50, squad 6 | 5.23 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 319 |
| 18 | 5 | Library 3, Garden 2.50, Work Yard 2.50, Farm 2.50, Hunter's Lodge 3, Tailor 2.50, squad 6 | 7.67 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 370 |
| 19 | 5 | Library 3, Garden 2.50, Work Yard 2.50, Farm 2.50, Hunter's Lodge 3, Tailor 2.50, squad 6 | 8.34 | 0 | 0.81 | 0 | 0 | 0 | 0 | 0 | 431 |
| 20 | 5 | Library 3, Garden 2.50, Work Yard 2.50, Farm 2.50, Hunter's Lodge 3, Tailor 2.50, squad 6 | 8.84 | 0.02 | 0.38 | 0 | 0 | 0.80 | 0 | 0 | 498 |
| 21 | 6 | Library 3.50, Work Yard 5.50, Garden 3, Farm 2.50, Hunter's Lodge 3, Tailor 3 | 5.61 | 0 | 0.04 | 0 | 0 | 0.79 | 0 | 0 | 489 |
| 22 | 6 | Library 3.50, Garden 3, Work Yard 4, Farm 3.50, Hunter's Lodge 3, Tailor 3, squad 6 | 1.75 | 0 | 0 | 0 | 0 | 0.79 | 0 | 0 | 321 |
| 23 | 6 | Library 3.50, Garden 3, Work Yard 5, Farm 4.50, Hunter's Lodge 3.50, Tailor 3, squad 7 | 0 | 1.65 | 2.05 | 0 | 0 | 1.13 | 0 | 0 | 351 |
| 24 | 6 | Library 3.50, Garden 3, Work Yard 5, Farm 4.50, Hunter's Lodge 3.50, Tailor 3, squad 7 | 2.47 | 2.59 | 3.09 | 0 | 0 | 1.32 | 0 | 0 | 432 |
| 25 | 6 | Library 3.50, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3, squad 7 | 4.27 | 4.42 | 5.11 | 0 | 0 | 1.71 | 0 | 0 | 499 |
| 26 | 6 | Library 3.50, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3, squad 7 | 6.07 | 6.29 | 7.08 | 0 | 0 | 2.05 | 0 | 0 | 577 |
| 27 | 6 | Library 3.50, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3, squad 7 | 7.84 | 8.06 | 9.04 | 0 | 0 | 2.44 | 0 | 0 | 653 |
| 28 | 6 | Library 3.50, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3.50, squad 7 | 9.56 | 9.86 | 10.98 | 0 | 0 | 2.82 | 0 | 0 | 727 |
| 29 | 6 | Library 3.50, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3.50, squad 7 | 17.35 | 8.81 | 9.83 | 0 | 0 | 2.80 | 0 | 0 | 800 |
| 30 | 6 | Library 3.50, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3.50, squad 7 | 20.57 | 9.86 | 11.03 | 0 | 0 | 2.79 | 0 | 0 | 871 |
| 31 | 6 | Library 3.50, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3.50, squad 7 | 22.09 | 11.46 | 12.71 | 0 | 0 | 3.12 | 0 | 0 | 941 |
| 32 | 6 | Library 3.50, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3.50, squad 7 | 23.36 | 12.74 | 14.14 | 0 | 0 | 3.40 | 0 | 0 | 1009 |
| 33 | 6 | Library 3.50, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3.50, squad 7 | 18.89 | 14.71 | 16.20 | 0 | 0 | 3.78 | 0 | 0 | 1075 |
| 34 | 6 | Library 3.50, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3.50, squad 7 | 14.58 | 16.62 | 18.30 | 0 | 0 | 4.15 | 0 | 0 | 1140 |
| 35 | 7 | Library 4, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3.50, squad 7 | 10.42 | 18.53 | 20.34 | 0 | 0 | 4.58 | 0 | 0 | 1203 |
| 36 | 7 | Library 4, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3.50, squad 7 | 16.34 | 16.79 | 18.49 | 0 | 0 | 4.55 | 0 | 0 | 1206 |
| 37 | 7 | Library 4, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 4, Tailor 3.50, squad 8 | 18.39 | 18.98 | 20.83 | 0 | 0 | 4.67 | 0 | 0 | 1278 |
| 38 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 3.50, squad 8 | 20.66 | 21.32 | 23.35 | 0 | 0 | 5.14 | 0 | 0 | 1349 |
| 39 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 3.50, squad 8 | 22.90 | 23.59 | 25.86 | 0 | 0 | 5.61 | 0 | 0 | 1418 |
| 40 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 3.50, squad 8 | 25.11 | 25.85 | 28.31 | 0 | 0 | 6.08 | 0 | 0 | 1485 |
| 41 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 3.50, squad 8 | 34.10 | 24.96 | 27.31 | 0 | 0 | 6.04 | 0 | 0 | 1551 |
| 42 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 36.99 | 26.81 | 29.29 | 0 | 0 | 6.26 | 0 | 0 | 1615 |
| 43 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 39.05 | 28.91 | 31.57 | 0 | 0 | 6.67 | 0 | 0 | 1678 |
| 44 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 41.04 | 30.93 | 33.83 | 0 | 0 | 7.13 | 0 | 0 | 1740 |
| 45 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 35.96 | 33.55 | 36.68 | 0 | 0 | 7.63 | 0 | 0 | 1800 |
| 46 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 31.06 | 36.15 | 39.46 | 0 | 0 | 8.18 | 0 | 0 | 1859 |
| 47 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 26.33 | 38.73 | 42.27 | 0 | 0 | 8.68 | 0 | 0 | 1915 |
| 48 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 35.28 | 37.77 | 41.19 | 0 | 0 | 8.63 | 0 | 0 | 1971 |
| 49 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 38.31 | 39.45 | 43.00 | 0 | 0 | 8.83 | 0 | 0 | 2026 |
| 50 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 40.28 | 41.47 | 45.20 | 0 | 0 | 9.28 | 0 | 0 | 2080 |
| 51 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 42.23 | 43.47 | 47.38 | 0 | 0 | 9.67 | 0 | 0 | 2132 |
| 52 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 44.16 | 45.47 | 49.50 | 0 | 0 | 10.07 | 0 | 0 | 2183 |
| 53 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 52.49 | 44.42 | 48.43 | 0 | 0 | 10.01 | 0 | 0 | 2233 |
| 54 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 55.47 | 45.81 | 49.95 | 0 | 0 | 10.15 | 0 | 0 | 2281 |
| 55 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 57.23 | 47.64 | 51.91 | 0 | 0 | 10.54 | 0 | 0 | 2329 |
| 56 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 58.98 | 49.47 | 53.85 | 0 | 0 | 10.88 | 0 | 0 | 2376 |
| 57 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 53.29 | 51.92 | 56.58 | 0 | 0 | 11.41 | 0 | 0 | 2422 |

**The paper walkthrough of T2** (D-1048, D-1049, D-1165): 14.8 weeks a level (T2's 170 purchases x 0.8 bought by the peak / 1.84 tree purchases a week (its halves' rates 1.83 / 1.84: 2 less the Unknown drops, D-1058) / 5 levels); a rung every 3 weeks brings the manpower; a merc draws its row's goods (the producers' and the squad's WP, R1; items at 1.24 WP a tier-2 option, or a lower good raised by [+]). D-1103 point 669: T2's TX weeks (to Lv 8.77, week 74.8: 35% of the tier's) buy its 60 TX purchases (48 bought at 62 gold), its TX.5 weeks the TX ones left, then its 110 TX.5 purchases (88 at 89 gold); a level splits its weeks at the boundary. Gold at the boundary: 94; at the peak: 140, with 0 of the tier's bought purchases still unbought (0 TX, 0 TX.5; 0 waiting on gold) when T3 opens. The TX.5 weeks' purchases cost 7832 gold against the 7972 they have (the boundary's 94 + their own 7877); the rate finds nothing to buy for 0 purchases (0 weeks).

| Lv | Half (its TX weeks) | From week | Weeks | Mercs → next (rungs; the limit the rungs paid give at its reach) | Squad / Morale staff / Prestige staff / producers | Purchases at the rate / bought (idle: none left in its half; backlog: waiting on gold) | Left unbought after it: TX / TX.5 | A level: need items / toggles / tier steps (its half's) | Effectiveness: target = steps + toggles + relics + gold levels (a Prestige building: its gold levels + its unique bonus, D-1103 point 1189) | Drawn a merc-week (tier items on) | Morale / Prestige / surplus share | Morale a merc gets → next level needs | Gold start → end (its use: purchases) | Prestige held / in use |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 7 | T2 (14.8) | 48.6 | 14.8 | 10 → 12 (4; 11) | 3 / 0 / 2.4 / 4.6 | 27.1 / 26.3 (idle 0; backlog 0.8) | 21.7 / 88 | 0 / 9.0 / 1.7 | 18% = 12% + 5% + 1% + 0% | 4.93 (2.4) | 74% / 24% / 0% | 49.3 → 26 | 60 → 0 | 165 / 165 |
| 8 | T2 (11.4) | 63.4 | 14.8 | 12 → 14 (5; 13) | 3 / 0 / 2.8 / 6.2 | 27.2 / 27.6 (idle 0; backlog 0.4) | 0 / 82.1 | 2.3 / 8.0 / 4.9 | 26% = 14% + 10% + 2% + 0% | 4.19 (1.9) | 74% / 24% / 0% | 41.9 → 35 | 0 → 0 | 230 / 230 |
| 9 | T2.5 (0) | 78.2 | 14.8 | 14 → 16 (5; 15) | 3 / 0 / 3.2 / 7.8 | 27.2 / 23.9 (idle 0; backlog 3.7) | 0 / 58.2 | 9.9 / 4.3 / 15.5 | 34% = 16% + 15% + 3% + 0% | 4.94 (2.5) | 74% / 25% / 0% | 49.4 → 44 | 0 → 0 | 310 / 310 |
| 10 | T2.5 (0) | 93.0 | 14.8 | 16 → 18 (4; 17) | 3 / 1 / 3.6 / 8.4 | 27.2 / 27.8 (idle 0; backlog 3.1) | 0 / 30.4 | 9.9 / 4.3 / 15.5 | 42% = 18% + 20% + 4% + 0% | 5.25 (2.7) | 73% / 25% / 0% | 56.7 → 53 | 0 → 0 | 407 / 407 |
| 11 | T2.5 (0) | 107.9 | 14.8 | 18 → 19 (5; 19) | 3 / 2 / 4 / 9 | 27.2 / 30.4 (idle 0; backlog 0) | 0 / 0 | 9.9 / 4.3 / 15.5 | 50% = 20% + 25% + 5% + 0% | 5.59 (3.0) | 73% / 26% / 0% | 64.3 → 62 | 0 → 140 | 553 / 542 |

**The paper walkthrough of T3** (D-1048, D-1049, D-1165): 26.0 weeks a level (T3's 198 purchases x 0.8 bought by the peak / 1.22 tree purchases a week (its halves' rates 1.22 / 1.22: 1.5 less the Unknown drops, D-1058) / 5 levels); a rung every 3 weeks brings the manpower; a merc draws its row's goods (the producers' and the squad's WP, R1; items at 2.66 WP a tier-3 option, or a lower good raised by [+]). D-1103 point 669: T3's TX weeks (to Lv 13.34, week 157.5: 27% of the tier's) buy its 53 TX purchases (42.4 bought at 217 gold), its TX.5 weeks the TX ones left, then its 145 TX.5 purchases (116 at 290 gold); a level splits its weeks at the boundary. Gold at the boundary: 249; at the peak: 399, with 0 of the tier's bought purchases still unbought (0 TX, 0 TX.5; 0 waiting on gold) when T4 opens. The TX.5 weeks' purchases cost 33640 gold against the 34039 they have (the boundary's 249 + their own 33790); the rate finds nothing to buy for 0 purchases (0 weeks).

| Lv | Half (its TX weeks) | From week | Weeks | Mercs → next (rungs; the limit the rungs paid give at its reach) | Squad / Morale staff / Prestige staff / producers | Purchases at the rate / bought (idle: none left in its half; backlog: waiting on gold) | Left unbought after it: TX / TX.5 | A level: need items / toggles / tier steps (its half's) | Effectiveness: target = steps + toggles + relics + gold levels (a Prestige building: its gold levels + its unique bonus, D-1103 point 1189) | Drawn a merc-week (tier items on) | Morale / Prestige / surplus share | Morale a merc gets → next level needs | Gold start → end (its use: purchases) | Prestige held / in use |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 12 | T3 (26.0) | 122.7 | 26.0 | 19 → 21 (9; 20) | 3 / 2 / 4.4 / 9.6 | 31.6 / 31.6 (idle 0; backlog 0) | 10.8 / 116 | 0 / 11.9 / 0 | 64% = 22% + 35% + 7% + 0% | 6.46 (0.3) | 70% / 28% / 0% | 73.4 → 72 | 140 → 37 | 729 / 729 |
| 13 | T3.5 (8.9) | 148.7 | 26.0 | 21 → 23 (9; 22) | 3 / 2 / 4.8 / 11.2 | 31.7 / 28.7 (idle 0; backlog 3.0) | 0 / 98.1 | 7.6 / 6.6 / 9.0 | 78% = 24% + 45% + 9% + 0% | 7.61 (0.8) | 70% / 29% / 0% | 84.9 → 83 | 37 → 0 | 938 / 938 |
| 14 | T3.5 (0) | 174.6 | 26.0 | 23 → 25 (8; 24) | 3 / 3 / 5.2 / 11.8 | 31.7 / 28.9 (idle 0; backlog 5.8) | 0 / 69.2 | 11.5 / 3.8 / 13.7 | 92% = 26% + 55% + 11% + 0% | 8.22 (1.0) | 69% / 29% / 0% | 95.6 → 94 | 0 → 0 | 1183 / 1183 |
| 15 | T3.5 (0) | 200.6 | 26.0 | 25 → 27 (9; 26) | 3 / 4 / 5.6 / 12.4 | 31.7 / 33.1 (idle 0; backlog 4.5) | 0 / 36.2 | 11.5 / 3.8 / 13.7 | 106% = 28% + 65% + 13% + 0% | 8.86 (1.2) | 68% / 30% / 0% | 106.7 → 105 | 0 → 0 | 1468 / 1468 |
| 16 | T3.5 (0) | 226.6 | 26.0 | 27 → 28 (9; 28) | 3 / 5 / 6 / 13 | 31.7 / 36.2 (idle 0; backlog 0) | 0 / 0 | 11.5 / 3.8 / 13.7 | 120% = 30% + 75% + 15% + 0% | 9.53 (1.5) | 67% / 31% / 0% | 118.1 → 117 | 0 → 399 | 1953 / 1918 |

**The paper walkthrough of T4** (D-1048, D-1049, D-1165): 39.9 weeks a level (T4's 144 purchases x 0.8 bought by the peak / 0.72 tree purchases a week (its halves' rates 0.71 / 0.73: 1 less the Unknown drops, D-1058) / 4 levels; Lv 20 twice (the grind), Lv 21 the cap); a rung every 3 weeks brings the manpower; a merc draws its row's goods (the producers' and the squad's WP, R1; items at 5.51 WP a tier-4 option, or a lower good raised by [+]). D-1103 point 669: T4's TX weeks (to Lv 18.69, week 319.9: 34% of the tier's) buy its 48 TX purchases (38.4 bought at 1225 gold), its TX.5 weeks the TX ones left, then its 96 TX.5 purchases (76.8 at 1697 gold); a level splits its weeks at the boundary. Gold at the boundary: 12804; at the peak: 42005, with 0 of the tier's bought purchases still unbought (0 TX, 0 TX.5; 0 waiting on gold) at the cap. The TX.5 weeks' purchases cost 130330 gold against the 172335 they have (the boundary's 12804 + their own 159530); the rate finds nothing to buy for 28.8 purchases (39.8 weeks).

| Lv | Half (its TX weeks) | From week | Weeks | Mercs → next (rungs; the limit the rungs paid give at its reach) | Squad / Morale staff / Prestige staff / producers | Purchases at the rate / bought (idle: none left in its half; backlog: waiting on gold) | Left unbought after it: TX / TX.5 | A level: need items / toggles / tier steps (its half's) | Effectiveness: target = steps + toggles + relics + gold levels (a Prestige building: its gold levels + its unique bonus, D-1103 point 1189) | Drawn a merc-week (tier items on) | Morale / Prestige / surplus share | Morale a merc gets → next level needs | Gold start → end (its use: purchases) | Prestige held / in use |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 17 | T4 (39.9) | 252.6 | 39.9 | 28 → 29 (13; 30) | 3 / 5 / 6.6 / 13.4 | 28.5 / 27.1 (idle 0; backlog 1.3) | 11.3 / 76.8 | 0 / 9.5 / 0 | 146% = 30% + 90% + 18% + 8% (Prestige: 5% + 3%) | 10.91 (0.2) | 65% / 34% / 0% | 134.1 → 133 | 399 → 0 | 2529 / 2529 |
| 18 | T4 (27.4) | 292.5 | 39.9 | 29 → 30 (13; 31) | 3 / 5 / 7.2 / 13.8 | 28.6 / 20.3 (idle 9.6; backlog 0) | 0 / 67.7 | 4.0 / 7.8 / 0 | 172% = 30% + 105% + 21% + 16% (Prestige: 10% + 6%) | 12.32 (0.5) | 62% / 36% / 0% | 150.6 → 149 | 0 → 9538 | 3204 / 3204 |
| 19 | T4.5 (0) | 332.4 | 39.9 | 30 → 32 (14; 33) | 3 / 5 / 7.8 / 14.2 | 29.0 / 29.0 (idle 0; backlog 0) | 0 / 38.8 | 12.7 / 4.2 / 0 | 198% = 30% + 120% + 24% + 24% (Prestige: 15% + 9%) | 13.78 (0.8) | 60% / 38% / 0% | 167.4 → 166 | 9538 → 5095 | 3983 / 3859 |
| 20 | T4.5 (0) | 372.3 | 79.8 | 32 → 34 (26; 34) | 3 / 6 / 8.4 / 14.6 | 58.0 / 38.8 (idle 19.2; backlog 0) | 0 / 0 | 25.4 / 8.5 / 0 | 224% = 30% + 135% + 27% + 32% (Prestige: 20% + 12%) | 14.79 (1.0) | 59% / 40% / 0% | 185.1 → 184 | 5095 → 42005 | 4875 / 4258 |
| 21 | T4.5 (0) | 452.2 | 0 | 34 → 34 (0; 36) | 3 / 7 / 9 / 15 | 0 / 0 (idle 0; backlog 0) | 0 / 0 | 0 / 0 / 0 | 250% = 30% + 150% + 30% + 40% (Prestige: 25% + 15%) | 15.79 (1.1) | 58% / 41% / 0% | 203.2 → cap | 42005 → 42005 | 4875 / 4258 |

**The old numbers reproduce the stall:** every tier-1 item drew the peak's 1.2 WP from Lv 1 (a ration 0.025 on top) and Lv 2 asked 10 Morale. The game's Lv 1 is 3 mercs with one producer (a quester and a Librarian), so the company drew 3.6 WP of vegetables a week against 1 made: the 15 vegetables lasted 5.8 weeks, a home worker needed 4.9 weeks of XP, and once the stock was out the Mess Hall gave 3.3 Morale against 10: nobody past Lv 1-2 (seeds 3 and 7, weeks 5-6).
<!-- balance:opening:end -->

### The opening simulation

T1 written week by week as a sensible player plays it, every step read from the engine's rules (D-1144, D-1103 point 612: "you should have a "simulation" of what the first few weeks look like"; `tools/balance/opening.mjs`; R118). It sets the written opening (R24-R26) and checks the thresholds (R34) and the grace pool (R119). The squad's week is the table's (R1): its 1x part as goods, its surplus as gold.

<!-- balance:simulation:start -->
|  | The simulation | The table |
|---|---|---|
| Starters | 3: F the founder (a 4★ battle skill, Leadership 2★), A (Lore 2★, the Librarian), B (Cooking 1½★ and a 2★ battle skill: the 2nd fighter, 75% of starts); Nature and Athletics 1★ each | 3 (Lv 1-2 rows 3 / 3) |
| Specific skills from recruits | a recruit holds a given specific skill at 16% (P.roster's slots over the 17 work skills): the 4th recruit brings Survival (the Hunter's Lodge, Medicine), the 5th Tailoring (the Tailor, Clothing), on expectation | every producer works at the row's merc WP (R22) |
| Week each level is reached (the leading merc) | Lv 2 2, Lv 3 2, Lv 4 3, Lv 5 12, Lv 6 20, Lv 7 34 | Lv 2 1, Lv 3 3, Lv 4 7, Lv 5 20.9, Lv 6 34.7, Lv 7 48.6 |
| T2 opens (a merc at Lv 7) | week 34 | week 48.6 |
| The opening it needs (each good's lowest point over T1 on every biome, from the written opening never under 0) | 10.94 vegetables, 14.11 water, 26.38 wood, 0 herbs, 0 linen, 0 clay, 0 stone, 0 hides; 430 gold | R24-R26: the written opening |
| Grace weeks spent (P.prestige.grace, D-1103 point 612) | 0 | held never under in use on the table (R40) |
| T1 weeks with no progress (R118: no purchase, no skill level; D-1103 point 652) | weeks 18, 19, 26, 28, 29, 30, 31, 32, 33 of 34 | every week (the designer's goal) |
| The largest stock over T1, in weeks of use (a good: its week's draw and the purchases' goods; gold: T1's mean spend a week) | vegetables 6.2 (week 32), water 4.4 (week 34), wood 6.4 (week 3), linen 0 (week 21), gold 29.1 (week 34); mean spend 39 gold a week | shown, not checked: no rule sizes "too much" yet (section 6 point 35) |
| The reward check (R101: booked as passed on the table) | passed at 35% at a card of Lv 4 (3 easy cards, the squad's battle skill on 1 in 9 locations' gold curios): the quest's gold over its 1x part 33 gold against 54 passed; over T1 the plan ends at 1209 gold at the odds, 2026 passed (the written opening books it passed) | section 6 point 7 |

| Week | Lv | The player does | Squad (card Lv) | Mercs: Lv / Job skill Lv @ Job | Morale a merc → the next level asks | Prestige held / in use (grace) | Mercs / limit (rooms) | Gold | Stock (units): vegetables / water / wood / herbs / linen / clay |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | build Library | F (Lv 1) | F 1/1 @ quest, A 1/1 @ Library, B 1/1 @ Work Yard | -1.9 → 0 | 10 / 0 (3) | 3 / 5 (4) | 417 | 7.7 / 11.0 / 26.4 / 0 / 0 / 0 |
| 2 | 1 | research Mess Hall; build Mess Hall; research Farm; build Farm; research Tavern; build Tavern; Work Yard water yield; research Bathhouse; build Bathhouse | F (Lv 1) | F 3/3 @ quest, A 3/3 @ Library, B 3/3 @ Work Yard | 9.5 → 0 | 10 / 10 (3) | 3 / 5 (4) | 341 | 5.3 / 8.0 / 17.2 / 0 / 0 / 0 |
| 3 | 3 | - | F (Lv 3) | F 4/4 @ quest, A 4/4 @ Library, B 4/4 @ Work Yard | 9.5 → 6 | 20 / 10 (3) | 3 / 5 (4) | 352 | 6.1 / 6.3 / 19.3 / 0 / 0 / 0 |
| 4 | 4 | Work Yard clay yield; research Inn; build Inn; Inn week: F recruits, no quest; tile 3 at Work Yard; rung 0 (◆24): a recruit | none (Inn week) | F 4/3 @ Inn, A 4/4 @ Library, B 4/4 @ Work Yard | 9.5 → 9 | 25 / 14 (3) | 3 / 6 (4) | 302 | 3.0 / 5.2 / 16.6 / 0 / 0 / 0 |
| 5 | 4 | hire R1 → Farm; room slot 2 (8 beds); hire R2 → Work Yard; Inn week: F recruits, no quest; tile 4 at Work Yard | none (Inn week) | F 4/3 @ Inn, A 4/4 @ Library, B 4/4 @ Work Yard, R1 3/3 @ Farm, R2 3/3 @ Work Yard | 9.5 → 9 | 25 / 14 (3) | 5 / 6 (8) | 268 | 0.6 / 5.3 / 14.0 / 0 / 0 / 0 |
| 6 | 4 | hire R3 → Farm; research Contracts Office; build Contracts Office; research Garden; build Garden; R1 → Garden (Prestige); rung 1 (◆34): limit +1; rung 2 (◆40): limit +1; rung 3 (◆43): limit +1 | F + B (Lv 3) | F 4/4 @ quest, A 4/4 @ Library, B 4/3 @ quest, R1 3/3 @ Garden, R2 3/3 @ Work Yard, R3 3/3 @ Farm | 9.5 → 9 | 45 / 18 (3) | 6 / 9 (8) | 283 | 7.6 / 1.6 / 6.8 / 0 / 0 / 0 |
| 7 | 4 | research Market; build Market; 1 other T1 purchase (1 T1, 0 T1.5: 90% of the T1.5 ones tier steps; stone and hides from the stall); Inn week: F recruits, no quest; tile 5 at Work Yard | none (Inn week) | F 4/4 @ Inn, A 4/4 @ Library, B 4/4 @ Work Yard, R1 4/4 @ Garden, R2 4/4 @ Work Yard, R3 3/3 @ Farm | 9.5 → 9 | 45 / 21.529411764705884 (3) | 6 / 9 (8) | 247 | 6.6 / 0 / 4.0 / 0 / 0 / 0 |
| 8 | 4 | hire R4 (Survival) → Hunter's Lodge; research Hunter's Lodge; build Hunter's Lodge; research Infirmary; build Infirmary; rung 4 (◆47): limit +1; rung 5 (◆50) | F + B (Lv 4) | F 4/4 @ quest, A 4/4 @ Library, B 4/4 @ quest, R1 4/4 @ Garden, R2 4/4 @ Work Yard, R3 4/4 @ Farm, R4 3/3 @ Hunter's Lodge | 13.3 → 9 | 50 / 25.529411764705884 (3) | 7 / 10 (8) | 233 | 13.2 / 0 / 0 / 0 / 0 / 0 |
| 9 (winter) | 4 | 2 other T1 purchases (2 T1, 0 T1.5: 90% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 4) | F 4/4 @ quest, A 4/4 @ Library, B 4/4 @ quest, R1 4/4 @ Garden, R2 4/4 @ Work Yard, R3 4/3 @ Work Yard, R4 4/4 @ Hunter's Lodge | 13.3 → 9 | 50 / 28.588235294117652 (3) | 7 / 10 (8) | 257 | 6.0 / 0 / 3.1 / 0 / 0 / 0 |
| 10 (winter) | 4 | 2 other T1 purchases (2 T1, 0 T1.5: 90% of the T1.5 ones tier steps; stone and hides from the stall); tile 3 at Hunter's Lodge | F + B (Lv 4) | F 4/4 @ quest, A 4/4 @ Library, B 4/4 @ quest, R1 4/4 @ Garden, R2 4/4 @ Work Yard, R3 4/3 @ Work Yard, R4 4/4 @ Hunter's Lodge | 13.3 → 9 | 50 / 31.64705882352942 (3) | 7 / 10 (8) | 270 | 0 / 2.1 / 7.4 / 0 / 0 / 0 |
| 11 (winter) | 4 | 2 other T1 purchases (2 T1, 0 T1.5: 90% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 4) | F 4/4 @ quest, A 4/4 @ Library, B 4/4 @ quest, R1 4/4 @ Garden, R2 4/4 @ Work Yard, R3 4/4 @ Work Yard, R4 4/4 @ Hunter's Lodge | 13.3 → 9 | 50 / 34.70588235294119 (3) | 7 / 10 (8) | 259 | 0 / 4.6 / 11.3 / 0 / 0 / 0 |
| 12 | 4 | 2 other T1 purchases (2 T1, 0 T1.5: 90% of the T1.5 ones tier steps; stone and hides from the stall); tile 3 at Farm | F + B (Lv 4) | F 4/4 @ quest, A 5/5 @ Library, B 4/4 @ quest, R1 4/4 @ Garden, R2 4/4 @ Work Yard, R3 4/4 @ Farm, R4 4/4 @ Hunter's Lodge | 13.3 → 9 | 50 / 37.764705882352956 (3) | 7 / 10 (8) | 277 | 3.3 / 3.5 / 9.7 / 0 / 0 / 0 |
| 13 | 5 | 2 other T1 purchases (2 T1, 0 T1.5: 90% of the T1.5 ones tier steps; stone and hides from the stall); Inn week: F recruits, no quest; rung 6 (◆54) | none (Inn week) | F 4/4 @ Inn, A 5/5 @ Library, B 4/4 @ Work Yard, R1 4/4 @ Garden, R2 4/4 @ Work Yard, R3 4/4 @ Farm, R4 4/4 @ Hunter's Lodge | 13.3 → 13 | 55 / 40.823529411764724 (3) | 7 / 10 (8) | 256 | 2.8 / 1.5 / 6.6 / 0 / 0 / 0 |
| 14 | 5 | hire R5 (Tailoring) → Tailor; research Tailor; build Tailor; Farm flax yield; research Laundry; build Laundry | F + B (Lv 4) | F 5/5 @ quest, A 5/5 @ Library, B 4/4 @ quest, R1 4/4 @ Garden, R2 4/4 @ Work Yard, R3 4/4 @ Farm, R4 4/4 @ Hunter's Lodge, R5 3/3 @ Tailor | 19.0 → 13 | 55 / 46.823529411764724 (3) | 8 / 10 (8) | 258 | 0 / 0 / 1.9 / 0 / 0 / 0 |
| 15 | 5 | 1 other T1 purchase (1 T1, 0 T1.5: 90% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 5) | F 5/5 @ quest, A 5/5 @ Library, B 5/5 @ quest, R1 4/4 @ Garden, R2 4/4 @ Work Yard, R3 4/4 @ Farm, R4 5/5 @ Hunter's Lodge, R5 4/4 @ Tailor | 19.0 → 13 | 55 / 48.35294117647061 (3) | 8 / 10 (8) | 304 | 0 / 0 / 2.7 / 0 / 0 / 0 |
| 16 | 5 | 2 other T1 purchases (2 T1, 0 T1.5: 90% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 5) | F 5/5 @ quest, A 5/5 @ Library, B 5/5 @ quest, R1 4/4 @ Garden, R2 4/4 @ Work Yard, R3 4/4 @ Farm, R4 5/5 @ Hunter's Lodge, R5 4/4 @ Tailor | 19.0 → 13 | 55 / 51.411764705882376 (3) | 8 / 10 (8) | 338 | 0 / 0 / 3.1 / 0 / 0 / 0 |
| 17 | 5 | 2 other T1 purchases (2 T1, 0 T1.5: 90% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 5) | F 5/5 @ quest, A 5/5 @ Library, B 5/5 @ quest, R1 4/4 @ Garden, R2 4/4 @ Work Yard, R3 4/4 @ Farm, R4 5/5 @ Hunter's Lodge, R5 4/4 @ Tailor | 13.3 → 13 | 55 / 54.470588235294144 (3) | 8 / 10 (8) | 319 | 13.8 / 0 / 0 / 0 / 0 / 0 |
| 18 | 5 | - | F + B (Lv 5) | F 5/5 @ quest, A 5/5 @ Library, B 5/5 @ quest, R1 4/4 @ Garden, R2 4/4 @ Work Yard, R3 4/4 @ Farm, R4 5/5 @ Hunter's Lodge, R5 4/4 @ Tailor | 19.0 → 13 | 55 / 54.470588235294144 (3) | 8 / 10 (8) | 370 | 20.2 / 0 / 0 / 0 / 0 / 0 |
| 19 | 5 | - | F + B (Lv 5) | F 5/5 @ quest, A 5/5 @ Library, B 5/5 @ quest, R1 4/4 @ Garden, R2 4/4 @ Work Yard, R3 4/4 @ Farm, R4 5/5 @ Hunter's Lodge, R5 4/4 @ Tailor | 19.0 → 13 | 55 / 54.470588235294144 (3) | 8 / 10 (8) | 431 | 22.0 / 0 / 2.1 / 0 / 0 / 0 |
| 20 | 5 | - | F + B (Lv 5) | F 5/5 @ quest, A 6/6 @ Library, B 5/5 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 4/4 @ Farm, R4 5/5 @ Hunter's Lodge, R5 5/5 @ Tailor | 19.0 → 13 | 55 / 54.470588235294144 (3) | 8 / 10 (8) | 498 | 23.3 / 0.0 / 1.0 / 0 / 0 / 2.1 |
| 21 (winter) | 6 | Inn week: F recruits, no quest; tile 6 at Work Yard; rung 7 (◆58); rung 8 (◆62): a recruit | none (Inn week) | F 5/4 @ Inn, A 6/6 @ Library, B 5/4 @ Work Yard, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 4/4 @ Farm, R4 5/5 @ Hunter's Lodge, R5 5/5 @ Tailor | 19.0 → 17 | 65 / 54.470588235294144 (3) | 8 / 10 (8) | 489 | 14.8 / 0 / 0.1 / 0 / 0 / 2.1 |
| 22 (winter) | 6 | room slot 3 (12 beds); hire R6 → Farm; hire R7 → Work Yard; 6 other T1 purchases (6 T1, 0 T1.5: 90% of the T1.5 ones tier steps; stone and hides from the stall); tile 4 at Farm | F + B (Lv 5) | F 6/6 @ quest, A 6/6 @ Library, B 5/5 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 4/4 @ Farm, R4 6/6 @ Hunter's Lodge, R5 5/5 @ Tailor, R6 3/3 @ Farm, R7 3/3 @ Work Yard | 19.0 → 17 | 65 / 63.64705882352945 (3) | 10 / 10 (12) | 321 | 4.6 / 0 / 0 / 0 / 0 / 2.1 |
| 23 (winter) | 6 | tile 5 at Farm; tile 4 at Hunter's Lodge | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 5/5 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 4/4 @ Farm, R4 6/6 @ Hunter's Lodge, R5 5/5 @ Tailor, R6 3/3 @ Farm, R7 3/3 @ Work Yard | 19.0 → 17 | 65 / 63.64705882352945 (3) | 10 / 10 (12) | 351 | 0 / 4.3 / 5.4 / 0 / 0 / 3.0 |
| 24 | 6 | - | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 5/5 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 65 / 63.64705882352945 (3) | 10 / 10 (12) | 432 | 6.5 / 6.8 / 8.1 / 0 / 0 / 3.5 |
| 25 | 6 | tile 6 at Farm | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 5/5 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 65 / 63.64705882352945 (3) | 10 / 10 (12) | 499 | 11.3 / 11.7 / 13.5 / 0 / 0 / 4.5 |
| 26 | 6 | - | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 5/5 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 65 / 63.64705882352945 (3) | 10 / 10 (12) | 577 | 16.0 / 16.6 / 18.7 / 0 / 0 / 5.4 |
| 27 | 6 | - | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 6/6 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 65 / 63.64705882352945 (3) | 10 / 10 (12) | 653 | 20.7 / 21.2 / 23.8 / 0 / 0 / 6.4 |
| 28 | 6 | - | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 6/6 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 65 / 63.64705882352945 (3) | 10 / 10 (12) | 727 | 25.2 / 26.0 / 29.0 / 0 / 0 / 7.4 |
| 29 | 6 | - | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 6/6 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 65 / 63.64705882352945 (3) | 10 / 10 (12) | 800 | 45.7 / 23.2 / 25.9 / 0 / 0 / 7.4 |
| 30 | 6 | - | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 6/6 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 65 / 63.64705882352945 (3) | 10 / 10 (12) | 871 | 54.2 / 26.0 / 29.1 / 0 / 0 / 7.4 |
| 31 | 6 | - | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 6/6 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 65 / 63.64705882352945 (3) | 10 / 10 (12) | 941 | 58.2 / 30.2 / 33.5 / 0 / 0 / 8.2 |
| 32 | 6 | - | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 6/6 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 65 / 63.64705882352945 (3) | 10 / 10 (12) | 1009 | 61.6 / 33.6 / 37.3 / 0 / 0 / 9.0 |
| 33 (winter) | 6 | - | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 6/6 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 65 / 63.64705882352945 (3) | 10 / 10 (12) | 1075 | 49.8 / 38.8 / 42.7 / 0 / 0 / 10.0 |
| 34 (winter) | 6 | - | F + B (Lv 6) | F 6/6 @ quest, A 7/7 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 6/6 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 65 / 63.64705882352945 (3) | 10 / 10 (12) | 1140 | 38.5 / 43.8 / 48.3 / 0 / 0 / 11.0 |
| 35 (winter) | 7 | rung 9 (◆67) | F + B (Lv 6) | F 6/6 @ quest, A 7/7 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 6/6 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 26 | 70 / 63.64705882352945 (3) | 10 / 10 (12) | 1203 | 27.5 / 48.9 / 53.6 / 0 / 0 / 12.1 |
| 36 | 7 | 4 other T1 purchases (4 T1, 0 T1.5: 90% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 6) | F 7/7 @ quest, A 7/7 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 7/7 @ Hunter's Lodge, R5 6/6 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 26 | 70 / 69.76470588235298 (3) | 10 / 10 (12) | 1206 | 43.1 / 44.3 / 48.8 / 0 / 0 / 12.0 |
<!-- balance:simulation:end -->

### Winter and the base's biome

The T1 weekly ledger through the first two winters on the Plains run (R104), then each good's lowest point by the base's biome, from no stock (R105). D-1128: the other generated blocks on this page were last written before tonight's systems (the paper's drift is parked for the designer's quest-difficulty playthrough); these two are today's.

<!-- balance:winter:start -->
| Week (the forecast from week 5; winter 9-11, 21-23) | Vegetables | Water | Wood | Clay | Stone | Hides |
|---|---|---|---|---|---|---|
| 4 | 1.15 | 1.98 | 6.28 | 0 | 0 | 0 |
| 8 | 5.02 | 0 | 0 | 0 | 0 | 0 |
| 9 (winter) | 2.28 | 0 | 1.19 | 0 | 0 | 0 |
| 10 (winter) | 0 | 0.79 | 2.82 | 0 | 0 | 0 |
| 11 (winter) | 0 | 1.73 | 4.29 | 0 | 0 | 0 |
| 12 | 1.25 | 1.31 | 3.66 | 0 | 0 | 0 |
| 20 | 8.84 | 0.02 | 0.38 | 0.80 | 0 | 0 |
| 21 (winter) | 5.61 | 0 | 0.04 | 0.79 | 0 | 0 |
| 22 (winter) | 1.75 | 0 | 0 | 0.79 | 0 | 0 |
| 23 (winter) | 0 | 1.65 | 2.05 | 1.13 | 0 | 0 |
| 24 | 2.47 | 2.59 | 3.09 | 1.32 | 0 | 0 |

| The base's biome (its gatherers) | Vegetables: lowest point (WP) | Water: lowest point (WP) | Wood: lowest point (WP) | Clay: lowest point (WP) | Stone: lowest point (WP) | Hides: lowest point (WP) |
|---|---|---|---|---|---|---|
| Plains | 4.00 | 4.82 | 6.67 | 0 | 0 | 0 |
| Forest (Hunter's Lodge +, Mine -) | 4.00 | 4.82 | 6.67 | 0 | 0 | 0 |
| Jungle (Farm +, Pasture -) | 3.86 | 4.82 | 6.57 | 0 | 0 | 0 |
| Riverlands (Farm +, Hunter's Lodge -) | 3.86 | 4.82 | 6.57 | 0 | 0 | 0 |
| Savanna (Hunter's Lodge +, Work Yard -) | 4.15 | 5.35 | 7.47 | 0 | 0 | 0 |
| Hills (Pasture +, Farm -) | 4.11 | 4.92 | 6.72 | 0 | 0 | 0 |
| Mountains (Mine +, Pasture -) | 4.00 | 4.82 | 6.67 | 0 | 0 | 0 |
| Waterside (Work Yard +, Hunter's Lodge -) | 3.85 | 4.38 | 5.83 | 0 | 0 | 0 |
| Marsh (Work Yard +, Farm -) | 3.97 | 4.43 | 5.94 | 0 | 0 | 0 |
| Taiga (Hunter's Lodge +, Farm -) | 4.11 | 4.92 | 6.72 | 0 | 0 | 0 |
| Tundra (Pasture +, Farm -) | 4.11 | 4.92 | 6.72 | 0 | 0 | 0 |
| Desert (Work Yard +, Farm -) | 3.97 | 4.43 | 5.94 | 0 | 0 | 0 |
| Volcanic (Mine +, Farm -) | 4.11 | 4.92 | 6.72 | 0 | 0 | 0 |

The opening holds each good's highest of these, rounded up, and the run from it never dips (the fixed point): 10.94 vegetables, 14.11 water, 26.38 wood, 0 clay, 0 stone, 0 hides.
<!-- balance:winter:end -->

### Morale and Terror

The options and item sizes by tier (R30, R31-R33), the Morale and Terror to reach each level (R34), a thrall's upkeep, Defiance and the peg (R37-R39).

<!-- balance:morale:start -->
| Tier | Peak Lv | Goods a merc needs at the peak (WP a week) | The tier's full Morale goods (WP a merc week) | Options (goods items to the tier + its rooms) | **One option's draw (WP a merc week)** | Its Morale (shown) | Thralls: dread goods at the peak (T less the staff service) | Dread options (to the tier) | **A dread item's draw at the tier** (the mercs' formula, D-1069) | Its Terror | Against a merc's per-option draw |
|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | 6 | 1.90 | 2.65 | 7 + 0 | 0.379 | 3.8 | 1.50 | 6 | 0.202 | 2.0 | 0.75x |
| T2 | 11 | 5.59 | 27.44 | 27 + 0 | 1.239 | 12.4 | 4.48 | 18 | 0.661 | 6.6 | 3.19x |
| T3 | 16 | 9.53 | 86.74 | 47 + 0 | 2.664 | 26.6 | 7.76 | 30 | 1.420 | 14.2 | 7.00x |
| T4 | 21 | 15.79 | 235.45 | 67 + 0 | 5.513 | 55.1 | 12.94 | 42 | 2.938 | 29.4 | 12.46x |

**Target completeness, a guideline** (R36, D-1100 point 20: "a ROUGH GUIDELINE"): the share of a tier's full Morale set a merc has on at the tier's peak on the walkthrough (its Morale goods a merc there over the tier's options at their size): T1 71%, T2 20%, T3 11%, T4 7%. Not an input and not an indicator.

| Level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Morale to reach it | 0 | 0 | 3 | 6 | 9 | 13 | 17 | 26 | 35 | 44 | 53 | 62 | 72 | 83 | 94 | 105 | 117 | 133 | 149 | 166 | 184 |
| Terror to reach it (a thrall: 0.75 of a merc's Morale goods, staff service and wage, the share derived from parity, D-1103 point 1269) | 0 | 2 | 4 | 6 | 8 | 11 | 14 | 21 | 28 | 35 | 42 | 49 | 56 | 64 | 72 | 81 | 90 | 102 | 114 | 127 | 141 |
| A thrall's upkeep T: its staff service + its dread goods (WP, D-1067) | 0.85: 0 + 0.85 | 0.85: 0 + 0.85 | 1.21: 0 + 1.21 | 1.21: 0 + 1.21 | 1.50: 0 + 1.50 | 1.50: 0 + 1.50 | 2.70: 0 + 2.70 | 3.22: 0 + 3.22 | 3.85: 0 + 3.85 | 4.40: 0.25 + 4.16 | 4.97: 0.49 + 4.48 | 5.65: 0.52 + 5.14 | 6.52: 0.52 + 6.00 | 7.32: 0.78 + 6.54 | 8.23: 1.05 + 7.18 | 9.08: 1.32 + 7.76 | 10.28: 1.45 + 8.84 | 11.52: 1.58 + 9.94 | 12.78: 1.71 + 11.07 | 14.10: 2.14 + 11.96 | 15.54: 2.61 + 12.94 |
| Its Defiance (the row's Merc WP, D-1063) | 1 | 1.50 | 2.05 | 2.63 | 3.22 | 3.85 | 4.72 | 5.67 | 6.70 | 7.81 | 9 | 10.66 | 12.46 | 14.40 | 16.48 | 18.70 | 22.14 | 25.84 | 29.80 | 34.02 | 38.50 |
| Thralls a master handles, the Chamber's toggles off / on (its row's E holds their net) | 4 / 4 | 4 / 4 | 4 / 4 | 4 / 4 | 4 / 4 | 4 / 4 | 3.83 / 4 | 3.68 / 4 | 3.55 / 4 | 3.44 / 4 | 3.33 / 4 | 3.15 / 4 | 2.99 / 4 | 2.85 / 4 | 2.74 / 4 | 2.64 / 4 | 2.54 / 4 | 2.46 / 4 | 2.39 / 4 | 2.33 / 4 | 2.29 / 4 |
| A thrall company's parity: the share at which it nets what a merc company nets (R37; z the lowest at Lv 11 / 16 / 21, rounded down) | 0.564 | 0.679 | 0.817 | 1.202 | 1.162 | 1.459 | 0.814 | 0.804 | 0.789 | 0.786 | 0.783 | 0.778 | 0.768 | 0.763 | 0.757 | 0.754 | 0.756 | 0.758 | 0.761 | 0.764 | 0.765 |
| Staff service a merc at the row | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4.2 | 8.3 | 8.8 | 8.9 | 13.4 | 18.0 | 22.8 | 25.1 | 27.4 | 29.7 | 37.2 | 45.3 |
| Tier-1 items that reach it | 0 | 0 | 1 | 2 | 3 | 4 | 5 | 7 | 7 + | 7 + | 7 + | 7 + | 7 + | 7 + | 7 + | 7 + | 7 + | 7 + | 7 + | 7 + | 7 + |
<!-- balance:morale:end -->

**The need items a merc has on, level by level** (D-1103 point 1347; tables.mjs `needs`): the walkthrough's merc. T1 counts the basic needs served (Entertainment and Quarters left, R36); from T2 a tier's items are the row's Morale goods a merc over the tier's item size, the lower tiers kept at the previous peak's (R123). The paper picks no goods past T1, only their count: which of a tier's options a merc has on is the player's choice (each gives 10 Morale per WP of goods). Lv 7 includes the T1 stock drawn there (the carry), so Lv 8 shows fewer. The designer: "show the table that shows the expected goods at each level", after "my mercs rn are around level 10. They have all T1 needs fulfilled, but T2 needs only two out of 21?"

<!-- balance:needs:start -->
| Lv | From week (weeks at it) | Morale goods a merc (WP a week) | Need items on a merc: T1 / T2 / T3 / T4 | New items this level | Staff service a merc (Morale) | Morale a merc gets → the next level needs |
|---|---|---|---|---|---|---|
| 1 | 0 (1) | 1.14 | 1 / – / – / – | 1 | 0 | 1.9 → 0 |
| 2 | 1 (2) | 1.14 | 2 / – / – / – | 1 | 0 | 5.7 → 3 |
| 3 | 3 (4) | 1.52 | 3 / – / – / – | 1 | 0 | 9.5 → 6 |
| 4 | 7 (13.9) | 1.52 | 4 / – / – / – | 1 | 0 | 13.3 → 9 |
| 5 | 21 (13.9) | 1.90 | 5 / – / – / – | 1 | 0 | 19.0 → 13 |
| 6 | 35 (13.9) | 1.90 | 5 / – / – / – | 0 | 0 | 19.0 → 17 |
| 7 | 49 (14.8) | 4.93 | 5 / 2.4 / – / – | 2.4 | 0 | 49.3 → 26 |
| 8 | 63 (14.8) | 4.19 | 5 / 1.9 / – / – | -0.6 | 0 | 41.9 → 35 |
| 9 | 78 (14.8) | 4.94 | 5 / 2.5 / – / – | 0.6 | 0 | 49.4 → 44 |
| 10 | 93 (14.8) | 5.25 | 5 / 2.7 / – / – | 0.3 | 4.2 | 56.7 → 53 |
| 11 | 108 (14.8) | 5.59 | 5 / 3.0 / – / – | 0.3 | 8.3 | 64.3 → 62 |
| 12 | 123 (26.0) | 6.46 | 5 / 3.0 / 0.3 / – | 0.3 | 8.8 | 73.4 → 72 |
| 13 | 149 (26.0) | 7.61 | 5 / 3.0 / 0.8 / – | 0.4 | 8.9 | 84.9 → 83 |
| 14 | 175 (26.0) | 8.22 | 5 / 3.0 / 1.0 / – | 0.2 | 13.4 | 95.6 → 94 |
| 15 | 201 (26.0) | 8.86 | 5 / 3.0 / 1.2 / – | 0.2 | 18.0 | 106.7 → 105 |
| 16 | 227 (26.0) | 9.53 | 5 / 3.0 / 1.5 / – | 0.2 | 22.8 | 118.1 → 117 |
| 17 | 253 (39.9) | 10.91 | 5 / 3.0 / 1.5 / 0.2 | 0.2 | 25.1 | 134.1 → 133 |
| 18 | 293 (39.9) | 12.32 | 5 / 3.0 / 1.5 / 0.5 | 0.3 | 27.4 | 150.6 → 149 |
| 19 | 332 (39.9) | 13.78 | 5 / 3.0 / 1.5 / 0.8 | 0.3 | 29.7 | 167.4 → 166 |
| 20 | 372 (79.8) | 14.79 | 5 / 3.0 / 1.5 / 1.0 | 0.2 | 37.2 | 185.1 → 184 |
| 21 | 452 (0) | 15.79 | 5 / 3.0 / 1.5 / 1.1 | 0.2 | 45.3 | 203.2 → cap |
<!-- balance:needs:end -->

**The thrall walkthrough:** a company that builds the Prison when T2 opens, every captive broken into a thrall (an upper bound), against the same manpower in mercs.

<!-- balance:thralls:start -->
| Tier | Opens (week) | Captives a week (one every N weeks) | Captives over the tier | Thralls held by its peak (all broken, an upper bound) | Dread items on to hold its first level | To climb past its peak (of the options) | Masters at the peak (toggles on): Defiance / a master's Control, whole | Their manpower | Thralls' net less the masters' upkeep (WP a week) | The same manpower in mercs | Gain (whole masters) | Gain at the exact masters (the peg) | Of the company's WP (whole) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T2 | 48.6 | 0.015 (66.2) | 1.1 | 1.1 | 3 | 7 of 18 | 0.28 → 1 | 1.6 | -2.1 | 3.7 | -5.8 | 0.7 | -3.7% |
| T3 | 122.7 | 0.016 (62.5) | 2.1 | 3.2 | 4 | 6 of 30 | 0.8 → 1 | 2.6 | 18.6 | 17.1 | 1.5 | 5.3 | 0.3% |
| T4 | 252.6 | 0.016 (62.5) | 3.2 | 6.4 | 3 | 4 of 42 (Lv 21, the cap) | 1.6 → 2 | 5.2 | 105.2 | 92.3 | 12.9 | 28.4 | 1.1% |
<!-- balance:thralls:end -->

**The leeway each game difficulty leaves** (D-1103 point 1337; derive.mjs `th.leeway`). The paper is balanced at 100% of the need and dread goods. A difficulty draws `difficulty.needs` of them (Hard 0.95, Normal 0.75, Easy 0.5; the points unchanged, point 975), so a company keeps the rest as spare WP, shown here in mercs' worth of the row's Merc WP. A merc company: (1 − needs) × its mercs' Morale goods (T1: the walkthrough's draw, plus the stock the T1 row carries, R24; under 0 at Lv 1-2 the opening pays). A thrall company (from T2, point 1276): its parity gap at 100% ((parity − z) × its thralls × (U + w), R37) plus (1 − needs) × its mercs' Morale goods and its thralls' dread goods. Normal's and Easy's +1 / +2 manpower (point 1212) is not counted. The designer: "can we just adjust this number so on normal you have 3-5 manpower leeawy at level 21" (Normal's 0.75 gives 3.5 a merc company and about 5 a thrall company, so the number stays), "yeah i think this is fine".

<!-- balance:leeway:start -->
| Lv | Merc WP | Merc company: Hard (0.95) | Merc company: Normal (0.75) | Merc company: Easy (0.5) | Thrall company: Hard (0.95) | Thrall company: Normal (0.75) | Thrall company: Easy (0.5) |
|---|---|---|---|---|---|---|---|
| 1 | 1 | -0.3 | 0.4 | 1.2 | – | – | – |
| 2 | 1.50 | -0.2 | 0.3 | 0.8 | – | – | – |
| 3 | 2.05 | 0.2 | 0.9 | 1.8 | – | – | – |
| 4 | 2.63 | 1.1 | 1.8 | 2.7 | – | – | – |
| 5 | 3.22 | 1.3 | 2.1 | 3.1 | – | – | – |
| 6 | 3.85 | 2.2 | 3.0 | 3.9 | – | – | – |
| 7 | 4.72 | 0.4 | 1.9 | 3.7 | 0.9 | 2.8 | 5.1 |
| 8 | 5.67 | 0.4 | 2.2 | 4.4 | 1.1 | 3.3 | 6.1 |
| 9 | 6.70 | 0.5 | 2.6 | 5.2 | 1.1 | 3.8 | 7.1 |
| 10 | 7.81 | 0.5 | 2.7 | 5.4 | 1.2 | 4.0 | 7.5 |
| 11 | 9 | 0.6 | 2.8 | 5.6 | 1.2 | 4.2 | 7.9 |
| 12 | 10.66 | 0.6 | 2.9 | 5.8 | 1.2 | 4.3 | 8.1 |
| 13 | 12.46 | 0.6 | 3.2 | 6.4 | 1.1 | 4.6 | 8.8 |
| 14 | 14.40 | 0.7 | 3.3 | 6.6 | 1.1 | 4.6 | 9.1 |
| 15 | 16.48 | 0.7 | 3.4 | 6.7 | 1.1 | 4.7 | 9.3 |
| 16 | 18.70 | 0.7 | 3.4 | 6.9 | 1.0 | 4.8 | 9.5 |
| 17 | 22.14 | 0.7 | 3.4 | 6.9 | 1.1 | 4.8 | 9.6 |
| 18 | 25.84 | 0.7 | 3.5 | 6.9 | 1.1 | 4.9 | 9.6 |
| 19 | 29.80 | 0.7 | 3.5 | 6.9 | 1.2 | 5.0 | 9.7 |
| 20 | 34.02 | 0.7 | 3.5 | 7.0 | 1.3 | 5.1 | 9.8 |
| 21 | 38.50 | 0.7 | 3.5 | 7.0 | 1.3 | 5.2 | 10.0 |
<!-- balance:leeway:end -->

**Morale and Prestige in WP at the tier peaks** (R13):

<!-- balance:units:start -->
| Lv | Merc WP | Morale share | **Morale a merc (WP a week)** | shown | Manpower | **Prestige held (company WP)** | shown | Prestige a merc (WP) |
|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 114% | **1.1** | 11 | 3 | **0** | 0 | 0 |
| 6 | 3.85 | 49% | **1.9** | 19 | 8 | **7.4** | 74 | 0.9 |
| 11 | 9 | 73% | **6.4** | 64 | 18 | **40.7** | 407 | 2.3 |
| 16 | 18.70 | 67% | **11.8** | 118 | 27 | **146.8** | 1468 | 5.4 |
| 21 | 38.50 | 58% | **20.3** | 203 | 34 | **487.5** | 4875 | 14.3 |
<!-- balance:units:end -->

### Manpower and rooms

The company's manpower (the Core Balancing Table's row, R8) against the limit the rungs give (R77), and the rooms the company buys at each level with their price (R121; D-1103 point 930: rising room by room).

<!-- balance:manpower:start -->
| Lv | Tier | The company (Core Balancing Table manpower) | The limit the rungs bring by the level's reach (its target row) | Rooms bought at this level (the beds after) | Each one's price (goods WP + gold, before x base.housing.price) |
|---|---|---|---|---|---|
| 1 | T1 | 3 | 5 (5) | - | - |
| 2 | T1 | 3 | 5 (6) | - | - |
| 3 | T1 | 5 | 6 (7) | room 1 (8 beds) | 0.6 WP + 12 gold |
| 4 | T1 | 6 | 7 (10) | - | - |
| 5 | T1 | 7 | 10 (10) | - | - |
| 6 | T1 | 8 | 10 (10) | - | - |
| 7 | T2 | 10 | 11 (11) | room 2 (12 beds) | 2.9 WP + 58 gold |
| 8 | T2 | 12 | 13 (13) | - | - |
| 9 | T2 | 14 | 15 (15) | room 3 (16 beds) | 3.9 WP + 78 gold |
| 10 | T2 | 16 | 17 (17) | - | - |
| 11 | T2 | 18 | 19 (19) | room 4 (20 beds) | 5.2 WP + 104 gold |
| 12 | T3 | 19 | 20 (20) | - | - |
| 13 | T3 | 21 | 22 (22) | room 5 (24 beds) | 11.9 WP + 237 gold |
| 14 | T3 | 23 | 24 (24) | - | - |
| 15 | T3 | 25 | 26 (26) | room 6 (28 beds) | 15.1 WP + 302 gold |
| 16 | T3 | 27 | 28 (28) | - | - |
| 17 | T4 | 28 | 30 (30) | - | - |
| 18 | T4 | 29 | 31 (31) | room 7 (32 beds) | 67.5 WP + 1351 gold |
| 19 | T4 | 30 | 33 (33) | - | - |
| 20 | T4 | 32 | 34 (34) | - | - |
| 21 | T4 | 34 | 36 (36) | room 8 (36 beds) | 100 WP + 2000 gold |
<!-- balance:manpower:end -->

### Prestige and time

The Prestige a purchase holds and the rungs (R40, R41, R77); the purchases by tier, the weeks a level and the XP to next (R49-R51).

<!-- balance:prestige:start -->
| Lv | 6 | 11 | 16 | 21 |
|---|---|---|---|---|
| Prestige held (shown) | 74 | 407 | 1468 | 4875 |
| A purchase of the tier holds | 2 | 7 | 20 | 45 |

| Rung | 0 | 1 | 2 | 3 | 4 | 5 | 9 | 14 | 19 | 29 | 39 | 59 | 79 | 99 | 150 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Week (a rung every 3) | 3 | 6 | 9 | 12 | 15 | 18 | 30 | 45 | 60 | 90 | 120 | 180 | 240 | 300 | 453 |
| Prestige held it needs | 24 | 34 | 40 | 43 | 47 | 50 | 67 | 103 | 153 | 293 | 526 | 988 | 1717 | 2655 | 4883 |
| Manpower it adds | 1 | 1 | 1 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 1 | 0 | 0 |
| Manpower limit after it | 6 | 7 | 8 | 9 | 10 | 10 | 10 | 10 | 12 | 16 | 20 | 24 | 29 | 31 | 36 |

151 rungs in all; the manpower limit starts at 5 and ends at 36. A maxed Prestige building holds 550.
<!-- balance:prestige:end -->

<!-- balance:time:start -->
| Tier | Purchases in the tree | Build | Tier | Toggle | Special | Yield | Slot | Room | of them need items and servings | Holding Prestige | Bought (80%) | Tree purchases a week (its halves' purchases over their weeks at each half's rate, D-1165) | Weeks in the tier | Weeks a free level (Lv 1-3 the designer's, R28) | ΔPrestige over the tier | **Prestige a purchase holds** |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | 120 | 44 | 47 | 0 | 8 | 17 | 2 | 2 | 0 | 73 | 96 | 1.98 | 48.6 | 13.9 | 73.9 | 2 (1.95: the held at the end of Lv 6, the tier's peak) |
| T2 | 170 | 3 | 53 | 30 | 17 | 27 | 4 | 4 | 32 | 76 | 136 | 1.84 | 74.1 | 14.8 | 332.8 | 7 (7.17: the held at the end of Lv 11, the tier's peak) |
| T3 | 198 | 0 | 50 | 30 | 42 | 27 | 4 | 3 | 42 | 86 | 158.4 | 1.22 | 129.9 | 26.0 | 1061.2 | 20 (20.50: the held at the end of Lv 16, the tier's peak) |
| T4 | 144 | 0 | 0 | 30 | 43 | 26 | 0 | 3 | 42 | 65 | 115.2 | 0.72 | 199.5 | 39.9 | 3407.1 | 45 (45.49: the held at the end of Lv 21, the tier's peak) |

By half-tier (D-1165; base/tree.ts nodeHalf): TX opens a tier's content, TX.5 improves it; a half lasts as long as its purchases take (D-1103 point 669): its weeks are the tier's weeks x its purchases' share of their time at each half's rate; its TX weeks buy TX purchases, its TX.5 weeks the TX ones left then TX.5's.

| Half | Its levels (by the weeks) | Purchases | Build | Tier | Toggle | Special | Yield | Slot | Room | of them need items and servings | Holding Prestige | Bought (80%) | Tree purchases a week | Weeks its purchases take at that rate | Weeks the half has (D-1103 point 669) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | 1 to 5.48 | 68 | 44 | 0 | 0 | 3 | 17 | 2 | 2 | 0 | 52 | 54.4 | 1.97 | 27.6 | 27.6 |
| T1.5 | 5.48 to 7 | 52 | 0 | 47 | 0 | 5 | 0 | 0 | 0 | 0 | 21 | 41.6 | 1.98 | 21.0 | 21.0 |
| T2 | 7 to 8.77 | 60 | 3 | 3 | 16 | 3 | 27 | 4 | 4 | 0 | 51 | 48 | 1.83 | 26.2 | 26.2 |
| T2.5 | 8.77 to 12 | 110 | 0 | 50 | 14 | 14 | 0 | 0 | 0 | 32 | 25 | 88 | 1.84 | 47.9 | 47.9 |
| T3 | 12 to 13.34 | 53 | 0 | 0 | 16 | 3 | 27 | 4 | 3 | 0 | 44 | 42.4 | 1.22 | 34.8 | 34.8 |
| T3.5 | 13.34 to 17 | 145 | 0 | 50 | 14 | 39 | 0 | 0 | 0 | 42 | 42 | 116 | 1.22 | 95.1 | 95.1 |
| T4 | 17 to 18.69 | 48 | 0 | 0 | 16 | 3 | 26 | 0 | 3 | 0 | 43 | 38.4 | 0.71 | 53.9 | 67.3 |
| T4.5 | 18.69 to 21 | 96 | 0 | 0 | 14 | 40 | 0 | 0 | 0 | 42 | 22 | 76.8 | 0.73 | 105.8 | 132.2 |

632 purchases in all. Derived, not a target: Lv 20 is reached about week 372, Lv 21 (the grind, x2 Lv 20's weeks) about week 452.

| Level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Merc XP to next | 15 | 32 | 66 | 239 | 249 | 260 | 289 | 300 | 311 | 322 | 333 | 604 | 624 | 643 | 663 | 682 | 1078 | 1107 | 1137 | 2335 |
| Skill XP to next | 10 | 20 | 40 | 139 | 139 | 139 | 148 | 148 | 148 | 148 | 148 | 260 | 260 | 260 | 260 | 260 | 399 | 399 | 399 | 798 |
<!-- balance:time:end -->

### Prices and the Contracts Office

One price a tier at its middle row (R49), its goods and gold parts; the office's prices from the peg (R46, R53).

<!-- balance:prices:start -->
| Half | Its levels (by the weeks: Lv L begins at L) | Priced at row (its middle week; row L at the middle of its weeks) | Progress WP a week (at that row) | Purchases a week | Price of a purchase (WP) | (gold) | Its goods part (WP) | Its gold part | Its materials by line (each required, an even share, D-1136) | Purchases in the tree | Tree purchases a week (less the things in kind, D-1058) | Prestige it holds |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | 1 to 5.48 | 3.99 | 4.7 | 2 | 2.3 | 23 | 0.8 | 15 | Yard: 2.11 wood; Works: 2.11 wood; Halls: 2.11 wood | 68 | 1.97 | 2 |
| T1.5 | 5.48 to 7 | 5.74 | 6.6 | 2 | 3.3 | 33 | 1.1 | 22 | Yard: 1.45 clay + 1.45 stone; Works: 1.45 wood + 1.45 stone; Halls: 1.45 clay + 1.45 hides | 52 | 1.98 | 2 |
| T2 | 7 to 8.77 | 7.38 | 18.6 | 2 | 9.3 | 93 | 3.1 | 62 | Yard: 8.17 planks; Works: 8.17 planks; Halls: 8.17 planks | 60 | 1.83 | 7 |
| T2.5 | 8.77 to 12 | 9.88 | 26.8 | 2 | 13.4 | 134 | 4.5 | 89 | Yard: 5.93 planks + 1.82 bricks; Works: 1.82 bricks + 2.46 iron; Halls: 5.93 planks + 1.82 furniture | 110 | 1.84 | 7 |
| T3 | 12 to 13.34 | 12.17 | 49.0 | 1.50 | 32.6 | 326 | 10.9 | 217 | Yard: 4.40 bricks + 5.95 iron; Works: 4.40 bricks + 4.40 furniture; Halls: 4.40 furniture + 4.40 rugs | 53 | 1.22 | 20 |
| T3.5 | 13.34 to 17 | 14.67 | 65.2 | 1.50 | 43.5 | 435 | 14.5 | 290 | Yard: 3.85 steel + 2.72 glassware; Works: 3.85 steel + 2.72 glassware; Halls: 5.85 rugs + 2.72 velvet | 145 | 1.22 | 20 |
| T4 | 17 to 18.69 | 17.34 | 183.8 | 1 | 183.8 | 1838 | 61.3 | 1225 | Yard: 32.54 steel; Works: 16.27 steel + 11.51 glassware; Halls: 11.51 velvet + 24.73 rugs | 48 | 0.71 | 45 |
| T4.5 | 18.69 to 21 | 19.67 | 254.5 | 1 | 254.5 | 2545 | 84.8 | 1697 | Yard: 7.69 machinery + 22.51 steel; Works: 7.69 machinery + 15.92 glassware; Halls: 7.69 luxury furniture + 34.21 rugs | 96 | 0.73 | 45 |

D-1103 point 669: a half lasts as long as its purchases take: TX ends where the tier's TX purchases run out at its rate (T1 at week 27.6, Lv 5.48: 57% of its 48.6 weeks; T2 at week 74.8, Lv 8.77: 35% of its 74.1 weeks; T3 at week 157.5, Lv 13.34: 27% of its 129.9 weeks; T4 at week 319.9, Lv 18.69: 34% of its 199.5 weeks); each half is priced at its middle week, a fractional row read between its two rows (the paper's lerp). A worker slot keeps its tier's one price (D-1066: its own ladder), the key table's at the tier's middle row: T1 Lv 3 1.8 WP (0.6 WP + 12 gold); T2 Lv 9 11.7 WP (3.9 WP + 78 gold); T3 Lv 14 39.8 WP (13.3 WP + 265 gold); T4 Lv 19 232.6 WP (77.5 WP + 1551 gold); it pays its tier's TX materials. A tier step its peak row's (D-1103 point 620): T1 -> T2 Lv 6 1.1 WP + 23 gold; T2 -> T3 Lv 11 5.2 WP + 104 gold; T3 -> T4 Lv 16 17 WP + 341 gold.
<!-- balance:prices:end -->

<!-- balance:office:start -->
| Office tier | Priced at Lv | Side incomes a week (WP) | Offers a week | Surplus an offer, S (WP) | Supply bundle (WP), paid 1.5x | Loan fee (x the merc's base work) | Relic / Captive buyer (x the floor) | The row's Effectiveness |
|---|---|---|---|---|---|---|---|---|
| T1 | 3 | 1.4 | 1 | 1.4 | 3.7-7.3 | - | - | 3% |
| T2 | 9 | 9.1 | 2 | 4.5 | 6-12.1 | 2.25x | 1.39x | 34% |
| T3 | 14 | 24.5 | 2 | 12.3 | 8.2-16.4 | 3.56x | 1.31x | 92% |
| T4 | 19 | 84.9 | 2 | 42.4 | 18.9-37.7 | 7.22x | 1.18x | 198% |
<!-- balance:office:end -->

### Quests and loot

The quest budgets (R42, R43, R45), the loot on paper (R56-R67), the ticket counts, the box rungs (R78), the Value anchors (R75), the captive requests (R54) and the Inn's rarity (R70).

<!-- balance:quests:start -->
| Quest | Threat Lv | Merc WP | Mercs | Mercs x WP | Items | Multiplier | Budget (WP) | Gold | Items' share | Of the company's week | Quests winnable with the pack | Surplus on a win | Surplus expected | Its loot half pays (value a gold of budget: gold / goods / in kind, E-0382) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Easy | 6 | 3.85 | 2 | 7.7 | - | 2.15x | 16.6 | 166 | 0% | 54% | 95% | 9.3 | 5.2 | 0.66: 54% / 40% / 6% |
| Medium | 6 | 3.85 | 3 | 11.6 | 3.5 | 2.45x | 36.9 | 369 | 23% | 120% | 80% | 22.8 | 10.5 | 0.85: 47% / 27% / 27% |
| Medium | 11 | 9 | 3 | 27 | 7.5 | 2.45x | 84.5 | 845 | 22% | 53% | 80% | 52.4 | 24.2 | 0.86: 47% / 29% / 24% |
| Hard | 12 | 10.66 | 3 | 32.0 | 17.2 | 2.75x | 135.2 | 1352 | 35% | 68% | 70% | 90.5 | 36.7 | 1.07: 33% / 27% / 41% |
| Hard | 16 | 18.70 | 3 | 56.1 | 28.3 | 2.75x | 232.1 | 2321 | 34% | 49% | 70% | 155.4 | 63.2 | 1.07: 34% / 27% / 38% |
| Nightmare | 17 | 22.14 | 3 | 66.4 | 99.3 | 3.05x | 505.6 | 5056 | 60% | 87% | 60% | 362.9 | 125.3 | 1.29: 24% / 30% / 45% |
| Nightmare | 21 | 38.50 | 3 | 115.5 | 172.8 | 3.05x | 879.2 | 8792 | 60% | 74% | 60% | 632.0 | 220.3 | 1.29: 27% / 31% / 42% |
<!-- balance:quests:end -->

<!-- balance:loot:start -->
| Lv | Weekly quest | Coin share (D-1099 point 16) | Loot part (WP) | Value received a WP of it | Gold (WP, the gold half + the pull's, less the pack) | Goods at home value (WP) | In kind: tickets, items (WP) | The purchases' goods part (WP) | Of it bought at the stall | Morale goods the producers make (WP) | Recruit / captive / Material tickets a week | Lootboxes a week |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Easy | 89% | 0.6 | 1.09 | 0.6 | 0.1 | 0.0 | 0.3 | 0 | 3.4 | 0 / 0 / 0.045 | 0.09 |
| 2 | Easy | 88% | 1.0 | 1.09 | 0.9 | 0.1 | 0.0 | 0.7 | 0 | 3.4 | 0.023 / 0.004 / 0.092 | 0.18 |
| 3 | Easy | 88% | 2.6 | 1.09 | 2.5 | 0.2 | 0.0 | 1.2 | 1.0 | 7.6 | 0.152 / 0.029 / 0.090 | 0.12 |
| 6 | Easy | 88% | 5.0 | 1.10 | 4.6 | 0.5 | 0.1 | 2.3 | 1.8 | 15.2 | 0.166 / 0.032 / 0.076 | 0.12 |
| 7 | Medium | 80% | 18.0 | 1.07 | 9.7 | 1.6 | 1.5 | 5.3 | 3.7 | 35.4 | 0.159 / 0.030 / 0.219 | 0.12 |
| 9 | Medium | 80% | 25.4 | 1.07 | 14.0 | 2.2 | 1.9 | 7.2 | 5.0 | 70.0 | 0.164 / 0.031 / 0.210 | 0.11 |
| 11 | Medium | 80% | 33.8 | 1.07 | 18.7 | 2.9 | 2.5 | 9.6 | 6.6 | 102 | 0.163 / 0.031 / 0.206 | 0.11 |
| 12 | Hard | 67% | 67.6 | 1.07 | 21.7 | 5.9 | 9.1 | 13.0 | 7.1 | 124.3 | 0.170 / 0.032 / 0.268 | 0.12 |
| 14 | Hard | 68% | 90.3 | 1.07 | 30.1 | 7.6 | 11.4 | 16.1 | 8.5 | 191.7 | 0.166 / 0.032 / 0.253 | 0.12 |
| 16 | Hard | 68% | 116.0 | 1.07 | 39.7 | 9.8 | 13.8 | 20.9 | 11.2 | 261.0 | 0.166 / 0.032 / 0.245 | 0.11 |
| 17 | Nightmare | 56% | 303.4 | 1.08 | 40.8 | 33.9 | 50.6 | 41.1 | 7.2 | 309.6 | 0.168 / 0.032 / 0.258 | 0.11 |
| 19 | Nightmare | 57% | 408.3 | 1.08 | 59.7 | 45.6 | 64.4 | 56.0 | 10.4 | 419.0 | 0.167 / 0.032 / 0.255 | 0.11 |
| 21 | Nightmare | 57% | 527.5 | 1.08 | 81.2 | 58.9 | 80.1 | 73.3 | 14.4 | 544.5 | 0.167 / 0.032 / 0.253 | 0.11 |

| Ticket row | Weight (was 0.5 / 0.3 / 0.2) | Tickets a game from loot | The rows need | From the ladder (outside bonus) | How the need is counted |
|---|---|---|---|---|---|
| Recruit | 1.54 | 74.6 | 75.5 | 2 | the Lv 21 manpower (34) less the 3 starters less the ladder's 2 |
| Captive | 0.295 | 14.3 | 14.5 | 11 | half the recruits loot deals (D-1099 point 11: "half of mercs") |
| Relic | 6.63 | 103.6 | 106.5 | 13 | one relic a merc at the tier peaks, refilled at each anchor's star (D-1179; T1-T4: 0 / 27 / 40.5 / 51), less the ladder's, each tier (the Reliquary's 0 / 0 / 0 / 0 at the anchor's star or above sit outside, as the Inn's); loot deals T1 / T2 / T3 / T4 3.9 / 15.7 / 33.2 / 50.8, the ladder 1 / 2 / 4 / 6 |

**The box row** (R61, D-1100 point 14): its weight 1.16 is fitted so the highest box share a weight can bring under 10% is 10% (easy at Lv 1: 10%, 0% of it forced); a box's contents draw at its source's odds. Over 10% whatever the weight (a box is the only take-all row above Uncommon+, so a rarity where no ticket or item fits a small budget deals one): none. Boxes a game from loot: 52.2.

| Box rung | After rung | At Lv (week) | Worth (gold): a week of progress there (D-1099 point 23) |
|---|---|---|---|
| 1★ | 0 | 1 (0) | 9 |
| 2★ | 10 | 6 (34.7) | 69 |
| 3★ | 34 | 11 (107.9) | 313 |
| 4★ | 74 | 16 (226.6) | 766 |
| 5★ | 149 | 21 (452.2) | 3000 |

The ladder's recruit prizes past the first two unit tickets, as boxes (D-1099 point 25), [rung, star, worth]: [12, 2, 69] [24, 2, 206] [36, 3, 313] [48, 3, 481] [60, 3, 597] [72, 3, 679] [84, 4, 1740] [96, 4, 1740] [108, 4, 2026] [120, 4, 2326] [132, 4, 2653] [144, 4, 2653]. The ladder's consumable rungs pay a fixed table (D-1103 point 333, R87: P.prestige.ladder.rewards, written by E-0406 rewards.mts). The ladder's own tickets a game: 2 recruits, 11 captives, 13 relic Unknowns, 0 finished relics, 12 boxes.

| Anchor Lv | Relic from | Its value (gold) | Value star | Value bonus (the share divides by it) |
|---|---|---|---|---|
| 11 | the weekly quest's relic Unknown | 324 | 2★ | x1 |
| 16 | the weekly quest's relic Unknown | 1045 | 4★ | x1 |
| 21 | the weekly quest's relic Unknown | 5044 | 4★ | x1 |

| Captive request (easy) at Lv | Ask XP (two lessons) | Ask WP | Budget at the row's E (gold) | Weeks (Trainers) | Surplus a Trainer-week (WP) | A quester-week's surplus (WP) |
|---|---|---|---|---|---|---|
| 6 | 36 | 7.2 | 139 | 2.5 (1) | 2.7 | 2.6 |
| 11 | 240 | 48 | 1260 | 6 (1) | 13 | 8.1 |
| 16 | 620 | 124 | 4774 | 3.5 (2) | 50.5 | 21.1 |
| 21 | 1500 | 300 | 18375 | 4 (2) | 192.2 | 73.4 |

| Inn / Captive Market at Lv | One worker's base WP | Effectiveness (whole, toggles on, as shown) | Ticket IR = k x WP x E |
|---|---|---|---|
| 1 | 1 | 100% | 12% |
| 6 | 3.5 | 110% | 45% |
| 11 | 6 | 150% | 105% |
| 16 | 8.5 | 220% | 219% |
| 21 | 11 | 350% | 450% |

k = 0.117 (INN_IR_TOP 4.5 / (base WP x E, its toggles on at what they show) at Lv 21). A reroll 10 gold.
<!-- balance:loot:end -->

### Effectiveness and relics

The sources and their sizes (R17-R20), the relic star table and the anchors (R72).

<!-- balance:effectiveness:start -->
| Source | Size | Opens | Price |
|---|---|---|---|
| Tier step | +10% each, T1 to T4 | a step a tier (the T1 step a tier-1 upgrade) | one purchase of its tier |
| Toggle | net +25% / 38% / 50% by its step, shown x2 | one a tier from T2; a step up a tier (a supplies upgrade) | one purchase to unlock, one a step; draws goods worth its net x the building's base WP a week |
| A relic's star table | by star 1-5★: 5% / 9% / 15% / 22% / 30% | from T2 (the split's first relic share); the quadratic through the designer's anchors (D-1046); D-1179: no building holds one, its half is in the toggles |
| The relic a unit holds | the star table on its unit's work and fights (half off its wanted Type, D-1179) | a work skill: working levels = the star's share x the merc's base WP / INCREMENT / (1 + the row's Effectiveness) (D-1061), a 3★ 15% and a 5★ 30% of its work at every level; Combat and Magic: ln(1 + the share) / ln(1.2) levels, the share of its damage on the fight's level table (D-1062): 1★ +0.3, 2★ +0.5, 3★ +0.8, 4★ +1.1, 5★ +1.4 |
| Gold level | +10% each | T4 only | 2326 gold, each next x1.5 (three: 11049); off production also 45 Prestige, each next +23 |
| A Prestige building's unique bonus | up to +30%; the table counts half, +15% | T4 only, as the gold levels (none at Lv 16, the whole at Lv 21) | out of a Prestige building's gold levels, so its row holds (D-1103 point 1189) |

| Lv | Target | Tier steps | Toggles (net) | Relics (the merc's) | Gold levels | A Prestige building: gold levels + unique bonus |
|---|---|---|---|---|---|---|
| 6 | 10% | 10% | 0% | 0% | 0% | 0% + 0% |
| 11 | 50% | 20% | 25% | 5% | 0% | 0% + 0% |
| 16 | 120% | 30% | 75% | 15% | 0% | 0% + 0% |
| 21 | 250% | 30% | 150% | 30% | 40% | 25% + 15% |

| Lv | Relics' share (the designer's) | Relics (the designer's anchors) | Star | A relic's share | The star table gives | In the split now (the merc's, D-1179) |
|---|---|---|---|---|---|---|
| 11 | 5% | 1 | 1★ | 5% | 5% | 5% |
| 16 | 15% | 1 | 3★ | 15% | 15% | 15% |
| 21 | 30% | 1 | 5★ | 30% | 30% | 30% |
<!-- balance:effectiveness:end -->

### Battle items

<!-- balance:items:start -->
| Battle item | Tier | Its budget (merc WP) | Pinned at Lv | **Value (WP)** | Gold | Goods a quest, before the Arsenal's discount |
|---|---|---|---|---|---|---|
| Bandages | T1 | 0.33 | 3 | 0.68 | 7 | 1.79 herbs |
| Whetstone | T1 | 0.33 | 3 | 0.68 | 7 | 1.79 wood |
| Padded jack | T1 | 0.33 | 3 | 0.68 | 7 | 1.79 hides |
| Map | T2 | 0.33 | 9 | 2.23 | 22 | 5.88 parchment |
| Healing draught | T2 | 0.33 | 9 | 2.23 | 22 | 1.8 salve |
| Smelling salts | T2 | 0.33 | 9 | 2.23 | 22 | 1.34 salt |
| Coating: Venom | T3 | 1.30 | 14 | 18.72 | 187 | 7.03 poison |
| Coating: Corrosive | T3 | 1.30 | 14 | 18.72 | 187 | 7.03 poison |
| Coating: Soulbane | T3 | 1.30 | 14 | 18.72 | 187 | 7.03 poison |
| Withering rite | T3 | 1.30 | 14 | 18.72 | 187 | 12.95 charms |
| Null ward | T3 | 1.30 | 14 | 18.72 | 187 | 12.95 charms |
| Vigil charm | T3 | 1.30 | 14 | 18.72 | 187 | 12.95 charms |
| Fire ward scroll | T3 | 1.30 | 14 | 18.72 | 187 | 10.37 magic scrolls |
| Frost ward scroll | T3 | 1.30 | 14 | 18.72 | 187 | 10.37 magic scrolls |
| Storm ward scroll | T3 | 1.30 | 14 | 18.72 | 187 | 10.37 magic scrolls |
| Shrapnel Bomb | T3 | 1.30 | 14 | 18.72 | 187 | 7.03 bombs |
| Spirit Bomb | T3 | 1.30 | 14 | 18.72 | 187 | 7.03 bombs |
| Dark Bomb | T3 | 1.30 | 14 | 18.72 | 187 | 7.03 bombs |
| Turn undead scroll | T4 | 4.20 | 19 | 125.16 | 1252 | 11.35 spirit essence + 34.68 magic scrolls |
| Coating: Melting | T4 | 4.20 | 19 | 125.16 | 1252 | 11.35 fire essence + 23.49 poison |
| Chilling incense | T4 | 4.20 | 19 | 125.16 | 1252 | 11.35 frost essence + 11.35 fragrance |
| Blinding smoke | T4 | 4.20 | 19 | 125.16 | 1252 | 11.35 dark essence + 23.49 bombs |
<!-- balance:items:end -->

### Goods: values, units and recipes

R79, R80.

<!-- balance:goods:start -->
| Good | Tier | Standard cost (WP, the recipe split, R80) | Unit (R79: a need good pinned at its tier's item; another at its tier's unit, else in its window) | **Value a unit (WP)** | Gold | Need item | Draw a merc week (units, its item) | Made at: inputs a unit → work a unit (WP) |
|---|---|---|---|---|---|---|---|---|
| vegetables | T1 | 1 | T1 item (pinned) | 0.379 | 3.8 | T1 | 1 | Farm: gathered → 0.3792 |
| grain | T1 | 1 | T1 unit | 0.379 | 3.8 | - | - | Farm: gathered → 0.3792 |
| flax | T1 | 1 | T1 item (pinned) | 0.379 | 3.8 | T1 dread | 0.53 | Farm: gathered → 0.3792 |
| fruit | T1 | 1 | T1 unit | 0.379 | 3.8 | - | - | Farm: gathered → 0.3792 |
| flowers | T1 | 1 | 0.946 WP (its window 0.65-1.24) | 0.946 | 9.5 | - | - | Farm: gathered → 0.9464 |
| smokeleaf | T1 | 1 | T1 item (pinned) | 0.379 | 3.8 | T1 | 1 | Farm: gathered → 0.3792 |
| eggs | T1 | 1 | 0.842 WP (its window 0.44-1.24) | 0.842 | 8.4 | - | - | Pasture: gathered → 0.8417 |
| milk | T1 | 1.250 | T1 item (pinned) | 0.379 | 3.8 | T2 | 3.27 | Pasture: 0.2 vegetables → 0.3034; Pasture: 0.2 grain → 0.3034 |
| meat | T2 | 1.250 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Pasture: 0.6537 vegetables → 0.9915; Pasture: 0.6537 grain → 0.9915 |
| wool | T2 | 1.250 | T2 item (pinned) | 1.239 | 12.4 | T3 | 2.15 | Pasture: 0.6537 vegetables → 0.9915; Pasture: 0.6537 grain → 0.9915 |
| honey | T2 | 1.250 | T2 unit | 1.239 | 12.4 | - | - | Pasture: 0.2619 flowers → 0.9915 |
| fertilizer | T2 | 1 | T1 unit | 0.379 | 3.8 | - | - | Pasture: gathered → 0.3792 |
| hides | T1 | 1 | T1 item (pinned) | 0.379 | 3.8 | T1 | 1 | Hunter's Lodge: gathered → 0.3792 |
| herbs | T1 | 1 | T1 item (pinned) | 0.379 | 3.8 | T1 | 1 | Hunter's Lodge: gathered → 0.3792 |
| fish | T1 | 1 | T1 item (pinned) | 0.379 | 3.8 | T2 dread | 1.74 | Hunter's Lodge: gathered → 0.3792 |
| mushrooms | T1 | 1 | 0.954 WP (its window 0.67-1.24) | 0.954 | 9.5 | - | - | Hunter's Lodge: gathered → 0.9538 |
| beasts | T4 | 1.742 | T4 item (pinned) | 5.513 | 55.1 | T4 dread | 0.53 | Hunter's Lodge: 0.5104 cages + 0.7978 meat → 3.1642 |
| wood | T1 | 1 | T1 item (pinned) | 0.379 | 3.8 | T1 (build material) | 1 | Work Yard: gathered → 0.3792 |
| water | T1 | 1 | T1 item (pinned) | 0.379 | 3.8 | T1 | 1 | Work Yard: gathered → 0.3792 |
| sand | T1 | 1 | T1 unit | 0.379 | 3.8 | - | - | Work Yard: gathered → 0.3792 |
| clay | T1 | 1 | T1 unit | 0.379 | 3.8 | - | - | Work Yard: gathered → 0.3792 |
| bricks | T2 | 1.500 | T2 unit | 1.239 | 12.4 | - | - | Work Yard: 0.5447 clay + 0.5447 coal → 0.8263 |
| stone | T1 | 1 | T1 item (pinned) | 0.379 | 3.8 | T2 dread (build material) | 1.74 | Mine: gathered → 0.3792 |
| ore | T1 | 1 | T1 unit | 0.379 | 3.8 | - | - | Mine: gathered → 0.3792 |
| coal | T2 | 1 | T1 item (pinned) | 0.379 | 3.8 | T2 | 3.27 | Mine: gathered → 0.3792 |
| salt | T1 | 1 | 1.666 WP (its window 0.67-2.66) | 1.666 | 16.7 | - | - | Mine: gathered → 1.666 |
| gems | T4 | 1.703 | T4 unit | 5.513 | 55.1 | - | - | Mine: 1 stone + 0.5506 bombs → 3.6666 |
| woodenware | T2 | 1.250 | T2 unit | 1.239 | 12.4 | - | - | Workshop: 0.6537 wood → 0.9915 |
| planks | T1 | 1.250 | T1 item (pinned) | 0.379 | 3.8 | T2 (build material) | 3.27 | Workshop: 0.2 wood → 0.3034 |
| rope | T1 | 1.250 | T1 item (pinned) | 0.379 | 3.8 | T2 dread | 1.74 | Workshop: 0.2 flax → 0.3034 |
| furniture | T2 | 1.313 | T2 item (pinned) | 1.239 | 12.4 | T2 (build material) | 1 | Workshop: 0.7782 planks → 0.9443 |
| practice weapons | T2 | 1.625 | T2 item (pinned) | 1.239 | 12.4 | T3 dread | 1.15 | Workshop: 0.6285 planks + 0.2332 leather → 0.7627 |
| cushions | T3 | 1.625 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Workshop: 1 linen + 0.4133 wool → 1.7723 |
| luxury furniture | T4 | 2.164 | T4 item (pinned) | 5.513 | 55.1 | T4 (build material) | 1 | Workshop: 0.6744 furniture + 0.3885 cushions + 0.4109 velvet → 2.5473 |
| glassware | T3 | 1.875 | T3 unit | 2.664 | 26.6 | - | - | Workshop: 0.9366 sand + 0.4299 lye + 0.9366 coal → 1.4206 |
| linen | T1 | 1.250 | T1 item (pinned) | 0.379 | 3.8 | T1 | 1 | Tailor: 0.2 flax → 0.3034 |
| rags | T1 | 1.250 | T1 item (pinned) | 0.379 | 3.8 | T1 dread | 0.53 | Tailor: 0.2 hides → 0.3034 |
| leather | T1 | 1.250 | 1.022 WP (its window 0.80-1.24) | 1.022 | 10.2 | - | - | Tailor: 0.539 hides → 0.8177 |
| basic clothes | T2 | 1.313 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Tailor: 0.7782 linen → 0.9443; Tailor: 0.2381 wool → 0.9443 |
| boots | T2 | 1.313 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Tailor: 0.2887 leather → 0.9443 |
| hats | T2 | 1.313 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Tailor: 0.6225 grain → 1.0033; Tailor: 0.2381 wool → 0.9443 |
| buckles | T3 | 1.688 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Tailor: 0.4826 leather + 0.6465 iron → 1.5785 |
| cloak | T3 | 1.625 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Tailor: 0.4133 wool + 1 oil → 1.7723; Tailor: 0.2644 velvet → 1.9595 |
| gloves | T3 | 1.625 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Tailor: 0.5012 leather + 0.4133 wool → 1.6393 |
| velvet | T3 | 1.719 | T3 unit | 2.664 | 26.6 | - | - | Tailor: 1 linen + 0.2364 dye → 1.6548 |
| fine clothes | T4 | 1.992 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Tailor: 0.4464 velvet + 1 linen + 1 hides → 3.565 |
| fine boots | T4 | 2.141 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Tailor: 0.7874 leather + 0.4078 buckles + 0.3927 dye → 2.5754 |
| iron | T1 | 1.500 | 0.916 WP (its window 0.59-1.24) | 0.916 | 9.2 | - | - | Smithy: 0.4024 ore + 0.4024 wood → 0.6105; Smithy: 0.4024 ore + 0.4024 coal → 0.6105 |
| iron tools | T2 | 1.688 | T2 item (pinned) | 1.239 | 12.4 | T3 dread (durable) | 1.15 | Smithy: 0.3008 iron + 0.6052 planks → 0.7345 |
| cages | T3 | 1.719 | T3 item (pinned) | 2.664 | 26.6 | T3 dread | 0.53 | Smithy: 0.3342 steel + 1 rope → 1.6549 |
| armaments | T3 | 2 | 1.725 WP (its window 1.02-2.43) | 1.725 | 17.2 | - | - | Smithy: 0.3531 iron + 0.7106 planks + 0.2636 leather → 0.8623 |
| steel | T3 | 1.625 | 1.884 WP (its window 1.30-2.46) | 1.884 | 18.8 | - | - | Smithy: 0.4748 iron + 0.7643 coal → 1.1593 |
| steel tools | T4 | 1.719 | T4 item (pinned) | 5.513 | 55.1 | T4 dread (durable) | 0.53 | Smithy: 0.6916 steel + 1 planks → 3.8304 |
| armour | T4 | 2.141 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Smithy: 0.5553 steel + 1 linen + 0.4078 buckles → 3.0009 |
| machinery | T4 | 2.031 | T4 item (pinned) | 5.513 | 55.1 | T4 (build material) | 1 | Smithy: 0.5852 steel + 1 rope + 1 oil → 3.6516 |
| oil | T1 | 1.250 | T1 item (pinned) | 0.379 | 3.8 | T2 | 3.27 | Alchemy Lab: 0.2 fish → 0.3034; Alchemy Lab: 0.2 flax → 0.3034 |
| lye | T2 | 1.500 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Alchemy Lab: 0.5447 wood + 0.5447 water → 0.8263 |
| soap | T3 | 1.938 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Alchemy Lab: 1 oil + 0.416 lye + 0.3632 flowers → 1.4252 |
| fragrance | T4 | 2.133 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Alchemy Lab: 0.6828 flowers + 0.4018 moonshine + 0.4548 glassware → 2.5846 |
| bombs | T3 | 1.813 | T3 unit | 2.664 | 26.6 | - | - | Alchemy Lab: 0.3706 pottery + 0.9689 coal + 0.9689 fertilizer → 1.4696 |
| dye | T3 | 1.625 | T3 unit | 2.664 | 26.6 | - | - | Alchemy Lab: 0.433 flowers + 0.496 lye → 1.6393; Alchemy Lab: 0.4297 mushrooms + 0.496 lye → 1.6392 |
| lotions | T4 | 2.328 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Apothecary: 1 milk + 0.597 honey + 1 oil + 0.7463 salve → 3.0892 |
| bandages | T1 | 1.313 | T1 item (pinned) | 0.379 | 3.8 | T2 | 3.27 | Apothecary: 0.2381 linen → 0.2889 |
| salve | T2 | 1.563 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Apothecary: 0.5229 herbs + 0.6537 oil → 0.7932 |
| pipeweed | T2 | 1.563 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Apothecary: 0.5229 smokeleaf + 0.2 woodenware → 0.7932 |
| potion | T3 | 1.969 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Apothecary: 0.892 herbs + 0.3539 mana + 0.2381 glassware → 1.353 |
| sweet resin | T3 | 1.563 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Apothecary: 1 smokeleaf + 0.4299 honey → 1.7517 |
| medicines | T4 | 2.211 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Apothecary: 1 bandages + 0.7858 salve + 0.4607 potion → 2.9322 |
| tea | T4 | 2.188 | 1.947 WP (its window 1.24-2.65) | 1.947 | 19.5 | - | - | Apothecary: 0.2351 flowers + 0.2244 sugar + 0.2244 honey + 0.7334 milk → 0.8901 |
| opium | T4 | 2.109 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Apothecary: 0.3832 sweet resin + 0.4599 glassware + 0.6904 flowers → 2.6133 |
| poison | T3 | 1.664 | T3 item (pinned) | 2.664 | 26.6 | T3 dread | 0.53 | Apothecary: 0.4229 flowers + 0.2488 moonshine → 1.6008; Apothecary: 0.4196 mushrooms + 0.2488 moonshine → 1.6008 |
| gruel | T1 | 1.500 | T1 item (pinned) | 0.379 | 3.8 | T2 dread | 1.74 | Kitchen: 0.1667 grain + 0.1667 water → 0.2528; Kitchen: 0.1667 vegetables + 0.1667 water → 0.2528 |
| soup | T2 | 1.500 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Kitchen: 0.5447 fish + 0.5447 water → 0.8263; Kitchen: 0.2166 mushrooms + 0.5447 water → 0.8262 |
| sugar | T2 | 1.250 | T2 unit | 1.239 | 12.4 | - | - | Kitchen: 0.6537 vegetables → 0.9915 |
| meal | T2 | 1.750 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Kitchen: 0.4669 vegetables + 0.2104 eggs + 0.4669 fish → 0.7082; Kitchen: 0.4669 vegetables + 0.1856 mushrooms + 0.4669 fish → 0.7083; Kitchen: 0.4669 vegetables + 0.2104 eggs + 0.1856 mushrooms → 0.7082; Kitchen: 0.2104 eggs + 0.4669 fish + 0.1856 mushrooms → 0.7082 |
| bread | T3 | 1.500 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Kitchen: 1 grain + 0.5275 eggs → 1.8406 |
| cheese | T3 | 1.563 | T3 item (pinned) | 2.664 | 26.6 | T3 dread | 0.53 | Kitchen: 1 milk + 0.2558 salt → 1.8584 |
| jerky | T3 | 1.563 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Kitchen: 0.4299 meat + 0.2558 salt → 1.7048 |
| preserved food | T3 | 1.813 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Kitchen: 0.9689 fish + 0.2205 salt + 0.3706 pottery → 1.4697; Kitchen: 0.9689 vegetables + 0.2205 salt + 0.3706 pottery → 1.4697 |
| feast | T4 | 2.266 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Kitchen: 0.8589 meal + 0.7362 soup + 0.3568 jerky → 2.5851; Kitchen: 0.8589 meal + 0.7362 soup + 0.4139 preserved food → 2.433 |
| roast | T4 | 2.063 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Kitchen: 0.6739 meat + 0.4011 salt + 1 herbs + 0.7006 mushrooms → 2.9616 |
| sweets | T4 | 2.328 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Kitchen: 0.3333 bread + 0.3472 cheese + 0.597 sugar + 1 fruit → 2.5807 |
| juice | T1 | 1.250 | T1 item (pinned) | 0.379 | 3.8 | T2 | 3.27 | Brewery: 0.2 fruit → 0.3034 |
| grog | T2 | 1.563 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Brewery: 0.2 sugar + 0.5229 water → 0.7932 |
| mead | T2 | 1.625 | T2 item (pinned) | 1.239 | 12.4 | T3 | 2.15 | Brewery: 0.1923 honey + 0.1923 woodenware → 0.7627 |
| beer | T3 | 1.813 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Brewery: 0.9689 grain + 0.9689 herbs + 0.3706 woodenware → 1.4696 |
| wine | T3 | 1.563 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Brewery: 1 fruit + 0.4299 woodenware → 1.7517 |
| moonshine | T3 | 1.656 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Brewery: 0.5069 grog + 1 coal → 1.6563; Brewery: 0.5272 mead + 1 coal → 1.6311 |
| mulled wine | T4 | 1.953 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Brewery: 0.4139 wine + 0.7116 honey + 1 herbs → 3.1488 |
| liqueur | T4 | 2.039 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Brewery: 0.4202 moonshine + 1 juice + 0.6816 sugar → 3.1692 |
| charms | T1 | 1.500 | 1.445 WP (its window 0.61-2.28) | 1.445 | 14.5 | - | - | Shrine: 0.6351 wood + 0.6351 herbs → 0.9633 |
| incense | T3 | 1.641 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Shrine: 0.2381 sweet resin + 1 herbs → 1.6503 |
| candles | T2 | 1.313 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Shrine: 0.2381 honey → 0.9443 |
| holy water | T3 | 1.625 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Shrine: 1 water + 0.4254 charms → 1.6698 |
| spirit essence | T4 | 2.066 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Shrine: 0.4068 holy water + 0.4108 incense + 0.6978 mana → 2.6677 |
| mana | T1 | 1 | 0.956 WP (its window 0.67-1.24) | 0.956 | 9.6 | - | - | Mage Tower: gathered → 0.9557 |
| runestones | T2 | 1.500 | T2 unit | 1.239 | 12.4 | - | - | Mage Tower: 0.5447 stone + 0.2161 mana → 0.8263 |
| magic scrolls | T3 | 1.953 | 1.805 WP (its window 1.24-2.37) | 1.805 | 18.0 | - | - | Mage Tower: 0.7615 parchment + 0.2912 ink + 0.2417 mana → 0.9241 |
| lightning essence | T4 | 2.227 | T4 unit | 5.513 | 55.1 | - | - | Mage Tower: 0.2281 machinery + 0.4357 glassware + 0.6476 mana → 2.4756 |
| frost essence | T4 | 2.051 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Mage Tower: 0.2076 gems + 0.8133 runestones + 0.7032 mana → 2.6881 |
| fire essence | T4 | 2.117 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Mage Tower: 0.4429 bombs + 0.4047 moonshine + 0.6811 mana → 2.6038 |
| dark essence | T4 | 2.193 | T4 item (pinned) | 5.513 | 55.1 | T4 dread | 0.53 | Mage Tower: 0.3925 poison + 0.2404 opium + 0.6574 mana → 2.5135 |
| parchment | T1 | 1.250 | T1 unit | 0.379 | 3.8 | - | - | Scriptorium: 0.2 hides → 0.3034; Scriptorium: 0.2 flax → 0.3034 |
| ink | T2 | 1.563 | T2 item (pinned) | 1.239 | 12.4 | T2 dread | 0.53 | Scriptorium: 0.5229 coal + 0.6537 oil → 0.7932 |
| books | T3 | 2.016 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Scriptorium: 1 parchment + 0.4165 ink + 0.4041 leather → 1.3553 |
| tomes | T4 | 2.398 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Scriptorium: 0.4348 books + 0.6218 magic scrolls + 0.3505 holy water → 2.2985 |
| jewelry | T4 | 1.801 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Atelier: 0.2364 gems + 0.9262 runestones → 3.0614 |
| games | T1 | 1.563 | T1 item (pinned) | 0.379 | 3.8 | T2 | 3.27 | Atelier: 0.2 parchment + 0.16 wood → 0.2427 |
| rugs | T2 | 1.313 | T2 unit | 1.239 | 12.4 | - | - | Atelier: 0.2381 wool → 0.9443 |
| figurines | T3 | 1.656 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Atelier: 1 stone + 0.2453 dye → 1.6311 |
| art | T2 | 1.703 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Atelier: 0.5997 parchment + 0.2294 ink → 0.7277 |
| fine art | T4 | 2.148 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Atelier: 0.4139 velvet + 0.3913 dye + 1 oil → 2.9884 |
| pottery | T2 | 1.250 | T2 item (pinned) | 1.239 | 12.4 | T3 dread (durable) | 1.15 | Atelier: 0.6537 clay → 0.9915 |
<!-- balance:goods:end -->

### Toggle draws

R18, R19.

<!-- balance:toggles:start -->
| Building | Toggle | Tier | Good (its tier) | W of the example (one worker at the tier's middle level) | Units a week at the T2 step (net 25%, Lv 9) | T3 step (38%, Lv 14) | T4 step (50%, Lv 19) |
|---|---|---|---|---|---|---|---|
| Library | Copying | T2 | parchment (T1) | 5 | 3.30 | 7.42 | 13.19 |
| Library | Reading Room | T3 | books (T3) | 7.5 | - | 1.06 | 1.88 |
| Library | Arcane Archive | T4 | tomes (T4) | 10 | - | - | 0.91 |
| Colosseum | Arena Sand | T2 | sand (T1) | 5 | 3.30 | 7.42 | 13.19 |
| Colosseum | Armed Bouts | T3 | armaments (T3) | 7.5 | - | 1.63 | 2.90 |
| Colosseum | Beast Fights | T4 | beasts (T4) | 10 | - | - | 0.91 |
| Salon | Gaming Tables | T2 | games (T1) | 5 | 3.30 | 7.42 | 13.19 |
| Salon | Wine Tastings | T3 | wine (T3) | 7.5 | - | 1.06 | 1.88 |
| Salon | Perfumed Rooms | T4 | fragrance (T4) | 10 | - | - | 0.91 |
| Tournament Grounds | Wagering Booths | T2 | games (T1) | 5 | 3.30 | 7.42 | 13.19 |
| Tournament Grounds | Steel-Tipped Arrows | T3 | steel (T3) | 7.5 | - | 1.49 | 2.65 |
| Tournament Grounds | Champions' Mail | T4 | armour (T4) | 10 | - | - | 0.91 |
| Museum | Sketches | T2 | art (T2) | 5 | 1.01 | 2.27 | 4.03 |
| Museum | Runestone Hall | T3 | runestones (T2) | 7.5 | - | 2.27 | 4.03 |
| Museum | Portrait Gallery | T4 | fine art (T4) | 10 | - | - | 0.91 |
| Garden | Compost | T2 | fertilizer (T2) | 5 | 3.30 | 7.42 | 13.19 |
| Garden | Statuary | T3 | figurines (T3) | 7.5 | - | 1.06 | 1.88 |
| Garden | Crystal Grotto | T4 | gems (T4) | 10 | - | - | 0.91 |
| Zoo | Feeding | T2 | meat (T2) | 5 | 1.01 | 2.27 | 4.03 |
| Zoo | Enclosures | T3 | cages (T3) | 7.5 | - | 1.06 | 1.88 |
| Zoo | New Stock | T4 | beasts (T4) | 10 | - | - | 0.91 |
| Guild Hall | Carpets | T2 | rugs (T2) | 5 | 1.01 | 2.27 | 4.03 |
| Guild Hall | Velvet Banners | T3 | velvet (T3) | 7.5 | - | 1.06 | 1.88 |
| Guild Hall | Grand Hall | T4 | luxury furniture (T4) | 10 | - | - | 0.91 |
| Armory | Oiling | T2 | oil (T1) | 5 | 3.30 | 7.42 | 13.19 |
| Armory | Weapon Racks | T3 | armaments (T3) | 7.5 | - | 1.63 | 2.90 |
| Armory | Armour Fittings | T4 | armour (T4) | 10 | - | - | 0.91 |
| Port | Sailor Charms | T2 | charms (T1) | 5 | 0.87 | 1.95 | 3.46 |
| Port | Salted Cargo | T3 | preserved food (T3) | 7.5 | - | 1.06 | 1.88 |
| Port | Tea Clippers | T4 | tea (T4) | 10 | - | - | 2.57 |
| Farm | Fertilizing | T2 | fertilizer (T2) | 5 | 3.30 | 7.42 | 13.19 |
| Farm | Straw Hats | T3 | hats (T2) | 7.5 | - | 2.27 | 4.03 |
| Farm | Steel Ploughs | T4 | steel tools (T4) | 10 | - | - | 0.91 |
| Pasture | Mash | T2 | gruel (T1) | 5 | 3.30 | 7.42 | 13.19 |
| Pasture | Salt Lick | T3 | salt (T1) | 7.5 | - | 1.69 | 3 |
| Pasture | Blessed Herd | T4 | spirit essence (T4) | 10 | - | - | 0.91 |
| Hunter's Lodge | Snares | T2 | rope (T1) | 5 | 3.30 | 7.42 | 13.19 |
| Hunter's Lodge | Cage Traps | T3 | cages (T3) | 7.5 | - | 1.06 | 1.88 |
| Hunter's Lodge | Steel Traps | T4 | steel tools (T4) | 10 | - | - | 0.91 |
| Work Yard | Work Boots | T2 | boots (T2) | 5 | 1.01 | 2.27 | 4.03 |
| Work Yard | Work Gloves | T3 | gloves (T3) | 7.5 | - | 1.06 | 1.88 |
| Work Yard | Hobnailed Boots | T4 | fine boots (T4) | 10 | - | - | 0.91 |
| Mine | Candles | T2 | candles (T2) | 5 | 1.01 | 2.27 | 4.03 |
| Mine | Blasting | T3 | bombs (T3) | 7.5 | - | 1.06 | 1.88 |
| Mine | Hoists | T4 | machinery (T4) | 10 | - | - | 0.91 |
| Workshop | Blueprints | T2 | parchment (T1) | 5 | 3.30 | 7.42 | 13.19 |
| Workshop | Iron Tools | T3 | iron tools (T2) | 7.5 | - | 2.27 | 4.03 |
| Workshop | Lightning Lathes | T4 | lightning essence (T4) | 10 | - | - | 0.91 |
| Tailor | Fulling | T2 | lye (T2) | 5 | 1.01 | 2.27 | 4.03 |
| Tailor | Dye Vats | T3 | dye (T3) | 7.5 | - | 1.06 | 1.88 |
| Tailor | Mechanical Looms | T4 | machinery (T4) | 10 | - | - | 0.91 |
| Smithy | Coal Hearth | T2 | coal (T2) | 5 | 3.30 | 7.42 | 13.19 |
| Smithy | Smith's Gloves | T3 | gloves (T3) | 7.5 | - | 1.06 | 1.88 |
| Smithy | Fire Forge | T4 | fire essence (T4) | 10 | - | - | 0.91 |
| Alchemy Lab | Crucibles | T2 | pottery (T2) | 5 | 1.01 | 2.27 | 4.03 |
| Alchemy Lab | Glassware | T3 | glassware (T3) | 7.5 | - | 1.06 | 1.88 |
| Alchemy Lab | Catalysts | T4 | dark essence (T4) | 10 | - | - | 0.91 |
| Apothecary | Wooden Mortars | T2 | woodenware (T2) | 5 | 1.01 | 2.27 | 4.03 |
| Apothecary | Tinctures | T3 | moonshine (T3) | 7.5 | - | 1.06 | 1.88 |
| Apothecary | Blessed Remedies | T4 | spirit essence (T4) | 10 | - | - | 0.91 |
| Kitchen | Firewood | T2 | wood (T1) | 5 | 3.30 | 7.42 | 13.19 |
| Kitchen | Crockery | T3 | pottery (T2) | 7.5 | - | 2.27 | 4.03 |
| Kitchen | Ice Cellar | T4 | frost essence (T4) | 10 | - | - | 0.91 |
| Brewery | Priming Sugar | T2 | sugar (T2) | 5 | 1.01 | 2.27 | 4.03 |
| Brewery | Bottling | T3 | glassware (T3) | 7.5 | - | 1.06 | 1.88 |
| Brewery | Lagering | T4 | frost essence (T4) | 10 | - | - | 0.91 |
| Shrine | Honey Offerings | T2 | honey (T2) | 5 | 1.01 | 2.27 | 4.03 |
| Shrine | Incense | T3 | sweet resin (T3) | 7.5 | - | 1.06 | 1.88 |
| Shrine | Holy Unguents | T4 | lotions (T4) | 10 | - | - | 0.91 |
| Mage Tower | Scribed Sigils | T2 | ink (T2) | 5 | 1.01 | 2.27 | 4.03 |
| Mage Tower | Brewed Reagents | T3 | potion (T3) | 7.5 | - | 1.06 | 1.88 |
| Mage Tower | Gem Foci | T4 | gems (T4) | 10 | - | - | 0.91 |
| Scriptorium | Candlelight | T2 | candles (T2) | 5 | 1.01 | 2.27 | 4.03 |
| Scriptorium | Book Clasps | T3 | buckles (T3) | 7.5 | - | 1.06 | 1.88 |
| Scriptorium | Jeweled Covers | T4 | jewelry (T4) | 10 | - | - | 0.91 |
| Atelier | Egg Tempera | T2 | eggs (T1) | 5 | 1.49 | 3.34 | 5.94 |
| Atelier | Pigments | T3 | dye (T3) | 7.5 | - | 1.06 | 1.88 |
| Atelier | Lapis Blue | T4 | gems (T4) | 10 | - | - | 0.91 |
| Torture Chamber | Whips | T2 | leather (T1) | 5 | 1.22 | 2.75 | 4.89 |
| Torture Chamber | Truth Serum | T3 | poison (T3) | 7.5 | - | 1.06 | 1.88 |
| Torture Chamber | Shock | T4 | lightning essence (T4) | 10 | - | - | 0.91 |
| Training Ground | Sparring | T2 | practice weapons (T2) | 5 | 1.01 | 2.27 | 4.03 |
| Training Ground | Manuals | T3 | books (T3) | 7.5 | - | 1.06 | 1.88 |
| Training Ground | Armoured Drill | T4 | armour (T4) | 10 | - | - | 0.91 |
| Training Pit | Leashes | T2 | rope (T1) | 5 | 3.30 | 7.42 | 13.19 |
| Training Pit | Weapons Drill | T3 | armaments (T3) | 7.5 | - | 1.63 | 2.90 |
| Training Pit | Opium Haze | T4 | opium (T4) | 10 | - | - | 0.91 |
| Embassy | Sealed Letters | T2 | ink (T2) | 5 | 1.01 | 2.27 | 4.03 |
| Embassy | Diplomatic Wine | T3 | wine (T3) | 7.5 | - | 1.06 | 1.88 |
| Embassy | Gifts of State | T4 | jewelry (T4) | 10 | - | - | 0.91 |
<!-- balance:toggles:end -->

### Factions

One Embassy worker at a step's row, the ladder's decay, the value lane's rewards and quest favour (R106, R107).

<!-- balance:factions:start -->
| Lv | Base WP | The row's Effectiveness (its toggles' net share) | **One Embassy worker: the row's Merc WP (WP a week)** |
|---|---|---|---|
| 6 | 3.50 | 10% (0%) | 3.85 |
| 11 | 6 | 50% (25%) | 9 |
| 16 | 8.50 | 120% (75%) | 18.70 |
| 21 | 11 | 250% (150%) | 38.50 |

The decay curve (D-1103 point 1239), favour → decay a week, straight lines between: 20 → 1, 40 → 1, 40 → 19, 160 → 39, 640 → 81, 1000 → 100.

| Step | Decay (favour a week, on the curve) | (WP) | Embassy workers at its row |
|---|---|---|---|
| 10 | 0 | 0 | 0 |
| 20 | 0 | 0 | 0 |
| 40 | 19 | 9.50 | 1.06 |
| 80 | 25.7 | 12.83 | 1.43 |
| 160 | 39 | 19.50 | 1.04 |
| 320 | 53 | 26.50 | 1.42 |
| 640 | 81 | 40.50 | 1.05 |
| 1000 | 100 | 50 | 1.30 |

| Value step | Its row | WP a week | A reward (8 weeks) | gold |
|---|---|---|---|---|
| 40 | Lv 11 (medium) | 9 | 72 | 720 |
| 160 | Lv 16 (hard) | 18.70 | 149.6 | 1496 |
| 640 | Lv 21 (nightmare) | 38.50 | 308 | 3080 |

| Lv | Quest (its budget, WP) | Quest favour 10% (WP) | 30% with a weird mod | A request 10% of S | One faction a week at the cap (taking all its deals) | The free lane's 0.1 worker |
|---|---|---|---|---|---|---|
| 11 | medium 84.5 | 8.5 | 25.4 | 0.60 | 1.27 | 0.90 |
| 16 | hard 232.1 | 23.2 | 69.6 | 1.58 | 3.50 | 1.87 |
| 21 | nightmare 879.2 | 87.9 | 263.8 | 5.51 | 13.23 | 3.85 |
<!-- balance:factions:end -->

### Events

The director's star scheme, its weeks and WP by tier, the raids, the moodlets' Morale and the quest dangers' pay (R110-R117, D-1129; D-1131: no calm, the raids at the world level, the Windfall Cart at the row's Merc WP; D-1153: one random roll a week from week 10, 20% of weeks none; the raid clock at the held of Lv 6, a raid's take 2×).

<!-- balance:events:start -->
| The scheme (R110) | Weight | Gate (week) | How |
|---|---|---|---|
| −100% for a week (3★), bad | 1.125 | 20 | 8 x (3/8)² ; gate 10 + 10 x (3 - 2) |
| −100% for 4 weeks (4½★), bad | 0.258 | 35 | 8 x (3/8)^3.5 ; gate 10 + 10 x (4.5 - 2) |
| +100% for a week (3★), good | 1.125 | 20 | 8 x (3/8)² ; gate 10 + 10 x (3 - 2) |
| A rarer free ticket (3★) | 1.313 | Prestige tier 2 (rung week 126) | 3.5 x 3/8 |
| A rare free ticket (4★) | 0.492 | Prestige tier 3 (rung week 240) | 3.5 x (3/8)² |
| The escape attempt (3★, R112) | 7 | captives held (T2) | 1 in 24 weeks on the one roll with the spacing: r W0 / (1 - r), r = (1 + pb) / (24 pb), pb = 0.253, W0 26.88; as written 7: 1 in 24.0 weeks |

The one roll (R111, D-1153): from week 10 an event on 80% of the weeks, its side by P.events.sides among the open ones; the bad side open on 80% of the weeks (pb = 0.253 on an open week): 0.20 bad, 0.41 good and 0.18 company mood events a week. Nothing random before week 10.

| T1 weeks | Bad events a week | Good events a week | Of the bad, 3★ or more (by weight) |
|---|---|---|---|
| 10-14 | 0.20 | 0.41 | 23% |
| 15-19 | 0.20 | 0.41 | 22% |
| 20-48 | 0.20 | 0.41 | 24% |

| Tier (its middle row) | One production building (WP a week) | One need's week (WP) | The weekly quest's surplus | Windfall Cart (1.5 x the row's Merc WP) | Company WP | Progress WP |
|---|---|---|---|---|---|---|
| T1 (Lv 3): 3 buildings, 4 needs | 1.20 | 1.90 | 2.74 | 3.07 | 10.3 | 3.6 |
| T2 (Lv 9): 10 buildings, 7 needs | 5.23 | 9.99 | 18.12 | 10.05 | 93.8 | 23.4 |
| T3 (Lv 14): 14 buildings, 7 needs | 12.14 | 27.38 | 49.07 | 21.60 | 318.8 | 59.7 |
| T4 (Lv 19): 16 buildings, 7 needs | 26.45 | 59.85 | 169.75 | 44.70 | 834 | 232.6 |

| Tier | Bad a week | Good a week | Bad WP | Good WP | **Net WP a week** | Of the company's week | Of the progress | 3★+ bad / good a week |
|---|---|---|---|---|---|---|---|---|
| T1 | 0.20 | 0.41 | -0.09 | 0.45 | **0.36** | 3.5% | 9.9% | 0.048 / 0.012 |
| T2 | 0.20 | 0.41 | -0.55 | 1.38 | **0.83** | 0.9% | 3.6% | 0.050 / 0.016 |
| T3 | 0.20 | 0.41 | -1.55 | 2.97 | **1.43** | 0.4% | 2.4% | 0.050 / 0.033 |
| T4 | 0.20 | 0.41 | -4.31 | 6.12 | **1.81** | 0.2% | 0.8% | 0.050 / 0.039 |

The raid clock (R114, D-1153) opens at 73 Prestige held, the table's at Lv 6 (week 35), or while a faction's favour is below 0 (none on the table).

| Raids (R114) | Card (top open, the world level) | Its value V (WP) | 2 V | Gold held at the raid (WP; the take stops there, D-1166) | Won by the table | Leave / answer (WP vs a week with no raid) | Cost a raid, the better way | A week (every 18) | Of the company / progress |
|---|---|---|---|---|---|---|---|---|---|
| T1 (Lv 6) | easy | 17.0 | 34.1 | 132.3 | 95% | -34.1 / 1.4 | -1.4 (answer) | -0.08 | -0.3% / -1.1% |
| T2 (Lv 9) | medium | 65.1 | 130.3 | 43.1 (short: Raided −20) | 80% | -43.1 / -4.4 | 4.4 (answer) | 0.24 | 0.3% / 1.0% |
| T3 (Lv 14) | hard | 186.5 | 373.1 | 96.4 (short: Raided −20) | 70% | -96.4 / -37.8 | 37.8 (answer) | 2.10 | 0.7% / 3.5% |
| T4 (Lv 19) | hard | 382.4 | 764.9 | 282.8 (short: Raided −20) | 70% | -282.8 / -168.2 | 168.2 (answer) | 9.35 | 1.1% / 4.0% |

| Raided (−10 points over 8 weeks, R115) at Lv | Morale a week, the 8 weeks | Total | The level's Morale / its step | First week of the step | Points a level's step | The walkthrough's margin | Weeks it holds a merc |
|---|---|---|---|---|---|---|---|
| 6 | -1 -1 -1 -1 -1 -1 -1 -1 | -8 | 13 / 4 | 25% | 30.8 | 1.96 | 0 |
| 9 | -4 -3 -3 -2 -2 -1 -1 -1 | -17 | 35 / 9 | 44% | 25.7 | 5.39 | 0 |
| 14 | -8 -7 -6 -5 -4 -3 -2 -1 | -36 | 83 / 11 | 73% | 13.3 | 1.63 | 7 |
| 19 | -15 -13 -11 -9 -7 -6 -4 -2 | -67 | 149 / 17 | 88% | 11.4 | 1.43 | 8 |
| 6 (short: −20) | -3 -2 -2 -2 -1 -1 -1 -1 | -13 | 13 / 4 | 75% | 30.8 | 1.96 | 4 |
| 9 (short: −20) | -7 -6 -5 -4 -4 -3 -2 -1 | -32 | 35 / 9 | 78% | 25.7 | 5.39 | 2 |
| 14 (short: −20) | -17 -15 -12 -10 -8 -6 -4 -2 | -74 | 83 / 11 | 155% | 13.3 | 1.63 | 8 |
| 19 (short: −20) | -30 -26 -22 -19 -15 -11 -7 -4 | -134 | 149 / 17 | 176% | 11.4 | 1.43 | 8 |

| A swing at Lv (R116) | ±3 points (Morale) | ±5 points | Of the level's Morale (±3) | Of its step (±3) |
|---|---|---|---|---|
| 6 | 1 | 1 | 8% | 25% |
| 9 | 1 | 2 | 3% | 11% |
| 14 | 2 | 4 | 2% | 18% |
| 19 | 4 | 7 | 3% | 24% |

Company mood: 18% a week, a good event 2.88 point-weeks a merc and a bad one -3.19 (one race 0.33 of the company, one gender 0.50): -0.03 points a merc-week. Solo moments (1 in 3 a week, one merc), the point-weeks one gives by whom it fits: kin and an origin faction 2, kin only 0, an origin faction only 6, an origin faction at war, with kin -2.25 (Worried 5 weeks).

| Quest danger (R117) | Threat on one fight (R101: HP x damage on R95's budget) | On 2 / 3 fights (the normal fights' wear in the boss's state, S ÷ S′) | Pay |
|---|---|---|---|
| Blood Moon | x 1.40 | x 1.57 / a merc falls before the boss | x 1.40 |
| a regional danger | x 1.25 | x 1.34 / x 1.49 | x 1.25 |
| Dread Fog | x 2 | x 2 / a merc falls before the boss | x 2 |
<!-- balance:events:end -->

### Other numbers

Wages, tiles, training, an injury's treatment and the minor numbers.

<!-- balance:misc:start -->
| Number | Value | Method |
|---|---|---|
| Wage | 0.33 gold a point of base work | 10% of progress at the T2 middle level; the table ignores wages |
| A tile | 10 + 1 x k gold, k the tiles the building bought (D-1066) | a formality price: one building holding all the producers buys 12 tiles (186 g, 10.3 purchases) / 52 tiles (1846 g, 15.8 purchases) / 109 tiles (6976 g, 17.5 purchases) / 163 tiles (14833 g, 6.4 purchases) by Lv 6 / 11 / 16 / 21 |
| Training | 9.4 skill XP a point of the Trainer's output; 19.8 merc XP a point of the Pit's | a Trainer's week buys what a purchase buys: a T2 tier step pays back in 23.4 weeks, so a skill level is worth that many weeks of its +1 base WP |
| An injury's fee by star (1★ to 5★ in half stars) | 20 / 38 / 74 / 145 / 280 / 543 / 1051 / 2035 / 3939 | geometric, x1.94 a half star, from 1★ the designer's 20 gold to 5★ the weekly quest's injury cap at Lv 21 (D-1112, D-1113); a down deals the highest star whose fee is at most 0.6666666666666666 x (1 - 1/mult) of the quest's whole reward |
| One down on the weekly quest | 23% to 45% of its reward, 35% to 62% of a win's profit (Lv 3 to 21) | R95: a balanced quest costs about one down; its fee is inside the quest's pay (the table counts no treatment), shown here so the bill stays a deterrent at every level (Lv 1-2 over the cap: 1★ fixed) |
| Fed | 20% of the Food (Drink) item | one basic need of the five; the T1 walkthrough's home cover is 100% (the opening stock), so a company playing the table is never short |
| The Inn's row | +1 a 1 points of output | the designer (D-0668): "1star should be gone by wp 4, 1.5 by wp 8" |
| A captive's Resistance (the old Forge need), won over in its Training Pit conversion lesson against its Trainer's work on its best work skill, x 1.5 (D-1188, D-1244) | 2 / 3.3 / 5.5 / 9.2 / 15.2 | 1★ a skill-3 worker in a bare building, 5★ a skill-15 one with every step and upgrade (the old Forge mods frozen, D-1178) |
| A trait's old Morale point | 5% of the Morale to reach the merc's next level | D-0298's ±1 / ±2 points on a level step of about 10 (D-1054): a gloomy merc lags a level's item, never for good |
| A room relic's Morale | 1.75 a slot-score point | 5% of Lv 16's Morale for its 3★ anchor relic |
| An unmet basic need | Food -3.79, Drink -3.79, Hygiene -1.9, Clothing -1.9 | a tier-1 item's Morale at the T1 peak (Hygiene and Clothing half); the engine scales it by the merc's tier-1 item (t1Wp) |
| The world level | 1 + 0.132 a rung, never under the squad's level | the rungs of the whole game spread over the levels |
<!-- balance:misc:end -->

### Tunables, today's values

<!-- balance:tunables:start -->
| Tunable (tools/balance/tunables.mjs) | Value |
|---|---|
| `INCREMENT` | 0.5 |
| `EFF` | {1:0, 2:0, 6:0.1, 11:0.5, 16:1.2, 21:2.5} |
| `STEPS` | {1:0, 6:0.1, 11:0.2, 16:0.3, 21:0.3} |
| `TOGGLES` | {1:0, 6:0, 11:0.25, 16:0.75, 21:1.5} |
| `RELICS` | {1:0, 6:0, 11:0.05, 16:0.15, 21:0.3} |
| `RELIC_SHARE` | {1:0, 6:0, 11:0.05, 16:0.15, 21:0.3} |
| `GOLD_LEVELS` | {1:0, 16:0, 21:0.4} |
| `TOGGLE_NET` | [0.25, 0.375, 0.5] |
| `TOGGLE_SHOWN` | 2 |
| `GOLD_LEVEL_PCT` | 0.1 |
| `GOLD_LEVEL_GROWTH` | 1.5 |
| `SKILL_GATE` | [1, 3, 6, 10] |
| `TIER_START` | [1, 7, 12, 17] |
| `TIER_PEAK` | [6, 11, 16, 21] |
| `TIER_MID` | [3, 9, 14, 19] |
| `MAX_LEVEL` | 21 |
| `SOFT_CAP` | 20 |
| `GRIND` | 2 |
| `MANPOWER` | {1:3, 2:3, 3:5, 4:6, 5:7, 6:8, 11:18, 16:27, 21:34} |
| `MANPOWER_LIMIT` | {1:5, 2:6, 3:7, 4:10} |
| `MANPOWER_LIMIT_OVER` | 1 |
| `MANPOWER_LIMIT_TOP` | 36 |
| `SQUAD_MANPOWER` | 5 |
| `MORALE_STAFF` | {1:0, 7:0, 11:2, 16:5, 21:7} |
| `PRESTIGE_STAFF` | {1:0, 2:1, 6:2, 11:4, 16:6, 21:9} |
| `POINTS_PER_WP` | 10 |
| `TRAIT_SHARE` | 0.05 |
| `LEEWAY_MAX` | 2 |
| `OLD_FORGE_MODS` | {tierStep:0.05, upgrade:0.25} |
| `OLD_MORALE_POINTS` | {traits:{Diligent:-1, Lazy:1, Depressive:-2, Pessimist:-1, Optimist:1, Sanguine:2, Avatar:2}} |
| `OPENING_OUT` | [Clothing, Medicine] |
| `WALK_MAKERS` | {start:Work Yard, Food:Farm, Drink:Work Yard, Hygiene:Work Yard, Medicine:Hunter's Lodge, Clothing:Tailor (+ the Farm's flax)} |
| `WALK_MATERIALS` | {clay:{maker:Work Yard, at:1}} |
| `WALK_MEDIUM` | 7 |
| `WALK_OFFICE` | 2 |
| `WALK_MARKET` | 3 |
| `WALK_ORDER` | [Food, Drink, Medicine, Hygiene, Clothing] |
| `UNMET_ITEMS` | {Food:1, Drink:1, Hygiene:0.5, Clothing:0.5} |
| `RELICS_PER_MERC` | 1.5 |
| `ROOM_RELIC_SHARE` | 0.05 |
| `PRODUCTION_BONUS` | 0 |
| `RECIPE_YIELD` | 4 |
| `RAW_VALUE` | {gems:4} |
| `DRAW_MIN` | 0.1 |
| `TOGGLE_MIN` | 0.2 |
| `LAW1_LEVEL_WP` | [0.379, 1.239, 2.664, 5.513] |
| `LAW2_BAND` | {each:[0.6, 1.45], Tailor:[1.6, 2.4], Scriptorium:[0.35, 1.45]} |
| `QUEST` | {easy:{mult:2.15, pack:[], odds:0.95, from:1}, medium:{mult:2.45, pack:[1, 1, 1], odds:0.8, from:1}, hard:{mult:2.75, pack:[1, 1, 3], odds:0.7, from:3}, nightmare:{mult:3.05, pack:[1, 3, 4], odds:0.6, from:4}} |
| `RECRUIT_FACTOR` | 2.5 |
| `REWARD_CHECK_PASS` | 0.3 |
| `ROUTE_SHARE` | 0.9 |
| `ITEM_WP` | [0.333, 0.333, 1.3, 4.2] |
| `PURCHASES` | [2, 2, 1.5, 1] |
| `SIDE_PEG` | 0.5 |
| `PROGRESS_SHARE` | 0.25 |
| `BOUGHT` | 0.8 |
| `GOODS_SHARE` | 0.333 |
| `UNLIMITED_COUNT` | 3 |
| `WP_TO_GOLD` | 10 |
| `OFFERS` | [1, 2, 2, 2] |
| `SUPPLY_SPREAD` | 0.333 |
| `GOODS_MARKUP` | [1.5, 2, 3, 4] |
| `RUNG_WEEKS` | 3 |
| `INN_IR_TOP` | 4.5 |
| `COIN_SHARE` | {easy:0.7, medium:0.6, hard:0.5, nightmare:0.4} |
| `BOX_SHARE` | 0.1 |
| `RELIC_VALUE_STAR` | 4 |
| `RELIC_ANCHORS` | {11:{star:1, n:1}, 16:{star:3, n:1}, 21:{star:5, n:1}} |
| `THRALLS_PER_MASTER` | 4 |
| `TILE_STEP_GOLD` | 1 |
| `INJURY_FIRST` | 20 |
| `INJURY_CAP_SHARE` | 0.666 |
| `WAGE_SHARE` | 0.1 |
| `LEVEL_WEEKS` | {1:1, 2:2, 3:4} |
| `WORK_XP` | 15 |
| `WORK_XP_PER_LEVEL` | 0.05 |
| `SKILL_XP_WORK` | 10 |
| `START_BUILDINGS` | [Dormitory, Work Yard, War Room] |
| `STARTERS` | 3 |
| `START_WOOD` | 10 |
| `ESCAPE_WEEKS` | 24 |
| `DEBT_RAID_WEEKS` | 18 |
| `NO_EVENT_SHARE` | 0.2 |
| `FIRST_EVENT_WEEK` | 10 |
| `RAID_TAKE` | 2 |
<!-- balance:tunables:end -->

### In the code today

Generated from `v5/src/engine/params.ts` by `node tools/rec.mjs index`; `check` fails when it is stale.

<!-- params:start base.wpBase base.wpPerLevel base.wpToGold morale.pointsPerWp prestige.buildingPerW prestige.purchase -->
| params.ts | Value | Its comment |
|---|---|---|
| `base.wpBase` | `1` | balance.md / D-0302: W = wpBase + wpPerLevel × (skill − 1) |
| `base.wpPerLevel` | `0.5` | balance-numbers.md "key-table": base WP = 1 + INCREMENT x (skill - 1), the key table's increment (D-1051); was 1 |
| `base.wpToGold` | `10` | balance.md "Peg": 1 WP = 10 gold (D-0302, D-0321) |
| `morale.pointsPerWp` | `10` | balance-numbers.md "morale": Morale and Terror ARE WP, shown x10: an item's points = 10 x the WP it draws, staff give 10 a WP split over the units served |
| `prestige.buildingPerW` | `10` | balance-numbers.md "prestige": Prestige IS WP, shown x10; was 31 (E-0260). The one rate the Prestige side reads |
| `prestige.purchase` | `[2, 7, 20, 45]` | balance-numbers.md "time": the Prestige any Prestige-holding purchase of a tier holds (research by its build tier, a capped slot by its copy's tier); D-1103 point 1310: T1 at least 2 (raw 1.95), the tiers above re-derived; was [1, 8, 20, 45] |
<!-- params:end -->

## 6. Open questions for the designer

Only what no ruling settles yet (E-0383's fix pass):
1. *(settled: the Forge's Effectiveness does nothing for now, D-1102 point 11)*
2. **The 5★ band reads the nightmare's whole budget** (R75, Claude's reading): 8,792 gold at Lv 21 (re-derived 2026-12-10; 6,569 when written); its gold alone (3,427 then) let the mean Lv 21 Material reach 5★ under the Gold tier.
3. *(settled on paper, D-1144: the opening simulation staffs the Inn with the founder, the starters' one Leadership merc, for the hires the manpower rows ask, R118)* **Recruits in T1: answered, the follow-up was open** (D-1100 point 31, the designer: "yes inn is the main early hiring source"). Loot and the Prestige ladder deliver about 1.9 recruits by Lv 6 against the 5 the manpower rows need, because the walkthrough never staffs the Inn. To do on paper: the T1-T3 walkthroughs staff the Inn for the hires the manpower rows need, and the loot recruit weight is refit to what is left.
4. *(settled: a medium+ card with fewer than three mercs free stays as built, dealt and unpickable until three can go; the designer, 2026-11-23: "dont bother thinking about medium+ card when 3 or fewer mercs are free???? not relevant??? player can just skip???")*
5. **The edge margin** (R100 step 5, E-0387): at the bare wipe edge a balanced quest of 3 costs 2-3 injuries; `edgeMargin` 0.85 puts it at one (R95's "a balanced fight may cost one"), Claude's reading of point 84's "slight multiplier". The window from a loss to no injury is about × 1.8 in squad power: a squad 15% under the table loses, about 2 × the table takes none.
6. *(settled: a hazard's fail is h of a normal fight, the fractions the designer's, the edge does not count the checks; R101, D-1103 points 216-217)*
7. *(settled by D-1103 point 675, D-1169: the reward check is booked at the designer's `REWARD_CHECK_PASS` 0.3, the lost prize out of the drops where the pull holds a piece, else the gold; the multipliers x1.22.)* Was: **A failed reward check lowers the quest's expected pay** (R96 keeps the table's rewards; R45 the whole expected pay): the prize is now at most 40% of the budget (R101's cap, D-1103 point 212), and a check at the quest level fails 30%. Count the prize at its odds in the table, or raise the pull? Not ruled. D-1144's simulation (R118) reads the engine's odds: with 3 easy cards and the squad's battle skill on 1 in 9 locations' gold curios, the check passes about 35% at a card of Lv 4, so the easy quest's gold over its 1x part is about 33 gold against 54 booked passed, and the same T1 plan ends about 817 gold lower (1,209 against 2,026 gold at T1's end; re-derived 2026-12-10). The written opening books it passed (R101: "luck thing should not be budgeted"). **Lean: a designer call: count the prize at its odds in the table (the T1 opening about 830 gold, or fewer T1 purchases), or keep it passed and let the player's card pick and the check skills carry it.**
8. **The Map fills a pack slot that assumes fight Effectiveness** (R93's medium × 1.1 and nightmare's T1 / T2 slot): it helps only a check. Whether it counts in the balanced pack (R42) is not ruled.
9. **A dealt line lasts 0.93-0.96 × its length on average** (0.85-1.16, E-0387): the plain line is exact; matching each dealt line's length would take a walk of that line, a per-fight solve (point 143). Fine as a tendency?
10. *(settled: the "at least 1" floor stays, with a leeway of one everyday moodlet's Morale, at most 2, in the thresholds; R34, R109, D-1103 point 504, D-1132; the rival a fixed 1 Morale, so the leeway is 1 at every level and one rival holds no level-up, point 516, D-1133)*
11. *(settled: the Embassy has toggles, Guest Linens / Travelling Cloaks / Jewelled Gifts, and its steps are back on the full row; R106, D-1103 points 500, 503, 506, D-1132)*
12. **Couples come slower than the page's pace** (D-1123's observation, D-1128's paper): Good friend (40) takes chemistry about +3 or more and an interaction most weeks, which only the core squad's 3 pairs get, so a company holds about 0.6 Good-friend pairs and, with the orientation match about half the time, about 0.3 couples in the long run, against the page's 1 couple in 10 mercs by week 40. Friendships are on pace or ahead (5 in 8 mercs at week 80 on seed 3, about 8 in a company of 10 at the same rate per pair, against 4-6 by week 40); the notices (one every 2.6 weeks) are the Events page's "one every 2-3 weeks". Claude's romance numbers (from Good friend, 10% a good interaction) are the levers; not moved.
13. *(settled: the calm after a hard week is removed, D-1103 point 502; D-1153: one random roll a week from week 10, the director deals 0.20 bad, 0.41 good and 0.18 mood events a week at every tier, R111)*
14. *(settled: a raid sits at the world level, D-1103 point 501; D-1131: the table's squad wins it at its difficulty's odds and answers it at every tier, R114)*
15. *(settled, then reversed: D-1166 (D-1103 point 670): a lost or left raid never puts the company in debt; a company short of the 2× take loses what it holds and is Raided at −20; R114, and point 51 for the paper's pricing. Was point 516's "lost raids is fine since theyre easier now", the full take into debt, D-1133)*
16. *(settled: raids every 15-21 weeks, D-1103 point 1257 (was 10-14, point 515); Raided's 8 weeks now end before the next raid, R115)*
17. **"Mostly scary" late** (D-1126's open question 1; R110, R111): the scheme's gates are all in weeks 10-35 and its weights symmetric by star, so from week 35 the pool never changes: good events outnumber the bad 2 : 1 at every tier and a 3★ or bigger bad one comes about once in 20 weeks (mostly the escape). No existing formula ramps it; a week or tier ramp (the scariness curve by tier, the good side's weight falling, or the good side a step under the bad per star as D-1126 had) is a design call.
18. *(settled: the Windfall Cart's size was a bug, D-1103 point 505; D-1131: 1-2 × a merc's WP as the table reads it, base WP × (1 + the row's Effectiveness) at the board's world level, R111)*
19. **A danger on a quest of 2-3 fights** (R117, E-0410): the stronger normal fights wear the squad more and the wear reaches the boss (R101's S ÷ S′), so Blood Moon is × 1.57 the threat on 2 fights (a merc falls before the boss on 3: past the closed form), a regional danger × 1.34 / 1.49, Dread Fog × 2 on 2 (a merc falls on 3), against the pay's × 1.4 / 1.25 / 2: the "same share" holds on one fight only. Pay by the card's fights (rewards = the threat − 1: +57%, +34% / +49%), keep the shown +40% / +25% (simple to read, a little short), or put the danger on the boss's fight only?
20. *(settled: D-1103 point 1014: the War Room, the Contracts Office and the Broker's Hall have no toggles; each pays at the row's Effectiveness target x its own over the row's tier steps, as the paper always budgeted)*

21. **T1 now lasts 48.6 weeks** (R50, re-derived 2026-12-10): every production building opens at T1 (D-1103 points 526, 547), so T1's tree holds 120 purchases (their research and Build, their T1 yields, every building's T2 step bought in T1; was about 50 before D-1139), and at 2 a week with `BOUGHT` 0.8 Lv 4-6 take 13.9 weeks each (was 5.6; Lv 1-3 stay the designer's 1 / 2 / 4). Derived, and game length is not a target (D-1032). The one number that could move it is `BOUGHT` (Claude's 0.8, the share of a tier's purchases a company buys by its peak, one number for every tier): a company may not open every workshop in T1. **Lean: keep** (derived; the pressure stays, gold has a use at every level).
22. **The thralls' Terror per good at 2 / 4 / 4 / 4 options** (D-1103 points 606, 608): Claude's lean taken so the pass was not blocked: the mercs' formula unchanged (R38), so a dread item draws Y 0.189 / 0.617 / 1.325 / 2.742 WP (re-derived 2026-12-09 with the thrall share 0.7, R37) and a thrall's upkeep stays the peg's (R37): no number moved. **Lean: keep.**
23. **From T2 on a tier asks the same number of goods as before, not one more** (R36, D-1103 point 607: "for T2 -> T3 youll have to see if its better to +1 or just keep same as b4"): the count is the row's Morale goods a merc over its item size (R31), and the seventh need moves neither (the table holds, point 606); one more would need an item size rule of its own (no formula gives one) or more Morale a merc than the table has. The seventh need's options lower the completeness instead (T2 20%, T3 11%, T4 7%, re-derived 2026-12-10). **Lean: the same.**
24. **No stone, clay or hides at the start** (R25, R26, D-1139, D-1165): a T1 purchase (Lv 1-3, every build, yield and room) pays wood alone on every line, so stone, clay and hides enter with the T1.5 purchases (Lv 4-6, the T2 steps among them): clay from the Work Yard's clay yield, stone and hides from the stall (the walkthrough builds no Mine and no hides yield); their lowest points are 0. **Lean: keep** (derived); a fixed starting stone like `START_WOOD` would be the designer's.
25. **Clay has a maker from Lv 1 on the walkthrough** (R25, `WALK_MATERIALS`, Claude's plan): the T1.5 rows of the Yard and Halls lines pay half in clay and nothing the company starts with makes it, so the walkthrough buys the Work Yard's clay yield at Lv 1, ahead of its T1.5 buys; its eight named buys by Lv 2 (the Library, the Mess Hall, the Farm, the clay yield; the Tavern, the water yield, the Contracts Office, the Market) are T1 and pay wood (D-1165). From the stall the tree's T1 mix is wood alone and its T1.5 mix clay 31%, hides 25%, stone 25%, wood 19%. **Lean: keep.**
26. **The pull's goods pay a purchase's goods part whatever good they are** (R47, R80; E-0411's audit): the key row counts every good the pull deals against the goods part (a looted good frees producer work, D-1100 point 11), while a cost takes only its line's two materials (D-1136). At T3-T4 the pull's goods (20.6 / 96.9 WP at Lv 14 / 19) exceed the goods part (17.7 / 33), so the paper's stall buys nothing there, and a real company short of steel or rugs pays the markup the table does not count. Counting only the pull's materials (tracked by name) would raise the stall's share and cut the T3-T4 prices a good deal. **Lean: keep for now** (the table is a weekly WP ledger, R1: a freed producer can make the material) and look again with the designer's playtest. (Re-derived 2026-12-09: the pull's goods, 7.8 / 46.3 WP at Lv 14 / 19, are now under the goods part, 16.2 / 56.5, so the stall buys 8.4 / 10.1 WP there; the question stands wherever the pull's goods exceed the goods part.)

27. **The engine's T1 company makes about 75-80% of the T1 rows** (R118, D-1144): with three starters (the Librarian a whole merc making Prestige, not goods), recruits at Lv 1 (R68), the founder's Inn weeks (the starters' one Leadership merc, D-0309's guarantee; a staffed week is one recruit and no quest), and the common skills' 1★ star cap (Nature and Athletics stop at Lv 5: XP x0.2 past it, so the Farm, Work Yard and Garden hands are Lv 5 at the T1 peak against the row's Lv 6), the simulation's stock falls through T1 to its lowest in the third winter (weeks 32-35), and the written opening pays it: 39.82 vegetables, 32.77 water, 35.15 wood, 4.55 clay and 260 gold (was 7.15 / 9.42 / 10.1 / 3.05, 130). The table's rows (R1, R22: every producer at the row's merc WP) stay. **Lean: keep the rows and the derived opening** (R24's own method; the rows are the average company the later tiers stand on), or say if the T1 rows should read the engine's company instead (Lv 3-6 production about 7.3 / 13.3 / 19.9 / 24.5 WP against 10.3 / 15.8 / 22.6 / 30.8).
28. *(settled: the early limit is 10 at Lv 4, the row + 1 after it, 36 at Lv 21; D-1161, D-1103 point 648; R77. Its room bands were replaced by D-1200's 4-bed hold slots, R121)*
29. **The tier step's price and materials, Claude's reading** (D-1103 points 619, 620, 622; R17, R49, R122): every tier step at its tier's peak row's price (T1 → T2 3.4 WP: 23 gold + 1.1 WP of materials, re-derived 2026-12-09), the last of its building's buys, a T(k−1).5 purchase; the T1 step pays its line's T1.5 row (clay + stone Yard, wood + stone Works, clay + hides Halls; D-1165 folded `step1` into it). No stone or hides at the start: the first step waits on the Market's stall, a Mine or the Hunter's Lodge (hides need Survival 3). **Lean: as built; confirm.**
30. **The grace pool's details, Claude's** (R119, D-1103 point 612): it starts full (3), regains one in weeks 12, 24, … (capped at 3), is read once a resolved week (previews show, never spend), and a short week is either in use over held or the held reading under a paid rung. **Lean: as built.**
31. *(settled history: the rooms at build followed the manpower row at Lv 2, `base.dormRooms`, D-1144; gone with D-1200's hold slots: the Dormitory's build holds 4 beds and the paper buys a slot at Lv 3, R121)*
32. **The opening simulation's plan is Claude's** (R118): the need buildings and the Inn bought ahead of the tree's rate, the Garden staffed once Prestige binds, the specific skills by the expected recruit, the third starter a fighter (75% of starts). A start whose second fighter is the Librarian, or with no Survival or Tailoring recruit by Lv 5-6, holds a level on Medicine or Clothing (the stall's herbs and linen are the player's gap filler). **Lean: keep as the paper's standard player.**
33. **T1's rungs are priced on the table's smoothed held** (R41, R11; D-1101 point 5): the simulation's whole staff (one Librarian, then the Gardener from week 7) pay rung 0 at week 7 (the table: week 3) and the rungs after it in lumps. Reading T1's "held the week it falls due" from the simulation would price them on what a company holds. **Lean: keep the table's** (the designer's "option 1 is fine"), the simulation shows the lag.
34. **Lv 1 → 2 takes two weeks in the engine** (R28's one week, R103): research needs Prestige free and held is 0 until the first End week, so nothing that costs Prestige (the Mess Hall's research) can be bought in week 1; the walkthrough's Lv 1 serves Food. **Lean: a designer call: let the first research cost no Prestige (the Library's held arrives after it), or accept two weeks.**
35. **What is "too much" of a good or of gold** (R118, D-1103 point 652: "you never feels like you have too much rss"): no rule sizes a pile, so the simulation shows each good's and the gold's largest stock over T1 in weeks of use (on the paper re-derived 2026-12-10: vegetables 6.2, water 4.4, wood 6.4 weeks of draw, no clay; gold 29.1 weeks of T1's mean spend, 39 gold a week, at week 34). **Lean: too much is a good above the forecast's 4 weeks of its draw (R104's `forecastWeeks`, the stock a sensible player holds for a coming winter) past its winter stock-up, and gold above 4 weeks of the mean spend once the opening's cushion is spent (from the Market's week); both then become R118 assertions.**

36. *(settled: a half lasts as long as its purchases take, its boundary derived where the tier's TX purchases run out at its rate and each half priced at its middle week, D-1103 point 669: "yup"; R122, R29 holds)*
37. *(settled: a building opening past T1 buys its step to that tier with its build (TX) and its tier-1 one-offs clamp to that tier, D-1103 point 669: "yup"; R122)*
38. **Claude's readings in the half-tier build** (D-1165): a worker slot (its own ladder, D-1066) pays its tier's TX row and counts as a TX purchase on paper (its price row, the tier's middle level, ends TX); the Relic slots and the Auto tiles research are T2.5 purchases (the Auto tiles keep their gold, one T2 tier price); the gold levels keep one T4 tier price; the Skill Star-up (switched off, D-0632) pays its target tier's TX.5 row (the old tier rows from T2). **Lean: as built.**
39. **R35 at Lv 3 (D-1169):** the progress falls 4.24 → 3.66. The walkthrough's stall opens at Lv 3 (`WALK_MARKET`), so from there the goods part a quest does not bring is bought at the markup; and 70% of the reward checks' prizes are lost, partly goods ones. Which line moves is the designer's: `WALK_MARKET`, the opening's cover (Lv 1-2 with gold), or accept a dip at the stall.
40. *(settled: R38's room check reads from T2; the designer, 2026-12-09: "eh its fine, T1 usually thrall is very few / non existant"; D-1103 point 1276.)*
41. *(settled: the reward table re-placed on the 155-rung ladder by the same rules, and again on the 151-rung ladder, D-1103 point 1334; the designer, 2026-12-09: "the reward table should just be re-scaled. the goal is there is it? for example, the "raise skill star" should coincide with tier changes"; D-1103 point 1278, E-0406 rescale.mts)*
42. *(settled: kept as the Hard game's squeeze; the designer, 2026-12-04: "ok i think its fine. difficlty settings should fix that i think." Lower settings ease it, FT-036; E-0445 has the numbers)*
43. *(settled: the weeks are whatever the derivation gives at 2 / 2 / 1.5 / 1 a week; the designer, 2026-12-04: "49 75 133 207 is fine"; `PURCHASES` and `GRIND` stay)*
44. *(settled: R125's band 0.6-1.45, the Tailor 1.6-2.4, the Scriptorium 0.35-1.45; the designer, 2026-12-04, on the readings and the band: "the rest are fine".)*
45. *(gone: no seeds since D-1103 point 1293; was one seed count, `base.seedUnits` 8, settled 2026-12-04.)*
46. *(settled: "10 wood" read as 10 WP; the designer, 2026-12-04, on the readings and the band: "the rest are fine".)*
47. *(settled: "readjust" read as the item sizes staying; the designer, 2026-12-04, on the readings and the band: "the rest are fine".)*
48. *(settled: the Training Ground's and the Embassy's toggles stay outside the row, paid from the spare manpower; the designer, 2026-12-09: "its fine. toggles are standardized right?" (yes: one a tier from T2, each at its tier step's net); D-1103 point 1276.)*
49. *(settled: medium is 44.5 / 44.5 / 10 / 1, so Rare is 10%; the designer, 2026-12-09: "up to u, its w/e"; D-1103 point 1276.)*
50. *(settled: the Broker's Hall and the Captive Market hold no Prestige, the Contracts Office and the Market still do; the designer, 2026-12-09: "yes contract office and market should still do"; D-1103 point 1276.)*
51. *(settled: the paper takes no more than the gold held, as the engine does (D-1166), and shows a short company's Raided −20; the designer, 2026-12-09: "yes it should only count gold company has. this is already impl i think"; D-1103 point 1276.)*
52. *(settled: thralls a little behind at Lv 1-2 is accepted; the designer, 2026-12-09: "its fine"; D-1103 point 1276.)*
53. **Progress every week after the T1 hold of 2** (D-1103 points 652, 1310; the 2026-12-10 audit): with a T1 purchase holding 2 Prestige, the opening simulation's Prestige held sits within 2 of what is in use from about Lv 6 (week 22), so holding purchases wait and **9 of T1's 34 weeks show no progress** (weeks 18, 19, 26, 28-33), while gold piles to 1,140 by week 34. The designer's goal: "there should be PROGRESS each week but you never feels like you have too much rss" (point 652). The weeks are shown, not checked (point 653). **Lean: a T1 purchase holds 2 only from T1's second half (or the T1 Prestige staff's place opens a little earlier), so the opening weeks keep buying; or accept the quiet weeks as the T1 Prestige squeeze.**
54. **Waits on Prestige mid-tier** (R40; the audit): R40 bounds the purchases waiting at the peaks only; mid-tier the walkthrough has up to 25.9 T2 purchases waiting (181 Prestige at Lv 8), 20.6 at T3 and 10.7 at T4. No rule says how much waiting is fine. **Lean: a rule like R40's at the tier middles (Lv 3 / 9 / 14 / 19), at most one purchase's worth waiting.**
55. **The Warehouse's tier on paper** (R5; D-1103 points 311, 1336): the engine's Warehouse is tier 1 since point 311 ("warehouse should be a T1 building so you can use the items you get"), but the paper still reads D-0968's tier 2, so its decay share at Lv 1-6 is 2.01% where the Warehouse would make it 1.93%. Reading tier 1 moves R124's law values (`LAW1_LEVEL_WP`, point 980: "morale should still take the same amt of WP to fulfill") by 0.1%: 1.239 / 2.664 / 5.513 → 1.24 / 2.665 / 5.515, and the Prestige ladder's prices a little. **Lean: read tier 1 and re-pin the law at the new values (the law is about goods and units moving Morale, and this is a decay fix); it was left at 2 so the law stays as the designer pinned it.**
56. **The raid's purse** (R114; point 1276: "yes it should only count gold company has"): the paper reads the gold the company has as the week's gold coming in from T2 on (the table spends its gold as it comes), so the table's company is short at every tier from T2 and a lost raid is always Raided −20 on paper. No ruling picks this over the gold held across weeks. **Lean: keep it (the table spends what it earns; a player who saves gold shrinks the raid, which the table does not model).**
57. **The Embassy's lanes and the 1.1 workers** (R106): the header says a tier's two lanes take 1 to 1.1 workers; at the free steps 80 / 320 / 1000 the curve asks 1.43 / 1.42 / 1.30 workers' worth, the gift lane taking the rest. No ruling says the gifts sit outside the 1.1. **Lean: they do (a gift is the lane's prize, outside the worker budget, as the ladder's prizes sit outside the key table).**
58. **Lv 21's Effectiveness split** (R17): the designer's 2026-11-18 split was "40 from steps, 135 from toggles, 45 from relics, 30 from gold levels"; the table has tier steps 30% and gold levels 40% (Claude's, D-1100 point 17), because a tier's step is bought in the tier before its own (D-1079), so T4 has no step left to buy. **Lean: keep 30 / 40 (the steps stop at T4), unless the designer wants a T4 step back.**

Settled 2026-11-22: the War Room's Medium quests upgrade at tier 2 (E-0383, following D-1100 point 26); production counts the Morale staff at the Effectiveness they work at (real output, Claude's: a derivation); a Material made outside loot is worth the easy quest's loot part (1 − 70%, derived); the Prestige a purchase holds reads the tier peaks (D-1100 point 16); Lv 21 is 250% (D-1100 point 17); target completeness is a guideline (R36, D-1100 point 20); tier-3 goods wait for T2 (R84, D-1100 point 21); the in-tier dip in the progress share is fine (R48, D-1100 point 22); the table never buys goods with the squad's gold (D-1100 point 23); the 1★ Random and Specific Skill XP items at half (D-1100 point 25); easy through T1 (R44, R85, D-1100 point 26); Gold is a rarity tier of its own (R56, R61, D-1100 point 28; points 24 and 27 superseded); nightmare's Skill XP at 4★ (R66, D-1100 point 29); the old Unknown worth retired (dead code, E-0383). Squads of three in T2 (D-1104's audit, the old point 4): answered by D-1105, the squad by difficulty: easy 2 (1 until the company has 5 manpower filled since D-1103 point 925, R9), medium, hard and nightmare always 3, the third slot opens when a medium+ card is picked, the War Room's Squads of three upgrade removed (R9).
