# Balance: the one balance document
The one home for airaider's balance: how a pass runs, the core principles, every current rule with the designer's words and its check, the Core Balancing Table (Lv 1-21), the derived blocks and the open questions (D-1100 point 9).

The designer, verbatim (2026-11-22, D-1100 point 9): "have one key balance document that includes the balancing table, and ALL the latest updates / rules on it. whenever we make new one, put it there, and remoe obsolete ones as you do." / "ok name it Core Balancing Table." A rule lives here and nowhere else; its decision record is the evidence, not the rule. Retired methods, old passes, the old spines and the rejected patches are in [docs/archive/balance-history.md](../archive/balance-history.md): history, not rules.

**Contents**
1. Start here: how a pass runs, how a ruling enters, the tools
2. Core principles
3. The rules (R1 to R127), then "Notes, not checked" and "Who sets each tunable"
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
- **Places are content; the staff fit them.** Every Prestige and Morale building has ONE Job place (D-1134; D-1103 point 532). Every Prestige Job takes mercs and thralls, so a company of either kind fills all ten (D-1103 point 2874; the Colosseum was thralls only and the Guild Hall mercs only): the Prestige staff fit the ten places (R11). No Prestige building has a second place (D-1103 point 1268; the designer: "you made the CRITICLA MISTAKE ... you asusmed one of the prestige buildings still need 2 workesr"). Purchases in what a company spends on its own people (every Morale and Captives building, the Inn, the Training Ground, the Training Pit) hold no Prestige; their research does (point 1267).
- **The goal is the test, not a week count:** "there should be PROGRESS each week but you never feels like you have too much rss" (point 652); T1's length is whatever the derivation gives (D-1158).

**How a new ruling enters**, the same turn the designer gives it:
- it becomes a rule line here (the rule, the designer's words verbatim with the decision id, the row it reads, its check, its status), and its decision record keeps the full words;
- a CONTENT ruling is a ruling here too when it changes what the table counts: a building's places or Jobs, who may take a place, the number of buildings of a kind, which purchases hold Prestige. Its rule lines and `tools/balance` change in the same commit (D-1103 point 1268);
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
   - Broken by: a second sizing formula for a parallel system (the thralls use the mercs' formula, D-1069); an upgrade with no formula behind it (D-1079).
3. **Don't ask the designer what the table derives.** Set the targets and derive the rest yourself.
   - The designer: "morale to level should be computed from the table. why do you even ask this? - same for prestige rungs, etc." and "no proposing target to me isnt the way to balance. instead, its what you should do." (2026-11-18).
   - Broken by: asking for Morale thresholds, rung prices or thrall counts. (A number with no method at all is a design question, and is asked: section 1.)
4. **Pen and paper, no benching.**
   - The designer: "I ALREADY SAID MULTIPLE TIMES AUTO PLAYER IS NOT HOW YOU BALANCE THE GAME. you balance the game by pen and paper." (E-0380, D-1087); "THE CORE MISTAKE IS AI IS BENCHING. no benching until numbers are confident. THIS IS THE CORE ISSUE." (2026-11-19); "rmb no benching, all pen and paper, then once done u let me know to play and then you can bench a bit while i play" (D-1100 point 15).
   - Broken by: bench variants or seed runs to find a number. A text-UI or auto-player run is benching too.
   - Broken by: a solver or search loop that makes numbers fit; that is benching too (D-1103 point 143). Find the wrong line of the formula and derive its correction. The designer: "we want everything to be derived from math, not from \"live testing\" or this \"bench\". thats not finding the root cause???" and "NEVER BALANCE BY BENCHING without figuring out the math cause".
5. **Reproduce a failure on paper first.** A failure in play is first reproduced in the paper walkthrough or the table; if the paper cannot reproduce it, the paper is missing something.
   - The designer: "if benching found it not playalbe, the fix is to go back to MATHING and REPRODUCE it in the mathing process. for this case, for example, i WOULD IN PEN AND PAPER simualte what a starting scenario is like: first 3 mercs at level 1 struggling. Then we build library and mess hall, unlocking level 2." (2026-11-19); "playtest is for smoothing out rough edges and checing if the math formula works. if playtest encounter big issue should figure out wher ein the math broke (eg missing formula  vairable) and fix it" (2026-11-18).
   - Broken by: patching the number that failed in play.
6. **No number outside the table:** no token draw, stock bridge, gold top-up or hidden slice in a row.
   - The designer: "RATION: 0.025 PER WEEK WHERE DID THIS COME FROM????" and "remove "lost to markup"???" (2026-11-19, D-1045).
   - Broken by: a ration token, a Lv 1 stock bridge, a winter top-up or a markup slice (D-1045).
7. **Every number traces to a Core Balancing Table row** by a one-line formula; `--trace` lists each, and the audit reads the list.
   - The designer: "you undersatnd this table is KEY to balancing the rest right? including "how much prestige shoudl the next prestige tier unlock be, and how much manpower it unlocks"?" (2026-11-18).
   - Broken by: a hand-set number in `params.ts`; `--check`'s `trace` flags a written key with no source.
8. **Fix the most correct tunable**, traced through the chain, never the easiest; tune a tunable, never a derived number.
   - The designer: "i think instead you should figure out not with "which one is easiest" but "which one is most correct"." (2026-11-18), on the linen example (R79).
   - Broken by: moving the number nearest the symptom.
9. **A pass checks every rule, not only the ones it touched.**
   - The designer: "can your ebalance paper and pen properly, that is a VERY CONCERNING miss. ensure you dont miss anything else." and "THE AVERAGING RULE IS THERE BUT YOU MISSED IT???" (2026-11-22, E-0383).
   - Broken by: checking only the rules a change touched; `--check` can stay clean while an untouched rule breaks (R1, R30).
10. **One document.** Every rule is here; a new one is put here and the one it replaces is deleted (D-1100 point 9, quoted above).
    - Broken by: a rule left only in a decision record, or a stale paragraph left next to the rule that replaced it.
11. **A derivation is labelled derived, never "the designer's ruling".**
    - The designer: "D-1045 is not "my ruling" its DERIVATION from the table?????" (2026-11-19).
    - Broken by: citing a number the table computes as the designer's call. In the rules below, "Claude's" marks a reading or a choice the designer has not ruled.
12. **The jump levels guide, then smooth.** A level-by-level number is set at Lv 1 / 6 / 11 / 16 / 21 first, the jump levels where a tier ends and the next opens (T1 is 1-6, T2 6-11, …), and then smoothed over the levels between: every row tunable is read through one smooth curve through the macro rows (`MACRO`; derive.mjs `smooth`), and the goods a merc, the items on and Prestige never take a smaller step from one level to the next (D-1103 points 1349, 1350). A per-tier single number (a tier's price, a battle item's value) is read at the tier's middle row, Lv 3 / 9 / 14 / 19 (R15); the goods size is read at Lv 21 (R31).
    - The designer: "the rule is we use 1, 6, 11, 16, 21 to guide first, THEN smooth it over all the other levels. this is because theyre the "jump" levels, i.e., 1-6 is T1, 6-11 is T2, etc." (D-1100 point 16).
    - Broken by: anchoring a level-by-level number on a level inside a tier.
13. **A designer's target is an input with a check, never a guideline.** When the table cannot meet it, the conflict goes to the designer with the numbers; the target is never swapped for a formula of Claude's, demoted to "a guideline", or met by loosening its check.
    - The designer: "Yes wtf the core table is missing morale completeness????", "Derive pls dont make the same mistake youve been making" (D-1103 point 1348).
    - Broken by: item sizes set by a formula of their own in place of the target completeness.
14. **One composition everywhere.** Every part of the paper that assumes what a merc has on (the walkthrough, the worker places, the goods mix, the item counts) reads the same source (`mo.fill`, `D.needsOn`); a merc's Morale goods and the Morale it gets never fall level to level (R35).
    - Broken by: one part of the paper assuming a different mix of goods on than the walkthrough, so a law passes on a mix no player has.
15. **Recipes: the processing building's worker adds the WP; inputs are a small share, work moves downstream.** The designer's method:
    - "cheapest recipe notion shouldnt exist. all recipes should be equally effective. if the ingredients are cheaper, then it should "produce less"."; no chain bonus ("you can ditch the 5%").
    - "from player persepctive, raw goods is "plenty", and processed goods is rare ... 0.25 wood -> 1 clothes instead of 1 wood -> 4 clothes, so the value is hgiher because its harder to make?"
    - "1/4 input to work split is NOT a law."; "we want the work to be shifted to the new building, e.g., furniture, it should be "efficient" in that a small piece of wood produces a lot of runiture, but its hidden simply by making 1 piece of furniture worth more?"
    - The two laws: "(1) morale should still take the same amt of WP to fulfill, (2) we want roughly even workers at the production buildings at T4"; "Even worjer just kptimize for 21. Midgame isnt as important. Recipe shoukd be derived from our goal of roughly even workers at 21"; 17 producers at the production buildings at Lv 21, the Tailor about 2.
    - So recipes and units are derived, free within the two laws: each recipe's input share low, its split set so every production building's work at Lv 21 comes out even. A furniture is worth more than the wood in it, not more than a whole unit of wood.
16. **Morale: one goods size, completeness the target at Lv 21 only.** At Lv 21 a merc has every need item on and every Morale place staffed (100%); one goods size for every tier = (a merc's Lv 21 Morale − every Morale place's share) ÷ all the need items. At the other levels the completeness is what the table's Morale buys: a merc fills T1, then the lower tiers to 90%, then its own. A thrall's dread items are pegged the same way on its own Terror.
    - The designer: "Completeness is the goal but ONLy for t21. The 0.3 should be derived from that", "Morale completeness still incorrect. It should have the morale worket share too" (D-1103 point 1348).
17. **Morale workers are producers whose goods is Morale.** In the table they are counted among the producers at a producer's WP; in the game a worker is a flat Morale (Terror) bonus. One worker gives every head its WP ÷ manpower a week, a thrall the same fraction of its own needs (z of a merc's share); the goods cover the rest. Its worth in goods grows with level, since a worker's WP grows faster than manpower: about 2 goods at Lv 6-11, 3 at Lv 16, 5 at Lv 21 (the row's Merc WP ÷ manpower ÷ 0.201). How many to staff is the player's choice: a worker trades the byproducts a production building would make for Morale that scales with level, and a company short of workers covers the same share with goods.
    - The designer: "Morale staff should be lumped to producers. Dont split them. Its up to player how many they want to put to morale staff. The advantage of morale worker is free morale that automatically scales with level. The disadvantage is you csnt get byproducts, eg smith can give iron which is for building", "A morale worker effect on morale/terror should be exactly (worker wp) / manpower", "Morale worker should be part od the 90%. So they can compensate by having less by making more goods", "the principle is the FRACTION of morale covered by workers compared to by goods in merc and thrall shd be the same" (D-1103 point 1348).
    - Broken by: Morale buildings running at the row less the toggles' share (R12), so a worker gave 61% of a producer's WP at Lv 21: the engine is to run them at the full row (waiting on the designer's OK).
18. **The Core Balancing Table is the one source.** A share, a split or a size is changed in the table and derived from it, never asked as a separate question.
    - The designer: "Morale share questipn is dumb. The core balancing table is the single sourxe, if we want to adjust,we adjust this table and nothing else."

## 3. The rules

Each rule: the rule; the designer's words (verbatim, with the decision); **Reads** (the row or level); **Check** (the `--check` indicator that proves it, or "not yet checked"); **Status** ("holds", or "BROKEN (E-0383)" with the numbers the audits found). The audits are E-0383's `report-audit-A.md` and `report-audit-B.md`.

### 3.1 The Core Balancing Table rows

**R1. Production is every merc's WP, whatever the merc does, the squad's included.** A week the squad does not quest, it works the production buildings. The Morale workers are producers at the row's Merc WP (principle 17); the free units consume and make nothing (R8).
- Designer: "it doesnt matter for balancing at all. When balancing, all we care is a weekly input/output as principle. the production is merc WP all summed up. doesnt matter what the merc does, quest etc." (2026-11-18); "its by NOT doing quest for that week and assigning the quest doers to production buidigns? gold and quests are mainly for PROGRESS." (D-1100 point 10).
- **Reads:** every row: production = (manpower − free units) × merc WP (`MORALE_STAFF` is 0: no Morale staff apart from the producers).
- **Check:** `R1` (production = (manpower − free − Morale staff) × merc WP + Morale staff × base WP × (1 + E − the toggles' share) = Morale + Prestige + decay + surplus at every row, the Morale staff 0; the Morale goods are (producers + squad) × merc WP less the Prestige toggles' goods; a need building with output toggles would run at the full row; none has any, D-1103 point 983).
- **Status:** holds: production 3 WP at Lv 1 (the three starters), 11.0 at Lv 3, 1,270.5 at Lv 21 (at 250%), every WP counted once.

**R2. A merc's WP = (1 + 0.5 × (L − 1)) × (1 + the row's target Effectiveness).** Lv 1's base is fixed at 1 WP; its 1% is the traits' (R16), so 1.01.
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
- **Status:** holds: Lv 3 reads Morale 76% + Prestige 14% + decay 2% + surplus 8%.

**R5. Decay is a share of every row: half the average decay rate comes from Morale and half from Prestige** (Claude's reading of the designer's "1% from morale 1% frmo prestige", whose example was 2% decay).
- Designer: "pls compute AVERAGE decay, including appropriate warehouse upgrades there. average the perishable/non perishables." / "decay is PERCENTAGE right? just put the asme percentage as decay in table." (E-0380, D-1087 point 3); "it comes from both? 1% from morale 1% frmo prestige???" (D-1100 point 13).
- **Reads:** every row: (the goods rate + the perishable rate) / 2 ÷ the Warehouse's Effectiveness.
- **Check:** `R5` (decay = the rate × production, half from Morale and half from Prestige; Prestige's half at most what Prestige makes, so Lv 1's comes from Morale).
- **Status:** holds (E-0383).

**R6. Prestige and the need buildings' staff are company consumption; only the goods the needs draw are per merc.**
- Designer: "Prestige is NOT consumption per week per merc. its PER company." / "so somewhere you have to multiply/divide it by the expected MANPOWER at that level." / "its the same for the morale-providing worker slots, its not consumption per merc" (2026-11-18).
- **Reads:** every row's Prestige WP, the Morale workers' WP (among the producers, principle 17) and Morale WP a merc.
- **Check:** `R6` (Prestige = the Prestige staff's WP and toggles, a company number; a Morale worker's service a head = its WP / manpower).
- **Status:** holds.

**R7. Prestige WP is what the Prestige staff and their toggles make; Morale is the rest** (the Morale share is derived, D-1031 point 3).
- Designer: "yes. Prestige is CONSUMPTION. for example, the library staff is the prestige consumption for early game." (2026-11-18).
- **Reads:** every row: Prestige = staff × merc WP + staff × base WP × the toggles' net (D-1024).
- **Check:** `R7` (past T1 Morale = production − Prestige − decay).
- **Status:** holds.

**R8. Manpower and its split are the designer's rows; the economy is balanced on the manpower limit (D-1103 point 1348):** manpower 3 at Lv 1 (the three starters), then the limit, 10 at Lv 6, 19 at Lv 11, 29 at Lv 16, 39 at Lv 21 (D-1103 point 2874; 28 / 38 before), on the smooth curve between (Lv 2-5 4.37 / 5.70 / 7.06 / 8.47): an average on paper; the limit written to the game is whole (R77); everyone in it consumes. Free units (`FREE`) consume and make nothing: 1 / 3 / 4 / 5 at Lv 6 / 11 / 16 / 21, Lv 21's 5 being 2 free and the squad, which works its share below Lv 16 and less to none by Lv 21 (`SQUAD_IN_FREE`). Prestige staff 2 / 4 / 7 / 10 (D-1103 point 2874, the designer: "4 at 11, 7 at 16, 10 at 21. so the manpower should be smoothed out"; 6 / 9 before); producers are the rest, the Morale workers among them (how many go to the Morale buildings is the player's choice): 5 / 9 / 15 / 24 at Lv 6 / 11 / 16 / 21, so 17 at the production buildings at Lv 21 when 7 staff the Morale buildings. The designer: "Econ should be balanc3d on the 36 at 21. With the 6% \"bonus\". In effect this makes all need consumption slightly less", "3 squaddie is not counted. So limit is 38", "Free units ideally 1 3 4 5", "Morale staff should be lumped to producers. Dont split them. Its up to player how many they want to put to morale staff. The advantage of morale worker is free morale that automatically scales with level. The disadvantage is you csnt get byproducts".
- Designer: "the manpower should be smoother btw" (2026-11-18).
- **Reads:** every row (`MANPOWER`, `FREE`, `SQUAD_IN_FREE`, `PRESTIGE_STAFF`; the macro rows, the levels between on the smooth curve).
- **Check:** `R8` (the manpower at the macro rows, Lv 1 `STARTERS`; the squad / producers / Prestige staff / free at Lv 6 / 11 / 16 / 21, 2 / 5 / 2 / 1, 3 / 9 / 4 / 3, 3 / 15 / 7 / 4, 3 / 24 / 10 / 5; manpower never falls).
- **Status:** holds: Lv 1 reads the engine's three starters (`STARTERS` 3, `start.starters`); the starting limit is `MANPOWER_LIMIT` (5). Housing is 4-bed hold slots (D-1200, R121): the Dormitory's build holds 4 beds, and the paper buys the next slot (8 beds) at Lv 2 and the one after (12 beds) at Lv 5.

**R9. The squad is the quest's difficulty's: easy 2 (1 until the company has 5 manpower filled, then 2 for good, D-1103 point 925), medium, hard and nightmare always 3; the row's squad column is its weekly quest's squad (R44), all the gold-gaining work** (quests and captive lessons, up to 3 units). With R44's weekly quest and R8's manpower row (3 / 4.37 / 5.70 at Lv 1-3, read whole: 3 / 4 / 6) the column is 1 at Lv 1-2, 2 at Lv 3-6 (easy), 3 from Lv 7 (medium, then hard and nightmare); its working part falls to 0 by Lv 21 as the squad joins the free units (`SQUAD_IN_FREE`, R8: 2.8 / 2.2 / 1.5 / 0.7 / 0 at Lv 17-21). A 4th merc is special events only (R88).
- Designer: "medium pack agnet: make hard/nightmare not possible to do with two mercs." / "> paper prices easy at 3 mercs from lv 12 -- fix this" / "easy always 2" / "ok i think you should REMOVE the "upgrade" that unlocks merc third slot. instead, merc third slot is ALWAYS NECESSARY for medium/hard/nightmare quests." / "so third slot is "unlocked" when you pick a medium+ quest" / "anyways just do that." (D-1105); "week 1 easy quest still take 1 merc" / "the current system of 1 merc until a while is fine" (D-1106); "feedback; switch to 2 mercs should only happen once you have 5 manpower", "5 FILLED manpower", "its a one off switch, once turned on, doesnt go back even if later manpower decrease" (D-1103 point 925: the engine counts the manpower in use, mercs and thralls at their share; the paper reads the manpower row, `SQUAD_MANPOWER` 5); "so for the pillar just fold into the squad one, assume player spend 3 units on "gold gaining activies" basically." (D-1094 point 36a).
- **Reads:** `SQUAD` (by difficulty and level); every row's weekly quest.
- **Check:** `R9` (each difficulty's squad at every level is the ruling's: easy 2 where the row's manpower holds `SQUAD_MANPOWER`, else 1; the row's squad is its weekly quest's, true by construction: keyRow reads `wq.n`).
- **Status:** holds (D-1105, D-1103 point 925): the squad by difficulty, with no War Room upgrade for a third slot; easy is 1 at Lv 1-2 and 2 from Lv 3, where the manpower row first holds 5.

**R10. Producers are what the goods need, never what is left over;** the worker places bought follow from the goods (D-1069 point 4).
- Designer: "at level 6 only two producers seems extreme?" (2026-11-18); "bought worker places: pls see my guide earlier." (D-1069).
- **Reads:** the tier peaks: the goods the producers and the squad make (and every production worker's own toggles' goods, a fixed point), (producers + squad) × merc WP as R1 counts them (the Morale goods and the Prestige toggles' goods; T1 the walkthrough's draw), spread by the walkthrough's composition (R36: the items on at the one size, a tier's share even over its own options; the Prestige goods even over the Prestige toggles open), each good's work traced up its recipe (R80); each building's producers = its work / the merc WP.
- **Check:** `R10` (the places read (producers + squad) × merc WP; T1 the walkthrough's draw; the places sum to the producers + the squad's working share less the walkthrough's Morale workers).
- **Status:** holds: the Prestige toggles' goods, 6 / 41.6 / 148.5 WP at Lv 11 / 16 / 21, spread over the buildings a merc company staffs (D-1103 point 1273), all ten since point 2874. The places at the peaks have the production buildings' own toggles in (each worker works base × (1 + E + tog) and draws base × tog of its toggles' goods, solved as a fixed point; the squad's share runs toggles like a producer's): 10 / 13 / 17 in all at Lv 11 / 16 / 21 (the producers + the squad's working share less the Morale workers), every production building inside R125's band at Lv 21. Places bought 1 / 2 / 2 / 2 by T1-T4.

**R11. No Morale staff until the bought place (0 at Lv 6); Prestige staff fit the Prestige places, all ten** (D-1017; D-1134: one place a building; D-1103 point 2874: every one open to mercs and thralls; before it a merc company left out the Colosseum and a thrall company the Guild Hall, point 1268).
- Designer: "i think moralse staff should still be 0 there." (2026-11-18).
- **Reads:** `MORALE_STAFF` 0 at every row (the Morale workers are producers, principle 17); `WALK_MORALE_STAFF` 0 / 0 / 2 / 5 / 7 at Lv 1 / 6 / 11 / 16 / 21, the walkthrough's workers at the macro rows past T1; `PRESTIGE_STAFF` 0 / 2 / 4 / 7 / 10 at Lv 1 / 6 / 11 / 16 / 21, the smooth curve between.
- **Check:** `R11` (no Morale staff apart from the producers; the Prestige staff at the macro rows, `rules.mjs`; and in `derive.mjs`, read from the content: the Prestige staff at every row at most the Prestige places a company can fill, each company's places counted by who may take each place (a Job's `who`): a merc company fills the places open to mercs, a thrall company those open to thralls, and the staff fit the smaller; the Morale staff at every row at most the need buildings' worker places the same way, D-1103 point 1273).
- **Status:** holds as checked: 10 Prestige buildings, 10 places for a merc company and 10 for a thrall company, so at most 10 Prestige staff (the row's 10 at Lv 21; until D-1103 point 2874 a comment in `rules.mjs` had swallowed this check and R13's, so neither could fire); 7 Morale places (the walkthrough's 7 at Lv 21). The Prestige staff between the macro rows sit on the smooth curve, not rounded to whole mercs (principle 12; D-1101 point 5, the designer: "option 1 is fine."), so the Prestige held climbs evenly level to level and follows a tier's purchases (R40); the rungs priced on it pay every 3 weeks (R41). Not checked: between the macro rows the walkthrough's Morale workers are what the row's goods leave over the items (R36), so T1 has 0.1 / 0.3 / 0.4 / 0.6 of them at Lv 3-6 (the key table), against "0 at Lv 6" above.

**R12. Morale (and Captive) buildings have no toggles;** on paper their workers are producers at the row's Merc WP (principle 17, R1); the engine still runs them at the row's Effectiveness less the toggles' share until the designer's OK (D-1103 point 1348). The exception keeps its toggles: the Torture Chamber (D-1068; the Captive Market has none, D-1103 point 1069: "inn and captive market: toggles on these buildings doesnt work, remove them"). The Dormitory has no toggles: its T2-T4 extras are need items (D-1103 point 983: "isnt it a need building now?"): Quarters' velvet drapes (T3; bookshelves until D-1103 point 1458) and armour stands (T4); candles are Medicine's T2 item (D-1103 point 1349). Prestige buildings run the full row; the Arsenal and the Forge keep their own Effectiveness.
- Designer: "morale buildings should not have toggles, and instead, just calc their mathing accordingly. this is fine because morale is basically "independent" of other maths." (2026-11-18T17:29); on the Dormitory, "(also, pls change the comfort needs. right now, each merc has TWO needs per tier right? change to just one need, then propose what toggles to use as T2, T3, T4 to replace it in dormiotry)" (D-1103 point 982; its items today: point 1349).
- **Reads:** every row's "Morale buildings' Effectiveness", the engine's (12 / 28 / 49 / 115% at Lv 6 / 11 / 16 / 21: the row's 12 / 53 / 119 / 250% less the toggles' net 0 / 25 / 70 / 135%).
- **Check:** `R12` (the Morale buildings' column at E − the toggles' share; the Morale staff apart from the producers, 0, at it; one Morale staff never over its need's goods budget, the tier's full set over the needs).
- **Status:** holds: seven Morale buildings, the Dormitory serving Quarters with its Maid (D-1136); the need buildings have no toggles, as the page's DEFAULT has it (its toggles are need items).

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

**R15. The middle-level anchor: a per-tier number is read at the tier's middle row, Lv 3 / 9 / 14 / 19** (a tier's one price, a battle item's value; the goods size is read at Lv 21, R31). An upgrade's price is its half-tier's, read at the half's middle week (R122, D-1103 point 669); the tier's one price stays for a worker slot (D-1066) and the numbers pegged to a tier's purchase (the gold levels, the Auto tiles, the office's buyer).
- Designer: "i think you should derive it at the middle. for example, T1 is level 1-5 right? so pick elvel 3." (2026-11-18); "didnt we mention we are balancing on the AVERAGE? i.e., T1 is 1-6, and use level 3 numbers, etc???" (the designer, 2026-11-22: E-0383's README, "Question").
- **Reads:** `TIER_MID`.
- **Check:** `R15` (the tier middles; each tier's price = its middle row's progress / its purchases; a battle item's value read there).
- **Status:** holds: the Lv 3 row has the squad in.

**R16. Target Effectiveness 1 / 12 / 53 / 119 / 250% at Lv 1 / 6 / 11 / 16 / 21, on the smooth curve between** (0 / 10 / 50 / 115 / 250 before the traits' 1 / 2 / 3 / 4 / 5 came in, D-1103 point 4105; Lv 16's 119% is the designer's split summed, R17).
- Designer: "(1) 6 target should be changed to 10 ... 21: 250 target eff" (2026-11-18); "fix it" (D-1100 point 17); "Eff split: the freed point shoukd mobe to the T21 gold lebels. At low level just make thr eff total lower and well rebalance bazed on that" (D-1103 point 1348).
- **Reads:** every row's Effectiveness (`EFF`).
- **Check:** `R16` (the macro rows at 1 / 12 / 53 / 119 / 250%) and `R17` (the sources sum to the target).
- **Status:** holds.

**R17. The target splits over named sources; a tier step is bought in the tier before its own.** By source, a typical production building at its tier's peak:

| Lv | Target | Tier steps | Toggles (net) | Relics (the merc's) | Gold levels | Traits |
|---|---|---|---|---|---|---|
| 1 | 1 | 0 | 0 | 0 | 0 | 1 |
| 6 | 12 | 10 | 0 | 0 | 0 | 2 |
| 11 | 53 | 20 | 25 (one at 25) | 5 | 0 | 3 |
| 16 | 119 | 30 | 70 (two at 35) | 15 | 0 | 4 |
| 21 | 250 | 30 | 135 (three at 45) | 40 | 40 | 5 |

D-1103 point 4105, the designer: "put as 1, 2, 3, 4, 5%. the 5% take from gold level. gold level should also donate 5% to relic. so gold level becomes 40" (relics 35 and gold levels 50 before, point 3056).

**A Prestige building's split** (D-1103 point 1189, the designer: "i think you can increase their shares from 20% to 30%. pls add half of this into the core balancing table and make note of it", then "the 15% addition is only added for T4 in the core balancing table -- subtract it from the "repeatable upgrade" contribution"): its unique bonus (up to +30% Effectiveness, `P.prestige.bonusEff`) counts half, +15%, at T4 only (none at Lv 16, the whole at Lv 21, ramped as the gold levels), and comes out of its gold levels (40% → 25% at Lv 21), so its row's target, and every derived number, holds. Production buildings keep the whole gold levels; the bonus's other half sits outside the table (section 5's notes).

No building holds a relic (D-1179); the relic a unit holds carries the whole relics' share (D-1103 point 711). That share is a typical held relic's, 5 / 15 / 40% at Lv 11 / 16 / 21 (D-1237, Lv 21 up from 30 by D-1103 points 3056 and 4105: `RELICS` = `RELIC_SHARE`, R72; the designer: "probably change to 5, 15, 30", "lower the end game relic eff target to 30"). The toggles are the designer's net 25 / 35 / 45% a step, two at Lv 16 and three at Lv 21 (R18). Lv 16's target is its sources summed, 119%; the tier steps stop at T4's 30% (D-1079; D-1103 point 1348).

- Designer: "11: 20 from tier steps, 25 from toggles, 5 from relics (just combine both relics). 16: ... 30 from tier steps, 70 from toggles" (2026-11-18); "so at T6, you should be doing all the T1 stuffs PLUS UPGRADING IT TO T2 but not purchase any of the T2 upgrades. same with level 11, 16" (D-1079). The T2 step is a T1 purchase, a T1.5 one (R122), the last of its building's T1 buys, priced at the T1 peak row (Lv 6), between the T1 and T2 prices, and paying its line's T1.5 materials (clay + stone Yard, wood + stone Works, clay + hides Halls; D-1165); every tier step likewise a T(k−1).5 purchase at its tier's peak row (D-1103 points 619, 620; Claude's reading, D-1144, to confirm; R49). There is no Fittings upgrade (D-1079 point 2).
- **Reads:** the tier peaks (`STEPS`, `TOGGLES`, `RELICS`, `GOLD_LEVELS`, `TRAITS`); `RELIC_SHARE` (the designer's whole relic share).
- **Check:** `R17` (the sources sum to the target; the split at Lv 11 / 16 / 21 is the table above, `rules.mjs`'s 20 / 25 / 5 / 0, 30 / 70 / 15 / 0 and 30 / 135 / 40 / 40%, the traits' R21's; `STEPS` = the steps bought by each peak, +10% a tier to T4; a Prestige building's split, its gold levels less `bonusEff / 2` plus that bonus at Lv 21 only, sums to the same target) and `R72` (`RELICS` = `RELIC_SHARE` at Lv 11 / 16 / 21).
- **Status:** holds (D-1103 point 1348): the table above.

**R18. A row's target counts net Effectiveness; a toggle shows twice its net and draws goods worth its net × the building's base WP.** One toggle a tier from T2, raised a step each tier: net 25 / 35 / 45%, shown 50 / 70 / 90% (the designer's, D-1103 point 1348). Its upgrade is a −/+ spending level, each step behind an upgrade (D-1023).
- Designer: "it hsould be based on WP only right? os for example, say we want a toggle to add 25% EFFECTIVE effectiveness. then we can make the tooltip say: "+50% effectiveness, and the cost is wp proporpitonal to 25% of the building WP?" (D-1024); "toggle inputs, for example, are NOT consumptions. they are just effectiveness boost" (2026-11-18).
- **Reads:** `TOGGLE_NET`, `TOGGLE_SHOWN`; the toggles block.
- **Check:** `R18` (net 25 / 35 / 45%, shown twice; one worker's draw at every step between `TOGGLE_MIN` (0.2) and 60 units of the good, in R79's units).
- **Status:** holds: one worker at the tier's middle level draws 6.21 / 13.03 / 22.34 units a week at the T2 / T3 / T4 step (the toggles block).

**R19. A toggle draws a good of its own tier or lower.**
- Designer: "pls rmb to try and match the tier to the goods, BUT, it is okay forlower tier goods to fill higher tier ones. pls keep the core principles: believability too" (D-1103 point 591); the default company's toggles are ruled (point 596: "it looks good now").
- **Reads:** the toggles block (DEFAULT's toggles, one a tier T2-T4).
- **Check:** `R19` (no toggle draws a good of a higher tier than its own).
- **Status:** holds (D-1139): 17 of the toggles block's 90 draw a lower-tier good (point 591). The Farm's T3 toggle draws acid as Weed Killer (D-1103 point 1620; was poison as Pesticides, point 1350; laid over the engine's content on paper, `tools/balance/proposed.mjs`). The Embassy's are DEFAULT's too (point 596): Sealed Letters (ink, T2), Diplomatic Wine (wine, T3), Gifts of State (jewelry, T4), each its own tier.

**R20. Gold levels open only in T4, one a building with toggles, +10% each, at these prices: 300 / 600 / 900 / 1,200 / 2,000 gold, then doubling, 30 levels at most. At a production building each level past the fourth also holds Prestige: 20, 40, 60, ...** 40% by Lv 21, four levels (D-1103 points 3057, 3061, 4105, 4109).
- Designer: "(1) gold levels should only appear in T4." (2026-11-18); "gold upgrades should be +10% each." (D-1023); "gold levels should NOT be availble for all buildings without toggles" (point 3025); "for price put: 100, 200, 300, 400, 500, 1000 + 10 p, 2000 + 20p, 4000 + 30p, etc"; "from 1000 the gold doubles each time, the prestige increase linearly"; "so prestige should start costing from 6"; "there should be capped at like 30 upgrades, which is mpossible but impossible gaols are good"; "increase the prices then, double everything i told u" / "so 200 400 600 800 1000 2000 4000 ..." (2026-12-27); "Meaning gold level only free for the first 4 tiers. pls show the gold level prices we have to adjust", and on Claude's 300 / 600 / 900 / 1,200, then 2,000 + 20 Prestige: "yes your number slooks" / "looks ok*" (2026-12-31, points 4105, 4109). The four cost the 3,000 gold a building the five did.
- A Prestige building's gold levels on paper are 25% by Lv 21 (2.5 levels): the unique bonus's +15% takes the rest (D-1103 point 1189, R17).
- **T4's gold pays for them by Lv 21:** 89 levels at 16 production and 10 Prestige buildings, 61,500 gold. A T4 upgrade's gold part leaves `GOLD_LEVEL_SHARE` (60%, Claude's) for them. At the end of Lv 19 about 5,500 gold of levels still wait; all are paid by Lv 21, about 5,300 gold over. The levels are not among the purchases a week (R51).
- **Reads:** `GOLD_LEVELS`, `GOLD_LEVEL_PCT`, `GOLD_LEVEL_GOLD`, `GOLD_LEVEL_GROWTH`, `GOLD_LEVEL_PRESTIGE`, `GOLD_LEVEL_CAP`, `GOLD_LEVEL_SHARE`; `P.prestige.bonusEff`; T4's walkthrough.
- **Check:** `R20` (none before T4, +10% each, the designer's prices, 40% by Lv 21; `base.goldBranch.fromTier` 4; a Prestige building's, less the bonus, none before T4 and never under 0; 30 at most; the row's levels paid by the end of T4's walkthrough).
- **Status:** holds.

**R21. The traits' building bonuses are in the split: 1 / 2 / 3 / 4 / 5% at Lv 1 / 6 / 11 / 16 / 21.** Each background and each personality trait gives +10% of its owner's own work in one building with toggles (D-1103 point 4102; [Units.md](v6-modules/Units.md) part 9). An average over everybody: +10% of own work is worth more points the higher the Effectiveness. Every other trait stays a per-worker ± outside the table.
- Designer: "put as 1, 2, 3, 4, 5%. the 5% take from gold level" (2026-12-31, D-1103 point 4105; until then "traits should not be in the table.", 2026-11-18).
- **Reads:** the split (`TRAITS`).
- **Check:** `R21` (`TRAITS` at the macro rows).
- **Status:** holds.

**R22. The worker star goal is 4★; the table keeps Job skill = the merc's level.** 4★ workers (cap Lv 18, D-1103 point 1596; was 17) carry a base to Lv 16-18; going on to Lv 21 needs 5★ workers, and finding them is the endgame.
- Designer: "the key table is fine. the goal is 4* worker, pls update. so that reaching level 16-17, then trying to get to 21 is part of the "endgame"." (D-1100 point 7); "yes so midgame/late you need to find better workers is part of the design" (D-0937).
- **Reads:** Lv 16-18 (the star cap, D-1103 point 1596: 2 levels a star + 10; was 4 a star + 1).
- **Check:** `R22` (a 4★ skill caps at Lv 18, a 5★ at 21; printed in the indicators' "Left open").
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
- **Status:** holds as checked: no row runs a negative surplus (the T1 rows draw at most their row's Morale from Lv 3, D-1103 point 1349): Lv 1 Morale 81%, surplus +17%; Lv 2 77%, +13%; Lv 3 76%, +8%; Lv 4-6 +4 / +2 / 0%. On the T1 ledger the squad's week counts as goods every week (R1, D-1100 point 23), and from the written opening no good and no gold goes under 0, through the calendar's winters (R104) on every base's biome (R105). The derived opening is each good's lowest point over T1 (every biome, a fixed point from the written stock): 5.51 vegetables, 9.07 water, 49.65 wood (R26's floor), 0 clay, 0 stone, 0 hides and 110 gold. No T1 purchase pays clay, stone or hides (they enter with the T1.5 purchases, R25), so none is held at the start. The reward check is booked passed, as R101 has it (section 6 point 7). The T1 ledger and the opening simulation still run on the engine's one T1 item a need (they wait on the engine, D-1103 point 1349): the level walkthrough's gold falls under 0 from Lv 4 and ends T1 at −332 (`--check` R47), and the simulation's company stays at Lv 2 (R118). The written `start.*` keys are the designer's (D-1103 point 1277); the paper does not write them.

**R25. The opening is a ledger by good:** each good's opening stock is its lowest point; no good runs under 0; food, water and wood from Lv 1, herbs next, linen last; no linen and no herbs at the start; the Market's stall only once the Market stands. **The building materials are goods of the ledger too** (D-1136, FT-048; D-1165, R122): a T1 cost (Lv 1-3, a build, a yield, a room) pays its goods part in wood on every line, a T1.5 cost (Lv 4-6, the T2 steps among them) in its line's T1.5 row (clay + stone Yard, wood + stone Works, clay + hides Halls); before the stall the walkthrough buys its own named purchases (the Library, the Mess Hall and the Farm, the Work Yard's clay yield at Lv 1, `WALK_MATERIALS`; the Tavern and the Work Yard's water yield, the Contracts Office and the Market at Lv 2: eight, Halls and Yard, so wood and clay), at least the tree's rate; from the stall the tree's T1 purchases' mix. Clay has a maker from the clay yield (nothing the company starts with makes it, and every Halls and Yard cost pays half in it); D-1165: clay, stone and hides enter only with the T1.5 purchases, the stone and the hides from the stall; the stall buys first the materials no standing maker makes, for their draw past the pull's of them, the rest of its buys wood and clay.
- Designer: "the idea is 1-6 starts with just food, water, wood. then add herbs. then add linen (the order of herb/linen doesnt matter)" (D-1052); "(1) start with 0 linen and make it "normal" for when starting out to be missing out of linen needs." and "to smooth out early game, i think i also want to make herbs by default have zero stock." (D-1046).
- **Reads:** Lv 1-6, the opening block.
- **Check:** `R25` (no herbs or linen at the start; no stall goods on the table or the ledger before the Market stands).
- **Status:** flagged by `--check`: on the weekly ledger with no opening stock linen runs 27.6 short and herbs 2.34 short. The ledger still runs on the engine's one T1 item a need, so the flags wait on the engine (D-1103 point 1349). The rest holds: the walkthrough buys the Market at Lv 2, its stall from Lv 3 (`WALK_MARKET`, Claude's); the stall buys only the purchases' goods part past the pull's goods (D-1087 point 2), never Morale goods (D-1100 point 23). The T1 materials on the stall are the Materials family's tier 1, open with the Market (D-1138); the opening holds no clay, stone or hides (no T1 purchase pays them, D-1165, so their lowest points are 0; section 6 point 24).

**R26. Starting wood is about 10 WP** (the designer's 10 wood at 1 WP a wood, read as 10 WP: Claude's reading, D-1103 point 977, settled in section 6 point 46; a wood is X1, R79's consumption unit, so the floor is `START_WOOD` ÷ X1 = 49.65 wood), or the derived value if it is higher; the other starting goods as derived.
- Designer: "wood is particularly important because it gates buildings, so you have to have a decent supply at first. i suggest starting with 10 wood as starting point." (D-1100 point 5).
- **Reads:** the opening's starting stock.
- **Check:** `R26` (the written starting wood at least max(`START_WOOD` ÷ the wood's value, the derived lowest point), in wood units; the stock is the designer's, D-1103 point 1277).
- **Status:** flagged by `--check`: the written starting wood, 30 (the designer's `start.stock`), is under the floor, 52.5 wood (`START_WOOD` 10 WP ÷ X1 0.19 WP a wood). Wood's own lowest point, 3.2 WP, is under the floor, so no fixed point raises it. The other T1 materials as derived: 0 clay, 0 stone, 0 hides (R25).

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
- **Status:** holds (D-1103 point 669, R122): with each half as long as its purchases take, every walkthrough level buys.

**R103. A basic need is unmet only when the merc got none of its goods; a ration drawn meets it, Food too.** The walkthrough charges the unmet penalty (`UNMET_ITEMS`) only for a basic need whose good the opening holds none of (`OPENING_OUT`) and whose building does not serve yet: Clothing until the Tailor's linen (Medicine has no penalty). Food serves from Lv 1 (the Mess Hall with the Library). On the core table's T1 rows (two T1 items a need, D-1103 point 1349) a merc's T1 goods are items on, so no need is out and no penalty is charged; Lv 2 asks 3 Morale (R34). In the engine a week before the Mess Hall is built reads −1.9 (Clothing): Lv 2 still waits on the Mess Hall.
- D-1103 point 1006 gates weekly Clothing and Medicine demand on the Laundry and Infirmary respectively. Thrall Wellbeing starts at the Captive Yard. The opening paper checks the standing room before charging these goods; `rations.test.ts` verifies each room independently.
- Designer: "the small questions up to u. ok pls recap what you going to build" (D-1103 point 497: Claude's call, one rule for every need); asked, "ok" / "keep" (point 499).
- **Reads:** the T1 walkthrough's needs served and out (Lv 1-6).
- **Check:** `R103` (every penalty the walkthrough charges is an out need's with no good and no serving building; Food first in `WALK_ORDER`).
- **Status:** holds (D-1128): no key moves.

**R104. The T1 ledger runs the engine's calendar: in a winter week the halt buildings make none of their Food goods, and a sensible player stocks them on the forecast.** The weekly whole-producer ledger reads `P.calendar` (a 12-week year from its second week: winters at weeks 9-11, 21-23, ...; the Farm, the Pasture and the Hunter's Lodge make no Food-group goods then: on the T1 walkthrough the Farm's vegetables stop, the Lodge's herbs go on). A hand's maker is the one whose goods hold the fewest weeks of draw, a good the coming winter stops counting the winter's weeks fewer once the forecast names it (`forecastWeeks` 4: from week 5). The opening holds each good's lowest point of this ledger (R24, R25). Winter is no cost in the table: a share of the year moves into the stock ahead of it; the Market's winter food (×2, at the T1 markup ×1.5: 6 gold a vegetable) is a gap filler, never planned (R47).
- Designer: "add calendar system where food production may be halted at certain weeks. the goal is like in rimworld, its to jumpstart the early game." (D-0426; "stockpiling and the Market's dearer winter food are the answers", its decision); principle 5 ("if benching found it not playalbe, the fix is to go back to MATHING and REPRODUCE it in the mathing process").
- **Reads:** the T1 rows by week (the weekly ledger; the winter block).
- **Check:** `R104` (a winter falls in T1; no halted good is made in a winter week; from the written opening no good goes under 0 through it).
- **Status:** holds (D-1128). On paper the company cannot buy its winter, it can only stock it, so with a stocking player the paper holds; a run that empties in winter shows an auto-player habit (no autumn stocking), not a number (D-1126). On the Plains run the first winter (weeks 9-11) takes the vegetables from 7.99 to 3.81 and the second (weeks 21-23) from 17.45 to 12.33 (the winter block); the opening's vegetables 5.51 (1.11 WP, its lowest on a Savanna base, the Work Yard down).

**R105. The base's biome is ±10% on two gatherers' goods; the table's WP and its budget are unchanged, and the opening holds every biome.** The multiplier (`P.worldMap` 0.1 / 0.1, D-1125) is on the goods a tile makes, never on the work: a producer's WP is what the table counts (R1, R80). Over the cells a base can settle on (276), the Farm is ×0.9 on 42% and ×1.1 on 12% (mean ×0.970), the Work Yard ×1.016, the Hunter's Lodge, the Pasture and the Mine ×1.004-1.005: over T1's makers the goods per WP net about 0. A base's biome is random, so the opening holds each good's lowest point over every land biome (the winter block): a Savanna base (the Work Yard down) needs the most, 1.11 WP of vegetables against 1.06 on Plains.
- Designer: "forest can add +10% to hunting grounds but -10% to mines. Plains +10% to farms but -10% to hunting grounds, etc." (D-1103 point 451; Plains got no effect in the page's table, point 464).
- **Reads:** the T1 weekly ledger by biome.
- **Check:** `R105` (the biome is the designer's ±10%; the written opening holds each good's lowest point on every biome).
- **Status:** holds (D-1128). A hand's maker is chosen by what the hand makes there, the biome in (a sensible player sees the yield; D-1139). The lowest points by biome (from no stock, WP): vegetables 0.98-1.11, water 1.32-1.83, wood 2.20-3.21 (under R26's floor, 10 WP), clay, stone and hides 0 (R25); the opening holds the highest, 5.51 vegetables, 9.07 water, 49.65 wood.

**R118. The opening simulation: T1 is written week by week from the engine's rules, and it sets the opening.** A sensible player's plan (`tools/balance/opening.mjs`, Claude's): the three starters as the engine deals them (the founder's 4★ battle skill and Leadership, Lore 2★ to the Librarian, Cooking 1½★ and, in 75% of starts, a battle skill to the third); whole people, each merc's Job skill growing by the engine's XP (its own level's bar over the key table's weeks there, faster under its level cap by R120, banked to one bar past Morale's support, cut past the star cap: the common skills cap at Lv 5); the purchases at the tree's rate, the need buildings and the Inn ahead of it, each research and node gated on the Prestige free at the last End week (none in week 1); the Librarian always, the Garden staffed once Prestige binds; the founder (the Leadership merc) on the Inn in a week the company is under the next level's manpower row (no quest that week), a recruit a staffed week, the ladder's recruit prizes, every recruit at Lv 1 (R68), a specific skill from the recruit whose expected count reaches one half (16% a recruit: Survival with the 4th, Tailoring with the 5th); the squad's week as the table counts it (R1: its 1x part as goods, the surplus as gold); the reward check at the engine's odds (3 easy cards; the squad's battle skill on 1 in 9 locations' gold curios); tiles, rooms, wages and the stock's and gold's decay as the engine charges them; the calendar's winters and the biomes (R104, R105).
- Designer: "yes. paper only. no played run, instead, you should have a "simulation" of what the first few weeks look like. for example, week 1 build library and staff library with work yard, week 2 build inn, week 3 hire and xxx, etc" (D-1103 point 612); "again didnt i tell u already to handle squad week as progress, player can manually convert gold to goods via market?" (point 614). The goal it is checked against, the designer (D-1103 point 652, D-1158): "its fine. the main goal ISNT the number of weeks requirement, but rather, that there should be PROGRESS each week but you never feels like you have too much rss".
- **Reads:** the T1 rows, the written thresholds and rungs, the engine's start, XP, Prestige, ladder and stall rules (E-0414's rule sheets).
- **Check:** `R118` (in use never over held but on grace); a week with no progress (no purchase, no skill level) is shown in the simulation block, not checked (D-1103 point 653, the designer: "dont bother simulation then as long as the paper one works."); `R24` and `R104` on its ledger. The piles (each good's and the gold's largest stock over T1 in weeks of use) are shown in the simulation block, not checked: no rule sizes "too much" yet (section 6 point 35). T1's length is not checked: it is not the goal (point 652).
- **Status:** holds as checked (no `R118` flag; point 653: the progress weeks are shown, not checked), but the run waits on the engine: it plays the engine's one T1 item a need against the core table's thresholds (D-1103 point 1349), so the leading merc reaches Lv 2 at week 2 and never Lv 3 (5.0 Morale against Lv 3's 6; the table reaches Lv 3 / 4 / 5 / 6 / 7 at weeks 3 / 7 / 21.3 / 35.6 / 49.9). 51 of its 58 weeks show no progress. Rung 0 (◆15, a recruit) pays at week 3; the company is 6 against a limit of 6 from week 6 and buys its second hold slot (8 beds, R121) at week 5; no grace week is spent. The largest stocks over the run, in weeks of use: vegetables 29.9 (week 56), water 29.7 (week 58), wood 69.9 (week 58); gold 324.0 weeks of the run's mean spend (3 gold a week). The paper's opening is 110 gold and R24's stock. The written `start.*` keys are the designer's (D-1103 point 1277; `start.gold` 200; the stock 35 vegetables, 25 water, 30 wood, 10 clay): the paper does not write them, so no apply lists them.

**R119. The Prestige grace pool (the designer's): a week the company is short of Prestige (in use over held, or the held under a paid manpower rung) spends one grace week, and that week nothing dims and no manpower falls; the pool holds 3 weeks, starts full and regains one every 12 weeks.**
- Designer: "ok i think the key thing is manpower. pls fix so not having enough prestige causing manpower issues have a grace period. the grace period is 3 weeks, and 1 week of grace period is refilled every 12 weeks to prevent abuse." and "actually its for prestige overall, not just pretigse -> manpower" (D-1103 point 612).
- **Reads:** `P.prestige.grace` { weeks: 3, refillWeeks: 12 } (the designer's numbers, not derived); the simulation's held and in use.
- **Check:** `R119` (the written pool is the designer's 3 and 12); the engine's `test/prestige-grace.test.ts`.
- **Status:** built (D-1144): `base/week.ts recountPrestige` spends it once a resolved week (previews never), both UIs show "grace n/3" and warn ("Prestige short: grace 2 of 3 weeks left"). On the simulation no week is short (R40's gate), so the pool is the player's cushion, not a planned cost.

**R120. Skill XP is faster far under the skill's level cap (the designer's).** A Job's and a quest's skill XP are read at the skill's own level (its bar over the key table's weeks there, `organicXp`), and each level they fill goes at x1 while the skill's level cap (the lower of what Morale supports and its star's soft cap, D-0298) is at most one level up, and at x4 from two levels under it, however far (`P.roster.xpHeadroom` { from: 2, x: 4 }: the designer's, D-1103 point 2479, "just make it x4 whenever its 2 or above, doesnt matter how much"; was x2, then x3, point 1013); a lesson keeps its own rate (`P.training.xpPerWp` a point of its Trainer's work).
- Designer: "if the morale is high and their level cap is FAR from their current level, Xp gain should be faster." / "(the boos should be disabled ofc if they already hit their level soft cap)" / "there is the "expected week on that level" right? that should ONLy be true if the morale cap is like only 1 away. for example, say my merc is level 4, morale caps it at level 5. and requires 4 weeks. then yes 1/4 xp per week. but if my merc is level 3, morale caps at 5, the 3->4 should be faster." / "we still want training grounds etc to be useful, so dont overdo it, but we want low lever skills to level up fast" / "also i said morale cap, should have been skill elve cap (the minimum b/w morale cap and soft cap)" (D-1103 point 644, D-1158).
- **Reads:** the key table's weeks a level (`P.roster.levelWeeks`) and the skill XP table; the simulation's XP (R118).
- **Check:** `R120` (a week of work at x4 is at most a week of a lesson by a Trainer one level up at every level from Lv 2: 14.1 against 20.5 XP, Lv 3 6 against 26; at Lv 1 alone work now gives more, 20 against 15); the engine's `test/xp-headroom.test.ts`.
- **Status:** built (D-1158). The simulation's run waits on the engine's two T1 items a need (R118: it stays at Lv 2), so it says nothing of the XP pace today; the table's weeks are kept (T2 at week 49.9).

### 3.4 Morale and items

**R30. The T1 item is the one size every need item draws (R31): 0.19 WP; the Lv 3 row's goods over its four basic needs would give more, which T1 keeps as leeway** (the designer: "its fine for t1 to get slight leeway from this", D-1103 point 1348).
- Designer: "you can do the level 3 anchor, i think its fine." (D-1052); "(1) why does gold become morale? but yes generally through market with markup, but i thought the main way isnt by converting gold. its by NOT doing quest for that week and assigning the quest doers to production buidigns? gold and quests are mainly for PROGRESS." (D-1100 point 10).
- **Reads:** the Lv 21 row (R31); the Lv 3 row (the T1 middle) only for the leeway: its Morale goods with the squad in, less decay's Morale half, over manpower and the four basic needs drawn.
- **Check:** `R30` (X1 = the one size, R31; the flag would show the Lv 3 row's value too).
- **Status:** holds: X1 0.19 WP (1.9 Morale).

**R31. Every need item, at every tier, draws one size: a merc's Morale goods at Lv 21 over all 67 need items, so Lv 21 holds every item (D-1103 point 1348).** 0.19 WP (1.9 Morale) an item (0.201 before the tenth Prestige worker, point 2874): a merc's Lv 21 Morale goods less the seven Morale places' share, over all 67 need items; a thrall's dread item, pegged, the thrall's Lv 21 dread goods over all 42 dread options, 0.246 (R38). The designer: "I think we can just make all good 0.3 And lower the fraction needed to T2 so you only need like 50%", "I think is cleaner", "No. Completeness is the goal but ONLy for t21. The 0.3 should be derived from that".
- Designer: "i told you earlier right we have this number the "target completeness", for each tier. This is the "how much of maximum if we do all the previous tier morale stuffs we need to complete to advance to next tier"." (2026-11-18); "... Dont thr core balancing table has the percentage rule sayong how many percentage of all morale needs need to be fulfilled to jump from a lower tier to higher??(( I thought when you are at T20 you should be using like 90% of the moralr goods???", then "Yes wtf the core table is missing morale completeness????"; then "No. Completeness is the goal but ONLy for t21. The 0.3 should be derived from that" (D-1103 point 1348).
- **Reads:** the Lv 21 row's Morale goods a merc, less the Morale places' share (7 × the row's Merc WP ÷ manpower); the tiers' own items (14 / 13 / 20 / 20, 67 in all).
- **Check:** `R31` (every size is a merc's Lv 21 Morale goods less the Morale places' share, over every item).
- **Status:** holds (D-1103 point 1348): 0.19 WP, 1.9 Morale an item at every tier (each good's WP: the `needGoods` block, section 5).

**R32. Consumption rises only with what the player turns on;** an item draws its spending level's whole size, and [+] raises any item, on every building, as far as its need's servings allow (R123: a tier later).
- Designer: "(2) thrall items -- what do you mean [+] does nothing???? shouldnt the formula is exactly the asme with mercs??? in fact, the [+] is UNIVERSAL isnt it for ALL buildings??????????" (D-1069).
- **Reads:** the Morale block.
- **Check:** `R32` (`morale.levelWp` as the apply would write it = the item sizes).
- **Status:** holds on paper; the engine's `morale.levelWp` is among the 37 keys `--check`'s `apply` flag lists until the apply.

**R33. Tiered-up goods share the upper tier's budget,** each WP counted once.
- Designer: "remember goods can be "tiered up" yea? so they should be balanced together for the upper tiers. ... it should also COUNT the T1 goods because they can be "tiered up" to T2. and make sure not to double count." (2026-11-18).
- **Reads:** the Morale block's options (a tier's items + the lower goods + its rooms): a tier's full set is every item to it at the one size (T1 2.82, T2 5.44, T3 9.47, T4 13.50 WP a merc; a serving's raise, R123, is an extra).
- **Check:** `R33` (a tier's goods options = every lower tier's own once + its own).
- **Status:** holds: 14 / 27 / 47 / 67 options at T1-T4.

**R34. The Morale to reach a level = the greatest convex minorant of 10 × what a merc on the row below gets on the walkthrough, less the leeway,** floored, its steps never shrinking. The leeway is one everyday moodlet's Morale at the row below (Beside a rival, a fixed 1 Morale at every level, D-1103 point 516; R109), at most 2 (`LEEWAY_MAX`, the designer's "1-2"), read on the hull without it: 1 Morale for every level-up (Lv 2-21). Lv 7 (T2's first level) asks at most `T1_ASK` 10 goods' Morale (one size, any tier; D-1103 point 1350, the designer: "yes lets keep 10/14"), and the hull lowers the thresholds around it.
- Designer: "lv 1 morale couldnt be met they should have made level 1 morale met by just building mess hall for example? like adjust the morale threshold??" (2026-11-19); "60 -> 70 -> 90 would be much beter because the graph isnt snaky, just convex (convex is fine)." (D-1057); on the moodlets' floor: "5) its fine. if neede you can give 1-2 morale leeways to the leveling requirements." (D-1103 point 504); "rival should cost fixed moral at 1 i think" (point 516).
- **Reads:** every row below the level; `P.moodlets` (the rival's fixed Morale, `kinds.rival.morale`).
- **Check:** `R34` (what a merc gets reads the row's Morale goods; the hull's three checks; on the written table the walkthrough's merc with one everyday moodlet against it, up to 2 of it, still reaches each level).
- **Status:** holds: `morale.forLevel` [0, 0, 3, 6, 9, 12, 15, 19, 25, 31, 38, 45, 52, 59, 66, 74, 84, 96, 111, 130, 150, 172] (index 0 unused, then Lv 1-21). The leeway is 1 Morale at every level (the rival's fixed 1, point 516; the cap of 2 does not bind). A T1 merc draws 4 → 12 T1 items at Lv 1-6 (`T1_GOODS`, with its Morale workers' worth 13.2 goods at Lv 6, R36), so it gets 7.6 / 10.9 / 14.4 / 18.2 / 22.3 / 26.6 Morale at Lv 1-6 (the needs block). With no moodlet the walkthrough's merc clears its next level by 4.6 / 4.9 / 5.4 / 6.2 / 7.3 / 7.6 at Lv 2-7, 6.0 / 4.6 / 2.8 / 1.5 at Lv 8-11, 1.0 / 1.1 / 1.6 / 1.9 / 1.8 at Lv 12-16 and 1.8 / 2.0 / 1.2 / 1.7 / 1.9 at Lv 17-21, so **one rival along holds no level-up at any level**; two Morale against it would hold Lv 11-21 (margins under 2). `morale.roomRelicPerPoint` 1.4 (5% of Lv 16's Morale, misc block).

**R35. No row falls behind the one before it:** the progress a week, the quest surplus and the Morale a merc only rise.
- Designer: "actually it DECREASES from 6 -> 7???" (D-1058).
- **Reads:** consecutive rows.
- **Check:** `R35` (the progress and the quest surplus never fall; nor a merc's Morale goods and the Morale it gets, D-1103 point 1348) and `R34` (the Morale a merc). Nothing is carried from T1 into T2 (the T1 rows draw their row's Morale, D-1103 point 1349), so no stock drawn at one level makes the next draw less (the designer: "Tf is that negative on level 8???").
- **Status:** holds: nothing falls, Lv 20 to 21 included (progress 261.3 → 297.5 WP).

**R36. Completeness is the target at Lv 21 only: 100%, every need item on and every Morale place staffed; elsewhere it is what the table's Morale goods buy at the one size (R31).** The items a merc has on follow one curve through the macro rows whose step never shrinks (derive.mjs `rampAt`, D-1103 point 1350): 4 T1 items at Lv 1 and 12 at Lv 6 (`T1_GOODS`), then the row's Morale goods less the walkthrough's Morale workers at Lv 11 / 16 / 21; between the macro rows the Morale workers are what the row's goods leave over the items. Past T1 a merc fills each lower tier first (T2 to 90% at T3, `COMPLETENESS.lower`), then its own. At the peaks (the needs block): Lv 6 12 of 14 T1 items, Lv 11 14 T1 and 7.6 T2, Lv 16 14 T1, 11.7 T2 and 9.5 T3, Lv 21 all 67; with the Morale workers' share the completeness reads 48 / 61 / 74 / 100%. The Morale workers' work counts in it like goods ("Morale worker should be part od the 90%. So they can compensate by having less by making more goods").
- Designer: "i told you earlier right we have this number the "target completeness", for each tier. This is the "how much of maximum if we do all the previous tier morale stuffs we need to complete to advance to next tier"." (2026-11-18); "target completeness: i mean its should e the same right? there is a % on each levela s a ROUGH GUIDELINE?" (D-1100 point 20).
- **Reads:** every row: the items a merc has on (the curve above), filled tier by tier past T1; the Morale workers' share (`WALK_MORALE_STAFF` at the macro rows).
- **Check:** `R36` (at Lv 21 a merc's Morale goods, less the Morale places' share, hold every item; the items on never fall level to level) and the T1 ask and Quarters' counts (below).
- **Status:** holds (D-1103 points 1348-1350): 48% at Lv 6, 61% at Lv 11, 74% at Lv 16, 100% at Lv 21 (the key table). The % divides by every Morale place's share at every level, the T1 rows' included.
- **The T1 ask** (D-1103 point 607, the designer: "so for example, with the seventh need, prior to it we need 5/6 of the T1 goods to advance to T2 i think? with 7 we still want to require 5/7 instead for starters, but for T2 -> T3 youll have to see if its better to +1 or just keep same as b4."; point 1350: "yes lets keep 10/14"): with two T1 items a need (14 T1 items, D-1103 point 1349), the Lv 7 threshold asks at most `T1_ASK` 10 goods' Morale, one size, any tier (R34): 20 Morale. From T2 on a tier's count is the row's Morale goods a merc over the one size (R31), filled tier by tier above. Quarters' per-merc picks (point 540; one a tier at T2-T4, point 982) are optional extras outside the options, so every threshold is reached without them.
- **Check:** `R36` (the Lv 7 threshold asks `T1_ASK` 10 goods' Morale of the 14 T1 options; Quarters' items are its fixed goods, 2 / 1 / 2 / 2 at T1-T4 (hides and plank bunks; furniture; cushions and velvet drapes; luxury furniture and armour stands, D-1103 points 982, 983, 1458, 1349), none from the picks' pools, so no pick enters the options).
- **Status:** holds (D-1103 point 1350). The two T1 items a need are laid over the engine's content on paper (`tools/balance/proposed.mjs`) until the engine has them.

**R37. Thralls are pegged to mercs, and a thrall's upkeep share is derived from company parity:** one master to four thralls at equal levels, a thrall works by the merc's formula, and its upkeep T = z × (a merc's Morale goods + its share of the staff service + its wage). The share z is derived, never set: the share at which a thrall company (the squad, the free units and the masters, (m − squad − free) / (1 + k h), are mercs; every other place a thrall's, the Morale and Prestige places too; the Guild Hall left out) leaves what a merc company leaves on the same row, counting the masters' Torture Chamber toggle goods (base × tog a master) and the Prestige and Dormitory toggles' goods and the decay as the row has them: z = [supply − mercs U + W − dM − pGoods − dGoods − the masters' toggle goods − mercs w + m w] / [N (U + w)], read at Lv 11 / 16 / 21 (principle 12, the rows thralls live on), the lowest, rounded down to the hundredth (D-1103 point 1337), so a thrall company comes out very slightly ahead. The Morale workers give a thrall z of a merc's share as Terror, the same fraction of its needs (principle 17, D-1103 point 1348). A thrall's dread goods are T less that share.
- Designer: "make entertainer provide BOTH MORALE AND TERROR" (D-1067); on the service, "a merc counts as (1), a thrall counts as (3/4). so say you have 2 mercs 2 thralls, then a 100 wp entertainer effect on a merc is: 1 / (2 + 2 * 3/4), while effect on thrall is (3/4) / (2 + 2 * 3/4), yea?"; then "so now say that this number "3/4" should instead be DERIVED from this mathing, not fixed. if the facts change (eg we change thrallmaster to support 3 instead of 4) this should be re-derived. ... make thralls very slightly better yea?" and "just make sure the mathing is correct, like taking care the torture chamber toggles etc" (D-1103 point 1269); on the leeway: "ok restore is to 0.75" (point 1337; the hundredth gives 0.78: Lv 21's parity 0.783 the lowest); on point 1348's rows, "Thrall is pegged to merc so nothing to discuss".
- **Reads:** every row; the morale and thralls blocks; `morale.thrallWeight` (the engine's weight, `base/wp.ts servicePoints`).
- **Check:** `R37` (U = the merc's Morale goods with the squad in + its staff service; 1 master : 4 thralls; z the lowest parity at Lv 11 / 16 / 21 rounded down to the hundredth, at or under each; the engine's `morale.thrallWeight` = z; a master handles 4 thralls in the engine with the Chamber's toggles on).
- **Status:** holds (D-1103 point 1337): parity 0.841 / 0.809 / 0.796 at Lv 11 / 16 / 21 (point 2874), so z = 0.79 at the hundredth: a dread item 0.246 WP at every tier (R38), `morale.terrorForLevel` Lv 21 139. On the leeway block a thrall company keeps 1.1-1.2 mercs of WP on Hard at Lv 11-21 (a merc company 0.6-1.0) and 5.3 at Lv 21 on Normal (a merc company 5.0).

**R38. The dread items use the mercs' rule, pegged:** one dread size at every tier, a thrall's Lv 21 dread goods over all 42 dread options (6 / 18 / 30 / 42 to T1-T4): 0.246 WP (2.5 Terror), 1.29 × a merc's item (D-1103 point 1348; the designer: "Thrall dread items at t3 lowe than t2 makes zero sense????? Isnt theyre pegged to mercs??", "Thrall is pegged to merc so nothing to discuss").
- Designer: "shouldnt the formula is exactly the asme with mercs???" (D-1069).
- **Reads:** the Lv 21 row (a thrall's dread goods there); the dread options.
- **Check:** `R38` (every Y_t is a thrall's Lv 21 dread goods over every dread option; the room check from T2; Terror's hull).
- **Status:** holds from T2: the room check reads from T2, the designer on T1's few thralls: "eh its fine, T1 usually thrall is very few / non existant" (D-1103 point 1276); late in T1 a thrall's 1.96 WP of dread goods (Lv 6) outgrow T1's six dread items (1.54 WP), accepted.

**R39. A thrall's Defiance = the row's Merc WP at its earned level; Control = 4 × its masters' WP at their Control building's Effectiveness,** a building like any other (the Torture Chamber, Pillory Hall, the Watchtower; D-1103 point 1788: the purchases count one of the three, the Lv 21 workers split the masters evenly over them).
- Designer: "yes defiance should read its earned level." (D-1063); "torture chamber toggle SHOULD BEHAVE EXACTLY LIKE OTHERS: ITS EFFECTIVENESS. at the GUIDE TABLE's standard level + effectiveness it should handle 4 thralls????" (D-1069).
- **Reads:** every row.
- **Check:** `R39` (the written Defiance = the Merc WP the written `contracts.effTarget` gives, read as the engine reads it, straight lines between its points; `captives.controlPerWp` 4).
- **Status:** flagged by `--check` at every level off the macro rows (Lv 2-5, 7-10, 12-15, 17-20): the Defiance written (1.52 at Lv 2 to 33.80 at Lv 20, the key table's Merc WP on the smooth curve) is not the Merc WP that `contracts.effTarget`'s points give read straight between them (1.53 to 33.91).

**R109. Moodlets are Morale outside the table:** a point is 1% of the Morale to reach the merc's level (`P.morale.forLevel`), rounded, at least 1 (D-1123), and Beside a rival is a fixed 1 Morale at every level (D-1103 point 516, `kinds.rival.morale`); they draw no WP, so production and consumption are untouched, and the thresholds stay the walkthrough's less the leeway (R34: a merc with no ties reaches every level, and with one rival along every level). In steady state a merc carries about +1 to +2½ points on average (With a friend +2 on a quest or at a building together, about 1 friend a merc at the page's 4-6 friendships in 10, along most weeks; Beside a rival a fixed −1 Morale, about 0.3 rivals a merc, so −0.3 Morale on average at every level; a couple's My love about +5 for the 2 in 10 coupled; Got married +20 over 24 weeks, about 250 point-weeks a wedding, and its mirror Divorced), so 1-2½% of the level's Morale, positive-leaning: inside the trait band (a trait point is 5% of the next level's Morale; the walkthrough shows the gloomy merc) and never counted. A heartbreak (−15, 12 weeks) holds a merc about a level while it lasts, as designed (D-1103 point 445).
- Designer: "the mood penatly should be slight btw so its not "annoying" to micromanage. the moodlet penalty is mostly just flavor." (D-1103 point 442); "Say at level 10 the morale is expected at 50. each "point" of morale penalty/bonus is a PERCENTAGE of this. so for example, 1 point is 0.01 * 50 = 0.5, rounded to 1. etc." (point 444); on the floor at T1: "5) its fine. if neede you can give 1-2 morale leeways to the leveling requirements." (point 504); "rival should cost fixed moral at 1 i think" (point 516).
- **Reads:** `P.morale.forLevel`; `P.moodlets.kinds.rival.morale`; the walkthrough's margins (R34).
- **Check:** none for the moodlets themselves (outside the table, like a room relic's Morale); the leeway is R34's.
- **Status:** holds (D-1132, D-1133). The "at least 1" floor stays (point 504): below Lv 8 a friend's +2 points is +1 Morale, 5-33% of a T1 level's Morale. The rival is a fixed 1 Morale (point 516), and the thresholds carry its 1 Morale of leeway at every level (R34), so a rival along holds no level-up at any level; a friend along still carries a gloomy merc, and a second Morale against it or a bigger moodlet still bites (a heartbreak, Raided). The friend's +2 points stay points (point 516 names the rival only): +2 Morale from Lv 15, +3 from Lv 19 and +4 at Lv 21, so at T3-T4 a friend along weighs 2-4 times a rival.

**R123. (To be dropped: the designer deleted D-1103 point 974, its source, and is "ok with dropping the increase consumption toggle for needs if the math already checks out", point 1348; the engine keeps them until that is approved.) A need's (and a dread's) goods are raised a tier later: to level 2 at T3, to level 3 at T4; level 4 is a T5 upgrade, outside the table.** The Second and Fine servings (`special:portions2`, `3`) of every need building and of the dread buildings (Thrall Mess, Discipline Yard, Captive Yard) open a tier after their level; the Lavish servings (level 4) sit in the building's T5 slot (priced at T4.5 like the T5 upgrade, behind the building's own T5 blueprint, which no faction gives a need building yet, FT-072; D-1103 point 981), like the T5 upgrade (R108) no purchase of the table. At tier t a merc's lower goods draw at most level t − 1 and the tier's own items level t. **A serving adds the item's own size again** (D-1103 point 1348: level 2 draws twice its size, level 3 three times), at 10 Morale a WP like every item, so a raise is the player's way to more Morale and outside the options the completeness counts. **The item sizes do not move** (Claude's reading of the designer's "readjust", D-1103 point 977, settled: section 6 point 47; R30 and R31 never read the raise): the walkthrough's items on follow R36's curve with no raise, so the Morale share of every row, the points and the thresholds stay; the worker places spread the goods by that mix (R10). A raise is the player's choice, not the walkthrough's plan. The dread items' full set follows the same rule (R38's room).
- Designer (point 981): "i like the previous compromise of upgrade that allows consumption of goods to be increased to be unlockable only on tier T(X+1). so previously i said that the T4 is unlockable at T4 too right with blueprint? ditch that idea, make it a T5 unlockable (for when we do T5 later, which is a todo for release or after)".
- **Reads:** the engine's tree (the servings' node tiers); the Morale block.
- **Check:** `R123` (the Second and Fine servings sit at T3 and T4, as the engine's tree reads them; the Lavish servings in the T5 slot (T4.5) and among no purchases).
- **Status:** holds (D-1103 points 977, 981), until the designer approves dropping the servings (point 1348).

**R124. The designer's law: the Morale WP a merc needs is each row's, whatever the goods and their units.** The item sizes come from the rows alone (R30, R31) and every need and dread item draws its size in WP whatever its good's unit (the units it draws × the unit = its size), so no recipe, unit or yield moves the Morale share of a row.
- Designer: "the LAW part is that (1) morale should still take the same amt of WP to fulfill, (2) we want roughly even workers at the production buildings at T4" (D-1103 point 980).
- **Reads:** `morale.levelWp`, `morale.dreadLevelWp`; the goods block.
- **Check:** `R124` (a need good's unit is its tier's item size, R79; the item sizes come from the rows and the completeness alone, R31, D-1103 point 1348; every item's good × the units it draws = its size; a row's Morale WP moves only by the Dormitory toggles' share).
- **Status:** holds (D-1103 points 980, 983, 1348): `morale.levelWp` 0.19 at every tier, and the Morale WP a merc the row's at every row (Lv 21 19.67): point 982's Dormitory toggles are Quarters need items (point 983), so no row's Morale moves.

**R125. The designer's law: the production buildings need roughly even workers at T4.** At the Lv 21 row, with every toggle on (the production buildings' own and those of the Prestige buildings a merc company staffs, R10's places), each production building's places sit inside `LAW2_BAND`: 0.6-1.45 workers, the Tailor 1.6-2.4 (two, point 976), the Scriptorium 0.35-1.45 (its 0.4 accepted, point 977). The band is Claude's (section 6).
- Designer: (point 980, R124's words) "(2) we want roughly even workers at the production buildings at T4".
- **Reads:** R10's places at Lv 21; `LAW2_BAND`.
- **Check:** `R125` (every production building inside its band).
- **Status:** holds (no `R125` flag): every production building sits inside its band at Lv 21, with jewelry made at the Atelier (D-1103 point 982: the designer's "you can move jewelry to atelier if it makes the WP more balanced") and the production buildings' own toggles in; 17 places in all (R10). The Dormitory's T2-T4 extras are need items (point 983: Quarters' velvet drapes, point 1458, and armour stands; candles are Medicine's, point 1349), so their goods sit in the Morale goods, not a toggle draw.

### 3.5 Prestige

**R40. The Prestige a purchase holds = the tier peaks' Prestige ÷ the purchases bought in the tier.**
- Designer: "for determining prestige cost, yea use the level 6, 11, 16, and 21 prestiges." / "and divide into the buildings etc." (2026-11-18).
- Designer: "the rule is we use 1, 6, 11, 16, 21 to guide first, THEN smooth it over all the other levels. this is because theyre the "jump" levels" (D-1100 point 16).
- **Reads:** Lv 6 / 11 / 16 / 21, smoothed over the levels between.
- **Check:** `R40`: a tier's hold = the Prestige held at its peak's end, less what the lower tiers' purchases hold, over the holding purchases it buys; a tier never holds less than the one below; on the walkthrough a holding purchase is bought once the Prestige held covers it (the engine's gate), in use never over held, and at each peak at most one purchase still waits.
- **Status:** holds. The holds are 3 / 10 / 26 / 49 Prestige by tier (raw 3.95 / 10.24 / 26.83 / 49.55; 3 / 9 / 22 / 45 until the Prestige staff went to 7 / 10, D-1103 point 2874; T1's was 2, raw 2.76, until no build held Prestige, D-1103 points 2793 and 2839: the 15 production builds, all T1, left 34 T1 upgrades to share the same held; T2's was 6 for a few hours, D-1103 point 2763: since the worker cap the paper counted the 64 worker places of the gatherers and workshops as holding purchases, which they are not; they were 2 / 10 / 25 / 45 with the Gate at 230; before it 2 / 8 / 21 / 44, raw 2.76 / 8.63 / 21.42 / 44.78, the held at the end of each peak over its holding purchases bought, rounded down; T1 at least 2, D-1103 point 1310). Only a gatherer's or a workshop's upgrades hold Prestige, never a build (D-1103 points 1635 and 2793, the designer: "only production should cost prestige."), so fewer share the same held (they were 2 / 6 / 19 / 45 while research and the quest and trade buildings held too). The paper's opening walkthrough gates a holding purchase on its own hold. The Prestige staff sit on the smooth curve between the macro rows (R11). It reads the held at the end of each peak level (the next row's start), Claude's choice (D-1102 point 12, the designer: "up to u"): a tier's purchases are bought through its peak, so the held at its end covers them.

**R130. The Gate's Prestige is free and counted in** (D-1103 point 1826): the fort's gate, a Prestige building nobody works, gives a fixed Prestige by its tier, 10 / 20 / 30 / 40 in all (D-1103 point 2738, the designer: "the gate prestige bonus is too OP. should be reduce to 10 20 30 40."; was 10 / 20 / 70 / 230), and nothing else. Its step to tier k is the last buy of tier k and pays that tier's materials (T2 bricks and iron, T3 steel and glassware, T4 machinery and hardwood) at the half's price. The held on the table = the Prestige staff's + the Gate's (the step to tier k from tier k + 1's first row, T4's at Lv 21), and everything read off the held counts it: the ladder's rungs, the box rungs, the raids' start, the purchases' holds. So it makes nobody climb faster.
- Designer: "it should work as a worker-less prestige building: each upgrade gives a fixed amount of prestige, nothing else. So that initially you dont start with negative prestige. the extra free prestige given from this should be subtracted from the math" / "gate size: sounds correct." (2026-12-20).
- **Reads:** `GATE_PRESTIGE`; `pr.gate`, `pr.held`.
- **Exception (so the opening is never short):** T1's hold (R40) reads the staff's held alone and is 3, so the first 10 are a cushion of three T1 upgrades.
- **Check:** `R40`, `R41`, `R77` on the held with the Gate in it.
- **Status:** holds: the first rungs are 10 dearer (◆22, 25, 28), the holds 3 / 10 / 26 / 49 (3 / 9 / 22 / 45 until D-1103 point 2874; 2 / 10 / 25 / 45 with the Gate at 230 and builds holding too). The Prestige staff and 1 WP = 10 Prestige do not move.

**R41. The Prestige ladder is an outside bonus:** its prizes sit outside the progress and the quest budget; a rung lands about every 3 weeks at every level; the manpower the rungs give is the row's manpower at the level reached. **A rung's price is the Prestige held the week it falls due** (the rows' held, linear in weeks between the levels' reach; the Prestige staff smoothed, R11), so prices and pacing are both even. **The limit follows the held (D-1076):** a rung's manpower counts only while the Prestige held, read with everyone home, reaches it; its prize stays paid. On the table the held never falls (the Prestige staff smoothed, R11), so the limit at a level's reach is the rungs paid by then.
- Designer: "nah prestige ladder shouldb e outside bonus. just scale it so the player keeps getting rewarded every few weeks." (2026-11-18); "manpower limit falls when prestige falls: should be yes." (D-1076, D-1103 point 609; held with everyone home, Claude's option 1); "the 20 -> 50 prestige gap is very noticable in the ladder, why?" / "there are some really weird ones too like 19 20 23 50 51???" (D-1101 point 1); "option 1 is fine." (D-1101 point 5).
- **Reads:** the rows' Prestige held and manpower; `RUNG_WEEKS`.
- **Check:** `R41` (a level without its row's manpower when reached; a rung not above the one before, a +1 twin; a rung paying under RUNG_WEEKS − 1 or over RUNG_WEEKS + 1 weeks after the one before; D-1076: a row's Prestige held under the row before's, which would drop the limit).
- **Status:** holds: 154 rungs, one every 3 weeks (rung 153 at week 462; Lv 21 is reached at week 459.4); the prices 15, 25, 32, 36, 40, 44 ... 63 (rung 9), 96 (14), 141 (19), 280 (29), 506 (39), 910 (59), 1,610 (79), 2,455 (99), 4,748 (153). Every rung adds at most 1 manpower (D-1103 point 1052: "all should give +1, if it used to give +2, just space it out instead"; `spaceManpower`): rungs 0-4 add 1 each, so the limit is 10 at rung 4 (◆40, week 15), then the row, 38 at the end (R77). In play the Prestige held jumps when a Prestige staff is added (whole mercs), so a player may pass two rungs in a week there.

### 3.6 Quests and progress

**R42. The quest budget = (mercs × the merc WP at the threat's level + the balanced pack's items ÷ the Arsenal's Effectiveness) × the difficulty's multiplier;** the merc WP's Effectiveness is the row's target, x the War Room's own over the row's tier steps (D-1103 point 1014: `rowPay`; the War Room has no toggles, so on schedule it pays the row's). The balanced pack is one item a merc of the difficulty's squad of 3 (R9): medium three T1, hard two T1 + one T3, nightmare one T1/T2 + one T3 + one T4; easy carries none. The last column is the share of the difficulty's quests winnable with the balanced pack: that share is won for sure, the rest cannot be won; no in-fight luck is budgeted. The multipliers are D-1169's: the designer's 1.75 / 2 / 2.25 / 2.5 × about 1.22, the reward check booked at its 30% pass (`REWARD_CHECK_PASS` 0.3). The one quest table:

| Quest | Multiplier | Balanced pack | Quests winnable with it |
|---|---|---|---|
| Easy | 2.15× | none | ~95% |
| Medium | 2.45× | three T1 (one a merc) | ~80% |
| Hard | 2.75× | two T1 + one T3 | ~70% |
| Nightmare | 3.05× | one T1/T2 + one T3 + one T4 | ~60% (80-90% matched and fully packed) |

- Designer: "shouldnt the item share be part of the calc? for example, say on medium 6. it has a battle item costing 1/4 of the merc wp right? so the calc should be: (2 x 7.2 + 1/4 * 7.2) x 2.5?" / "ok still too high. how about 1.75, 2x, 2.25, and 2.5x?" / "nvm two T1 and one T3 is the way" / "nightmare odds should be fixed is all" (2026-11-18); "war room effectiveness should be change to nicrease the reward budget instead" (D-1019); "pls rebalance the core balancing table so that quests on MEDIUM difficulty is balanced assuming all mercs there are given an item, for hard, two mercs with T1 item and one with T3, for nightmare, one T1, one T3, and one T4." (D-1104); "medium pack agnet: make hard/nightmare not possible to do with two mercs." / "> paper prices easy at 3 mercs from lv 12 -- fix this" / "easy always 2" / "ok i think you should REMOVE the "upgrade" that unlocks merc third slot. instead, merc third slot is ALWAYS NECESSARY for medium/hard/nightmare quests." / "so third slot is "unlocked" when you pick a medium+ quest" / "anyways just do that." (D-1105); "the "80% odd" is incorrect. it means that 80% of that quests have 100% chance, the other 20% has 0% chance is what it meant. pls fix whatever gave you that wrong impression. so luck thing should not be budgeted." (2026-11-22).
- **Reads:** the threat's row and the difficulty's squad (R9); `QUEST`; the quests block.
- **Check:** `R42` (each difficulty's budget at Lv 3 / 9 / 14 / 19 by the formula, its squad R9's, the pack computed apart; the multipliers and packs are the table's; a packed difficulty's pack is one item a merc of its squad at every level it can be packed).
- **Status:** holds (D-1105): medium at its squad of 3 with three T1 everywhere: its budget at Lv 6 36.9 WP (369 gold), at Lv 11 84.5 (845); its expected surplus 10.5 / 24.1 WP. Easy at 2 from Lv 12: its whole reward at Lv 16 786 gold (2 × 18.27 × 2.15), Lv 21 1,656. Medium's pack is one item a merc (`QUEST.medium.pack` [1, 1, 1]). Hard and nightmare by the same formula (the quests block).

**R43. A battle item's budget is ⅓ / ⅓ / 1.3 / 4.2 of a merc's WP by tier, its value read at the tier's middle row;** the T3 and T4 shares are the designer's 1× and 3× raised for the Arsenal's discount.
- Designer: "let's make T1 and T2 share at 1/3 of a merc Wp, T3 at 1x merc WP, and T4 and 3x merc WP." / "if it makes quest reward too low you can increase the T3/T4 WP cost multiplier" (2026-11-18).
- **Reads:** Lv 3 / 9 / 14 / 19 (`ITEM_WP`); the items block.
- **Check:** `R43`.
- **Status:** holds.

**R44. One quest a week, the best expected surplus the company can pack for:** easy through T1, medium from T2 (Lv 7), hard from T3, nightmare from T4.
- Designer: "medium is not doable at those levels anyways isnt it?" / "(1) easy through T1." (D-1100 point 26: the T1 walkthrough buys no battle item); the rest Claude's close of the time design (2026-11-18), the walkthrough's plan (`WALK_MEDIUM` 7, D-1055, D-1100 point 26).
- **Reads:** every row's "Weekly quest".
- **Check:** `R44` (the weekly quest is the best expected surplus of the difficulties the company can pack for, and never one the board does not deal yet: the engine's unlock, its War Room upgrade's tier).
- **Status:** holds (E-0383, D-1100 point 26: `WALK_MEDIUM` 7). The War Room's Medium quests upgrade is tier 2, so the board deals medium from T2 as the table plays it. D-1105: medium at its squad of 3 (expected surplus 12.6 WP at Lv 7) is the best from Lv 7, over easy at 2.

**R45. A quest's surplus is its whole expected pay over its 1x part (the squad's WP and its pack: budget ÷ multiplier), in whatever form it is paid.**
- Designer: "quest surplus is quest surplus isnt it, the drops doesnt matter???" (D-1058); "gold and quests are mainly for PROGRESS." (D-1100 point 10). "Over its 1x part" is D-1058's derivation.
- **Reads:** every row's "Quest surplus expected".
- **Check:** `R45`: the surplus against quantities computed apart from `quest()`: the 1x part from the squad, the card's level and the pack (R42's formula), the gold's keep from the engine's fights, the drops' keep from the board's placing; the expected surplus never over a win's.
- **Status:** holds: 2.75 / 17.64 / 46.37 / 165.36 WP at Lv 3 / 9 / 14 / 19 (easy through T1, then medium, hard and nightmare).

**R46. Side incomes are pegged at ½ the quest surplus and never exceed it.**
- Designer: "for now peg side income to be half or a third of quest surplus." / "side income should NEVER exceed quest surplus." / "the share can fluctuate a bit" (2026-11-18).
- **Reads:** every row from the Contracts Office's purchase (Lv 2, `WALK_OFFICE`).
- **Check:** `R46` (side = ½ the surplus from `WALK_OFFICE`, never over it).
- **Status:** holds: 1.4 / 8.8 / 23.2 / 82.7 WP at Lv 3 / 9 / 14 / 19.

**R47. Progress = the quest's surplus + the side incomes; gold and quests are for progress.** Goods a pull deals past the purchases' goods part are no progress: goods cannot be sold, and a looted good frees producer work (D-1100 point 11), the Morale budget's. The table converts no gold into Morale; the Market at its markup is a gap filler.
- Designer: "WP pays for progress from quest surplus and other "side incomes", e.g., request boards, relic requests." (2026-11-18); "(1) why does gold become morale? but yes generally through market with markup, but i thought the main way isnt by converting gold." (D-1100 point 10).
- **Reads:** every row's "Progress WP a week".
- **Check:** `R47` (with R49): each tier's walkthrough affords the purchases the time block counts: the gold in pays their gold part and, past the pull's goods, their goods part at the stall; at each tier's last level at most one purchase waits on gold (T4's, the cap's: shrinking over Lv 20 and paid at Lv 21, R50); progress = the spendable surplus + things in kind.
- **Status:** flagged by `--check`: T2 leaves 2.96 purchases waiting on gold at Lv 11 (the walkthrough cannot afford the tier's price; its TX.5 weeks' purchases cost 7,991 gold against 7,733), and the T1 walkthrough ends at −332 gold (it still runs on the engine's one T1 item a need, R24). The progress: 3.7 / 22.8 / 56.4 / 226.5 WP at Lv 3 / 9 / 14 / 19. The T2-T4 walkthroughs pay the stall's markup on the purchases' goods part, as the T1 ledger does; T3 and T4 buy their bought purchases by their peak, and T4's rate finds nothing to buy for 29 purchases (41.0 weeks of the grind, R50), its gold going to the gold levels. The table never buys goods with the squad's gold (D-1100 point 23). The walkthroughs buy the purchases' materials at the stall from a tier's first level, though bricks and furniture wait on "Stall: Materials, T2", rugs on "Cloth and Remedies, T2" and velvet, steel and glassware on their T3 upgrades: those upgrades are counted purchases of their tier (R51), bought with the tier's first buys (Claude's reading). The pull's goods pay the goods part first in WP whatever good they are (R80's freed producer work), and the stall buys the rest: 8.0 / 10.2 WP a week of a goods part of 15.1 / 53.4 at Lv 14 / 19 (section 6 point 26).

**R48. Progress grows; its share of the company's week may dip inside a tier.** The table's progress is one quest a week and the side incomes pegged to it; in play the Contracts Office, relic forging and captive selling are progress too, so the company has more progress "slots" than the table's one quest, and the in-tier dip is fine.
- Designer: "the progress WP should get increasingly higher, and the percentage should not drop, ideally should remain roughly the same" (2026-11-18); "(1) its fine. in practice you get more "slots", since contract office, relic forging, and captive selling is progress too. do write there." (D-1100 point 22).
- **Reads:** every row's "Progress WP a week" and "Progress / company WP".
- **Check:** `R35` (the progress never falls); the share is shown in the Core Balancing Table, not an indicator.
- **Status:** holds (D-1100 point 22): the share is 33% at Lv 2 to 20% at Lv 6, 36% → 22% over T2, 26% → 17% over T3, 30% → 23% over T4.

**R49. Purchases a week are 2 in every tier (D-1103 point 1463: "pls set it to just 2 everywhere"; point 979's 2 / 2 / 1.5 / 1 before); a purchase's total price (gold + goods) = the progress a week ÷ purchases a week at its half-tier's middle week (R122; a worker slot at its tier's middle row); a tier step's the same at its tier's peak row (Lv 6 / 11 / 16; tier nodes run to T4, the postgame T5 upgrade is a T4.5 special at `cost.half`).** The goods are inside the price (a third, Claude's). A T4 upgrade is charged 40% of its gold part, the rest is the gold levels' (R20). The designer on the step: "in general, the T1->T2, T2->T3 etc upgrade that gives 10% ef should be priced between the two tier prices" and "it should be the final upgrade purchased for that" (D-1103 point 620): 3.4 / 15.6 / 49.7 WP at Lv 6 / 11 / 16 (`base.cost.tierStep` [1.1, 23] / [5.2, 104] / [16.6, 331]: WP of materials, gold). The T1 steps are 47 of T1's 123 purchases (`D.stepT1`); the stall mix and the opening simulation pay them at their price and materials.
- Designer: "pls fix T2, T3, and T4 so ithe bought per week is roughlY: T1 is perfect at 2. T2 should be increased to 2 (its a bit too slow). T3 increased to 1.5, T4 to 1. so weeks in tier goal is roguhly, 50, then 60, then 100, then 300-400 (this is the "endgame")" (D-1103 point 979); "so you SHOULD NOT decide number of weeks, insetad you should DECIDE the "number of purchases per week" in that table." / "(for the upgrade cost, rmb the price should INCLUDe material cost. for example, 33 gold can be 20 gold + 1 wood)" (2026-11-18).
- **Reads:** Lv 3 / 9 / 14 / 19; the prices block.
- **Check:** `R49` (`PURCHASES`; each tier's goods part + gold part = its price); `R122` the same by half.
- **Status:** holds: a tier's purchase 1.8 / 11.4 / 37.6 / 226.5 WP, 18 / 114 / 376 / 2,265 gold; the tier steps 3.4 / 15.6 / 49.7 WP. The goods part (a third) is paid in its line's materials by half-tier, an even split (D-1136, D-1165: R122's table; the prices block). The stall's markup on them is each material's own tier's (base/tree.ts stallGold).

**R122. Upgrades by half-tier: every upgrade is T1, T1.5, T2, T2.5, T3, T3.5, T4 or T4.5. TX opens a tier's content and pays the tier before's goods; TX.5 improves it and may pay its own tier's; each half is priced at its middle row** (D-1165). By kind (`base/tree.ts` `nodeHalf`, one function for the engine, both UIs' cost text and the paper): TX is a building's build (at the tier it opens), every yield, the Dormitory's rooms and the Prison's cells, the War Room's Medium / Hard / Nightmare quests and every upgrade of a gold building (the Contracts Office, the Broker's Hall, the Market, the Captive Market) but its tier steps; TX.5 is everything else (Effectiveness and its toggles, relic slots, notices and targeting, the Super lean, the Arsenal's battle items, the Forge's benches, the Warehouse's upgrades, Fine and Lavish supplies, need items, servings and places, every other upgrade of a non-production building, the T5 upgrade at T4.5). The step that buys tier k is T(k−1).5, the last of its tier. A worker slot keeps its own price ladder (D-1066) and pays its tier's TX row (Claude's: the tier before's goods). A node is clamped to its building's opening tier's TX (the Broker's Hall's tier-1 Medium Requests is T2; a T2 building's step to T2 is T2, bought with its build: D-1103 point 669). **A half lasts as long as its purchases take** (D-1103 point 669): in a tier of W weeks, TX takes W × tx ÷ (tx + tx5), tx and tx5 its halves' bought purchases (`BOUGHT` of each count) over their tree rates; TX ends at that week, a fractional level by the paper's cumulative weeks (Lv L begins at its reach). A level split by the boundary buys TX purchases in its TX weeks and the TX ones left, then TX.5's, in its TX.5 weeks. A half's price is the key table's at its middle week, read at a row coordinate where row L stands at the middle of its level's weeks, linear between rows (the paper's `lerp`; two even levels 10-11 have their middle at 10.5), split into goods and gold as a tier's price is (R49). The boundary is circular (the prices move the rates, the rates the boundary), so the previous pass's boundary prices each pass of the derivation's fixed point; it is derived, never a tunable. The materials by half and line (`DEFAULT.materialLines.halves`, every one required, an even split; a toggle's or need good's upgrade pays its own good for half of it, D-1103 point 2163, the WP the same, that good opened at its half or before):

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

- Designer: "i think you need to classify ALL the upgrades to: T1, T1.5, T2, T2.5, T3, T3.5, T4, and T4.5. the "1.5" means its intended to be purchased closer to after you are settled at that tier. the T2 means its purchase at initial T2. For example, T1 should only require wood. T1.5 can require wood, clay, stone, or hides. T2 requires planks. T2.5 requires bricks too. in General TX should only require T(X-1) goods, while TX.5 can require Tx. what do you think" (D-1103 point 661); "The GOLD value should also be adjusted. ... now you should classify to T1, T1.5, ..., and propose in the core balancing table where is the T1, T1.5, etc." (point 662); "ok the above is fine. go ahead" (point 668); on the boundary by purchase length and the clamp reading: "yup" (point 669).
- **Reads:** the rows at each half's middle week (row 4.02 / 5.76 / 7.36 / 9.86 / 12.17 / 14.67 / 17.35 / 19.68); the weeks a level (R50) and each half's tree rate; the prices and time blocks; each half's purchases (the paper counts the engine's `nodeHalf`).
- **Check:** `R122` (each tier's boundary where its TX purchases run out; the boundary the prices read is the one the purchases give, to 1% of the tier's weeks; each half's price its middle week's row; its goods part + gold part = its price; each tier's purchases its two halves'); the engine's `test/half-tiers.test.ts` (the classification, every node's price and materials by its half, and the loop-free invariant: every material a purchase at half h pays, and every good feeding its recipe, is unlocked before h, read from the ledger's recipes).
- **Status:** built (D-1165, point 669). The boundary: T1 at week 28.8 (Lv 5.53, 58% of its 49.9 weeks), T2 at week 75.2 (Lv 8.73, 35% of 73.4), T3 at week 158.3 (Lv 13.34, 27% of 131.0), T4 at week 324.4 (Lv 18.71, 34% of 205.2). Prices (WP / gold; goods WP + gold): T1 2.3 / 23 (0.8 + 15), T1.5 3.3 / 33 (1.1 + 22), T2 9.1 / 91 (3 + 61), T2.5 13.1 / 131 (4.4 + 87), T3 31.6 / 316 (10.5 + 211), T3.5 41.3 / 413 (13.8 + 275), T4 176.6 / 1,766 (58.9 + 1,177), T4.5 250.1 / 2,501 (83.4 + 1,667) (`base.cost.half`); the slots and the steps keep their own prices (R49). Purchases on paper by half: 71 / 52 / 58 / 110 / 53 / 145 / 49 / 96 (634 in all). The gold left at the boundary 0 / 59 / 12,666 (T2 / T3 / T4), the TX.5 weeks' purchases 7,991 / 31,900 / 128,026 gold against 7,733 / 32,404 / 169,271, the peak's gold 0 / 504 / 41,246: T2 ends 258 gold short with 3.0 purchases unbought (`--check` R47), T3 and T4 buy theirs; a level waits on gold for at most 8.9 purchases (Lv 9). T4's weeks hold the grind (Lv 20 twice, R50), so its rate finds nothing to buy for 29 purchases (41.0 weeks), and its gold goes to the gold levels.

**R50. Weeks a level are derived from the purchases a level opens, never set, except Lv 1-3 (R28, D-1079 point 1); game length is not a target; the soft cap is 20 and Lv 21 is a grind** (twice Lv 20's weeks, Claude's).
- Designer: "game length is fine", "longer better as long as progress i amde", "length of game ISNT a target." / "level soft cap should remain 20. 21 is achievable with grind" (D-1032).
- **Reads:** the time block.
- **Check:** `R50` (Lv 20 is `GRIND` × its pace, Lv 21 has no end; `SOFT_CAP` 20).
- **Status:** holds: T1 49.9 weeks (Lv 1-3 the designer's 1 / 2 / 4, Lv 4-6 14.3 each; 123 purchases), T2 73.4 (14.7 a level; 168 purchases), T3 131.0 (26.2; 198), T4 205.2 to Lv 21's reach (41.0 a level, Lv 20 82.1; 145); Lv 20 at about week 377, Lv 21 at week 459. The designer takes the derived weeks for the goal of 50 / 60 / 100 / 300-400 (D-1103 point 979): "49 75 133 207 is fine" (section 6 point 43). Game length is not a target (D-1032).

**R51. Every purchase counts, goods unlocks included;** a thing in kind (a ticket, an item) is a purchase paid in kind, so the tree's purchases a week are `PURCHASES` less its worth ÷ the price (D-1058). The T5 upgrade is no purchase of the table (R108).
- Designer: "eh the goods should be one time purchases right?" (D-1032).
- **Reads:** the time block.
- **Check:** `R51`.
- **Status:** holds.

**R52. An unlock opens, and is priced, at the level the table says it is first bought.**
- Designer: "do put the research options / upgrade locations / pricing apprporpiately with the table." (2026-11-18).
- **Reads:** each purchase's tier.
- **Check:** `R52` (no purchase counted before its building's tier).
- **Status:** holds.

**R53. The War Room's Effectiveness raises the quest budget; the Contracts Office's raises the side incomes** (each pays at the row's Effectiveness target × (1 + the building's E) ÷ (1 + the row's tier steps, `STEPS`): D-1103 point 1014, `rowPay`; neither has workers or toggles, so its E is its tier steps and T5, and on schedule it pays the table's; the Broker's Hall's raises its Handlers' training, R54); its prices come from the peg. There are no quest stars.
- Designer: "same with contract office, effectiveness should incraese reward budget too." / "i think we can retier starred quests?" (D-1019); "this "peg" number ... should be how you derive what is the multiplier for good request prices, mercenary borrowing prices, etc." (2026-11-18).
- **Reads:** Lv 3 / 9 / 14 / 19; the office block.
- **Check:** `R53` (an offer's S = the side incomes / the tier's offers).
- **Status:** holds: T2's side incomes 8.8 WP a week over its 2 offers (one written in `contracts.byTier`, the other point 1164's Second Offer upgrade), S 4.4 an offer (T3 11.6, T4 41.3; the office block). The office has no toggles (D-1103 point 1014), so it has no toggle work to price.

**R54. The Broker's Hall (FT-109): a captive's price is its star's, its training the price / 10 in WP; a side quest pays the price x 1.1 (x 1.2 harder) + the Contracts Office's S, and the Hall's team earns less than a quest after its losses** (D-1103 points 1680, 1684; the old request budget, D-1263 / D-1264, and D-1173's route went).
- Designer: "i suggest: 2* 20, 2.5* 50, 3* 100, 3.5* 400" (point 1680), then, with the toggles making the Hall the faster: "5 15 50 120 300 750 2000 5000 15000 is my suggestion" (point 1830); "a SLIGHT multipler plus bonus. e.g., 1.1x ultiplier, or 1.2x for harder ones" / "trainer earning less is intentional ... trainingi has NO RISK so the multiplier must be less than quests" (point 1684).
- **Reads:** the loot block's Broker's Hall table (derive.mjs `lo.hall`: one Captive Market merc's weekly captive, the best of its rolls at the row's work less the toggles' share (the Market has none, point 1069), trained by one Handler with its toggles on at twice their net, its goods paid out of the price; the team's merc-week against an ordinary job's).
- **Its toggles** (D-1103 point 1823): T2 Shackles (chains), T3 Punishment Cages (cages), T4 Opium Haze (opium), at R18's net 25 / 35 / 45%. The paper always trained at the row's whole Effectiveness, the toggles' share in; the game's Hall had none, so a captive took 2.1 / 2.1 / 1.8 Handler weeks at Lv 11 / 16 / 21 against the paper's 1.7 / 1.4 / 1.1. With them on it takes 1.5 / 1.1 / 0.8, and a Handler's goods cost 1.5 / 6.0 / 14.9 WP a week; the weeks saved and the goods cancel, so no price, training cost or side quest moves and the team's shares stay.
- **Check:** `R54` (the designer's prices and multipliers; the team under a quest even with a side quest every week).
- **Status:** holds (point 1830): one Handler trains the Market's weekly captive in 2.7 / 1.7 / 1.2 weeks at Lv 11 / 16 / 21 (the old prices with the toggles: 1.3 / 0.8 / 0.6, as the Market kept no pace with the Hall's toggles; the paper had read the Market at the toggled row, so it missed this); a harder side quest every week 0.94 / 0.98 / 1.23 of a job against a quest's 1.96 / 1.92 / 2.13.

**R55. Wages stay out of the table and small in the engine** (10% of progress at the T2 middle, Claude's).
- Designer: "wages and decay are also minor can ignore i think" (2026-11-18; decay is in the table, R5).
- **Reads:** Lv 9 (`WAGE_SHARE`).
- **Check:** `R55`.
- **Status:** holds: 0.30 gold a point of base work (10% of Lv 9's progress, 22.8 WP, over its 15.3 manpower at base WP 5); the engine's whole-gold wage is 0 at Lv 2 (round(0.30 × 1.5)) and reaches 1 gold a merc a week at Lv 3 (round(0.30 × 2)); the starting gold is R24's (110 on the paper).

### 3.7 Loot and rewards

**R56. Every reward pays its difficulty's share of its budget in gold, flat: easy 70%, medium 60%, hard 50%, nightmare 40%; the loot engine spends all the rest. In the pull, Gold is a rarity tier of its own below Common: each draw is Gold with its source difficulty's chance, easy 50%, medium 40%, hard 25%, nightmare 10%,** and a Gold draw pays the budget left in gold and ends the pull. A Supply reads easy's chance, a Broker request its difficulty's, a quest's or a request's box contents its source's; the Prestige ladder's boxes have no Gold tier (no source; Claude's).
- Designer: "the quest reward (and likely every other reward, eg reqeuest reward) should all be: "70% is gold, then 30% is GIVEN to the loot engine" for easy, 60 50 40 for other difficulties" / "loot engine is correct that it should put ALL of its budget to use. the FAULT is in the quest" (D-1100 point 1); "i think GOLD should be a TIER of its own under common, its GOLD. then factor in the GOLD PROBABILITY so everything should feel the same" / "so lootbox contains nothing but gold has no rarity but the "gold" rarity with fixed percentage or something" / "make it: 50%, 40%, 25%, 10% i think." (D-1100 point 28).
- **Reads:** every quest and request (`COIN_SHARE`, `P.loot.questGold`, `P.loot.goldChance`).
- **Check:** `R56` (`questGold` = `COIN_SHARE` = 70 / 60 / 50 / 40%; `goldChance` = 50 / 40 / 25 / 10%).
- **Status:** holds (E-0383, D-1100 point 28 built in the engine, `loot/index.ts`, and the paper, `loot.mjs`): the weekly quest's gold share of its reward's value (the loot block's coin share) is 87% easy at Lv 3, 80% medium at Lv 9, 68% hard at Lv 14, 56% nightmare at Lv 19.

**R57. At most two non-gold draws a pull.**
- Designer: "also i think loot engine right now can roll up to 3 non gold reward. make it two at most instead of three." (D-1100 point 2).
- **Reads:** the pull (`P.loot.draws`).
- **Check:** `R57`.
- **Status:** holds (the second non-gold draw ends the pull, the rest in gold; a Gold draw ends it too, R56).

**R58. Each difficulty's rarity odds are the designer's table, in %, Common / Uncommon / Rare / Epic / Legendary / Mythic:** easy 90 / 10 (no Rare); medium 39.5 / 39.5 / 10 / 1; hard 30 / 30 / 30 / 9 / 1; nightmare 25 / 25 / 25 / 20 / 4.9 / 0.1 (D-1103 point 1114; easy D-1100 point 3).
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
- **Status:** holds: easy's things in kind are 0.4 / 0.7 / 0.6% of its pay at Lv 1 / 3 / 6.

**R61. A lootbox is at most about 10% of rewards, its contents draw at the source's odds, and a box is never forced:** a quest's or a request's box draws at its source's odds and Gold chance (an easy box stays Common or Uncommon); a ladder box, with no source difficulty, at the base odds (R59). A rarity whose only fitting thing is a lootbox rolls down a tier like one where nothing fits, and below Common it lands on Gold (the rest in gold), so a box is never the only choice. The box row's weight is fitted on paper so no difficulty deals a box in more than 10% of its quests at any level the table plays it.
- Designer: "(5) yes thats too much boxes??? boxs should appear as reward like 10% of the time or less." (D-1100 point 14); "i keep getting RARE lootboxes from easy. change easy so it can no longer drop rate, and just max at uncommon" (D-1100); "i think GOLD should be a TIER of its own under common, its GOLD. then factor in the GOLD PROBABILITY so everything should feel the same" / "so lootbox contains nothing but gold has no rarity but the "gold" rarity with fixed percentage or something" / "make it: 50%, 40%, 25%, 10% i think." (D-1100 point 28) (the roll-down past a box-only rarity to Gold is Claude's, shown in the Quest Reward Simulator).
- **Reads:** every difficulty at every level the table plays it, and the Supplies; the loot block's "Lootboxes a week".
- **Check:** `R61`: no difficulty, at any level the table plays it, and no Supply deals a box in more than `BOX_SHARE` of its pulls; no forced box ever (only a box fits the rarity drawn).
- **Status:** holds on paper: the box row's fitted weight 1.2 brings the binding case, easy at Lv 1, to 10%; no forced box; loot deals 48.5 boxes a game (the loot block). The engine still runs 1.16 (`--check` R63).

**R62. A thing's price from the budget, per gold of its value:** goods 0.8, recruit, captive and relic tickets 1.0 (D-1178), Skill XP and every item 1.0, a lootbox 0.9; gold is no row (R56).
- Designer: "recruit and captiev tickets should be 1.0 multiplier with the new system, theyre very cheap. material ticket should be 1.0. skill xp should be 1.0 all the items should be 1.0. lootbox should be 0.9." (D-1098 point 36); "i think GOLD should be a TIER of its own under common" (D-1100 point 28).
- **Reads:** the loot table's rows.
- **Check:** `R62` (each row's price; no gold row).
- **Status:** holds: no gold row (E-0383).

**R63. The ticket rows' weights are fitted so loot deals the counts a game the rows need:** recruits = the manpower the rows add (the Lv 21 row's 39 less the 3 starters) × `RECRUIT_FACTOR` (2.5, D-1169) less the ladder's 2; captives = half the manpower the rows add less the ladder's recruits (the unfactored count, D-1169); relic tickets (D-1179) = `RELICS_PER_MERC` (1.5, D-1103 point 1073) relics a merc on the manpower row at each tier's anchor star (1★ T2, 3★ T3, 5★ T4; the row holds no thralls, who hold one from the Reliquary's tier 2 outside it), less the ladder's, each tier floored at 0; the Reliquary's tickets sit outside the count, as the Inn's recruits do (R69; D-1103 point 710) (one weight; the tiers' gaps accepted).
- Designer: "captive, recruit and material ticket weighting should be tuned by balancer so that they hit its rarity goal (the how many we want per game thing)." (D-1098 point 37); "lets put captive tickets per game to be half of mercs for now." (D-1099 point 11); "3 is fine, material scarcty is fine." (D-1099 point 24); "loot tables (eg the one used for quests) should give more recruits i think. whats the probability now and why?" / "factor is like 2-3 i think" (D-1169, D-1103 point 676); "im not getting enough relics in my game. pls incrase its chance in the loot table." / "ok up to u" (D-1103 point 1073).
- **Reads:** the whole game; the loot block's ticket table.
- **Check:** `R63` (the engine runs the fitted weights, within 3%; and a count off its target).
- **Status:** flagged by `--check`: the fit is recruit / captive / relic / box 1.94 / 0.374 / 8.21 / 1.2 (on the scale of the orb rows, which weigh the relic row's, D-1238), and params.ts runs 1.54 / 0.295 / 6.63 / 1.16, so the engine deals other counts than the paper's. At the fit loot deals 83.4 recruits, 16.1 captives and 112.4 relic tickets a game against the targets 85.5 / 16.5 / 115.5; the ladder's relic tickets by tier 1 / 3 / 3 / 6; the Reliquary deals none (D-1236).

**R64. The drops a loss keeps on paper are what the engine banks.** Every drop sits in the chest after the last fight (R101), so a loss keeps none; the gold a loss keeps is the fights' won before it, a loss equally likely at each fight: the mean of (f − 1) ÷ (2f) over the engine's fights (`P.foes.fights`: easy 1, medium 2, hard 2 or 3, nightmare 3; the table models the engine, D-1055).
- Designer: none; the engine's rule (Claude's derivation).
- **Reads:** every difficulty's drop factor.
- **Check:** `R64` (the drops' keep is the odds; `quest()` pays the pull's drops at it) and `R45` (the gold's keep from `P.foes.fights`).
- **Status:** holds (D-1129, E-0410's audit): the paper reads the fights from `P.foes.fights` (E-0387), so a loss keeps the gold of the fights won before it. The expected surplus at Lv 9 / 14 / 19 17.6 / 46.4 / 165.4 WP, the prices T2-T4 11.4 / 37.6 / 226.5 WP, a T4 level 41.0 weeks. No key written (the quest keys are the parked drift); the reward check's prize passed before a loss is section 6 point 7.

**R65. Every lean works the same: a leaned row weighs 4 plain rows of weight 1, 6 with the Strong lean (T3), 8 with the Super lean (T4), ticket rows included** (D-1103 points 1070, 1078, 1138); the fitted ticket weights do not shrink a lean (D-1099 point 22). A lean's ticket flood and coin shift are accepted.
- Designer: "... Isnt that for all leans?" (D-1099 point 22); "(2) its fine." (D-1099 point 27); "make quest reward leans stronger." (D-1103 point 1070); "pls change the quest leans ... change it to 4x 6x 8x" (point 1138).
- **Reads:** the loot table (`P.loot.leanMult` 4, `strongLeanMult` 6, `superLeanMult` 8).
- **Check:** `R65` (`leanMult` 4 and `superLeanMult` 8; the Strong lean's 6 is not checked yet).
- **Status:** holds (D-1103 points 1070, 1078, 1138): 4 / 6 / 8.

**R66. Item levels:** a consumable is priced by a level (the easy quest's gold reward there); Raise a skill from Lv 11 (every raise from 2½★), Skill XP items from Lv 1, Annul a skill and Add a skill at Lv 16; an item with no star gets one fixed star. **A Skill XP item holds its value in XP: the easy reward at its level × its form's scale, so that each form's 4★ fits the lowest nightmare draw at nightmare's first level** (Lv 17, the loot part × (1 − the ±10% variance): every nightmare draw fits a 4★; derived, `P.loot.skillXpScale`: Specific 3.39, Random 4.41, Generic 2.46, never above D-1097 point 32's ×5). A 1★ Random or Specific Skill XP item is half its form's (`P.loot.skillXpOneStar`).
- Designer: D-1097 points 8-12, 20, 25 and 32 (the designer's words are in D-1097); "i suggest lowering the 1* random/specific skill xp item to be half that." (D-1100 point 25); "you want to rebalance skil xp so that nightmare gives 4* skill XP instea dof 3.5* skill xp (by rebalance i mean reduce its contained xp thereforer educing its value)" (D-1100 point 29).
- **Reads:** the tier rows Lv 1 / 6 / 11 / 16 / 21; the nightmare quest at Lv 17 (its budget × (1 − 40%) × (1 − the variance)).
- **Check:** `R66` (the first levels of Raise, Annul, Add a skill and Skill XP; the 1★ half; the lowest nightmare draw at Lv 17 fits each Skill XP form the nightmare rows deal at 4★, its scale never over ×5).
- **Status:** holds: the scales Specific 3.39 / Random 4.41 / Generic 2.46 (each under the ×5 cap), the 4★ anchored at Lv 17's lowest nightmare draw (E-0383).

**R67. A ticket's value rises with its star:** a fresh captive worth 10 gold at 1★ to 100 at 5★ (10 + 22.5 × (star − 1)).
- Designer: "fresh captive should worth a value depending on their star, for example, id put 10 for a one star, and 100 for a five star captive." (D-1094 point 32).
- **Reads:** the ticket values.
- **Check:** `R67`.
- **Status:** holds. A star's worth over 1★ (a lean's, a skill's: `starWorth`) reads this line (E-0383).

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
- Designer: "ok looks good. but just smooth it out so the formula is just simple like WP * effectiveness * [fixed number] for the rarity." / "so lets aim for 300% at 21." (D-1099 points 14-15); "(3) fix it." (D-1100 point 12); "inn: rarity use the whole eff ofc???? whyw ouldnt it???" (D-1101 point 6); "inn and captive market: toggles on these buildings doesnt work, remove them." (D-1103 point 1069); "(3) double the increased rarity from inn and captive markets." / "can you reduce it a bit, so it is still increased but by 50% instead of 100%." (points 1114, 1131: +450%, the +300% × 1.5).
- **Reads:** the Lv 21 row (`INN_IR_TOP` 4.5).
- **Check:** `R70` (k × the Lv 21 base WP × the building's whole E, 1 + 250% with no toggles, = `INN_IR_TOP`, +450%, within 2%).
- **Status:** holds: k 0.117 at the whole Effectiveness 3.5 (1 + 250%) at Lv 21, so +450% there; an Inn at 100% with one worker gives +12% at Lv 1, +45% / +105% / +214% at Lv 6 / 11 / 16 (the loot block).

**R71. Deriving one system leaves the others alone:** a tunable that is independent stays independent.
- Designer: "just to be clear: this does NOT change how long it is for mercs to level naturally right, that TUNABLE is independent from this right?" (2026-11-20, D-1094 point 30).
- **Reads:** n/a.
- **Check:** not on paper.
- **Status:** holds.

### 3.9 Relics and Values

**R72. The relics' share of the split comes from the designer's anchors:** one 1★ relic at Lv 11 (5%), one 3★ at Lv 16 (15%), one at Lv 21 (40%; its 5★ is Claude's reading). D-1179, D-1103 point 711 (the designer: "for buildings with worker: do NOT change. instead, buff relics to give the same amount of eff as it was before (basically doubling them i think?). for buildings WITHOUT worker, keep 10%, just make them slightly wear and rebalance around it"): no building holds a relic, so ONE relic on its unit carries each anchor's whole share (`RELIC_ANCHORS` n 1, their share read from `RELIC_SHARE`, D-1237; the star table 5 / 8 / 15 / 26 / 40% at 1-5★); the toggles are R18's; the Arsenal and the Warehouse, staffless, have no relic share (`ARSENAL_E` = 1 + the tier steps). The relics' share starts at the tier whose row first needs it (T2); no slot opens (the Reliquary opens the Relic menu at T1).
- **The rolled mods (D-1237, D-1238, BT-025):** the share is a typical relic's, never the ideal one: `RELICS` = `RELIC_SHARE` = 5 / 15 / 40% at Lv 11 / 16 / 21 (Lv 21 was 30 until D-1103 point 3056, 35 until point 4105; the mods' own sizes stay as they were, the designer's "Nah. Its fine", point 4111), an average over every merc (E-0449 `sim/map2.mjs`: the held skill mod about 20 / 21 / 26 with the relic's star setting the mods' rarity). The other sources are R17's (D-1103 point 1348). The relic anchors and star table are kept only for the Morale mod's size (5% of Lv 16's Morale at 3★) and the relic ticket count (R63); no engine number reads the star table.
- Designer: "in level 11 relic share 5* its like 1 star relic." (D-1046); "relic slot opening in tier should be DERIVED from the effectiveness table." (2026-11-18).
- **Reads:** Lv 11 / 16 / 21 (`RELIC_ANCHORS`); the effectiveness block.
- **Check:** `R72` (the anchors; the share from T2; the star table meets the anchors; the merc's relic (`RELICS`) = the relics' share (`RELIC_SHARE`) at Lv 11 / 16 / 21, D-1237; no building tree holds a relic node).
- **Status:** holds on paper (D-1237, D-1238): 5 / 15 / 40%; the relics' own sizes stay (point 4111).

**R73. Retired (D-1179): no building holds a relic.** The Arsenal's and the Warehouse's Effectiveness carry no relic (`ARSENAL_E`: 1 + its tier steps), and no relic share moves into toggles they do not have (Claude's reading).
- **Status:** retired.

**R74. No Forge (D-1178): a relic drops finished and keeps its ticket's whole value; no Forge building, no Type pick's cut, no Forge upgrades' value.**
- Designer: "delete all forge-related features i think: forge, forger, type order, etc." and "craftsmanship is just removed i think." (D-1103 point 694).
- **Reads:** the content (no Forge building; `P.relic` without `pickCut` or `forgeUpgradeValue`).
- **Check:** `R74`.
- **Status:** holds (D-1178).

**R75. A relic's (D-1178) Value bands are fixed gold bands from the quest rewards: 1★-4★ the easy quest's reward at Lv 1 / 6 / 11 / 16, 5★ a full nightmare reward at Lv 21, its whole budget (Claude's reading of "a full nightmare gold reward" with "its fine that not even 21 can get 5* materia value", flagged); 5★ is extremely hard to get.**
- Designer: "in genearl it should be derived from quest reward result, e.g., 5* is like a full nightmare gold reward at 5*." / "value star should be fixed gold band yeah, with 5* being extmreley, extmreley hard to get. most of the games youll stuck with 4* at most." (D-1096); "its fine that not even 21 can get 5* materia value." (D-1099 point 26).
- **Reads:** Lv 1 / 6 / 11 / 16 easy, Lv 21 nightmare (its whole budget).
- **Check:** `R75` (the bands as written; the mean Lv 21 relic at most 4★).
- **Status:** holds: the bands 22 / 166 / 387 / 786 / 8,792 gold (the easy reward at Lv 1 / 6 / 11 / 16, R42's formula; the 5★ band a nightmare's whole budget at Lv 21); the mean Lv 16 relic 1,036 gold (4★), the mean Lv 21 relic 5,075 (4★) (the loot block).

**R76. A relic made outside loot is worth the easy quest's loot part, 1 − 70% of its reward** (Claude's derivation, D-1100 point 19), in every place that prices one; a relic from loot keeps its ticket's whole value (D-1178).
- Designer: none (the formula follows D-1100 point 1's flat split).
- **Reads:** the ladder's later relic prizes.
- **Check:** `R76`: at every level the weekly quest's loot deals no relic, the paper's value is the easy card's loot part, 1 − its gold share; at every level a relic's value is its ticket's (no cut); the engine's `tickets.ts` reads `outsideValue` (unit tests).
- **Status:** holds (E-0383).

### 3.10 The ladder and manpower

**A Prestige tier is a Core Balancing Table row** (D-1103 points 1603, 1606; the designer: "each correspond to a row in the core balancing table, correct?", "prestige is now derived from the core balancing table rows, yea?"; point 1358: "prestige rungs should be DERIVED from the core balancing table, not the other way around"). Tier N = row N: the quests' level, the Prestige it starts at, the manpower limit and the rewards' worth all come from that row; nothing on the ladder is set by hand but the prizes' kinds and stars.

**R77. The manpower limit starts at 5 and climbs a rung at a time to 10 early** (+1 a rung at most, a bigger step spaced over the rungs before it: D-1103 point 1052, "all should give +1, if it used to give +2, just space it out instead"; 10 at ◆40, 7 at Lv 4); from Lv 5 the limit is the manpower row (D-1103 point 1348: the economy is balanced on the limit, the free units inside it, R8), 39 at Lv 21; the endgame's 40 (full T5) goes on the Prestige ladder past Lv 21, one more rung (D-1103 point 2874: "we keep manpower end of the ladder at 40"; the designer before: "We will make it 40 at endgame (ie with full T5 upgrades) but later, for noe just put it at far ends of the prestige after t21").
- Designer: "game should start with 5 manpower" (D-1081); "... actually lets just use 10 for good number." (D-1161, D-1103 point 648).
- **Reads:** Lv 1-4 (`MANPOWER_LIMIT` 5 / 6 / 7 / 10), past Lv 4 the row + `MANPOWER_LIMIT_OVER` (0), Lv 21 `MANPOWER_LIMIT_TOP` (39, D-1103 point 2874); the manpower and prestige blocks.
- **Check:** `R77` (the limit row's designer values 5 / 6 / 7 / 10; the limit row whole, never falling, at least the row (rounded) from Lv 5, 39 at Lv 21, 40 at the ladder's end; from Lv 5 the rungs paid by a level's reach give its row).
- **Status:** holds: the limit at a level's reach 5 / 5 / 6 / 7 / 10 / 11 at Lv 1-6, 19 at Lv 11, 29 at Lv 16, 31 / 33 / 35 / 37 / 39 at Lv 17-21 (the manpower block). On the ladder +1 a rung (point 1052): 10 at rung 4 (◆40, week 15, inside Lv 4; 7 when Lv 4 is reached at week 7). Beds: the build's 4, a hold slot bought at Lv 2 (8 beds) and the next at Lv 5 (12 beds; the company is 10 at Lv 6), at the designer's gold (R121).

**R121. A room's (and a cell block's) price rises room by room, D-1066's way: bought room k costs the key table's price at the first level whose manpower row passes the beds it adds to; the Prison's cells the same.** Housing is hold slots of `base.housing.beds` (4) beds, one with the build (D-1200); room k (0-based) brings beds 4(k+1)+1 to 4(k+2), so it is bought at the first row whose manpower passes 4(k+1): Lv 2 / 5 / 8 / 10 / 12 / 14 / 16 / 18 / 20 (the company 4.37 / 8.47 / 13.46 / 17.17 / 20.94 / 24.95 / 29 / 33 / 37; the last three a level later until D-1103 point 2874), past Lv 21 the last for every further room (D-1066). `base.cost.room` holds those rows' prices split as a tier's (R49). **The engine charges the designer's gold instead (D-1103 point 933: "ok make it like: 12, 100, 200, 400, 800, 1600, 10k, 20k each after"; point 937: the second at half, 50; `base.housing.gold`, the last for every further room, the Dormitory and the Prison alike), and `cost.room` gives each room's materials their share of that gold**. The bands of `band` (3) slots stay the tier gate (T1 12 beds, T4 48); a room pays its gate tier's TX materials (R122).
- Designer: "in general you should make so dorm prices go progressively up instead of on ladders. also it should be built from the build menu not upgrade / researhc menu" (D-1103 point 930); "thrall rooms should be the same" (D-1161, D-1103 point 648); D-1066's precedent: "the slot prices should increase each time, so when i say T1 T1 T1, should be like T1 early, T1 mid, T1 late".
- **Reads:** the manpower row (R8), the key table's price, `base.housing`; the manpower block.
- **Check:** `R121` (each room's level is the first row whose manpower passes its beds; the written `base.cost.room` rises room by room; the company's Lv 21 manpower within the top band's 48 beds).
- **Status:** amended (D-1103 point 1535, the designer: "pls drastically reduce new dormitory/prison prices -- they should NOT scale. we have manpower now, so manpower should be the main gate for people, not rooms" / "just make them like dig cost, scale linearly" / "so its a \"token\" cost"): a room's gold is a token, `base.housing.step` (10) x k for the k-th bought, as a hold slot's dig; its materials keep `base.cost.room`'s WP-per-gold share. Manpower (R8) is the gate. The opening simulation and the purchase counts buy 4-bed hold slots at that price (D-1200, D-1103 point 1273).

**R78. The ladder's prizes:** every relic prize is a relic ticket (D-1103 point 1168, D-1178); its first two unit tickets are recruits and its later recruit prizes are boxes (D-1028, D-1099 point 25); a ladder box is worth one week of progress at the level where its rung lands, 1★ to 5★ (D-1099 point 23).
- Designer: "4 yes agree" (D-1099 point 25, keeping only the first two recruit prizes); the box worth is D-1099 point 23's call (the designer's words are in D-1099).
- **Reads:** the box rungs at Lv 1 / 6 / 11 / 16 / 21: worth = the row's progress × 10.
- **Check:** `R78` (two recruit prizes; each box rung a week of progress where it lands).
- **Status:** holds: the 2★ recruit boxes, rungs 12 and 24, are worth 69 / 200 gold, a week of progress where each lands. Each star box's Prestige is the held at its level's reach (at least 1), so it pays the week its level (Lv 1 / 6 / 11 / 16 / 21) is reached (D-1101).

### 3.11 The market and goods

**R79. A need good's unit is one merc-week of its tier's item (its consumption unit, D-1103 point 980), a gathered need good a T1 unit; every other good's unit is set by its chain so each recipe reads at most one unit of each input and its product is worth at least each input.** Since the items have one size (R31: 0.19 WP at every tier), a need good of any tier is a 0.19 WP unit, and a merc draws one unit of each item it has on a week. A gathered good no item draws is free like any other. Every other good's unit is free inside the window its recipes allow: worth at least its own inputs and at most each product (hard), and where it can, small enough that its products take at most one unit of it and large enough that it takes at most one of each input (soft). It takes its own tier's unit when that fits, else the window's middle (Claude's pick). Where two units ask more than one input a unit, the recipe takes one unit and its maker works the rest (R80). A unit's size cancels out of every WP and worker count except where the one-unit cap binds. Otherwise it only sets how a recipe reads.
- Designer (point 980): "i think what you want is like this, we want to keep it small, e.g., 1 hide -> 1 leather. HOWEVER, make it a lot slower, e.g., 0.25 hide -> 0.25 leather if needed?"; "1/4 input to work split is NOT a law."; "the LAW part is that (1) morale should still take the same amt of WP to fulfill, (2) we want roughly even workers at the production buildings at T4". Point 974 does not apply (the designer: "Ignore and delete point 974").
- **Reads:** R31's item size (`morale.levelWp`); the goods block (each good's unit: pinned, or its tier's, or its window's).
- **Check:** `R79` (a need good's unit is its tier's item size; every recipe takes at most one unit of each input and its product is worth at least each input; a free good's window is not empty; a merc-week of a need good's item draws over `DRAW_MIN`, 0.1 units) and `R18` (a toggle's draw in these units).
- **Status:** holds (D-1103 point 1348's one size): 82 need goods pinned at 0.19 WP, the other 31 at their tier's unit, none in a window. A merc item draws one unit a merc-week, a thrall's dread item 1.29 (the dread size, R38, over the need size). With one size every good's unit is worth about the same WP; the recipes, derived for even workers at Lv 21, show how they read.

**R80. A good's value is exactly the WP that makes it; every recipe is equally effective; a recipe takes R80's quarter target of each input (a quarter set of inputs per WP of the maker's work, in standard units) scaled by `INPUT_SHARE_OF` the input's maker and `INPUT_SHARE_AT` its own maker, at least `INPUT_MIN` (0.1) of a unit and at most one unit a unit made (D-1103 point 1352)** (the ceiling is Claude's reading of the designer's "1/4 input to work split is NOT a law" and point 980's "we want the work to be shifted to the new building"). The quarter is per WP of work (in standard units), not a share of value: the inputs are 20% of leather's value, 24% of boots', 54% of luxury furniture's. In standard units (a gathered input 1 WP) a recipe turns one set of its inputs (one standard unit each) into `RECIPE_YIELD` (4) standard units at 1 WP of work a unit, so a made standard unit costs its dearest recipe's inputs ÷ 4 + 1 WP of work, with no chain bonus (`PRODUCTION_BONUS` 0). The standard unit only carries that split; a recipe is written per unit made in R79's units (leather, T1: 0.2 hides + 0.1611 WP of tailoring → 1 leather; boots, T2: 0.2381 leather + 0.1535 WP → 1 boots; furniture, T2: 0.2381 planks + 0.1535 WP; steel tools, T4: 0.2364 steel + 0.1818 planks + 0.1172 WP); where R79's units would ask more than one unit of an input, it takes one and the maker's work is the rest (point 980: "1/4 input to work split is NOT a law"), so the work moves downstream, never up. With one goods size no recipe asks a whole unit of an input today (the goods block). A cheaper recipe of the same good makes the same value with more work a unit. A good from loot is worth its WP (it frees that much producer work), and the opening's ledger credits each looted good as itself.
- Designer: "We will value things by WP. for example, we can try to set 1 wood = 1 wp, etc." / "cheapest recipe notion shouldnt exist. all recipes should be equally effective. if the ingredients are cheaper, then it should "produce less"." (2026-11-18); "(2) ??? why is this question even here? isnt goods value derived from WP????" (D-1100 point 11); "dont look at how engine values goods now" (2026-11-18: the values come from the goods ledger, never the engine's); on the yields, "1 hide -> 2 leather ... at maximum efficiency at T4, one worker per production building is sufficient (maybe 2 on some very high demand places)" and "actually with this change i think you can ditch the 5%" (D-1103 point 972); "i think "n" is correct, but it should instead be things like 0.25 wood -> 1 clothes instead of 1 wood -> 4 clothes, so the value is hgiher because its harder to make?" / "and do check the math agan before you implement later." (point 973).
- **Reads:** the goods block (`RECIPE_YIELD`, `PRODUCTION_BONUS`, `RAW_VALUE`: gems 4, D-1046, read by no gathered good since gems are made).
- **Check:** `R80` (each written recipe's inputs at their values plus its work make its good's value a unit, within the rounding, and its work is positive: every recipe equally effective, no bonus; the loot model's goods by name sum to its tier-1 goods, kept apart, and the ledger credits that split at the drops' keep).
- **Status:** holds (D-1103 point 977, E-0447; the paper's places, R10): at Lv 21 with every toggle on (R125: the production buildings' own and the Prestige buildings') every production building sits inside its band (17 places in all, R10), with jewelry at the Atelier, glassware at the Workshop, bombs and dye at the Alchemy Lab, rugs at the Atelier and lotions at the Apothecary (the goods block). The goods need exactly the producers and the squad's working share of each row (no bonus); Hard's 95% draw (point 975) is the cushion. E-0383, D-1139: the ledger credits the pull's ration goods and T1 materials as themselves (`K.t1` in `loot.mjs`, every tier-1 good by name); every one of the 113 goods valued by the rule (`data/balance.json`).

**R81. The Market's goods markup is 2 / 3 / 4 / 5× by tier, and the Market shuts in winter;** a Supply pays 1.25 / 1.5 / 2 / 2.5× by the good's tier (pinned: D-1085's halfway to the old stall).
- Designer (D-1103 point 1497, 2026-12-13): "there is this core game issue right now where market makes the game too easy by allowing you to buy the rss you need all year round ... this is like as if in rimworld you can just buy food whenever you need it." / "i think market should just be standardized: 2x 3x 4x 5x. and it should close on winters." / Supply pay: "Keep it". Was 1.5 / 2 / 3 / 4 (D-1085).
- **Reads:** `GOODS_MARKUP`, `SUPPLY_MULT`; the office block. **Open (balancer):** the paper's stall buys still run all year; the winter shut moves those buys into the autumn stock (balancer-todo).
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

**R84. A pull deals goods of tier T once the source's level is in tier T − 1:** T2 goods from Lv 1, T3 from Lv 7, T4 from Lv 12, read from the source's level (a quest's card, a request's, a box's source; the ladder's box at the company's median level). **D-1103 point 1000:** the good itself is the source level's tier (a tier lower when none fits the budget left), whatever cell drew it; the gate above sets which cells can draw.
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

**R87. The ladder's consumable rungs pay a fixed table** (D-1103 points 3, 333 and 1278, E-0406; `P.prestige.ladder.rewards`, written by `experiments/E-0406-*/rescale.mts` from the paper's ladder): every consumable rung, once each, pays its row: `item:kind[:form][:star]` (a specific Skill XP item's skill drawn from the rung's own stream) or `gold:N`.
- **The raises at the cusps:** an X★ raise lifts (X−½)★ to X★, so it lands on the first consumable rung at the level the (X−½)★ star cap is reached (`levelStarCap`: 7, 9, ..., 19). The best-skill raise (2½★ to 5★) is at the cusp, Raise any skill (2★ to 5★) a level after; the 2★ exists only as Raise any skill, at Lv 7.
- **Rare copies:** 3 Attribute trades (Lv 11, 14, 18), 3 Reroll an attack (Lv 12, 15, 19), 2 Annul a skill (Lv 16, 20), Add a craft skill 1★ and 3★ (Lv 16, 19), Add a martial skill 1★ and 3★ (Lv 17, 20), each on the first free consumable rung of its level (the proposal's levels, each at or after its own `P.loot.itemLevel`).
- **Potions:** 18, two of each star 1★ to 5★, from the level the weekly quest first deals that star or more (its injury cap x its reward, D-1112; 5★ at Lv 20, the last level with rungs), the second copy midway to the next star's first.
- **The rest:** Skill XP, Skill XP, gold in turn (47 and 23 on the engine's 151 rungs); the XP forms specific, random, generic in turn, each at its form's star nearest the rung's value; gold the value. A rung's value = 0.876% of the company's week (the key table's Company WP x `WP_TO_GOLD`) at the level the paper reaches the rung, at least 20 gold. Past the table a consumable rung pays the last gold rung's gold. Claude's rules on the designer's split ("18 healing potions (2 copies of each star), 50 gold, 100 skill XP or something like that"). D-1237: each gold rung an orb, every fifth an exalt (19 rerolls, 4 exalts), at the star of the last best-skill raise before it (2★ before rung 26); and D-1103 points 1149, 1152: the specific and random Skill XP rungs lootboxes (32, worth the item, star by the landing level), the any-skill ones Skill XP (15).
- **Total:** 64,233 gold over the game at today's `itemValue` (potions 16,250, Skill XP 3,240, boxes 1,376, rerolls 18,785, exalts 4,127, raises 12,695, rares 7,760).
- **Check:** `R87` (the table covers every consumable rung once; 18 potions two a star; Raise any skill 2★ to 5★ and Raise main skill 2½★ to 5★, each best one first). balance-apply writes nothing for it; re-run rescale.mts (`--write`) when the rungs are re-applied.
- **Status:** holding on the engine's 151-rung ladder (D-1103 point 1334: re-placed by rescale.mts, 113 consumable rungs, each once); the paper's ladder has 154 rungs (the prestige block), so the table is re-placed when the rungs are re-applied. The raises at rungs 17 (Lv 7) to 125 (Lv 20): best 26 / 35 / 49 / 66 / 85 / 110, any 17 / 31 / 41 / 58 / 75 / 97 / 125, so each tier's first consumable rung (Lv 7, 12, 17) pays a raise. One rule bent: Lv 7's three consumable rungs hold the 2★ raise and the 2★ potions, so the 2½★ potions start at Lv 8 (rung 21).

### 3.12 The fight

The fight's budget is designed from the fundamentals up (D-1103 points 46-61; the key page is Quest Play, claude.ai/artifact/9vTR4x1u9P2BFGgMpFFnka, source `docs/design/quest-play.artifact.html`). The engine's combat numbers are not decided and are no input (D-1103 point 52: the class rows' %/s and cooldowns, the moves' numbers, the foe table and scales, the enemy budgets, the squad-size factor, the mod threats, the boss share, the mods' star values, the estimate's calibration, the 1.2 a level). Pen and paper; the combat paper is not built yet.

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
- **Status:** accepted; by R100 step 4 the HP is the budget ÷ λ (mercs fall one by one at the edge, so the plain line runs λ × T) and the damage × λ (D-1103 point 143, E-0387).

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

**R93. A squad's combat Effectiveness = (1 + its room relic) × (1 + its ability mods) × (1 + its battle items): in a fight every factor multiplies.** The merc's own by level: the relic it holds 0 / 0 / 5 / 15 / 30% at Lv 1 / 6 / 11 / 16 / 21 (R72's share, a typical held relic, D-1237; `P.foes.relic`, D-1238); the ability mods +10% each at the count table's mean at the star the star cap needs (1 / 1½ / 2½ / 4 / 5★: 0.5 / 0.95 / 1.95 / 3.41 / 4.1 mods, D-0294, D-0298), one factor 1 + 10% × the count (Claude's reading); together 5 / 9.5 / 25.5 / 54.2 / 83.3% (D-1238). The battle items by difficulty, not by level: the balanced pack's items multiplied, an unconditional T1 / T2 +15% on its carrier, a T3 counter +25% and a T4 counter +35% for the whole squad when it meets its mod (it disables the mod and deals that much more to the foes with it): easy × 1, medium × 1.15 (three T1), hard × 1.375 ((1.15 + 1.15 + 1) ÷ 3 × 1.25), nightmare × 1.772 ((1.15 + 1 + 1) ÷ 3 × 1.25 × 1.35). D-1103 point 321 (the designer: "battle items should be slightly stronger in power. instead of 10/20/30 make it 15/25/35."; asked, the foes grow with the items); each +10% item wording below is +15% by it. Attributes and traits are static, Morale's cap, injuries and a short start only lower: none is a source. An ability gives none (it is on the ability budget, D-0306). The work's sources still add (R17). **The T1 / T2 items at +10% on their carrier** (E-0387, derived: the fight rests on HP × damage, so +10% of either is +10%; read at medium, the pack's difficulty, 2 fights): Whetstone +10% damage; Padded jack +10% max HP; the Climbing rope (D-1103 point 1583, replacing the Bandages) no fight effect: +25 points on every squad check's chance before a Map doubles it, one a quest (the designer's flat bonus, outside this rule); Healing draught 30% of max HP once, below half (D-1103 point 1074); Smelling salts up at 10% HP once, no injury (D-1103 point 1249); Map: every squad check's chance x 2 while a squad merc carries it, one Map a quest (points 1079, 1072).
- Designer: "so effectivenses is just relic + mods i think." and "thats good." (D-1103 points 71-72); "battle items is PER difficulty, and DOES NOT SCALE WITH LEVEL." (point 71); "its an EXTRA MULTIPLICATIVE MULTPLIER" (point 79); "actually for combat i think the factors above are all multiplicative with each other" (point 80); "t3 20%. t4 30%. for example, t3 coating can be: deal 20% more damage to enemies with thorn and disable it" (point 122). How an item reaches its share: an unconditional T1 / T2 item a generic share, a T3 / T4 item when it counters the exact mechanic (point 76).
- **Reads:** R72's anchors; the mod count table by star; the star cap; the difficulty.
- **Check:** not on paper yet (the combat paper).
- **Status:** accepted (points 122, 321; D-1238); at each difficulty's own tier, read at a 20 / 45% relic (not re-read for D-1238: the combat paper is not built): easy 5-9.5%, medium 40.9% (Lv 11), hard 102.8% (Lv 16), nightmare 206% (Lv 21) (E-0410's audit). The foe budgets below still read +10 / 20 / 30% items. The foe budgets a merc (R95, Quest Play 5h) at Lv 1 / 6 / 11 / 16 / 21: hard 67 / 245 / 470 / 802 / 1216, nightmare 85 / 309 / 592 / 1011 / 1531.

**R94. A merc's damage a second = its base WP × 5 × (1 + its combat Effectiveness, R93); every HP and damage number is a whole number.** So a Lv 1 merc deals 5.25 a second at easy, a Lv 21 merc 101 to 179 (easy to nightmare, R93's factors at +15% items and D-1238's 30% relic: 11 × 5 × 1.833, × 1.772 at nightmare).
- Designer: "damage numbers / hp etc are NOT FLOATING and are ALL INTEGERS, so make sure it is sufficient for that." and "ok put multiplier as 5 then for wp -> dps." (D-1103 point 82).
- **Reads:** R2's base WP; R93.
- **Check:** not on paper yet. Whole numbers show one +10% ability mod on a hit only when a Lv 1 hit is at least 10, so at ×5 a hit every 2 s or slower (Claude's derivation; the hit timing waits for the combat rework).
- **Status:** accepted.

**R95. The foe budget = the balanced foe's HP, an engine number; a winnable quest is a sure win at the edge, no luck budgeted; the foe hits the front merc, a wipe loses; easy's budget × a random leeway 0.8 to 1.0.** R42's share is the share of a difficulty's quests winnable with the balanced pack; the rest are not winnable. A fallen merc is out with an injury (the quest line as built), and a balanced fight may cost one. Archetypes later turn a budget into HP and damage by their own multipliers, and mods spend it; their effects multiply, so the budget is spent multiplicatively.
- Designer: "budget multiplier doesnt really matter tbh, its NOT VISIBLE to the player." and "(2) sure." (the budget = the balanced foe's HP, Claude's pick); "the "80% odd" is incorrect. it means that 80% of that quests have 100% chance, the other 20% has 0% chance … so luck thing should not be budgeted."; "the effects on this enemy mods etc are MULTIPLICATIVE with each other, so budget also consumed multiplicatively this way."; "yes use foe hitting front merc by default. the consequence is fine. for EASY, we want to give a "leeway" multiplier … a random number from 0.8 to 1.0" (D-1103 point 82).
- **Reads:** R89-R94; the squad (R9); the quest line (HP carries between fights, a won fight heals 15%).
- **The edge:** the balanced fight is the wipe edge, the squad's last merc ending on 0 after the quest's fights; a later simulation may add a slight multiplier to each. A squad under the fight's budget likely loses, over it likely wins: a tendency, not a hard rule (D-1103 point 84: "if you have LESS wp than the fight is budgeted, you likely lose. toerwise likelyw in. dont bother with making sure this is hard rule"). What makes the other quests unwinnable is not designed; the leeway's base is left for later (at the wipe edge easy's front merc takes 1.5 × u × edgeMargin of its HP: the leeway is on the foes' HP, their damage a second derived apart from it, R100 step 4).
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
- **Status:** accepted for the core balance; the generator is R100 (D-1103 point 135): this line misses the fight length for 2-3 mercs at the wipe edge (1.33-1.83 × T, E-0386).

**R98. A starred enemy mod multiplies one of its foe's budgets by f(★) = 1.2 + 1.8 × ((★ − 1) ÷ 4)², the relic curve, half stars on it:** 1.2 / 1.23 / 1.31 / 1.45 / 1.65 / 1.9 / 2.21 / 2.58 / 3.0 at 1★ to 5★ by half stars. A starred mod is an ability mod amplified: worth f(★) − 1 where an ability mod is worth 0.1, so its effect is the ability mod's × (f(★) − 1) ÷ 0.1. On the HP budget: Tough (HP × f), Resistant (takes 1 ÷ f of every hit). On the damage budget: Strong (hit × f), Fast (cooldown ÷ f), Poisonous (a DoT of 1.1 × (f − 1) of the hit, whiff included). It is never countered, and the fight's budget pays for it (the line is scaled to the wipe edge).
- Designer: "the ones that have stars for example have a Tough mod that MULTIPLIES its HP budget. for example tough one star is +20% hp and 1.2 hp budget, etc. similary a Strong mod that multipleis its damage budget, a Fast mod that multiplies its damage budget (by reducing its cooldown)." (D-1103 point 121); "5* is like +200% HP, while 1* is like +20% HP" (point 40); "relic curve (btw both curves have half stars too right?)" (point 122); "for these mods, take inspiration from ability mods and just amplify them. for eample, i can add a mod that make their attacks inflict additional dot damage (for these starred mods). basically starred mods are not meant to be countered and just flavor to make them scary. also add a Resistant mod that reduces damage taken and paid by hp mod multiplier." (point 123); "remove berserking and executioner." (point 124).
- **Reads:** D-1046's relic quadratic (5 / 6 / 9 / 14 / 20%), its shape through the designer's two anchors.
- **Check:** not on paper yet.
- **Status:** accepted; who carries them and the mods left out (Keen, Stunning, Weakening stop scaling) are Claude's draft (the artifact "Enemy Mods").

**R99. A counter mod has no stars and sits outside the fight's budget; its counter item is worth +20% (T3) or +30% (T4) Effectiveness (R93's pack): a T3 disables its mod and deals +20% more damage to the foes with it; a T4 mitigates its mod from × 2 to × 1.3 and deals +69% (1.3 ÷ 1.69 = 1 ÷ 1.3).** Every hard quest carries one T3 counter mod, every nightmare quest one T3 and one T4 (R42's packs); easy and medium none. **Its danger budget:** left on, a T3 mod is priced as if the squad needed +50% Effectiveness, a T4 +100% (R89's threat × 1.5 and × 2), each mod's numbers set to it on the reference fight (3 against 3); a mod on some classes priced on two mercs of three. The exceptions keep the same +20%: a ward scroll cuts its element to 5/9 against a touched mod's +50% (1.5 × 5/9 = 1 ÷ 1.2); a bomb breaks a skin (⅔ of all damage taken until a bomb of its element hits; only a bomb breaks it) and hits every foe for 5% of the squad's damage a second, × 2 on the broken skin (its element's bombs only), all-target hits counting × 2. Touched: Fire, Frost, Storm; skinned: Physical, Spirit, Dark (D-1103 point 128). **Damage cuts multiply, never add** (D-1103 point 127).
- Designer: "The ones that dont and counterable eg Regen dont have stars and have a fixed, devastating effect if not countered. pls see the efficiency table -- these when countered should give that amount of extra efficiency." (D-1103 point 121); "t3 20%. t4 30%. for example, t3 coating can be: deal 20% more damage to enemies with thorn and disable it" (point 122); "regenerating should heal each second by a percentage of merc's DPS each one independently. ethereal should take 1/2 less (halve it). for the T3 mods, do balance them in the same way, think of a "danger budget" for the effect if its not disabled. For example, id pick 50% efficiency (i.e., increasing difficulty by as if the merc needs an additional 50% efficiency). and its 100% efficiency for T4 mods." (point 123); the skins and bombs, the ward scrolls, "rmb for reduced damage most sources are multipliciatve not additive otherwise it can reach 0%" (points 125-127); "for T4 mods, it shouldnt "disable it" but mitigate it. for example, deal double damage -> deal 30% more damage. in exchange, you deal 60% more damage for example." (point 129); "we want three items of each, so melee now has four should reduce. i suggest removing volatile." (point 130).
- **Reads:** R42 (the packs), R89 (the threat), R93.
- **Check:** not on paper yet.
- **Status:** accepted (the counter's +25% / +35%, D-1103 point 321: the engine's T3 gain 0.25, its T4 gain 0.8225, the ward 8/15; the rule above still words +20% / +30%; the danger budget, Regenerating per foe, Ethereal halved); each mod's number at the reference (Regenerating 100% of a merc's damage a second, Thorns and Mirrored ¾ of the foe's hit on two mercs of three, Ambush 10 s) is Claude's derivation.
- **The enemy type's Resist (D-1185):** no star; the resisted element's damage × 0.5 (`P.fight.typeResist`), as Weakness is a flat × 2 (`P.fight.typeWeak`). Designer: "enemey reisstances having star is not good. pls remove and just make resistance = halve damage." (D-1103 point 746). Like the counter mods, Weak and Resist sit outside the fight's budget: no row prices them (R89-R100 build the foes from the balanced squad's untyped damage), so the × 0.5 moves no derived number; it is the player's matchup, the squad picking its damage types against the card.

**R100. The enemy generator (Claude's, the designer's trust, D-1103 point 142): deal the line, weigh it, spread the fight's budget by weight, then set its HP and damage by the derived fight length (point 143), no per-fight solve.**
1. **Deal** (the engine, then one AI call names the whole set, point 136): the count random 1-3 for every difficulty (D-1103 point 310: "4 is too much clutter"; the derivation takes any count); the lead first in its strongest rank (easy an elite in a 12 s fight, point 138; the boss fight's boss); each empty rank by rank want × the enemy type's lean (Foe Archetypes section 6); elites none on easy, medium one in 50% of quests (its first normal fight), hard and nightmare one in each normal fight (Claude's, point 143); ability mods by version (a normal foe on the 1★ odds, an elite the 2★, a boss the 3★, point 141); starred mods on the leads (R98: an elite one, a boss Tough and the rest of the count); the card's counter mods (R99, outside the budget).
2. **Weigh:** every foe starts at 1 (point 139); its version × (1 + 0.5 a rarity step: an elite 1.5, a boss 2; Claude's); its mods multiply their part: weight = version × (HP share × its HP mods + damage share × its damage mods), an ability mod × 1.1 on damage (point 135), a starred mod × f(★) on its part (R98); then × a roll of 0.9-1.1 (point 139).
3. **Spread:** a foe's share = the fight's budget B × its weight ÷ the line's weight; it splits into HP and damage points by its own two parts (the designer's example: 50 at 0.7 : 0.3 → 35 HP, 15 damage, point 137; the page's Guardian is 0.75 : 0.25, Claude's, point 105). More mods make the line heavier, so the base before multipliers is smaller and the total after them is the budget (point 142).
4. **The derived length (point 143; E-0387):** R97 sets the foes' HP to the squad's damage × the length, but at the wipe edge mercs fall one by one, so the plain line lasts λ × T: λ = 2N ÷ (N + 1) for one foe, H_N = 1 + ½ + … + 1/N for N against N, 1 for one merc or a fight nobody falls in (3 against 3: 1.833). Dividing the foes' HP by λ and multiplying their damage by λ plays the same fight λ times faster, so it lasts T and keeps its edge. So: **foe i's HP = (B ÷ λ) × its HP points ÷ the line's**, and **its damage a second = u × its damage points**, u = d_ref × B × (Z + 1) ÷ (2λ × Σ damage points_i × C_i), C_i the HP of foe i and every foe in front of it (R89's threat sum, matched to the plain line's), d_ref = k × X × λ ÷ T the plain foe's damage a second. A normal fight deals the share s of the squad's max HP (the tunable, Claude's 15%) and nobody falls: k = 2sN ÷ (Z + 1), λ = 1, exact. The last fight is the wipe edge at the squad's state (the front merc worn by the earlier fights' shares, the survivors healed 15%): k and λ are the plain line's, a derived table by N, Z and the fights before it (worked event to event, E-0387 `edge.py`; at s = 15%, 3 mercs, 4 foes: k 0.80 / 0.68 / 0.56 and λ 1.83 / 1.93 / 2.05 after 0 / 1 / 2 normal fights). The table is computed on the plain line only, never on the dealt line; the dealt line reaches the edge through the threat sum.
5. **Finish:** **the steps' waste out (D-1111, E-0392):** the paper's damage is continuous and the sim's lands a hit a cooldown, so the generator takes the expected waste out of the dealt line (`fight/steps.ts`). Every foe after the first loses half a merc hit (the overkill on the one before it, the last kill's costing no time); front first, the line loses N × Y × the mercs' late start (their first use at 1.4 s against half the 2 s cooldown); in the last fight, back first, it also loses (n − 1) × Y × a felled merc's lost bar. The foes' damage is × g: their early first hits (0.55 s a foe at 2 s, the phases locked) are part of a normal fight's share, g = D ÷ (D + l); in the last fight they and each fall's overkill (half the size-biased foe hit) move into the squad's state, and the edge's closed form, linear in the state, gives g = 1 ÷ (1 − n ((n − 1) w ÷ 2 − l) ÷ (S × X)), S = Σ (n − j + 1) hⱼ. The phase constants are expectations over the sim's own timing, never fitted. Then whole numbers; the ±5% roll (R96); the last fight's damage × `edgeMargin` 0.85 (the designer, point 84: "balanced fight is othe wipe edge is fine. if the simulation we do later confirms this we can add a slight multiplier to each"). Derived from E-0387's bands: at the bare wipe edge the balanced squad of 3 wins with 2-3 mercs down; the squad needs × 1.17-1.18 the table's damage to lose only one and × 1.77-1.87 to lose none, so × 1 ÷ 1.18 ≈ 0.85 on the foes' damage puts the balanced quest at one injury, R95's "a balanced fight may cost one", with the loss below 0.85 × the table. Claude's reading of the two R95 texts, flagged to the designer.
- Designer: see D-1103 points 135-143 (verbatim there).
- **Reads:** R89, R93-R99; Foe Archetypes (splits, ranks, leanings); combat.md's mod count odds.
- **Check:** E-0387's `spread.py` (300 lines a quest shape, continuous stepping): every normal fight lasts exactly T and deals exactly s; every last fight ends on the wipe edge (the squad on 0 as its last foe falls; ±0.5% of the foes' damage flips it), lasting 0.85-1.16 × T (the mix moves the length, not the edge). Step 5's waste: E-0392's `steps.py` plays the same lines under the sim's timing: normal fights deal 0.99 of the share (9.75 s: they end on the 2 s grid) and at margin 0.85 the balanced squad wins 97-99% with 1.7-2.0 downs against the continuous paper's 100% and 1.94-2.00 (at the bare edge 2-fight quests centred, 3-fight quests 4-7% off with the sign set by the line's shape, cause open; the fresh audit's list of approximations is in D-1111). The engine's own check is the one confirming run (E-0387; after step 5, E-0392: easy, medium and hard packed 12/12, nightmare packed 10/12, 0.4-1.75 downs a quest).
- **Status:** Claude's (point 142), step 4 derived (point 143), step 5's step waste derived (D-1111). Tunables: the version bonus, the roll, the count range, the normal fights' share, the fight lengths, the edge margin.

**R101. The quest's checks: one reward check guards the quest's most valuable piece; the rest are hazards, each a share h of a normal fight's budget.** Checks a quest: easy 1, medium 1-2, hard 2-3, nightmare 2-3, rolled and shown on the card; the first is the reward check, and every check is a curio of the quest's LOCATION (D-1114). **The prize:** the quest's most valuable loot piece worth at most 40% of the reward budget (`prizeCap`), else 30% of the budget in gold (`prizeGold`); a pass takes it, a fail loses it. The engine picks the prize's kind, then a curio holding it, then the skill from the curio's own skills by the check lean. **A hazard:** its kind first (a Gate on hard and nightmare at 15% of hazards, `checkFailChance`; a Wound at 15%, `woundShare`; the rest evenly over Healing, Injure, Strengthen, Weaken), then a curio holding it, then its skill. Its h = 0.5 / 0.75 / 1.0 on medium / hard / nightmare (`hazardH`), rolled evenly ±0.1 (`hazardRoll`); easy has none. **The effects, derived:** the outcome rests on the foes' HP × damage ÷ the squad's HP × damage (R93, R95), so h more foe budget (R100: HP, the damage a second unchanged) is exactly the squad's damage ÷ (1 + h); a normal fight deals exactly s = 15% of the squad's max HP (R100 step 4), so h more budget deals h × s more. Injure: a fail costs every merc h × s of its max HP. Weaken: a fail sets the squad's damage ÷ (1 + h) for the whole next fight. Healing (a boon): the fight before it gets × (1 + h) budget, a pass heals h × s of the squad's total max HP, the most hurt first. Strengthen (a boon): the next fight gets × (1 + h) budget, a pass sets the squad's damage × (1 + h) for it. So a boon's fail costs what a bane's does, and every pass is the balanced quest. **Next to the boss** (a Strengthen or Weaken whose next fight is the boss's) h is converted to equal cost by the edge's closed form, linear in the squad's state: at the plain line's state entering the boss, S = Σ (n − j + 1) × h_j, S′ the same after every merc loses h × s, and 1 + h′ = S ÷ S′ (3 mercs, 2 fights: h 0.5 → 0.097, h 1 → 0.214). Gate: a fail ends the quest (binary); a Gate the board's squad passes under `gateMinChance` 50% is dealt again as another kind (the built guard). Wound: a fail gives the merc who tried a plain injury, off the budget. **No luck is budgeted** (R95): the reward reads the budget before the hazards, the edge does not count the checks, and the shown odds read every check as passed. The intermediate fights drop gold only; the rest of the reward opens at a treasure node after the boss (presentation).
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

**R106. One Embassy worker at a value step's jump row holds the step, on the full row; a tier's two lanes take 1 to 1.1 workers.** A favour point is a good worth 0.5 WP (an Embassy tile makes 2 a WP). The value steps 40 / 160 / 640 read the jump rows Lv 11 / 16 / 21; the free lane's upkeep is 0.1 of a worker at its step's row (20 / 80 / 320 / 1000: Lv 6 / 11 / 16 / 21); a step's decay is the value lane's WP plus the free lane's upkeep reached, over 0.5 (the first step's 1 a week is the designer's). The Embassy has a toggle a tier like every production building (R18, R19: DEFAULT's Sealed Letters T2 ink, Diplomatic Wine T3 wine, Gifts of State T4 jewelry; D-1103 points 500, 596), so its worker runs the row's Effectiveness, toggles in: the row's Merc WP, 9 / 18.27 / 38.5 WP at Lv 11 / 16 / 21, so the value steps pay 9 / 18.27 / 38.5 WP a week and a value reward (8 weeks) is 72 / 146.2 / 308 WP (720 / 1,462 / 3,080 gold).
- Designer: "(1) faction favor are GOODS. meaning they have value. negative standing is similarly negative value. so balancing balance them with respect to the core bablancing table." (D-1103 point 358); "thresholds are the usual, at T11 (T2 price), T16 (T3 price), T21 (T4 price)." (point 366); "^ for the embassy worker we want exactly 1.0" (point 370); "so DECAY for favor works differently than goods, its not FRACTIONAL its fixed value." (point 377); "remove the 0.8 penatly, seems pretty moot now" (point 379); "yes adjust the table so its like 1.1 -- the exxtra "0.1" is from things like quset rewards etc." (point 382); "ok ready for /compact. but before that: (2) that placeholder is fine." (point 425, the first step's 1 a week); "(1) embassy should have toggles. wtf pls fix it. pls propose the toggles. then fix the balance" (point 500).
- **Reads:** Lv 6 / 11 / 16 / 21 (the row's Merc WP); the Embassy's tree (its toggles); the factions block.
- **Check:** `R106` (favour 0.5 WP; the Embassy has one toggle a tier, T2-T4; each value step's WP is the row's Merc WP; each value step (40 / 160 / 640) takes 1 to 1.1 workers at its row; the written decay curve is the derivation's; each free step's `share` is its 0.1 worker).
- **Status:** flagged by `--check`: the free step 320's written `share` 1.87 is not its 0.1 worker at Lv 16, 1.83 (`P.factions.free`). The rest holds (D-1132): `factions.value` wp 9 / 18.27 / 38.5, on the full row. The decay is `factions.decayCurve` (D-1103 point 1239, the designer: "pls propose how to make the decay rate smooth insted of laddering at certain checkpoints"; "for 1000 should be 100"; "we want decay rate at 40 to be maintained"), straight lines through (20, 1), (40, 1), (40, 19), (160, 38), (640, 81), (1000, 100), the three value steps the formula's and the ends the designer's, a point's own value holding from its favour on (40 reads 19, the value lane's). No decay at 20 or lower (point 1248, the designer: "20 should be the new threshold for decays, no decay at 20 or lower"); from 20 to 40 only the free lane runs, so the decay there is its upkeep over favourWp, whole favour, 1 a week (point 1252, the designer: "make it so favour decay also at like -1 or -2 per week at 40 ... up until 40, the only route is gift route which takes very little"; "pls figure out the math properly. as usual derive not guess"). The gift lane fills by the decay's worth less the unit lane's `share`, so the two match at every favour: the Embassy workers at the steps 40 / 80 / 160 / 320 / 640 / 1000 are 1.06 / 1.41 / 1.04 / 1.43 / 1.05 / 1.30, the gift taking the rest (section 6 point 57).

**R126. A faction's free unit is DERIVED, never hand-set: the Inn's best of n, n = the step's favour × favourWp × freeBonus ÷ a Lv 1 merc's WP.** The free steps 20 / 80 / 320 / 1000 stand at 10 / 40 / 160 / 500 WP of favour (a point is 0.5 WP, R106); × 1.2 the best of 12 / 48 / 192 / 600 one-roll draws on the Inn's table (D-1103 point 1499), floor 2★: averages about 2.8 / 3.4 / 3.9 / 4.1, 4½★ and 5★ rare. The × 1.2 is because, unlike the Inn, the skill can't be chased (no Wanted notice); the Kin notice's gender still reaches these units.
- Designer: "yes best of xxx is best. i think you should compute based on the WP what is the "based on x", ie derive it. for example, the 20 favor one is after 10 WP i think? so its 10 wp worth of best of x?"; "multiply it slightly by 1.2x for extra bonus to give an extra oomph for this"; "because unlike inns, here youc ant chase skills (but gender leans etc still work from in)"; "ok do record this should be derived" (D-1103 point 1577).
- **Reads:** the free steps (`P.factions.free`), `P.factions.favourWp`, `P.factions.freeBonus` (the designer's 1.2), `P.roster.mercWp[1]`, the Inn's one-roll table (`P.roster.ticketOne`).
- **Check:** `R126` (no free step carries a written `rolls` or `star`; `freeBonus` is 1.2). The engine computes n itself (`factions/index.ts` freeRolls), so a change to the ladder, favour's worth or the Inn's table moves the units with it; a balance pass that wants better or worse units moves `freeBonus` with the designer, never a per-step number.
- **Status:** holds (D-1103 point 1577).

**R127. No two buildings of the same department share a toggle good.** The production buildings are one department, the Prestige buildings another; a Prestige and a production building may share a good. No good is in more than two toggles. The needs are distinct the same way (no good serves two needs). A new or changed toggle keeps to this.
- Designer: "the rule is no more than two" and "i think the rule is this: (1) no two "same department" buildign can share togles. shared toggles between PRESTIGE and PRODUCTION building is fine, but not two productions or two prestige. the needs is already distinct right" (D-1103 point 1616).
- **Reads:** the toggles block (DEFAULT's toggles, the Production Chains page).
- **Check:** `R127` (a toggle good at two production or two Prestige buildings, or in three toggles); the Production Chains page's own Checks list says it too.
- **Status:** flagged until the new goods are in (point 1615): 15 pairs, each with its agreed fix.

**R107. Quest favour is free, outside the budget, and pays the free lane's extra 0.1:** a faction quest's win gives 10% of its budget in favour (30% with a weird mod, half of them: 20% on average), a request 10% of its surplus S; one faction's share of the faction deals at the cap (1 a week over 9 factions, quests 2 : requests 1) pays at least the free lane's 0.1 worker at Lv 11 / 16 / 21.
- Designer: "in general, i suggest for faction quests, it rewards the usual budget, but it has a free, out-of-calc bonus of like 20% as FAVOUR." (D-1103 point 365); "for requests, the favor bonus should be reduced to 10% since it does not add difficulties. for quest, it should be 10%, but ones with weird mods gets increased to 30% (so average stays at 20%)." (point 402); "so on average, should have ONE non relation event quest/contract per day is good." (point 407).
- **Reads:** the quest budgets at Lv 11 / 16 / 21 (medium 84.5, hard 226.8, nightmare 879.2 WP), S (the office block), the factions block.
- **Check:** `R107` (the shares 10 / 30 / 10%; one faction's deals a week at least the 0.1 worker).
- **Status:** holds (D-1128): a quest's favour 8.5 / 25.4 WP at Lv 11, 22.7 / 68.0 at Lv 16, 87.9 / 263.8 at Lv 21; a request 0.60 / 1.54 / 5.46 WP; one faction's deals 1.27 / 3.42 / 13.23 WP a week against the 0.1 worker's 0.90 / 1.83 / 3.85 on the full row (D-1132) (relation events add 0.5 deals a week each, more).

**R108. The T5 upgrade is postgame: no purchase of the table, outside the split.** Its blueprint comes only from a faction's 1000 step (the T4 cap; one building a faction, the rest have no source), so like the ladder's prizes (R41) it sits outside the table: the purchases do not count it (R51) and its +10% is no source in R17.
- Designer: "(wait im wrong. blueprint should be for T5 buldings, which is "future todo")", "for POSTGAME buildings" and "i think for now, we can IMPLEMENT T5 upgrade on all buidlings, which just adds a flat 10% effectiveness. they are LOCKED behind blueprints" (D-1103 point 368).
- **Reads:** the purchases (the time block).
- **Check:** `R108` (no T5 upgrade among the purchases).
- **Status:** holds (D-1128): counted, the 42 buildings' T5 upgrades would make 42 T4 purchases. The Market has no Trader slot, toggles or Effectiveness (D-1122): no paper line reads them; the tree count follows the engine, and the Market's plain Unknown (10% at tier 1, 50 / 75 / 100% at tiers 2-4, unstaffed) is a recruit source outside R63's fit, as the Inn is (section 6 point 3).

### 3.14 Events (D-1129)

The events sit outside the table (R83: an event's goods are no consumption); these rules say what they cost or give a tier's week, on the engine's own director, rows and clocks (the "events" block, section 5). The design's line: "Balance: the director's good and bad weeks and the raids' expected loss against their pay are worked out on paper after the design (math, no bench)." (the Events page, "Rules"); the designer, on the events' numbers: "the above i'll leave to you." (D-1103 point 495).

**R110. The director's star scheme is D-0406's own: a type's weight × 3/8 a star from its family's plain row, its gate 10 weeks a star from week 10 at 2★.** D-0406's weights go 1★ 8 → 2★ 3, its gates 2★ (the strong output) week 10 → 2½★ (Blood Moon) week 15. So the −100% and the +100% (3★) weigh 8 × (3/8)² = 1.125 from week 20, the 4½★ catastrophe 8 × (3/8)^3.5 = 0.258 from week 35, the rarer free tickets 3.5 × 3/8 = 1.313 (3★) and 3.5 × (3/8)² = 0.492 (4★) at Prestige tiers 2 and 3 (the rungs' world level, D-1126: about week 126 and week 240). The scheme is symmetric by star (D-0406's mild 8 / 8, strong 3 / 3): "the more of them are bad" at the higher stars has no rule in it (section 6 point 17). Dread Fog's week-20 gate is D-0406's own, off its 2★ (D-1126's star).
- Designer: "for the goods -x%, add a  -100% and +100% 3* events. add a 4.5* event of these thats -100% and lasts for 4 weeks -- in general for higher tiers, events should be "scary", like in rimworld where most of the endgame events are scary with ocassional good ones." / "For the free ticket one, it should have several versions each with rarer versions of the ticket, and correpsondily rarer chance of happening (the hgiher ones locked behind high prestige and the event should say it is attracted by your prestige or something)." (D-1103 point 478).
- **Reads:** `P.events.weights`, `P.events.minWeek`; the Event list's stars (the engine's rows).
- **Check:** `R110` (each derived weight within 0.5% of the scheme's, each derived gate the scheme's).
- **Status:** holds (D-1129): the 4½★ 0.258 from week 35; the good +100% 1.125 and the bad −100% from week 20; the tickets 1.313 / 0.492; Refugees (2★, D-1126) from week 10. The free tickets' plain row keeps D-0406's free recruit's no gate, as Dread Fog keeps its 20.

**R111. The director on paper: one random roll a week from week `FIRST_EVENT_WEEK` (10), no event on `NO_EVENT_SHARE` (0.2) of the weeks; its weeks a tier in closed form, its WP by what each event bends at the tier's middle row.** The roll is the engine's pacing (events/director.ts, D-1153): from week 10 a week deals an event at e = 0.8, its side (bad, good, company mood) by `P.events.sides` (D-0406's roll chances bad 0.3 and good 0.45, D-1127's mood 0.2, in their ratio) among the open sides; the bad side is shut the week after a bad event (the 2-week spacing), so on an open week bad comes at pb = e × 0.3 ÷ 0.95 = 0.253 and bad events come at pb ÷ (1 + pb) = 0.20 a week, good 0.41 and company mood 0.18 (a shut week gives its share to good and mood). Nothing random before week 10; the pools' gates and fits pick only which events those are (no calm after a hard week, D-1103 point 502). The events a player's own doing causes (milestones, the calendar, threats, the factions', the relationships', the moments) are not the roll's and sit outside this rule. What an event does: a production event ±10 / 50 / 100% of one building's week (the row's producers' WP over the buildings the tier stands: T1 the walkthrough's three makers at Lv 3, then R10's places by the peak, a whole worker or more), the 4½★ four weeks of it; a need event one need's week (the row's Morale goods over the needs drawn); Market Closed nothing (forecast a week ahead, the stall's buys come a week early); a quest danger the week's quest surplus (the table's squad is under edgeMargin of the danger's card, so it skips it and works at home, R1, R117); a regional one only when no card of the weekly difficulty lies outside its region (one of six a card); the Windfall Cart its goods, 1-2 × the row's Merc WP (the engine's base WP × (1 + the row's Effectiveness) at the board's world level, D-1103 point 505: 3.08 / 9.81 / 20.56 / 43.90 WP at the middles, at 1.5 ×); a free ticket its loot value (R67, a Material its outside value too, R76) at the hardest open difficulty's odds, one or two up for the rarer ones; Refugees 2.5 recruits at easy's. By tier: bad events 0.20 a week, good 0.41, company mood 0.18; the net **gives** +0.36 / +0.81 / +1.43 / +2.30 WP a week at T1-T4 (3.3 / 0.9 / 0.5 / 0.3% of the company's week, 9.8 / 3.5 / 2.5 / 1.0% of its progress). By count the good outnumber the bad about 2 : 1 at every tier, and 3★ or bigger bad events come about once in 20 weeks from T2 (mostly the escape), flat from week 35 (section 6 point 17).
- Designer: the design's line above; "turning winter into an event/condition is a good idea. ... in general for higher tiers, events should be "scary"" (D-1103 point 478); "yes one random event a week AT MOST. sometimes can be no events too (liek 20% of the time or something?) -- also events should only start from like week 10." (point 635).
- **Reads:** `P.events.sides`, `noEventShare`, `firstWeek`, `spacing`; the tier middles Lv 3 / 9 / 14 / 19 (T1's weeks 10 to Lv 7); the events block.
- **Check:** `R111` (`P.events.noEventShare` and `firstWeek` the designer's 0.2 and 10; at every tier bad events pb ÷ (1 + pb) a week and all events 0.8).
- **Status:** holds (D-1153: one roll a week, point 635; D-1131: no calm, point 502; the Windfall Cart at the row's Merc WP, point 505): bad 0.20, good 0.41 and mood 0.18 events a week at every tier, the net as above.

**R112. The escape attempt's weight deals it 1 in `ESCAPE_WEEKS` (24) weeks on the one roll with the bad side's spacing: w = r W0 ÷ (1 − r), r = (1 + pb) ÷ (24 pb).** pb is R111's 0.253 (the bad side on an open week), W0 the other bad types (Market Closed out of its halt weeks: 26.88): bad events come at pb ÷ (1 + pb) a week and the escape is w ÷ (W0 + w) of them (the pool has no "none" entry: the none is the roll's 20%). w = 7. The escape's own 4-week target rule only makes it rarer, which the designer allows. With the event list on (D-1103 points 1540, 1790) the escape is off this roll: it comes on the threats' clock at the same 1 in 24 a week (`P.threats.escapeChance`) once its gap is over.
- Designer: "(3) 1 every 24 weeks, can be less -- it should "share" pool with the other events." (D-1103 point 487).
- **Reads:** `P.events.weights`, `sides`, `noEventShare`; R111's pb.
- **Check:** `R112` (the written weight the derivation's; the chain deals it 1 in 24 within 5% at T2-T4).
- **Status:** holds (D-1153): w = 7 on the one roll; the director deals it 1 in 24.0 weeks at T2-T4 (the events block).

**R113. A faction in debt raids 1 in `DEBT_RAID_WEEKS` (18) weeks: its chance a week p = 1 ÷ (18 − (raidWeeks − 1)) = 1/15**, since its own card, left to its deadline, blocks the roll the 3 weeks after it is dealt.
- Designer: "(1) debtor raid should not be affected by how big it is. on average maybe one raid every 18 weeks. not sure if you want to use the meter filling or just random chance." (D-1103 point 487); **for v6** "change debt collector to 24 too." (point 4237: 1 ÷ (24 − 3) = 1/21; this paper still counts v5's 18, v6-todo C25).
- **Reads:** `P.threats.debtChance`, `raidWeeks`.
- **Check:** `R113`.
- **Status:** holds (D-1129): 1/15 a week. Its card is the raid's (R114), so a debtor costs a raid ÷ 18 a week; its faction's weird mod half the time swings it (easy with the answering merc), which the paper does not price.

**R114. Raids on paper: the clock opens at the Prestige the table holds at Lv 6 (or while a faction's favour is below 0) and deals a raid every 15-21 weeks (`P.threats.raidEvery`, D-1103 point 1257); at the world level the table's squad wins a raid at its difficulty's odds, so a sensible player answers it; a lost or left one takes `RAID_TAKE` (1.4, D-1103 point 2109: "raids should take about 30% less gold"; was 2) × its pay, never more than the gold held: a company short of the take loses what it holds and every merc is Raided harder by the share unpaid, from −10 at the full take to −40 with nothing taken (`P.threats.raidedShort`, D-1166, point 2108).** A raid (and a debtor's, which takes its form) is the board's top open difficulty (the nightmare aside) at the world level, paid as the time's ordinary quest (D-1103 point 501); the bandits' raid tops out at medium (point 1513: the designer, "make 'raiders at the gate' at most medium difficulty"), so at T3-T4 it is medium, won at medium's odds and paid as a medium: the table's squad is the card's balanced squad (× 1 the threat, over R100's 0.85 loss line), so it wins at the difficulty's odds, 95 / 80 / 70 / 70% at T1-T4 (easy, medium, hard, hard), and a win costs the balanced quest's one down, its fee inside the table's pay (R95). Answering is the week's send (point 483), so the weekly quest is forgone; a loss keeps the card's fights' gold (R45) and pays the rest of the squad's downs at the fee its reward deals (D-1112). Left or lost, the raiders take 1.4 × the card's value (point 2109; point 638's 2 before: 23.8 / 88.4 / 245.4 / 520.7 WP at Lv 6 / 9 / 14 / 19), at most the gold held (D-1166; the paper caps it too, D-1103 point 1276, section 6 point 51). Against a week with no raid, answering gains 1.9 WP at T1 and costs 4.3 / 36.6 / 154.7 WP at T2-T4, and leaving costs the take, the gold held at most (23.8 / 41.4 / 89.2 / 260.6 WP at T1-T4; only T1's take is under the gold held, so point 2109 moves T1 alone): **answer at every tier**. The clock (point 637) opens once the Prestige held reaches the table's at Lv 6, the T1 peak (a jump level, principle 12): `P.threats.raidFromHeld` 73, rounded down so the table's company at Lv 6 meets it, held the week Lv 6 is reached (week 36); the debt route (any faction below 0 favour) is off on the table, which holds no debt. Then a raid every 18 weeks on average: a gain of 0.11 WP a week at T1, a cost of 0.24 / 2.03 / 8.60 WP a week at T2-T4 (0.3 / 0.7 / 1.0% of the company's week, 1.2 / 4.0 / 4.1% of its progress; T1's row is its Lv 6 weeks only).
- Designer: "(1) yes, the warning ist he deadline. no "advance warning" for this. the deadline should be longer, eg, 4 weeks ish. ... (5) 2-3x i i think it should bite." (D-1103 point 486); "cut it. raid level is just based on prestige, which is the "ladder" in our game." (point 485); raids "start once the company holds a set Prestige (about week 10)" (the Events page, point 487); "pls fix raid so its not one level above the world then?" (point 501); "raids should only happen from T2 OR if you have negative favor. early raids too devasataing" / "raids should only start at certain prestige" / "that roughly correspond to level 6 mercs" (point 637); "losing a raid should be 2x its pay" (point 638); "failed raid should NOT put the company at debt -- if company has less gold that it would have taken, it just increase the raided debuff from -10 morale to -20" (point 670, D-1166); "raiders at the gate is a little too often. pls increase time btween it by 50%" (point 1257: 15-21 weeks); **for v6** "raiders are coming is too often. change them to 24 weeks." (point 4235: 21-27 weeks; this paper still counts v5's 18, and what a raid costs a week falls by a quarter with v6's balance pass, v6-todo C25).
- **Reads:** the Prestige held at Lv 6 (the prestige block), the quests at the tier middles (T1 at Lv 6, the first raid's), R100's margin, `P.threats.raidEvery`, the T1 weekly ledger's gold, the injury fees (the misc block).
- **Check:** `R114` (`P.threats.raidFromHeld` the table's held at Lv 6; `P.threats.raidTake` the designer's 2). The cap at the gold held and the Raided −20 are the engine's (D-1166); the paper prices both, D-1103 point 1276 (not checked).
- **Status:** holds as the paper's reading (a tendency, D-1103 point 84), at one raid every 18 weeks. The paper caps the take at the gold held, as the engine does (D-1166, D-1103 point 1276; section 6 point 51): T1's purse is the weekly ledger's gold at the raid (72.0 WP, over the 34.1 take), from T2 the week's gold coming in (42.0 / 91.3 / 275.0 WP against the takes 127.0 / 353.4 / 750.1), so from T2 the table's company is short and a lost raid is Raided −20 (R115).

**R115. A moodlet's Morale, the raids' included: a point is 1% of the Morale to reach the merc's level, rounded, at least 1, fading evenly (R109).** Raided (−10 points over 8 weeks; −20 when the company held less than the take, D-1166) at Lv 6 / 9 / 14 / 19 is −2 → −1 / −3 → −1 / −7 → −1 / −14 → −2 (in all −9 / −15 / −31 / −62 Morale), its first week 50 / 50 / 78 / 67% of the level's step (Lv 6's step 4, its margin 6.60: it holds no level-up); a level's step is 25 / 18.8 / 13.2 / 15.3 points (the Events page's "15 points cost about a level" holds at T3-T4). At the walkthrough's margin (6.60 / 2.56 / 1.86 / 1.79) it holds a merc's next level 0 / 2 / 7 / 8 of its 8 weeks; with raids answered (R114) it lands only on a lost one (5 / 20 / 30 / 30% of the raids, one every 15-21 weeks, point 1257), and its 8 weeks end before the next raid (15 weeks at the soonest). From T2 the table's company is short of the take (R114, D-1103 point 1276), so a lost raid is Raided −20 there: −6 → −1 / −14 → −2 / −27 → −3 at Lv 9 / 14 / 19 (in all −29 / −62 / −123 Morale), holding a merc's next level 5 / 8 / 8 of its 8 weeks; about −0.02 / −0.36 / −1.23 / −2.23 Morale a merc-week on average at T1-T4.
- Designer: "(4) ill guesswork 10 (see how the point -> morale translates though)." (D-1103 point 487); point 444 as R109; point 670 as R114.
- **Reads:** `P.morale.forLevel`; the walkthroughs' margins; the events block.
- **Check:** none (outside the table, R109).
- **Status:** shown, not checked (section 6 point 16 settled).

**R116. Company mood is even and slight; the solo moments lean good and are slighter still.** Mood: the one roll's mood side (R111), 0.18 a week from week 10 (D-1153), good or bad evenly; a good event gives 2.9 point-weeks a merc (everyone +3 for a week; A Holy Day +5 over 2 weeks to one race, about a third of the company), a bad one 3.2 (The Dread Hum to one gender, about half): −0.03 points a merc-week, about 0 (D-1131: no calm, R111). A ±3 swing is 1 / 1 / 2 / 4 Morale at Lv 6 / 9 / 14 / 19 (Lv 6, the first raid's level): 6 / 3 / 3 / 3% of the level's Morale, 17-25% of its step, for one week (Lv 19 asks 137). Solo moments: 1 in 3 a week to one merc, evenly among the moments that fit it, so one with kin and an origin faction gets +2 point-weeks a moment, one with an origin faction only +6 (An Old Comrade has no bad twin outside a conflict), kin only 0; spread over the company that is under 0.1 points a merc-week.
- Designer: "nah this is not that. this is like rimworlds' random aurora etc events. its just a random mood gain/loss. minor 1-1.5 star hotline events" (D-1103 point 494); the solo moments "1 in 3 a week, a merc not again within 6 weeks, ±3 Morale" (point 492).
- **Reads:** `P.events.sides.mood`, `P.events.mood`, `P.moments`, `P.moodlets.kinds`; the tier middles.
- **Check:** `R116` (mood's expected points a merc-week within ±0.1).
- **Status:** holds (D-1129): −0.03 points a merc-week. One race's third and one gender's half of the company, and Worried's 5 weeks left of a conflict, are Claude's readings.

**R117. A quest danger pays its threat's share on a one-fight quest: its foes +x is the fight's budget +x (the foes' HP, R95), so its rewards +x keep the pay a budget (R96); Dread Fog's start at a share s of HP is × 1 ÷ s the threat (the edge's state × s, R101), so its rewards +(1 ÷ s − 1), +100% at half HP.** On 2-3 fights the stronger normal fights wear the squad more, and that wear moves into the boss's state (R101's S ÷ S′): Blood Moon × 1.57 on 2 fights (a merc falls before the boss on 3), a regional danger × 1.34 / 1.49, Dread Fog × 2 on 2 (a merc falls on 3), against the pay's × 1.4 / 1.25 / 2: section 6 point 19.
- Designer: "all the scary quest mods like blood moon and dread fog should have exta reawrds, actually if you incraese foes, add extra rewards." (D-1103 point 478; the Events page: "by the same share ... the balance pass checks it on paper").
- **Reads:** `P.events` (`bloodMoon`, `regionFoes`, `dreadFogHp`, `dreadFogRewards`); R95, R96, R101.
- **Check:** `R117` (each danger's threat on one fight equals its pay; 2-3 fights shown in the events block); the engine's `makeFoes` scales the HP only (test/quest-places.test.ts).
- **Status:** holds (D-1129): the engine scales the HP only; Dread Fog's rewards +100%. For the table's squad a danger's card is still a loss (1 ÷ 1.4, 1 ÷ 1.25 and ½ of it, under edgeMargin), so it costs the week's quest (R111); a stronger company gets the same pay a budget.

### Notes, not checked

The designer, verbatim (2026-11-22, on the 11-17 lessons): "the rest are kinda meh you can just clean them up etc" (D-1100 point 18). They are notes, not rules, and nothing checks them:
- **Consumable counts a game** (Common 50-100 down to Mythic about 1 in 20 games; D-0970, D-0972, D-0973).
- **Raise-to-4★ supply:** about two raise-to-4★ items a run, a 5★ raise about never (D-0952, D-0953).
- **Home goods are the norm;** the Market is the dear path (D-0916).
- **The soft push:** no difficulty requires the Arsenal or any item; the smaller share of winnable quests without them is the only push (D-0979; R42's last column).

### Who sets each tunable

`balance-table.mjs --check` flags a tunable in `tools/balance/tunables.mjs` missing from this list. A tunable added in a pass is flagged to the designer. Today's values are the "tunables" block (section 5).
- **Fixed by the design** (a pass never moves them): `TIER_START` `TIER_PEAK` `TIER_MID` `SQUAD` and `SQUAD_MANPOWER` (the designer's 5, D-1103 point 925) `START_BUILDINGS` `STARTERS` `MAX_LEVEL` (the Prestige places and the basic needs are read from the content: R11, D-1103 point 1268; D-1139).
- **The designer's:** `TRAITS` (the traits' share, D-1103 point 4105) `GOLD_LEVEL_GOLD` `GOLD_LEVEL_PRESTIGE` `GOLD_LEVEL_CAP` (a gold level's gold, Prestige and the most a building takes, D-1103 points 3057, 3061, 4109) `MACRO` (the macro rows 1 / 6 / 11 / 16 / 21: the targets sit there, the rows between on a smooth curve whose step never shrinks, D-1103 points 1349-1350) `T1_GOODS` (the items a merc has on at Lv 1 and Lv 6, 4 and 12, D-1103 points 1349-1350) `T1_ASK` (the T1 goods the Lv 7 threshold asks, 10 of 14, D-1103 point 1350) `INPUT_SHARE_OF` `INPUT_SHARE_AT` `INPUT_MIN` (a recipe's input share by the input's maker and its own maker, at least 0.1 of a unit a unit made, so the merc company's Lv 21 workers sit at 1.0-1.1 a building, D-1103 point 1352) `FREE` (the free units in the limit, consuming and making nothing: 1 / 3 / 4 / 5 at Lv 6 / 11 / 16 / 21, D-1103 point 1348) `MORALE_STAFF` (0: the Morale staff are lumped with the producers, D-1103 point 1348) `WALK_MORALE_STAFF` (the walkthrough's Morale workers among the producers, 0 / 2 / 5 / 7 at Lv 6 / 11 / 16 / 21, from the designer's split; in the game the player's choice) `SQUAD_IN_FREE` (the squad counted among the free units: none to Lv 16, all at Lv 21; the designer's "only balanced at level 21", its smoothing Claude's) `COMPLETENESS` (only `lower` is read: how far a merc fills a lower tier before the next, T2 to 90% at T3; the designer's, D-1103 point 1348) `RELICS_PER_MERC` (the relic tickets loot deals a tier, per merc on the manpower row: the designer's "im not getting enough relics in my game", Claude's 1.5, D-1103 point 1073) `RECRUIT_FACTOR` (2.5, loot recruits a game over the manpower the rows add, D-1169) `REWARD_CHECK_PASS` (0.3, the reward check's pass rate the quest pay is booked at, D-1169) `SKILL_GATE` (a good's skill gate by its tier, [1, 3, 6, 10], D-1167) `GATE_PRESTIGE` (the Gate's Prestige in all at tiers 1-4, 10 / 20 / 70 / 230, about 5% of the held at Lv 11 / 16 / 21: the designer's "gate size: sounds correct", D-1103 point 1826) `INJURY_FIRST` (the fee ladder's 1★ at 20 gold, D-1112; geometric up to the Lv 21 weekly quest's cap, D-1113) `TRAIT_SHARE` (0.05: ±1 / ±2 points ±5% / ±10% of the next level's Morale, D-1102 point 10) `INCREMENT` (D-1051) `EFF` (2026-11-18; Lv 21 250%, D-1100 point 17; Lv 16 115%, D-1103 point 1348) `STEPS` `TOGGLES` `RELICS` `GOLD_LEVELS` (2026-11-18; Lv 21 55%, D-1103 point 1348; D-1237: `RELICS` = `RELIC_SHARE`, a typical held relic's; `TOGGLES` the designer's 25 / 70 / 135%, R17) `RELIC_SHARE` (the designer's relics' share 5 / 15 / 30%, D-1237; the anchors read it) `RELIC_VALUE_STAR` (4: the anchors' share is met at a 4★ Value, D-1103 point 766: "re-paper the relic effects, so that the OLD effect aim (45% i think) is assuming 4* value"; a relic's Value does not multiply its effect, D-1238, so it moves no number) `TOGGLE_NET` `TOGGLE_SHOWN` (D-1024; net 25 / 35 / 45%, D-1103 point 1348) `GOLD_LEVEL_PCT` `GOLD_LEVEL_GROWTH` (D-1023) `QUEST` `ITEM_WP` (2026-11-18) `PURCHASES` (2 / 2 / 1.5 / 1: "T1 is perfect at 2. T2 should be increased to 2 (its a bit too slow). T3 increased to 1.5, T4 to 1", D-1103 point 979) `SIDE_PEG` (2026-11-18) `GOODS_MARKUP` (D-1085) `MANPOWER` (the macro rows 3 / 10 / 19 / 29 / 39, D-1103 points 1348, 2874; D-1046, D-1070, D-1073) `MANPOWER_LIMIT` (D-1081; Lv 4 10, D-1161) `MANPOWER_LIMIT_OVER` (0: the limit past Lv 4 is the row, the free units in it, D-1103 point 1348) `MANPOWER_LIMIT_TOP` (39 at Lv 21, D-1103 point 2874) `WP_TO_GOLD` (accepted 2026-11-19) `OPENING_OUT` `RAW_VALUE` (D-1046) `RELIC_ANCHORS` (D-1046; the Lv 21 5★ Claude's) `LEVEL_WEEKS` (D-1079) `THRALLS_PER_MASTER` (D-1060; the thrall's upkeep share is derived from parity, D-1103 point 1269, R37) `INN_IR_TOP` (D-1099 point 15's +300%; 4.5, D-1103 point 1131) `COIN_SHARE` (D-1100 point 1) `START_WOOD` (D-1100 point 5; read as 10 WP, D-1103 point 977, Claude's) `PRODUCTION_BONUS` (0: "you can ditch the 5%", D-1103 point 972) `BOX_SHARE` (D-1100 point 14) `ESCAPE_WEEKS` (the escape attempt "1 every 24 weeks, can be less", D-1103 point 487) `DEBT_RAID_WEEKS` (a debtor "on average maybe one raid every 18 weeks", point 487) `NO_EVENT_SHARE` (0.2: "sometimes can be no events too (liek 20% of the time or something?)", D-1103 point 635, D-1153) `FIRST_EVENT_WEEK` (10: "events should only start from like week 10", point 635) `RAID_TAKE` (2: "losing a raid should be 2x its pay", point 638) `LEEWAY_MAX` (2: "if neede you can give 1-2 morale leeways to the leveling requirements", point 504; R34's leeway is one everyday moodlet's Morale, at most this; D-1132; with the rival a fixed 1 Morale, point 516, the leeway is 1 at every level and the cap does not bind, D-1133). `MANPOWER_BEYOND` (the main rung past the table, ◆6000, D-1103 points 1360, 2874) `RECRUIT_WEEKS` (the first recruit's own rung paid in weeks 3-4, point 1362) (the 12 standing changes, point 1358)
- **Claude's** (open to the designer): `GOLD_LEVEL_SHARE` (60% of a T4 upgrade's gold left for the gold levels, R20, D-1103 point 3061) `INJURY_CAP_SHARE` (⅔ of a won quest's profit share, accepted by the designer, D-1112) `SOFT_CAP` (the designer's 20) `GRIND` `POINTS_PER_WP` `TOGGLE_MIN` `TILE_STEP_GOLD` (D-1066) `WALK_MEDIUM` `WALK_OFFICE` `WALK_MARKET` `WALK_ORDER` `WALK_MAKERS` `WALK_MATERIALS` (the walkthrough's plan, D-1045, D-1050, D-1055; `WALK_MARKET` E-0383; `WALK_MATERIALS` D-1139: the Work Yard's clay yield at Lv 1) `PRESTIGE_STAFF` (the Lv 6 row; the rest are the designer's 4 / 7 / 10, D-1103 point 2874) `OLD_MORALE_POINTS` (D-1054) `OLD_FORGE_MODS` (D-1178: the Forge's tier-step and upgrade mods 0.05 / 0.25, kept as the Warden's Resistance's inputs) `UNMET_ITEMS` `ROOM_RELIC_SHARE` `DRAW_MIN` (R79's check) `LAW2_BAND` (R125's band, 0.6-1.45, the Tailor 1.6-2.4, the Scriptorium 0.35-1.45: Claude's, section 6) `RECIPE_YIELD` (4: E-0447's best whole number, under the designer's "i think "n" is correct", D-1103 points 973, 977) `PROGRESS_SHARE` (a check target only) `BOUGHT` `GOODS_SHARE` `UNLIMITED_COUNT` `OFFERS` `SUPPLY_SPREAD` `RUNG_WEEKS` (from "every few weeks") `WAGE_SHARE` `WORK_XP` `WORK_XP_PER_LEVEL` `SKILL_XP_WORK`. `SUB_RUNGS` (2 sub rungs between main rungs, D-1103 point 1358: "up to u") `STANDING_NAMES` (D-0629's ten names and four added, to rename at will, points 1358, 1364)

## 4. The Core Balancing Table

Generated by `node tools/balance-table.mjs --doc` from the tunables; never edited by hand. One row a level, Lv 1 to 21, in two tables: the key rows, then what is computed from them.

**The key rows.** Effectiveness is the row's target (R16), Merc WP what it gives (R2). Manpower is the limit (R8; between the macro rows an average on the smooth curve, the written limit whole), split into producers (the Morale workers the walkthrough staffs among them, principle 17), Prestige staff (R11), the squad's working part (R9) and the free units, who consume and make nothing. The Morale and Prestige shares are of the company's WP (R4, R5; in T1 the Morale share is the walkthrough's draw). Morale completeness is the need items on a merc of the options open to its tier; its % adds the Morale workers' share and divides by every Morale place's too (R36). Purchases a week (R49) and the weekly quest (R44).

<!-- balance:key-table:start -->
| Lv | Tier | Effectiveness | Merc WP | Manpower | Producers (Morale workers) | Prestige staff | Squad working | Free | Morale share | Morale completeness (goods a merc, the Morale workers counted as goods, of every item and Morale place) | Prestige share | Purchases a week | Weekly quest |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | T1 | 1% | 1.01 | 3 | 2 | 0 | 1 | 0 | 75% | 4 of 26.4 = 15% | 0% | 2 | Easy |
| 2 | T1 | 3% | 1.54 | 4.368 | 2.8 | 0.4 | 1 | 0.2 | 74% | 5.7 of 27.0 = 21% | 9% | 2 | Easy |
| 3 | T1 | 4% | 2.08 | 5.703999999999999 | 2.6 | 0.8 | 2 | 0.4 | 75% | 7.6 of 27.4 = 28% | 14% | 2 | Easy |
| 4 | T1 | 5% | 2.64 | 7.056 | 3.3 | 1.2 | 2 | 0.5 | 76% | 9.7 of 27.7 = 35% | 17% | 2 | Easy |
| 5 | T1 | 8% | 3.24 | 8.472000000000001 | 4.1 | 1.6 | 2 | 0.7 | 77% | 11.9 of 28.0 = 42% | 20% | 2 | Easy |
| 6 | T1 | 12% | 3.92 | 10 | 5 | 2 | 2 | 1 | 77% | 14.2 of 28.4 = 50% | 21% | 2 | Easy |
| 7 | T2 | 18% | 4.72 | 11.656000000000002 | 4.9 (0.1) | 2.4 | 3 | 1.4 | 76% | 16.6 of 41.9 = 40% | 23% | 2 | Medium |
| 8 | T2 | 25% | 5.63 | 13.408 | 5.9 (0.5) | 2.8 | 3 | 1.8 | 74% | 19.1 of 42.4 = 45% | 24% | 2 | Medium |
| 9 | T2 | 33% | 6.67 | 15.232000000000001 | 6.9 (0.9) | 3.1 | 3 | 2.2 | 73% | 21.8 of 43.1 = 51% | 25% | 2 | Medium |
| 10 | T2 | 43% | 7.85 | 17.104 | 7.9 (1.5) | 3.5 | 3 | 2.6 | 72% | 24.9 of 43.9 = 57% | 27% | 2 | Medium |
| 11 | T2 | 53% | 9.18 | 19 | 9 (2) | 4 | 3 | 3 | 70% | 28.4 of 44.8 = 64% | 28% | 2 | Medium |
| 12 | T3 | 64% | 10.63 | 20.936000000000003 | 10.1 (2.6) | 4.5 | 3 | 3.3 | 68% | 32.2 of 65.7 = 49% | 30% | 2 | Hard |
| 13 | T3 | 74% | 12.21 | 22.927999999999997 | 11.3 (3.2) | 5.1 | 3 | 3.5 | 67% | 36.3 of 66.6 = 55% | 32% | 2 | Hard |
| 14 | T3 | 87% | 14.00 | 24.952 | 12.6 (3.8) | 5.8 | 3 | 3.6 | 65% | 40.8 of 67.6 = 60% | 33% | 2 | Hard |
| 15 | T3 | 101% | 16.10 | 26.984 | 13.8 (4.4) | 6.4 | 3 | 3.8 | 64% | 46.1 of 68.9 = 67% | 35% | 2 | Hard |
| 16 | T3 | 119% | 18.61 | 29 | 15 (5) | 7 | 3 | 4 | 62% | 52.5 of 70.6 = 74% | 36% | 2 | Hard |
| 17 | T4 | 141% | 21.69 | 31.000000000000004 | 16.4 (5.5) | 7.6 | 2.8 | 4.2 | 61% | 60.3 of 92.7 = 65% | 37% | 2 | Nightmare |
| 18 | T4 | 167% | 25.34 | 33 | 18.2 (5.9) | 8.2 | 2.2 | 4.4 | 60% | 69.7 of 95.2 = 73% | 38% | 2 | Nightmare |
| 19 | T4 | 194% | 29.45 | 35 | 20.1 (6.2) | 8.8 | 1.5 | 4.6 | 60% | 80.2 of 97.9 = 82% | 39% | 2 | Nightmare |
| 20 | T4 | 223% | 33.89 | 37 | 22.1 (6.6) | 9.4 | 0.7 | 4.8 | 59% | 91.6 of 100.7 = 91% | 40% | 2 | Nightmare |
| 21 | T4 | 250% | 38.50 | 39 | 24 (7) | 10 | 0 | 5 | 59% | 103.3 of 103.3 = 100% | 40% | 2 | Nightmare |
<!-- balance:key-table:end -->

**Computed from them.** Progression a merc (R3), the company's WP (R1), the decay and T1 surplus shares (R5, R24), Morale WP (in all and a merc), the Morale a merc needs to reach the level (R34), the Morale buildings' Effectiveness as the engine runs them (R12), Prestige WP and its toggles' goods (R7), the Prestige places filled (R11), the weekly quest's surplus, the side incomes and the progress they make (R45, R46), the price of a purchase (R49), the multiplier the quest's 25% check needs (R45), and the weeks at the level and the week it is reached: the purchases a level opens over the purchases a week (R50).

<!-- balance:key-derived:start -->
| Lv | Progression a merc (WP) | Company WP | Decay share | Surplus share (T1 stock) | Morale WP | Morale WP a merc | Morale to reach the level | Morale buildings' Effectiveness | Prestige WP | Prestige goods WP | Prestige completeness | Quest surplus on a win | Quest surplus expected | Side incomes | Progress WP a week | Progress / company WP | Price of a purchase (WP) | Price (gold) | Multiplier needed (has) | Weeks at the level | Week reached |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 3.0 | 2.0% | 23% | 2.3 | 0.76 | 0 | 1% | 0 | 0 | 0 of 10 = 0% | 1.2 | 0.7 | 0 | 0.9 | 30% | 1.6 | 16 | 1.58x (2.15x) | 1 | 0 |
| 2 | 0.53 | 6.4 | 2.0% | 15% | 4.8 | 1.09 | 3 | 3% | 0.6 | 0 | 0.4 of 10 = 4% | 1.9 | 1.0 | 0.5 | 2.1 | 33% | 1.6 | 16 | 1.79x (2.15x) | 2 | 1 |
| 3 | 0.54 | 11.1 | 2.0% | 9% | 8.3 | 1.46 | 6 | 4% | 1.6 | 0 | 0.8 of 10 = 8% | 5.0 | 2.8 | 1.4 | 3.3 | 29% | 1.6 | 16 | 1.52x (2.15x) | 4 | 3 |
| 4 | 0.56 | 17.2 | 2.0% | 5% | 13.0 | 1.85 | 9 | 5% | 3.0 | 0 | 1.2 of 10 = 12% | 6.3 | 3.5 | 1.7 | 4.1 | 24% | 1.6 | 16 | 1.63x (2.15x) | 16.1 | 7 |
| 5 | 0.60 | 25.0 | 2.0% | 2% | 19.2 | 2.26 | 12 | 8% | 4.9 | 0 | 1.6 of 10 = 16% | 7.8 | 4.3 | 2.1 | 5.1 | 20% | 1.6 | 16 | 1.73x (2.15x) | 16.1 | 23 |
| 6 | 0.68 | 35.3 | 2.0% | 0% | 27.1 | 2.71 | 15 | 12% | 7.5 | 0 | 2 of 10 = 20% | 9.4 | 5.2 | 2.6 | 6.1 | 17% | 1.6 | 16 | 1.84x (2.15x) | 16.1 | 39 |
| 7 | 0.80 | 48.6 | 1.8% | 0% | 36.8 | 3.15 | 19 | 16% | 10.9 | 0.1 | 2.4 of 10 = 24% | 27.5 | 12.5 | 6.3 | 15.6 | 32% | 10.1 | 101 | 1.80x (2.45x) | 15.1 | 55 |
| 8 | 0.91 | 65.5 | 1.8% | 0% | 48.7 | 3.63 | 25 | 20% | 15.6 | 0.7 | 2.8 of 10 = 28% | 32.7 | 14.9 | 7.5 | 18.3 | 28% | 10.1 | 101 | 1.88x (2.45x) | 15.1 | 70 |
| 9 | 1.04 | 86.7 | 1.7% | 0% | 63.4 | 4.16 | 32 | 22% | 21.9 | 1.7 | 3.1 of 10 = 31% | 38.6 | 17.6 | 8.8 | 20.3 | 23% | 10.1 | 101 | 1.95x (2.45x) | 15.1 | 85 |
| 10 | 1.18 | 113.5 | 1.7% | 0% | 81.3 | 4.75 | 39 | 25% | 30.3 | 3.5 | 3.5 of 10 = 35% | 45.3 | 20.7 | 10.3 | 23.8 | 21% | 10.1 | 101 | 2.03x (2.45x) | 15.1 | 100 |
| 11 | 1.33 | 146.9 | 1.7% | 0% | 102.9 | 5.42 | 46 | 28% | 41.5 | 6 | 4 of 10 = 40% | 52.8 | 24.1 | 12.0 | 27.7 | 19% | 10.1 | 101 | 2.12x (2.45x) | 15.1 | 115 |
| 12 | 1.45 | 187.9 | 1.6% | 0% | 128.6 | 6.14 | 53 | 31% | 56.2 | 9.6 | 4.5 of 10 = 45% | 88.6 | 35.2 | 17.6 | 42.2 | 22% | 26.0 | 260 | 2.34x (2.75x) | 21.1 | 131 |
| 13 | 1.58 | 237.6 | 1.6% | 0% | 158.5 | 6.91 | 60 | 34% | 75.3 | 14.6 | 5.1 of 10 = 51% | 101.1 | 40.2 | 20.1 | 46.6 | 20% | 26.0 | 260 | 2.44x (2.75x) | 21.1 | 152 |
| 14 | 1.79 | 298.3 | 1.6% | 0% | 194.0 | 7.78 | 68 | 37% | 99.6 | 21.4 | 5.8 of 10 = 58% | 115.2 | 45.9 | 22.9 | 51.9 | 17% | 26.0 | 260 | 2.55x (2.75x) | 21.1 | 173 |
| 15 | 2.10 | 373.0 | 1.6% | 0% | 237.0 | 8.78 | 76 | 42% | 130.2 | 30.3 | 6.4 of 10 = 64% | 131.7 | 52.5 | 26.2 | 59.4 | 16% | 26.0 | 260 | 2.65x (2.75x) | 21.1 | 194 |
| 16 | 2.52 | 465.4 | 1.5% | 0% | 289.8 | 9.99 | 86 | 49% | 168.4 | 41.6 | 7 of 10 = 70% | 152.0 | 60.5 | 30.2 | 68.6 | 15% | 26.0 | 260 | 2.75x (2.75x) | 21.1 | 215 |
| 17 | 3.08 | 581.4 | 1.5% | 0% | 356.3 | 11.49 | 98 | 59% | 216.5 | 55.9 | 7.6 of 10 = 76% | 346.8 | 113.8 | 56.9 | 156.6 | 27% | 104.8 | 1048 | 2.66x (3.05x) | 25.9 | 236 |
| 18 | 3.64 | 724.7 | 1.4% | 0% | 438.1 | 13.28 | 113 | 72% | 276.3 | 73.7 | 8.2 of 10 = 82% | 405.2 | 133.2 | 66.6 | 182.7 | 25% | 104.8 | 1048 | 2.73x (3.05x) | 25.9 | 262 |
| 19 | 4.11 | 895.2 | 1.4% | 0% | 534.9 | 15.28 | 131 | 86% | 348.1 | 95.1 | 8.8 of 10 = 88% | 470.7 | 154.6 | 77.3 | 209.5 | 23% | 104.8 | 1048 | 2.79x (3.05x) | 25.9 | 288 |
| 20 | 4.44 | 1091.3 | 1.3% | 0% | 645.5 | 17.44 | 151 | 101% | 431.5 | 120.1 | 9.4 of 10 = 94% | 541.8 | 178.0 | 89.0 | 241.2 | 22% | 104.8 | 1048 | 2.86x (3.05x) | 51.8 | 314 |
| 21 | 4.61 | 1309 | 1.3% | 0% | 767.3 | 19.67 | 173 | 115% | 525.3 | 148.5 | 10 of 10 = 100% | 615.7 | 202.7 | 101.3 | 273.8 | 21% | 104.8 | 1048 | 2.93x (3.05x) | 0 | 366 |
<!-- balance:key-derived:end -->

**What `--check` finds today** (the indicators, then what is left open as a rule rather than a number):

<!-- balance:indicators:start -->
- **R25**: linen runs 28.66 short on the weekly ledger with no opening stock (D-1046) (tunable: WALK_ORDER or WALK_MAKERS)
- **R25**: herbs runs 2.21 short on the weekly ledger with no opening stock (D-1046) (tunable: WALK_ORDER or WALK_MAKERS)
- **tunable**: the tunable SUPPLY_MULT is not in balance.md "Who sets each tunable" (tunable: list it there and flag it to the designer)
- **R26**: starting wood 30, under the floor max(52.5 (START_WOOD 10 WP), the derived) (tunable: P.start.stock)
- **R47**: T2: 4.91 purchases still wait on gold at Lv 11 (the walkthrough cannot afford the tier's price) (tunable: the progress (R47) or the prices (R49))
- **R47**: T1: the walkthrough ends at -460 gold (tunable: the opening gold)
- **R63**: params.ts runs the recruit weight 7.56, the fit 15.4: the engine deals other counts than the paper's 85.6 / 16.54 / 117.4 (tunable: balance-apply)
- **R63**: params.ts runs the captive weight 1.46, the fit 2.97: the engine deals other counts than the paper's 85.6 / 16.54 / 117.4 (tunable: balance-apply)
- **R63**: params.ts runs the relic weight 52.6, the fit 223: the engine deals other counts than the paper's 85.6 / 16.54 / 117.4 (tunable: balance-apply)
- **R63**: params.ts runs the box weight 1.33, the fit 1.38: the engine deals other counts than the paper's 85.6 / 16.54 / 117.4 (tunable: balance-apply)
- **R106**: the free step 20's share 0.385 is not its 0.1 worker at Lv 6, 0.39 (D-1103 point 1239) (tunable: P.factions.free)
- **R106**: the free step 80's share 0.9 is not its 0.1 worker at Lv 11, 0.92 (D-1103 point 1239) (tunable: P.factions.free)
- **R106**: the free step 320's share 1.87 is not its 0.1 worker at Lv 16, 1.86 (D-1103 point 1239) (tunable: P.factions.free)
- **R114**: threats.raidFromHeld is 83, the table's held at Lv 6 84 (tunable: balance-apply (threats.raidFromHeld))

Left open, a rule and not a number:
- The T1 walkthrough's ledger and the opening simulation are rebuilt later (D-1103 point 1355, the designer: "walkthrough is going to be rebuilt pls just rmb"; deferred 2026-12-10 to save tokens): their flags (R25's rations, R47's T1 gold, R118) wait for it.
- T2: 25 relics come (loot 22 + the ladder 3; the Reliquary's 0 at the anchor's star or above sit outside, D-1103 point 710) against the 28.5 the anchors give the mercs (one each, D-1179; accepted, D-1099 point 24)
- The star cap (D-1103 point 1596: a skill slows hard past 2 levels a star + 10; was 4 a star + 1) holds a Job skill under the merc's level for low-star workers: skill = level needs 1★ at Lv 11, 3★ at Lv 16, 5★ at Lv 21. By design (D-1100 point 7): 4★ workers carry the table to Lv 16-18, and 5★ workers for Lv 18-21 are the endgame's find.
- Quarters' per-merc picks (D-1103 point 540: "optional extras"; 1 a tier at T2-T4 from pools of 21 / 20 / 21) sit outside the options and the walkthrough, so every threshold is reached without them; a merc's pick drawn is Morale over its row, like a room relic's.
- A Prestige building's unique bonus (up to 30% Effectiveness, D-1103 points 1188, 1189) is half in the table: +15% at T4 only (none at Lv 16, the whole at Lv 21, as the gold levels), taken out of the Prestige buildings' gold levels (40% -> 25% at Lv 21), so their Effectiveness row holds; its other half, and a relic's star in Prestige, sit outside the table, as the ladder's prizes do.
<!-- balance:indicators:end -->

## 5. Derived blocks

Generated by `--doc`, like the table. Each block keeps its marker name, which the cites in `params.ts` name (`balance-numbers.md "key-table"` and the like, which point here).

### The opening and the walkthroughs

The opening stock and gold (R24-R26), the paper walkthrough of T1 by level, by good and by week, and the walkthroughs of T2 to T4.

<!-- balance:opening:start -->
|  | Value | How (every term a row's) |
|---|---|---|
| Starting gold | 65 | the lowest point of T1's gold on the ledgers below (a week's spending before its pay): the quest's surplus gold over its 1x part and the side incomes, against the T1 purchases a week's gold part (2.8 WP: 1.97 x 14 gold at Lv 1-3, D-1165; the T1.5 price from Lv 4), the purchases' materials the row buys at the stall from Lv 3 (D-1087 point 2) and the wages, so gold never goes under 0 |
| Starting wood (the Hygiene draw and the purchases' goods part) | 10.0 WP | the larger of START_WOOD (10 WP, the designer's 10 wood at 1 WP a wood: 52.5 wood today, R26) and wood's lowest point (2.1 WP; the purchases' goods part 1.4 WP a week at Lv 1-3: 1.97 x 0.7 WP, all wood on every line, D-1165) |
| Starting building materials (the purchases' goods part, D-1136) | 0 clay, 0 stone, 0 hides | each its lowest point (R24-R26): before the stall stands (Lv 3) the walkthrough's own buys (the Library, the need buildings and their makers, the Contracts Office, the Market: builds and yields, T1 purchases, D-1165) pay their lines' T1 materials (wood 100% / clay 0% / hides 0% / stone 0%); from the stall the tree's T1 mix (wood 100%) at Lv 1-3 and its T1.5 mix (clay 37% / hides 33% / stone 17% / wood 13%) at Lv 4-6, the materials no standing maker makes bought there for their draw past the pull's |
| Starting goods (the ration goods drawn: not linen, not herbs) | 2.0 WP | each good's lowest point: its draw less its makers' work (the producers and the squad, its 1x part as goods, R1) and the pull's goods of it (the T1 goods by maker, below; the opening Librarian off Lv 1's producers) |
| Starting stock | 5.22 vegetables, 5.06 water, 52.5 wood, 0 herbs, 0 linen, 0 clay, 0 stone, 0 hides | at each good's value |
| Goods left at the T1 peak | 0 WP | the T1 surplus column's goods on the level ledger; drawn at Lv 7 over its weeks (0 WP a merc-week on top of its row's goods, counted in Lv 8's threshold) |
| Gold at the T1 peak | 80 | carried into T2: its price is pinned at its middle row, so its early levels need it (the T2 walkthrough); no separate tier-upgrade sink |
| Manpower limit at the start | 5 | the Lv 1 row; rung 0 adds 0 |
| Rooms (and cells) | Lv 2: 7 g / Lv 5: 17 g / Lv 8: 61 g / Lv 10: 79 g / Lv 12: 141 g / Lv 14: 173 g / Lv 16: 229 g / Lv 18: 609 g / Lv 20: 804 g | D-1103 point 930: room k (a hold slot of 4 beds, the first with the build) at the key table's price at the first level whose manpower passes its beds, rising room by room; the last for every further room. D-1103 point 933: the engine charges the designer's gold (base.housing.gold: 12 / 50 / 200 / 400 / 800 / 1600 / 10000 / 20000, the last for every further room); this row gives each room's materials share |

**The paper walkthrough of T1** (balance.md principle 5: a failure is reproduced here first): a company that plays the table, one row a level. Morale needs: the Mess Hall with the Library at Lv 1, then one basic need building a level (Food, Drink, Medicine, Hygiene, Clothing); the company reaches T2 on 5 of the 14 T1 goods (D-1103 point 607): Entertainment (smokeleaf) and Quarters (hides) wait for later; no linen and no herbs at the start (D-1046), so Clothing is unmet (its penalty counted in the threshold) and Medicine undrawn (no penalty) until their buildings; a company that makes no linen is short where Clothing first counts, unless it makes the Morale another way (e.g. the Mess Hall's T2 goods early: no rule forces Clothing). Early producers: the Work Yard (Athletics), the Farm (Nature) and the Hunter's Lodge (Survival), common skills every merc has.

| Lv | From week | Weeks | Mercs (squad / Librarians / producers); the rungs' limit at its reach | Need buildings serving (out: no good yet) | Purchases this level (before) | Goods made a week (WP) | Drawn a merc-week (the item x needs drawn) | A tier-1 item's draw (WP) | Home cover | Morale a merc gets | Morale to reach the next level | A gloomy merc (−1 / −2 old points, a trait 10% / 20% of the next level's Morale): as is; with the next need building early | With no linen ever: Morale | Prestige held / in use at the end | Gold at the start | Stock at the start (WP) | XP to next: a quester's quests / a home worker's weeks |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 1 | 3 (1 / 1 / 1); 5 | 1 | 4 (0) | 2.0 | 0.76 | 0.190 | 100% | 7.6 | 3 | 7.5 / 7.3; 9.4 / 9.2 | -1.0 (short: linen, or the Morale another way, e.g. T2 goods early) | 16 / 4 | 65 | 12.0 | 15: 1 quests / 1 weeks |
| 2 | 1 | 2 | 4.368 (1 / 1 / 2.2); 5 | 2 | 4 (4) | 4.9 | 1.09 | 0.190 | 100% | 10.9 | 6 | 10.6 / 10.3; 12.6 / 12.3 | 1.0 (short: linen, or the Morale another way, e.g. T2 goods early) | 26 / 7 | 15 | 8.4 | 32: 2.0 quests / 2.0 weeks |
| 3 | 3 | 4 | 5.703999999999999 (2 / 1 / 2.4); 5 | 3 | 7.9 (8) | 9.0 | 1.46 | 0.190 | 100% | 14.6 | 9 | 14.1 / 13.7; 16.0 / 15.6 | 2.9 (short: linen, or the Morale another way, e.g. T2 goods early) | 40 / 15 | -14 | 7.2 | 66: 4 quests / 4 weeks |
| 4 | 7 | 16.1 | 7.056 (2 / 1.2 / 3.3); 7 | 4 | 31.6 (15.9) | 14.0 | 1.85 | 0.190 | 100% | 18.5 | 12 | 17.9 / 17.3; 19.8 / 19.2 | 4.8 (short: linen, or the Morale another way, e.g. T2 goods early) | 59 / 44 | -61 | 20.5 | 277: 16.1 quests / 16.1 weeks |
| 5 | 23.1 | 16.1 | 8.472000000000001 (2 / 1.6 / 4.1); 8 | 5 | 29.6 (47.5) | 19.9 | 2.26 | 0.190 | 100% | 22.6 | 15 | 21.9 / 21.1; 21.9 / 21.1 | 6.7 (short: linen, or the Morale another way, e.g. T2 goods early) | 85 / 74 | -180 | 138.6 | 289: 16.1 quests / 16.1 weeks |
| 6 | 39.1 | 16.1 | 10 (2 / 2 / 5); 10 | 5 | 31.7 (77.1) | 27.4 | 2.71 | 0.190 | 100% | 27.1 | 19 | 26.1 / 25.2; 26.1 / 25.2 | 6.7 (short: linen, or the Morale another way, e.g. T2 goods early) | 119 / 109 | -296 | 330.5 | 301: 16.1 quests / 16.1 weeks |

**The T1 goods by maker** (D-1050, D-1053, R80): each basic good a week, WP: drawn (the mercs' items or rations, wood with the purchases' goods part of 1.4) = made (the producers and the squad on its standing makers, in proportion to its draw less the pull's goods of it: the squad's week counts as goods one for one, R1, D-1100 point 23) + the pull's goods of it (each looted good as itself, D-1100 point 11; the purchases' materials also what the row buys at the stall from Lv 3) + the stock. The opening holds each good's lowest point.

| Lv | Makers standing | Producers' and the squad's WP / the pull's T1 goods WP | vegetables: drawn / made / pull (+ stall); stock start → end | water: drawn / made / pull (+ stall); stock start → end | wood: drawn / made / pull (+ stall); stock start → end | linen: drawn / made / pull (+ stall); stock start → end | herbs: drawn / made / pull (+ stall); stock start → end | clay: drawn / made / pull (+ stall); stock start → end | stone: drawn / made / pull (+ stall); stock start → end | hides: drawn / made / pull (+ stall); stock start → end |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Work Yard, Farm | 2.02 / 0.05 | 0.57 / 0.29 / 0.01; 0.6 → 0.3 | 0.57 / 0 / 0.01; 1.4 → 0.8 | 3.37 / 1.73 / 0.01; 10.0 → 8.4 | 0.57 / 0 / 0.01; 0 → -0.6 | 0.57 / 0 / 0.01; 0 → -0.6 | 0 / 0 / 0.01; 0 → 0.0 | 0 / 0 / 0.01; 0 → 0.0 | 0 / 0 / 0.01; 0 → 0.0 |
| 2 | Work Yard, Farm | 4.91 / 0.08 | 0.83 / 1.04 / 0.01; 0.3 → 0.7 | 0.83 / 1.04 / 0.01; 0.8 → 1.3 | 2.23 / 2.82 / 0.01; 8.4 → 9.6 | 0.83 / 0 / 0.01; -0.6 → -2.2 | 0.83 / 0 / 0.01; -0.6 → -2.2 | 0 / 0 / 0.01; 0.0 → 0.0 | 0 / 0 / 0.01; 0.0 → 0.0 | 0 / 0 / 0.01; 0.0 → 0.0 |
| 3 | Work Yard, Farm, Hunter's Lodge | 9.05 / 0.23 | 1.09 / 2.29 / 0.03; 0.7 → 5.7 | 1.09 / 2.29 / 0.03; 1.3 → 6.2 | 2.46 / 3.41 / 0.03 (+ 0.86); 9.6 → 16.9 | 1.09 / 0 / 0.03; -2.2 → -6.4 | 1.09 / 1.06 / 0.03; -2.2 → -2.2 | 0 / 0 / 0.03; 0.0 → 0.1 | 0 / 0 / 0.03; 0.0 → 0.1 | 0 / 0 / 0.03; 0.0 → 0.1 |
| 4 | Work Yard, Farm, Hunter's Lodge | 14.04 / 0.30 | 1.34 / 3.97 / 0.04; 5.7 → 48.4 | 1.34 / 3.97 / 0.04; 6.2 → 49.0 | 2.72 / 4.80 / 0.04 (+ 1.10); 16.9 → 68.6 | 1.34 / 0 / 0.04; -6.4 → -27.4 | 1.34 / 1.31 / 0.04; -2.2 → -2.2 | 0 / 0 / 0.04; 0.1 → 0.7 | 0 / 0 / 0.04; 0.1 → 0.7 | 0 / 0 / 0.04; 0.1 → 0.7 |
| 5 | Work Yard, Farm, Hunter's Lodge, Tailor (+ the Farm's flax) | 19.86 / 0.37 | 1.61 / 5.48 / 0.05; 48.4 → 111.3 | 1.61 / 5.48 / 0.05; 49.0 → 111.8 | 2.35 / 5.76 / 0.05 (+ 0.66); 68.6 → 134.7 | 1.61 / 1.57 / 0.05; -27.4 → -27.4 | 1.61 / 1.57 / 0.05; -2.2 → -2.2 | 0.36 / 0 / 0.05 (+ 0.32); 0.7 → 0.8 | 0.16 / 0 / 0.05 (+ 0.12); 0.7 → 0.7 | 0.32 / 0 / 0.05 (+ 0.27); 0.7 → 0.7 |
| 6 | Work Yard, Farm, Hunter's Lodge, Tailor (+ the Farm's flax) | 27.44 / 0.45 | 1.90 / 7.72 / 0.06; 111.3 → 205.7 | 1.90 / 7.72 / 0.06; 111.8 → 206.2 | 2.16 / 7.93 / 0.06 (+ 0.20); 134.7 → 231.6 | 1.90 / 1.85 / 0.06; -27.4 → -27.4 | 1.90 / 1.85 / 0.06; -2.2 → -2.2 | 0.74 / 0.37 / 0.06 (+ 0.59); 0.8 → 5.3 | 0.33 / 0 / 0.06 (+ 0.28); 0.7 → 0.7 | 0.65 / 0 / 0.06 (+ 0.60); 0.7 → 0.7 |

**The T1 opening week by week, whole producers** (D-1054): each week every producer works one standing maker, the one whose goods hold the fewest weeks of their net draw (herbs and linen first until their week is covered: no opening stock); researched makers stand from week 2; the squad's members are hands among them (its 1x part as goods). Stock from the written opening (WP); the opening holds each good's lowest point of this ledger (from a zero stock) or the level ledger above.

| Week | Lv | Producers' work by maker (WP) | vegetables | water | wood | linen | herbs | clay | stone | hides | Gold |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | Library 1, Work Yard 1, squad 1 | 1.37 | 0.39 | 8.28 | 0 | 0 | 0 | 0 | 0 | 34 |
| 2 | 1 | Library 1, Work Yard 1, squad 1 | 1.26 | 1.26 | 5.63 | 0 | 0 | 0 | 0 | 0 | 2 |
| 3 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 1.43 | 1.48 | 6.42 | 0 | 0 | 0 | 0 | 0 | 19 |
| 4 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 1.51 | 1.60 | 6.71 | 0 | 0 | 0 | 0 | 0 | 21 |
| 5 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 2.35 | 1.52 | 6.40 | 0 | 0 | 0 | 0 | 0 | 23 |
| 6 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 3.17 | 1.59 | 6.64 | 0 | 0 | 0 | 0 | 0 | 39 |
| 7 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 3.38 | 1.76 | 7.38 | 0 | 0 | 0 | 0 | 0 | 54 |
| 8 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 3.58 | 1.98 | 8.06 | 0 | 0 | 0 | 0 | 0 | 69 |
| 9 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 2.90 | 2.39 | 9.43 | 0 | 0 | 0 | 0 | 0 | 84 |
| 10 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 2.25 | 2.80 | 10.80 | 0 | 0 | 0 | 0 | 0 | 98 |
| 11 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 1.62 | 3.21 | 12.16 | 0 | 0 | 0 | 0 | 0 | 113 |
| 12 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 2.46 | 3.27 | 12.36 | 0 | 0 | 0 | 0 | 0 | 127 |
| 13 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 3.22 | 3.33 | 12.62 | 0 | 0 | 0 | 0 | 0 | 140 |
| 14 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 3.43 | 3.54 | 13.27 | 0 | 0 | 0 | 0 | 0 | 153 |
| 15 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 3.63 | 3.70 | 13.97 | 0 | 0 | 0 | 0 | 0 | 166 |
| 16 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 3.77 | 3.90 | 14.66 | 0 | 0 | 0 | 0 | 0 | 178 |
| 17 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 4.54 | 3.96 | 14.85 | 0 | 0 | 0 | 0 | 0 | 190 |
| 18 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 5.28 | 4.01 | 15.05 | 0 | 0 | 0 | 0 | 0 | 202 |
| 19 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 5.70 | 4.17 | 15.44 | 0 | 0 | 0 | 0 | 0 | 214 |
| 20 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 5.87 | 4.32 | 16.07 | 0 | 0 | 0 | 0 | 0 | 225 |
| 21 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 5.12 | 4.72 | 17.40 | 0 | 0 | 0 | 0 | 0 | 236 |
| 22 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 4.39 | 5.12 | 18.72 | 0 | 0 | 0 | 0 | 0 | 247 |
| 23 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 3.69 | 5.52 | 20.03 | 0 | 0 | 0 | 0 | 0 | 257 |
| 24 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 4.46 | 5.56 | 20.19 | 0 | 0 | 0 | 0 | 0 | 267 |
| 25 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 5.20 | 5.61 | 20.35 | 0 | 0 | 0 | 0 | 0 | 277 |
| 26 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 5.58 | 5.71 | 20.81 | 0 | 0 | 0 | 0 | 0 | 287 |
| 27 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 5.70 | 5.90 | 21.42 | 0 | 0 | 0 | 0 | 0 | 298 |
| 28 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 5.87 | 6.04 | 22.02 | 0 | 0 | 0 | 0 | 0 | 307 |
| 29 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 6.57 | 6.09 | 22.17 | 0 | 0 | 0 | 0 | 0 | 316 |
| 30 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 7.24 | 6.13 | 22.32 | 0 | 0 | 0 | 0 | 0 | 325 |
| 31 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 7.74 | 6.22 | 22.57 | 0 | 0 | 0 | 0 | 0 | 334 |
| 32 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 7.84 | 6.41 | 23.11 | 0 | 0 | 0 | 0 | 0 | 342 |
| 33 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 7.01 | 6.75 | 24.45 | 0 | 0 | 0 | 0 | 0 | 350 |
| 34 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 6.22 | 7.14 | 25.73 | 0 | 0 | 0 | 0 | 0 | 358 |
| 35 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 5.45 | 7.53 | 27.00 | 0 | 0 | 0 | 0 | 0 | 366 |
| 36 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 6.16 | 7.56 | 27.12 | 0 | 0 | 0 | 0 | 0 | 375 |
| 37 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 6.85 | 7.59 | 27.24 | 0 | 0 | 0 | 0 | 0 | 383 |
| 38 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 7.41 | 7.68 | 27.41 | 0 | 0 | 0 | 0 | 0 | 390 |
| 39 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 7.57 | 7.81 | 27.93 | 0 | 0 | 0 | 0 | 0 | 397 |
| 40 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 7.72 | 7.94 | 28.44 | 0 | 0 | 0 | 0 | 0 | 404 |
| 41 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 8.35 | 7.98 | 28.56 | 0 | 0 | 0 | 0 | 0 | 411 |
| 42 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 8.96 | 8.01 | 28.67 | 0 | 0 | 0 | 0 | 0 | 418 |
| 43 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 9.50 | 8.04 | 28.83 | 0 | 0 | 0 | 0 | 0 | 425 |
| 44 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 9.63 | 8.22 | 29.24 | 0 | 0 | 0 | 0 | 0 | 432 |
| 45 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 8.75 | 8.55 | 30.54 | 0 | 0 | 0 | 0 | 0 | 438 |
| 46 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 7.89 | 8.93 | 31.79 | 0 | 0 | 0 | 0 | 0 | 444 |
| 47 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 7.07 | 9.30 | 33.02 | 0 | 0 | 0 | 0 | 0 | 450 |
| 48 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 7.72 | 9.33 | 33.11 | 0 | 0 | 0 | 0 | 0 | 456 |
| 49 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 8.35 | 9.35 | 33.20 | 0 | 0 | 0 | 0 | 0 | 462 |
| 50 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 8.96 | 9.38 | 33.28 | 0 | 0 | 0 | 0 | 0 | 467 |
| 51 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 9.21 | 9.50 | 33.62 | 0 | 0 | 0 | 0 | 0 | 472 |
| 52 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 9.31 | 9.62 | 34.10 | 0 | 0 | 0 | 0 | 0 | 478 |
| 53 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 9.88 | 9.65 | 34.18 | 0 | 0 | 0 | 0 | 0 | 483 |
| 54 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 10.44 | 9.67 | 34.26 | 0 | 0 | 0 | 0 | 0 | 488 |
| 55 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 10.97 | 9.69 | 34.34 | 0 | 0 | 0 | 0 | 0 | 493 |
| 56 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 11.15 | 9.81 | 34.67 | 0 | 0 | 0 | 0 | 0 | 498 |
| 57 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 10.22 | 10.13 | 35.94 | 0 | 0 | 0 | 0 | 0 | 503 |
| 58 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 9.31 | 10.50 | 37.15 | 0 | 0 | 0 | 0 | 0 | 508 |
| 59 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 8.44 | 10.87 | 38.36 | 0 | 0 | 0 | 0 | 0 | 512 |
| 60 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 9.05 | 10.88 | 38.42 | 0 | 0 | 0 | 0 | 0 | 517 |
| 61 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 9.63 | 10.90 | 38.47 | 0 | 0 | 0 | 0 | 0 | 521 |
| 62 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 10.19 | 10.91 | 38.53 | 0 | 0 | 0 | 0 | 0 | 525 |
| 63 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 10.64 | 10.93 | 38.68 | 0 | 0 | 0 | 0 | 0 | 529 |
| 64 | 2 | Library 1.50, Work Yard 1.50, squad 1.50 | 10.74 | 11.09 | 39.04 | 0 | 0 | 0 | 0 | 0 | 533 |

**The paper walkthrough of T2** (D-1048, D-1049, D-1165): 15.1 weeks a level (T2's 165 purchases x 0.8 bought by the peak / 1.75 tree purchases a week (its halves' rates 1.76 / 1.75: 2 less the Unknown drops, D-1058) / 5 levels); a rung every 3 weeks brings the manpower; a merc draws its row's goods (the producers' and the squad's WP, R1; items at 0.19 WP a tier-2 option, or a lower good raised by [+]). D-1103 point 669: T2's TX weeks (to Lv 8.84, week 83.0: 37% of the tier's) buy its 61 TX purchases (48.8 bought at 56 gold), its TX.5 weeks the TX ones left, then its 104 TX.5 purchases (83.2 at 78 gold); a level splits its weeks at the boundary. Gold at the boundary: 0; at the peak: 0, with 4.9 of the tier's bought purchases still unbought (0 TX, 4.9 TX.5; 4.9 waiting on gold) when T3 opens. The TX.5 weeks' purchases cost 6945 gold against the 6562 they have (the boundary's 0 + their own 6562): 383 gold short; the rate finds nothing to buy for 0 purchases (0 weeks).

| Lv | Half (its TX weeks) | From week | Weeks | Mercs → next (rungs; the limit the rungs paid give at its reach) | Squad / Morale staff / Prestige staff / producers | Purchases at the rate / bought (idle: none left in its half; backlog: waiting on gold) | Left unbought after it: TX / TX.5 | A level: need items / toggles / tier steps (its half's) | Effectiveness: target = steps + toggles + relics + gold levels (a Prestige building: its gold levels + its unique bonus, D-1103 point 1189) | Drawn a merc-week (tier items on) | Morale / Prestige / surplus share | Morale a merc gets → next level needs | Gold start → end (its use: purchases) | Prestige held / in use |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 7 | T2 (15.1) | 55.2 | 15.1 | 11.656000000000002 → 13.408 (4; 12) | 3 / 0 / 2.4 / 4.9 | 26.5 / 16.3 (idle 0; backlog 10.1) | 32.5 / 83.2 | 0 / 9.2 / 1.6 | 18% = 12% + 1% + 0% + 0% + 2% | 3.15 (2.3) | 76% / 23% / 0% | 31.5 → 25 | -460 → 0 | 166 / 166 |
| 8 | T2 (12.7) | 70.3 | 15.1 | 13.408 → 15.232000000000001 (5; 13) | 3 / 0 / 2.8 / 5.9 | 26.4 / 28.8 (idle 0; backlog 7.8) | 3.7 / 83.2 | 1.2 / 8.5 / 3.9 | 25% = 14% + 5% + 1% + 0% + 2% | 3.63 (4.1) | 74% / 24% / 0% | 36.3 → 32 | 0 → 0 | 229 / 229 |
| 9 | T2.5 (0) | 85.3 | 15.1 | 15.232000000000001 → 17.104 (5; 15) | 3 / 0 / 3.1 / 6.9 | 26.4 / 23.9 (idle 0; backlog 10.2) | 0 / 63.0 | 7.9 / 4.4 / 16.2 | 33% = 16% + 11% + 2% + 0% + 3% | 4.16 (5.7) | 73% / 25% / 0% | 41.6 → 39 | 0 → 0 | 313 / 313 |
| 10 | T2.5 (0) | 100.4 | 15.1 | 17.104 → 19 (5; 17) | 3 / 0 / 3.5 / 7.9 | 26.4 / 26.8 (idle 0; backlog 9.8) | 0 / 36.2 | 7.9 / 4.4 / 16.2 | 43% = 18% + 18% + 4% + 0% + 3% | 4.75 (7.4) | 72% / 27% / 0% | 47.5 → 46 | 0 → 0 | 425 / 425 |
| 11 | T2.5 (0) | 115.5 | 15.1 | 19 → 20.936000000000003 (5; 19) | 3 / 0 / 4 / 9 | 26.4 / 31.3 (idle 0; backlog 4.9) | 0 / 4.9 | 7.9 / 4.4 / 16.2 | 53% = 20% + 25% + 5% + 0% + 3% | 5.42 (9.4) | 70% / 28% / 0% | 54.2 → 53 | 0 → 0 | 582 / 534 |

**The paper walkthrough of T3** (D-1048, D-1049, D-1165): 21.1 weeks a level (T3's 189 purchases x 0.8 bought by the peak / 1.43 tree purchases a week (its halves' rates 1.44 / 1.43: 2 less the Unknown drops, D-1058) / 5 levels); a rung every 3 weeks brings the manpower; a merc draws its row's goods (the producers' and the squad's WP, R1; items at 0.19 WP a tier-3 option, or a lower good raised by [+]). D-1103 point 669: T3's TX weeks (to Lv 13.40, week 160.1: 28% of the tier's) buy its 53 TX purchases (42.4 bought at 143 gold), its TX.5 weeks the TX ones left, then its 136 TX.5 purchases (108.8 at 191 gold); a level splits its weeks at the boundary. Gold at the boundary: 76; at the peak: 208, with 0 of the tier's bought purchases still unbought (0 TX, 0 TX.5; 0 waiting on gold) when T4 opens. The TX.5 weeks' purchases cost 20781 gold against the 20989 they have (the boundary's 76 + their own 20913); the rate finds nothing to buy for 0 purchases (0 weeks).

| Lv | Half (its TX weeks) | From week | Weeks | Mercs → next (rungs; the limit the rungs paid give at its reach) | Squad / Morale staff / Prestige staff / producers | Purchases at the rate / bought (idle: none left in its half; backlog: waiting on gold) | Left unbought after it: TX / TX.5 | A level: need items / toggles / tier steps (its half's) | Effectiveness: target = steps + toggles + relics + gold levels (a Prestige building: its gold levels + its unique bonus, D-1103 point 1189) | Drawn a merc-week (tier items on) | Morale / Prestige / surplus share | Morale a merc gets → next level needs | Gold start → end (its use: purchases) | Prestige held / in use |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 12 | T3 (21.1) | 130.6 | 21.1 | 20.936000000000003 → 22.927999999999997 (7; 21) | 3 / 0 / 4.5 / 10.1 | 30.3 / 29.8 (idle 0; backlog 0.5) | 12.6 / 108.8 | 0 / 12.1 / 0 | 64% = 22% + 32% + 6% + 0% + 3% | 6.14 (0) | 68% / 30% / 0% | 61.4 → 60 | 0 → 0 | 773 / 773 |
| 13 | T3.5 (8.4) | 151.7 | 21.1 | 22.927999999999997 → 24.952 (7; 23) | 3 / 0 / 5.1 / 11.3 | 30.2 / 27.7 (idle 0; backlog 3.0) | 0 / 93.6 | 5.3 / 7.2 / 8.5 | 74% = 25% + 41% + 8% + 0% + 3% | 6.91 (1.7) | 67% / 32% / 0% | 69.1 → 68 | 0 → 0 | 1016 / 1016 |
| 14 | T3.5 (0) | 172.8 | 21.1 | 24.952 → 26.984 (7; 25) | 3 / 0 / 5.8 / 12.6 | 30.2 / 27.4 (idle 0; backlog 5.8) | 0 / 66.2 | 8.9 / 3.9 / 14.2 | 87% = 27% + 50% + 10% + 0% + 4% | 7.78 (3.9) | 65% / 33% / 0% | 77.8 → 76 | 0 → 0 | 1322 / 1322 |
| 15 | T3.5 (0) | 193.9 | 21.1 | 26.984 → 29 (7; 27) | 3 / 0 / 6.4 / 13.8 | 30.2 / 31.3 (idle 0; backlog 4.7) | 0 / 34.9 | 8.9 / 3.9 / 14.2 | 101% = 29% + 59% + 12% + 0% + 4% | 8.78 (6.5) | 64% / 35% / 0% | 87.8 → 86 | 0 → 0 | 1704 / 1704 |
| 16 | T3.5 (0) | 215.0 | 21.1 | 29 → 31.000000000000004 (7; 29) | 3 / 0 / 7 / 15 | 30.2 / 34.9 (idle 0; backlog 0) | 0 / 0 | 8.9 / 3.9 / 14.2 | 119% = 30% + 70% + 15% + 0% + 4% | 9.99 (9.9) | 62% / 36% / 0% | 99.9 → 98 | 0 → 208 | 2195 / 2154 |

**The paper walkthrough of T4** (D-1048, D-1049, D-1165): 25.9 weeks a level (T4's 143 purchases x 0.8 bought by the peak / 1.10 tree purchases a week (its halves' rates 1.11 / 1.10: 2 less the Unknown drops, D-1058) / 4 levels; Lv 20 twice (the grind), Lv 21 the cap); a rung every 3 weeks brings the manpower; a merc draws its row's goods (the producers' and the squad's WP, R1; items at 0.19 WP a tier-4 option, or a lower good raised by [+]). D-1103 point 669: T4's TX weeks (to Lv 18.95, week 286.4: 39% of the tier's) buy its 56 TX purchases (44.8 bought at 225 gold), its TX.5 weeks the TX ones left, then its 87 TX.5 purchases (69.6 at 310 gold); a level splits its weeks at the boundary. Gold at the boundary: 21729; at the peak: 5288, with 0 of the tier's bought purchases still unbought (0 TX, 0 TX.5; 0 waiting on gold) at the cap. The TX.5 weeks' purchases cost 21576 gold against the 88364 they have (the boundary's 21729 + their own 66635); the rate finds nothing to buy for 28.6 purchases (25.9 weeks).

| Lv | Half (its TX weeks) | From week | Weeks | Mercs → next (rungs; the limit the rungs paid give at its reach) | Squad / Morale staff / Prestige staff / producers | Purchases at the rate / bought (idle: none left in its half; backlog: waiting on gold) | Left unbought after it: TX / TX.5 | A level: need items / toggles / tier steps (its half's) | Effectiveness: target = steps + toggles + relics + gold levels (a Prestige building: its gold levels + its unique bonus, D-1103 point 1189) | Drawn a merc-week (tier items on) | Morale / Prestige / surplus share | Morale a merc gets → next level needs | Gold start → end (its use: purchases) | Prestige held / in use |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 17 | T4 (25.9) | 236.1 | 25.9 | 31.000000000000004 → 33 (9; 31) | 3 / 0 / 7.6 / 16.4 | 28.8 / 28.8 (idle 0; backlog 0) | 16.0 / 69.6 | 0 / 8.7 / 0 | 141% = 30% + 82% + 19% + 3% + 4% (Prestige: 2% + 1%) | 11.49 (0) | 61% / 37% / 0% | 114.9 → 113 | 208 → 1732 | 2793 / 2793 |
| 18 | T4 (24.5) | 262.0 | 25.9 | 33 → 35 (8; 33) | 3 / 0 / 8.2 / 18.2 | 28.8 / 17.6 (idle 11.2; backlog 0) | 0 / 68.0 | 0.6 / 8.5 / 0.0 | 167% = 30% + 95% + 24% + 10% + 4% (Prestige: 6% + 4%) | 13.28 (0) | 60% / 38% / 0% | 132.8 → 131 | 1732 → 3021 | 3511 / 3511 |
| 19 | T4.5 (0) | 287.9 | 25.9 | 35 → 37 (9; 35) | 3 / 0 / 8.8 / 20.1 | 28.5 / 28.5 (idle 0; backlog 0) | 0 / 39.6 | 10.5 / 4.6 / 0.3 | 194% = 30% + 108% + 29% + 20% + 5% (Prestige: 13% + 8%) | 15.28 (5.6) | 60% / 39% / 0% | 152.8 → 151 | 3021 → 0 | 4345 / 4262 |
| 20 | T4.5 (0) | 313.8 | 51.8 | 37 → 39 (17; 37) | 3 / 0 / 9.4 / 22.1 | 57.0 / 39.6 (idle 17.4; backlog 0) | 0 / 0 | 21.0 / 9.2 / 0.7 | 223% = 30% + 122% + 35% + 31% + 5% (Prestige: 19% + 12%) | 17.44 (12.8) | 59% / 40% / 0% | 174.4 → 173 | 0 → 5288 | 5293 / 4612 |
| 21 | T4.5 (0) | 365.6 | 0 | 39 → 39 (0; 40) | 3 / 0 / 10 / 24 | 0 / 0 (idle 0; backlog 0) | 0 / 0 | 0 / 0 / 0 | 250% = 30% + 135% + 40% + 40% + 5% (Prestige: 25% + 15%) | 19.67 (20) | 59% / 40% / 0% | 196.7 → cap | 5288 → 5288 | 5293 / 4612 |

**The old numbers reproduce the stall:** every tier-1 item drew the peak's 1.2 WP from Lv 1 (a ration 0.025 on top) and Lv 2 asked 10 Morale. The game's Lv 1 is 3 mercs with one producer (a quester and a Librarian), so the company drew 3.6 WP of vegetables a week against 1 made: the 15 vegetables lasted 5.8 weeks, a home worker needed 4.9 weeks of XP, and once the stock was out the Mess Hall gave 3.3 Morale against 10: nobody past Lv 1-2 (seeds 3 and 7, weeks 5-6).
<!-- balance:opening:end -->

### The opening simulation

T1 written week by week as a sensible player plays it, every step read from the engine's rules (D-1144, D-1103 point 612: "you should have a "simulation" of what the first few weeks look like"; `tools/balance/opening.mjs`; R118). It sets the written opening (R24-R26) and checks the thresholds (R34) and the grace pool (R119). The squad's week is the table's (R1): its 1x part as goods, its surplus as gold.

<!-- balance:simulation:start -->
|  | The simulation | The table |
|---|---|---|
| Starters | 3: F the founder (a 4★ battle skill, Leadership 2★), A (Lore 2★, the Librarian), B (Cooking 1½★ and a 2★ battle skill: the 2nd fighter, 75% of starts); Nature and Athletics 1★ each | 3 (Lv 1-2 rows 3 / 4.368) |
| Specific skills from recruits | a recruit holds a given specific skill at 16% (P.roster's slots over the 17 work skills): the 4th recruit brings Survival (the Hunter's Lodge, Medicine), the 5th Tailoring (the Tailor, Clothing), on expectation | every producer works at the row's merc WP (R22) |
| Week each level is reached (the leading merc) | Lv 2 2, Lv 3 -, Lv 4 -, Lv 5 -, Lv 6 -, Lv 7 - | Lv 2 1, Lv 3 3, Lv 4 7, Lv 5 23.1, Lv 6 39.1, Lv 7 55.2 |
| T2 opens (a merc at Lv 7) | not in the run | week 55.2 |
| The opening it needs (each good's lowest point over T1 on every biome, from the written opening never under 0) | 5.22 vegetables, 5.06 water, 52.5 wood, 0 herbs, 0 linen, 0 clay, 0 stone, 0 hides; 65 gold | R24-R26: the written opening |
| Grace weeks spent (P.prestige.grace, D-1103 point 612) | 0 | held never under in use on the table (R40) |
| T1 weeks with no progress (R118: no purchase, no skill level; D-1103 point 652) | weeks 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64 of 64 | every week (the designer's goal) |
| The largest stock over T1, in weeks of use (a good: its week's draw and the purchases' goods; gold: T1's mean spend a week) | vegetables 19.5 (week 56), water 19.4 (week 64), wood 68.3 (week 64), gold 304.6 (week 64); mean spend 2 gold a week | shown, not checked: no rule sizes "too much" yet (section 6 point 35) |
| The reward check (R101: booked as passed on the table) | passed at NaN% at a card of Lv 4 (3 easy cards, the squad's battle skill on 1 in 9 locations' gold curios): the quest's gold over its 1x part 0 gold against 0 passed; over T1 the plan ends at 315 gold at the odds, 498 passed (the written opening books it passed) | section 6 point 7 |

| Week | Lv | The player does | Squad (card Lv) | Mercs: Lv / Job skill Lv @ Job | Morale a merc → the next level asks | Prestige held / in use (grace) | Mercs / limit (rooms) | Gold | Stock (units): vegetables / water / wood / herbs / linen / clay |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | build Library; research Mess Hall; build Mess Hall; research Farm; build Farm | F (Lv 1) | F 1/1 @ quest, A 1/1 @ Library, B 1/1 @ Work Yard | 1.0 → 3 | 20 / 8 (3) | 3 / 5 (4) | 34 | 7.2 / 2.0 / 43.5 / 0 / 0 / 0 |
| 2 | 1 | research Tavern; build Tavern; Work Yard water yield; research Bathhouse; build Bathhouse | F (Lv 1) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 3 | 20 / 20 (3) | 3 / 5 (4) | 2 | 6.6 / 6.6 / 29.5 / 0 / 0 / 0 |
| 3 | 2 | rung 0 (◆22); rung 1 (◆25) | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 20 (3) | 3 / 5 (4) | 19 | 7.5 / 7.8 / 33.7 / 0 / 0 / 0 |
| 4 | 2 | Work Yard clay yield | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24 (3) | 3 / 5 (4) | 21 | 7.9 / 8.4 / 35.2 / 0 / 0 / 0 |
| 5 | 2 | 1 other T1 purchase (1 T1, 0 T1.5: 80% of the T1.5 ones tier steps; stone and hides from the stall) | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 23 | 12.4 / 8.0 / 33.6 / 0 / 0 / 0 |
| 6 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 39 | 16.6 / 8.3 / 34.9 / 0 / 0 / 0 |
| 7 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 54 | 17.7 / 9.2 / 38.7 / 0 / 0 / 0 |
| 8 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 69 | 18.8 / 10.4 / 42.3 / 0 / 0 / 0 |
| 9 (winter) | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 84 | 15.2 / 12.5 / 49.5 / 0 / 0 / 0 |
| 10 (winter) | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 98 | 11.8 / 14.7 / 56.7 / 0 / 0 / 0 |
| 11 (winter) | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 113 | 8.5 / 16.9 / 63.8 / 0 / 0 / 0 |
| 12 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 127 | 12.9 / 17.2 / 64.9 / 0 / 0 / 0 |
| 13 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 140 | 16.9 / 17.5 / 66.2 / 0 / 0 / 0 |
| 14 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 153 | 18.0 / 18.6 / 69.7 / 0 / 0 / 0 |
| 15 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 166 | 19.1 / 19.4 / 73.3 / 0 / 0 / 0 |
| 16 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 178 | 19.8 / 20.5 / 77.0 / 0 / 0 / 0 |
| 17 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 190 | 23.8 / 20.8 / 78.0 / 0 / 0 / 0 |
| 18 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 202 | 27.7 / 21.1 / 79.0 / 0 / 0 / 0 |
| 19 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 214 | 29.9 / 21.9 / 81.0 / 0 / 0 / 0 |
| 20 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 225 | 30.8 / 22.7 / 84.4 / 0 / 0 / 0 |
| 21 (winter) | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 236 | 26.9 / 24.8 / 91.3 / 0 / 0 / 0 |
| 22 (winter) | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 247 | 23.0 / 26.9 / 98.3 / 0 / 0 / 0 |
| 23 (winter) | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 257 | 19.4 / 29.0 / 105.2 / 0 / 0 / 0 |
| 24 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 267 | 23.4 / 29.2 / 106.0 / 0 / 0 / 0 |
| 25 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 277 | 27.3 / 29.4 / 106.8 / 0 / 0 / 0 |
| 26 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 287 | 29.3 / 30.0 / 109.3 / 0 / 0 / 0 |
| 27 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 298 | 29.9 / 31.0 / 112.4 / 0 / 0 / 0 |
| 28 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 307 | 30.8 / 31.7 / 115.6 / 0 / 0 / 0 |
| 29 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 316 | 34.5 / 32.0 / 116.4 / 0 / 0 / 0 |
| 30 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 325 | 38.0 / 32.2 / 117.2 / 0 / 0 / 0 |
| 31 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 334 | 40.6 / 32.7 / 118.5 / 0 / 0 / 0 |
| 32 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 342 | 41.1 / 33.7 / 121.3 / 0 / 0 / 0 |
| 33 (winter) | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 350 | 36.8 / 35.5 / 128.3 / 0 / 0 / 0 |
| 34 (winter) | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 358 | 32.7 / 37.5 / 135.1 / 0 / 0 / 0 |
| 35 (winter) | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 366 | 28.6 / 39.5 / 141.7 / 0 / 0 / 0 |
| 36 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 375 | 32.3 / 39.7 / 142.4 / 0 / 0 / 0 |
| 37 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 383 | 35.9 / 39.9 / 143.0 / 0 / 0 / 0 |
| 38 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 390 | 38.9 / 40.3 / 143.9 / 0 / 0 / 0 |
| 39 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 397 | 39.7 / 41.0 / 146.6 / 0 / 0 / 0 |
| 40 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 404 | 40.5 / 41.7 / 149.3 / 0 / 0 / 0 |
| 41 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 411 | 43.8 / 41.9 / 149.9 / 0 / 0 / 0 |
| 42 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 418 | 47.0 / 42.0 / 150.5 / 0 / 0 / 0 |
| 43 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 425 | 49.9 / 42.2 / 151.3 / 0 / 0 / 0 |
| 44 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 432 | 50.6 / 43.2 / 153.5 / 0 / 0 / 0 |
| 45 (winter) | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 438 | 45.9 / 44.9 / 160.3 / 0 / 0 / 0 |
| 46 (winter) | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 444 | 41.4 / 46.9 / 166.9 / 0 / 0 / 0 |
| 47 (winter) | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 450 | 37.1 / 48.8 / 173.4 / 0 / 0 / 0 |
| 48 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 456 | 40.5 / 49.0 / 173.8 / 0 / 0 / 0 |
| 49 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 462 | 43.8 / 49.1 / 174.3 / 0 / 0 / 0 |
| 50 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 467 | 47.0 / 49.2 / 174.7 / 0 / 0 / 0 |
| 51 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 472 | 48.4 / 49.9 / 176.5 / 0 / 0 / 0 |
| 52 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 478 | 48.9 / 50.5 / 179.0 / 0 / 0 / 0 |
| 53 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 483 | 51.9 / 50.6 / 179.4 / 0 / 0 / 0 |
| 54 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 488 | 54.8 / 50.8 / 179.9 / 0 / 0 / 0 |
| 55 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 493 | 57.6 / 50.9 / 180.3 / 0 / 0 / 0 |
| 56 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 498 | 58.6 / 51.5 / 182.0 / 0 / 0 / 0 |
| 57 (winter) | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 503 | 53.6 / 53.2 / 188.7 / 0 / 0 / 0 |
| 58 (winter) | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 508 | 48.9 / 55.1 / 195.0 / 0 / 0 / 0 |
| 59 (winter) | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 512 | 44.3 / 57.0 / 201.4 / 0 / 0 / 0 |
| 60 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 517 | 47.5 / 57.1 / 201.7 / 0 / 0 / 0 |
| 61 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 521 | 50.6 / 57.2 / 202.0 / 0 / 0 / 0 |
| 62 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 525 | 53.5 / 57.3 / 202.3 / 0 / 0 / 0 |
| 63 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 529 | 55.9 / 57.4 / 203.1 / 0 / 0 / 0 |
| 64 | 2 | - | F (Lv 2) | F 2/2 @ quest, A 2/2 @ Library, B 2/2 @ Work Yard | 4.8 → 6 | 25 / 24.935064935064936 (3) | 3 / 5 (4) | 533 | 56.4 / 58.2 / 204.9 / 0 / 0 / 0 |
<!-- balance:simulation:end -->

### Winter and the base's biome

The T1 weekly ledger through the first two winters on the Plains run (R104), then each good's lowest point by the base's biome, from no stock (R105).

<!-- balance:winter:start -->
| Week (the forecast from week 5; winter 9-11, 21-23) | Vegetables | Water | Wood | Clay | Stone | Hides |
|---|---|---|---|---|---|---|
| 4 | 1.51 | 1.60 | 6.71 | 0 | 0 | 0 |
| 8 | 3.58 | 1.98 | 8.06 | 0 | 0 | 0 |
| 9 (winter) | 2.90 | 2.39 | 9.43 | 0 | 0 | 0 |
| 10 (winter) | 2.25 | 2.80 | 10.80 | 0 | 0 | 0 |
| 11 (winter) | 1.62 | 3.21 | 12.16 | 0 | 0 | 0 |
| 12 | 2.46 | 3.27 | 12.36 | 0 | 0 | 0 |
| 20 | 5.87 | 4.32 | 16.07 | 0 | 0 | 0 |
| 21 (winter) | 5.12 | 4.72 | 17.40 | 0 | 0 | 0 |
| 22 (winter) | 4.39 | 5.12 | 18.72 | 0 | 0 | 0 |
| 23 (winter) | 3.69 | 5.52 | 20.03 | 0 | 0 | 0 |
| 24 | 4.46 | 5.56 | 20.19 | 0 | 0 | 0 |

| The base's biome (its gatherers) | Vegetables: lowest point (WP) | Water: lowest point (WP) | Wood: lowest point (WP) | Clay: lowest point (WP) | Stone: lowest point (WP) | Hides: lowest point (WP) |
|---|---|---|---|---|---|---|
| Plains | 0.94 | 0.89 | 1.79 | 0 | 0 | 0 |
| Forest (Hunter's Lodge +, Mine -) | 0.94 | 0.89 | 1.79 | 0 | 0 | 0 |
| Jungle (Farm +, Pasture -) | 0.92 | 0.89 | 1.79 | 0 | 0 | 0 |
| Riverlands (Farm +, Hunter's Lodge -) | 0.92 | 0.89 | 1.79 | 0 | 0 | 0 |
| Savanna (Hunter's Lodge +, Work Yard -) | 0.99 | 0.96 | 2.06 | 0 | 0 | 0 |
| Hills (Pasture +, Farm -) | 0.92 | 0.94 | 1.79 | 0 | 0 | 0 |
| Mountains (Mine +, Pasture -) | 0.94 | 0.89 | 1.79 | 0 | 0 | 0 |
| Waterside (Work Yard +, Hunter's Lodge -) | 0.84 | 0.87 | 1.55 | 0 | 0 | 0 |
| Marsh (Work Yard +, Farm -) | 0.87 | 0.87 | 1.55 | 0 | 0 | 0 |
| Taiga (Hunter's Lodge +, Farm -) | 0.92 | 0.94 | 1.79 | 0 | 0 | 0 |
| Tundra (Pasture +, Farm -) | 0.92 | 0.94 | 1.79 | 0 | 0 | 0 |
| Desert (Work Yard +, Farm -) | 0.87 | 0.87 | 1.55 | 0 | 0 | 0 |
| Volcanic (Mine +, Farm -) | 0.92 | 0.94 | 1.79 | 0 | 0 | 0 |

The opening holds each good's highest of these, rounded up, and the run from it never dips (the fixed point): 5.22 vegetables, 5.06 water, 52.50 wood, 0 clay, 0 stone, 0 hides.
<!-- balance:winter:end -->

### Morale and Terror

The options and item sizes by tier (R30, R31-R33), the Morale and Terror to reach each level (R34), a thrall's upkeep, Defiance and the peg (R37-R39).

<!-- balance:morale:start -->
| Tier | Peak Lv | Goods a merc needs at the peak (WP a week) | The tier's full Morale goods (WP a merc week) | Options (goods items to the tier + its rooms) | **One option's draw (WP a merc week)** | Its Morale (shown) | Thralls: dread goods at the peak (T less the staff service) | Dread options (to the tier) | **A dread item's draw at the tier** (the mercs' completeness rule, D-1069, D-1103 point 1348) | Its Terror | Against a merc's per-option draw |
|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | 6 | 2.71 | 2.67 | 14 + 0 | 0.190 | 1.9 | 2.22 | 6 | 0.246 | 2.5 | 1.27x |
| T2 | 11 | 5.42 | 5.14 | 27 + 0 | 0.190 | 1.9 | 3.67 | 18 | 0.246 | 2.5 | 1.22x |
| T3 | 16 | 9.99 | 8.95 | 47 + 0 | 0.190 | 1.9 | 5.52 | 30 | 0.246 | 2.5 | 1.16x |
| T4 | 21 | 19.67 | 12.76 | 67 + 0 | 0.190 | 1.9 | 10.32 | 42 | 0.246 | 2.5 | 0.84x |

**Completeness** (R31, R36, D-1103 point 1348): every need item draws 0.190 WP a merc-week, a merc's Lv 21 Morale goods over all 67 items; a merc's Morale goods fill T1, then each lower tier to 90% at T3, then its own tier. The items on over every option open to the tier at its peak: T1 50%, T2 64%, T3 74%, T4 100%.

| Level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Morale to reach it | 0 | 3 | 6 | 9 | 12 | 15 | 19 | 25 | 32 | 39 | 46 | 53 | 60 | 68 | 76 | 86 | 98 | 113 | 131 | 151 | 173 |
| Terror to reach it (a thrall: 0.79 of a merc's Morale goods, staff service and wage, the share derived from parity, D-1103 point 1269) | 0 | 3 | 6 | 9 | 13 | 17 | 21 | 25 | 29 | 33 | 38 | 44 | 50 | 56 | 63 | 70 | 80 | 92 | 107 | 123 | 140 |
| A thrall's upkeep T: its staff service + its dread goods (WP, D-1067) | 0.60: 0 + 0.60 | 0.86: 0 + 0.86 | 1.23: 0 + 1.23 | 1.54: 0 + 1.54 | 1.87: 0 + 1.87 | 2.22: 0 + 2.22 | 2.57: 0.04 + 2.53 | 2.95: 0.15 + 2.80 | 3.37: 0.32 + 3.04 | 3.83: 0.53 + 3.30 | 4.44: 0.76 + 3.67 | 5.01: 1.02 + 3.99 | 5.62: 1.34 + 4.28 | 6.30: 1.70 + 4.61 | 7.10: 2.10 + 5.00 | 8.05: 2.54 + 5.52 | 9.24: 3.02 + 6.22 | 10.72: 3.56 + 7.16 | 12.31: 4.15 + 8.16 | 14.02: 4.79 + 9.23 | 15.78: 5.46 + 10.32 |
| Its Defiance (the row's Merc WP, D-1063) | 1.01 | 1.54 | 2.08 | 2.64 | 3.24 | 3.92 | 4.72 | 5.63 | 6.67 | 7.85 | 9.18 | 10.63 | 12.21 | 14 | 16.10 | 18.61 | 21.69 | 25.34 | 29.45 | 33.89 | 38.50 |
| Thralls a master handles, the Chamber's toggles off / on (its row's E holds their net) | 4 / 4 | 4 / 4 | 4 / 4 | 4 / 4 | 4 / 4 | 4 / 4 | 3.95 / 4 | 3.83 / 4 | 3.67 / 4 | 3.50 / 4 | 3.35 / 4 | 3.21 / 4 | 3.07 / 4 | 2.94 / 4 | 2.82 / 4 | 2.72 / 4 | 2.64 / 4 | 2.58 / 4 | 2.53 / 4 | 2.49 / 4 | 2.46 / 4 |
| A thrall company's parity: the share at which it nets what a merc company nets (R37; z the lowest at Lv 11 / 16 / 21, rounded down) | 1.168 | 1.063 | 0.985 | 0.911 | 0.867 | 0.849 | 0.858 | 0.860 | 0.858 | 0.854 | 0.842 | 0.836 | 0.829 | 0.822 | 0.816 | 0.811 | 0.807 | 0.801 | 0.799 | 0.797 | 0.796 |
| Staff service a merc at the row | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Tier-1 items that reach it | 0 | 2 | 4 | 5 | 7 | 8 | 10 | 14 | 14 + | 14 + | 14 + | 14 + | 14 + | 14 + | 14 + | 14 + | 14 + | 14 + | 14 + | 14 + | 14 + |
<!-- balance:morale:end -->

**The need items a merc has on, level by level** (D-1103 point 1347; tables.mjs `needs`): the walkthrough's merc. T1 counts the basic needs served (Entertainment and Quarters left, R36); from T2 a tier's items are the row's Morale goods a merc over the tier's item size, the lower tiers kept at the previous peak's (R123). The paper picks no goods past T1, only their count: which of a tier's options a merc has on is the player's choice (each gives 10 Morale per WP of goods). The designer: "show the table that shows the expected goods at each level", after "my mercs rn are around level 10. They have all T1 needs fulfilled, but T2 needs only two out of 21?"

<!-- balance:needs:start -->
| Lv | From week (weeks at it) | Morale goods a merc (WP a week) | Need items on a merc: T1 / T2 / T3 / T4 | New items this level | Completeness: of the options open to its tier | Staff service a merc (Morale) | Morale a merc gets → the next level needs |
|---|---|---|---|---|---|---|---|
| 1 | 0 (1) | 0.76 | 4 / – / – / – | 4 | 4 of 14 = 15% | 0 | 7.6 → 3 |
| 2 | 1 (2) | 1.09 | 5.7 / – / – / – | 1.7 | 5.7 of 14 = 21% | 0 | 10.9 → 6 |
| 3 | 3 (4) | 1.46 | 7.6 / – / – / – | 1.9 | 7.6 of 14 = 28% | 0 | 14.6 → 9 |
| 4 | 7 (16.1) | 1.85 | 9.7 / – / – / – | 2.0 | 9.7 of 14 = 35% | 0 | 18.5 → 12 |
| 5 | 23 (16.1) | 2.26 | 11.9 / – / – / – | 2.2 | 11.9 of 14 = 42% | 0 | 22.6 → 15 |
| 6 | 39 (16.1) | 2.71 | 14.2 / – / – / – | 2.3 | 14.2 of 14 = 50% | 0 | 27.1 → 19 |
| 7 | 55 (15.1) | 3.15 | 14 / 2.3 / – / – | 2.1 | 16.3 of 27 = 40% | 0 | 31.5 → 25 |
| 8 | 70 (15.1) | 3.63 | 14 / 4.1 / – / – | 1.8 | 18.1 of 27 = 45% | 0 | 36.3 → 32 |
| 9 | 85 (15.1) | 4.16 | 14 / 5.7 / – / – | 1.6 | 19.7 of 27 = 51% | 0 | 41.6 → 39 |
| 10 | 100 (15.1) | 4.75 | 14 / 7.4 / – / – | 1.7 | 21.4 of 27 = 57% | 0 | 47.5 → 46 |
| 11 | 115 (15.1) | 5.42 | 14 / 9.4 / – / – | 2.0 | 23.4 of 27 = 64% | 0 | 54.2 → 53 |
| 12 | 131 (21.1) | 6.14 | 14 / 11.4 / 0 / – | 2.1 | 25.4 of 47 = 49% | 0 | 61.4 → 60 |
| 13 | 152 (21.1) | 6.91 | 14 / 11.7 / 1.7 / – | 2.0 | 27.4 of 47 = 55% | 0 | 69.1 → 68 |
| 14 | 173 (21.1) | 7.78 | 14 / 11.7 / 3.9 / – | 2.1 | 29.6 of 47 = 60% | 0 | 77.8 → 76 |
| 15 | 194 (21.1) | 8.78 | 14 / 11.7 / 6.5 / – | 2.6 | 32.2 of 47 = 67% | 0 | 87.8 → 86 |
| 16 | 215 (21.1) | 9.99 | 14 / 11.7 / 9.9 / – | 3.4 | 35.6 of 47 = 74% | 0 | 99.9 → 98 |
| 17 | 236 (25.9) | 11.49 | 14 / 13 / 13.3 / 0 | 4.7 | 40.3 of 67 = 65% | 0 | 114.9 → 113 |
| 18 | 262 (25.9) | 13.28 | 14 / 13 / 19.0 / 0 | 5.8 | 46.0 of 67 = 73% | 0 | 132.8 → 131 |
| 19 | 288 (25.9) | 15.28 | 14 / 13 / 20 / 5.6 | 6.6 | 52.6 of 67 = 82% | 0 | 152.8 → 151 |
| 20 | 314 (51.8) | 17.44 | 14 / 13 / 20 / 12.8 | 7.1 | 59.8 of 67 = 91% | 0 | 174.4 → 173 |
| 21 | 366 (0) | 19.67 | 14 / 13 / 20 / 20 | 7.2 | 67 of 67 = 100% | 0 | 196.7 → cap |
<!-- balance:needs:end -->

**Every need item's goods** (D-1103 point 1348; tables.mjs `needGoods`): a merc-week's draw (every item of a tier the same, R31), in today's units (R79), and the company's week of it at the tier peaks, its items on even over the tier's own; the last column is that week over the Lv 21 row's Merc WP, its whole chain's work. The designer: "Before i can see drop consumption i need to see your computed wp per goods first for each tier".

<!-- balance:needGoods:start -->
| Tier | Need | Item | Good | WP a merc-week | Units a merc-week | Company WP a week at Lv 11 | Company WP a week at Lv 16 | Company WP a week at Lv 21 | Workers' worth at Lv 21 (its whole chain) |
|---|---|---|---|---|---|---|---|---|---|
| T1 | Clothing | Linen | linen | 0.190 | 1 | 3.62 | 5.52 | 7.43 | 0.19 |
| T1 | Clothing | Hats | hats | 0.190 | 1 | 3.62 | 5.52 | 7.43 | 0.19 |
| T1 | Drink | Water | water | 0.190 | 1 | 3.62 | 5.52 | 7.43 | 0.19 |
| T1 | Drink | Milk | milk | 0.190 | 1 | 3.62 | 5.52 | 7.43 | 0.19 |
| T1 | Entertainment | Smokeleaf | smokeleaf | 0.190 | 1 | 3.62 | 5.52 | 7.43 | 0.19 |
| T1 | Entertainment | Games | games | 0.190 | 1 | 3.62 | 5.52 | 7.43 | 0.19 |
| T1 | Food | Vegetables | vegetables | 0.190 | 1 | 3.62 | 5.52 | 7.43 | 0.19 |
| T1 | Food | Fruit | fruit | 0.190 | 1 | 3.62 | 5.52 | 7.43 | 0.19 |
| T1 | Hygiene | Hot bath | wood | 0.190 | 1 | 3.62 | 5.52 | 7.43 | 0.19 |
| T1 | Hygiene | Salt scrub | salt | 0.190 | 1 | 3.62 | 5.52 | 7.43 | 0.19 |
| T1 | Medicine | Herbs | herbs | 0.190 | 1 | 3.62 | 5.52 | 7.43 | 0.19 |
| T1 | Medicine | Bandages | bandages | 0.190 | 1 | 3.62 | 5.52 | 7.43 | 0.19 |
| T1 | Quarters | Blankets | hides | 0.190 | 1 | 3.62 | 5.52 | 7.43 | 0.19 |
| T1 | Quarters | Plank bunks | planks | 0.190 | 1 | 3.62 | 5.52 | 7.43 | 0.19 |
| T2 | Clothing | Basic clothes | basic clothes | 0.190 | 1 | 2.61 | 4.97 | 7.43 | 0.19 |
| T2 | Clothing | Boots | boots | 0.190 | 1 | 2.61 | 4.97 | 7.43 | 0.19 |
| T2 | Drink | Juice | juice | 0.190 | 1 | 2.61 | 4.97 | 7.43 | 0.19 |
| T2 | Drink | Grog | grog | 0.190 | 1 | 2.61 | 4.97 | 7.43 | 0.19 |
| T2 | Entertainment | Art | art | 0.190 | 1 | 2.61 | 4.97 | 7.43 | 0.19 |
| T2 | Entertainment | Pipeweed | pipeweed | 0.190 | 1 | 2.61 | 4.97 | 7.43 | 0.19 |
| T2 | Food | Meal | meal | 0.190 | 1 | 2.61 | 4.97 | 7.43 | 0.19 |
| T2 | Food | Meat | meat | 0.190 | 1 | 2.61 | 4.97 | 7.43 | 0.19 |
| T2 | Hygiene | Privy paper | parchment | 0.190 | 1 | 2.61 | 4.97 | 7.43 | 0.19 |
| T2 | Hygiene | Lye wash | lye | 0.190 | 1 | 2.61 | 4.97 | 7.43 | 0.19 |
| T2 | Medicine | Salve | salve | 0.190 | 1 | 2.61 | 4.97 | 7.43 | 0.19 |
| T2 | Medicine | Candles | candles | 0.190 | 1 | 2.61 | 4.97 | 7.43 | 0.19 |
| T2 | Quarters | Furniture | furniture | 0.190 | 1 | 2.61 | 4.97 | 7.43 | 0.19 |
| T3 | Clothing | Cloak | cloak | 0.190 | 1 | 0 | 2.74 | 7.43 | 0.19 |
| T3 | Clothing | Gloves | gloves | 0.190 | 1 | 0 | 2.74 | 7.43 | 0.19 |
| T3 | Clothing | Buckles | buckles | 0.190 | 1 | 0 | 2.74 | 7.43 | 0.19 |
| T3 | Drink | Beer | beer | 0.190 | 1 | 0 | 2.74 | 7.43 | 0.19 |
| T3 | Drink | Wine | wine | 0.190 | 1 | 0 | 2.74 | 7.43 | 0.19 |
| T3 | Drink | Mead | mead | 0.190 | 1 | 0 | 2.74 | 7.43 | 0.19 |
| T3 | Entertainment | Sweet resin | sweet resin | 0.190 | 1 | 0 | 2.74 | 7.43 | 0.19 |
| T3 | Entertainment | Reading nights | books | 0.190 | 1 | 0 | 2.74 | 7.43 | 0.19 |
| T3 | Entertainment | Figurines | figurines | 0.190 | 1 | 0 | 2.74 | 7.43 | 0.19 |
| T3 | Food | Bread | bread | 0.190 | 1 | 0 | 2.74 | 7.43 | 0.19 |
| T3 | Food | Jerky | jerky | 0.190 | 1 | 0 | 2.74 | 7.43 | 0.19 |
| T3 | Food | Preserved food | preserved food | 0.190 | 1 | 0 | 2.74 | 7.43 | 0.19 |
| T3 | Hygiene | Soap | soap | 0.190 | 1 | 0 | 2.74 | 7.43 | 0.19 |
| T3 | Hygiene | Incense | incense | 0.190 | 1 | 0 | 2.74 | 7.43 | 0.19 |
| T3 | Hygiene | Towels | wool | 0.190 | 1 | 0 | 2.74 | 7.43 | 0.19 |
| T3 | Medicine | Potion | potion | 0.190 | 1 | 0 | 2.74 | 7.43 | 0.19 |
| T3 | Medicine | Wound wash | moonshine | 0.190 | 1 | 0 | 2.74 | 7.43 | 0.19 |
| T3 | Medicine | Holy water | holy water | 0.190 | 1 | 0 | 2.74 | 7.43 | 0.19 |
| T3 | Quarters | Cushions | cushions | 0.190 | 1 | 0 | 2.74 | 7.43 | 0.19 |
| T3 | Quarters | Velvet drapes | velvet | 0.190 | 1 | 0 | 2.74 | 7.43 | 0.19 |
| T4 | Clothing | Fine clothes | fine clothes | 0.190 | 1 | 0 | 0 | 7.43 | 0.19 |
| T4 | Clothing | Fine boots | fine boots | 0.190 | 1 | 0 | 0 | 7.43 | 0.19 |
| T4 | Clothing | Jewelry | jewelry | 0.190 | 1 | 0 | 0 | 7.43 | 0.19 |
| T4 | Drink | Liqueur | liqueur | 0.190 | 1 | 0 | 0 | 7.43 | 0.19 |
| T4 | Drink | Mulled wine | mulled wine | 0.190 | 1 | 0 | 0 | 7.43 | 0.19 |
| T4 | Drink | Iced drinks | frost essence | 0.190 | 1 | 0 | 0 | 7.43 | 0.19 |
| T4 | Entertainment | Opium den | opium | 0.190 | 1 | 0 | 0 | 7.43 | 0.19 |
| T4 | Entertainment | Fine art | fine art | 0.190 | 1 | 0 | 0 | 7.43 | 0.19 |
| T4 | Entertainment | Magicians | tomes | 0.190 | 1 | 0 | 0 | 7.43 | 0.19 |
| T4 | Food | Sweets | sweets | 0.190 | 1 | 0 | 0 | 7.43 | 0.19 |
| T4 | Food | Feast | feast | 0.190 | 1 | 0 | 0 | 7.43 | 0.19 |
| T4 | Food | Roast | roast | 0.190 | 1 | 0 | 0 | 7.43 | 0.19 |
| T4 | Hygiene | Perfume | fragrance | 0.190 | 1 | 0 | 0 | 7.43 | 0.19 |
| T4 | Hygiene | Lotions | lotions | 0.190 | 1 | 0 | 0 | 7.43 | 0.19 |
| T4 | Hygiene | Steam room | fire essence | 0.190 | 1 | 0 | 0 | 7.43 | 0.19 |
| T4 | Medicine | Medicines | medicines | 0.190 | 1 | 0 | 0 | 7.43 | 0.19 |
| T4 | Medicine | Spirit essence | spirit essence | 0.190 | 1 | 0 | 0 | 7.43 | 0.19 |
| T4 | Medicine | Elixir | elixir | 0.190 | 1 | 0 | 0 | 7.43 | 0.19 |
| T4 | Quarters | Luxury furniture | luxury furniture | 0.190 | 1 | 0 | 0 | 7.43 | 0.19 |
| T4 | Quarters | Armour stands | armour | 0.190 | 1 | 0 | 0 | 7.43 | 0.19 |
<!-- balance:needGoods:end -->

**The thrall walkthrough:** a company that builds the Prison when T2 opens, every captive broken into a thrall (an upper bound), against the same manpower in mercs.

<!-- balance:thralls:start -->
| Tier | Opens (week) | Captives a week (one every N weeks) | Captives over the tier | Thralls held by its peak (all broken, an upper bound) | Dread items on to hold its first level | To climb past its peak (of the options) | Masters at the peak (toggles on): Defiance / a master's Control, whole | Their manpower | Thralls' net less the masters' upkeep (WP a week) | The same manpower in mercs | Gain (whole masters) | Gain at the exact masters (the peg) | Of the company's WP (whole) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T2 | 55.2 | 0.017 (60.2) | 1.3 | 1.3 | 9 | 15 of 18 | 0.31 → 1 | 1.6 | 0.3 | 5.8 | -5.5 | 0.8 | -3.7% |
| T3 | 130.6 | 0.015 (67.8) | 1.6 | 2.8 | 14 | 22.8 of 30 | 0.7 → 1 | 2.4 | 19.5 | 20.2 | -0.8 | 4.8 | -0.2% |
| T4 | 236.1 | 0.014 (70.3) | 1.8 | 4.7 | 21 | 35 of 42 (Lv 21, the cap) | 1.16 → 2 | 4.3 | 65.7 | 80.1 | -14.4 | 17.8 | -1.1% |
<!-- balance:thralls:end -->

**The leeway each game difficulty leaves** (D-1103 point 1337; derive.mjs `th.leeway`). The paper is balanced at 100% of the need and dread goods. A difficulty draws `difficulty.needs` of them (Hard 0.95, Normal 0.75, Easy 0.5; the points unchanged, point 975), so a company keeps the rest as spare WP, shown here in mercs' worth of the row's Merc WP. A merc company: (1 − needs) × its mercs' Morale goods (T1: the walkthrough's draw, plus the stock the T1 row carries, R24; under 0 at Lv 1-2 the opening pays). A thrall company (from T2, point 1276): its parity gap at 100% ((parity − z) × its thralls × (U + w), R37) plus (1 − needs) × its mercs' Morale goods and its thralls' dread goods. Normal's and Easy's +1 / +2 manpower (point 1212) is not counted. The designer: "can we just adjust this number so on normal you have 3-5 manpower leeawy at level 21" (Normal's 0.75 gives 3.5 a merc company and about 5 a thrall company, so the number stays), "yeah i think this is fine".

<!-- balance:leeway:start -->
| Lv | Merc WP | Merc company: Hard (0.95) | Merc company: Normal (0.75) | Merc company: Easy (0.5) | Thrall company: Hard (0.95) | Thrall company: Normal (0.75) | Thrall company: Easy (0.5) |
|---|---|---|---|---|---|---|---|
| 1 | 1.01 | 0.8 | 1.2 | 1.8 | – | – | – |
| 2 | 1.54 | 0.8 | 1.4 | 2.2 | – | – | – |
| 3 | 2.08 | 0.7 | 1.5 | 2.5 | – | – | – |
| 4 | 2.64 | 0.6 | 1.6 | 2.8 | – | – | – |
| 5 | 3.24 | 0.4 | 1.6 | 3.1 | – | – | – |
| 6 | 3.92 | 0.3 | 1.7 | 3.5 | – | – | – |
| 7 | 4.72 | 0.4 | 1.9 | 3.9 | 0.9 | 2.9 | 5.3 |
| 8 | 5.63 | 0.4 | 2.2 | 4.3 | 1.1 | 3.2 | 5.9 |
| 9 | 6.67 | 0.5 | 2.4 | 4.8 | 1.2 | 3.4 | 6.3 |
| 10 | 7.85 | 0.5 | 2.6 | 5.2 | 1.2 | 3.6 | 6.7 |
| 11 | 9.18 | 0.6 | 2.8 | 5.6 | 1.2 | 3.8 | 7.1 |
| 12 | 10.63 | 0.6 | 3.0 | 6.0 | 1.2 | 4.0 | 7.4 |
| 13 | 12.21 | 0.6 | 3.2 | 6.5 | 1.2 | 4.1 | 7.7 |
| 14 | 14.00 | 0.7 | 3.5 | 6.9 | 1.2 | 4.2 | 8.0 |
| 15 | 16.10 | 0.7 | 3.7 | 7.4 | 1.2 | 4.3 | 8.3 |
| 16 | 18.61 | 0.8 | 3.9 | 7.8 | 1.2 | 4.4 | 8.5 |
| 17 | 21.69 | 0.8 | 4.1 | 8.2 | 1.1 | 4.6 | 8.8 |
| 18 | 25.34 | 0.9 | 4.3 | 8.6 | 1.1 | 4.7 | 9.2 |
| 19 | 29.45 | 0.9 | 4.5 | 9.1 | 1.1 | 4.9 | 9.6 |
| 20 | 33.89 | 1.0 | 4.8 | 9.5 | 1.1 | 5.1 | 10.0 |
| 21 | 38.50 | 1.0 | 5.0 | 10.0 | 1.2 | 5.3 | 10.4 |
<!-- balance:leeway:end -->

**Morale and Prestige in WP at the tier peaks** (R13):

<!-- balance:units:start -->
| Lv | Merc WP | Morale share | **Morale a merc (WP a week)** | shown | Manpower | **Prestige held (company WP)** | shown | Prestige a merc (WP) |
|---|---|---|---|---|---|---|---|---|
| 1 | 1.01 | 75% | **0.8** | 8 | 3 | **0** | 0 | 0 |
| 6 | 3.92 | 77% | **2.7** | 27 | 10 | **7.5** | 75 | 0.7 |
| 11 | 9.18 | 70% | **5.4** | 54 | 19 | **41.5** | 415 | 2.2 |
| 16 | 18.61 | 62% | **10.0** | 100 | 29 | **168.4** | 1684 | 5.8 |
| 21 | 38.50 | 59% | **19.7** | 197 | 39 | **525.3** | 5253 | 13.5 |
<!-- balance:units:end -->

### Manpower and rooms

The company's manpower (the Core Balancing Table's row, R8) against the limit the rungs give (R77), and the rooms the company buys at each level with their price (R121; D-1103 point 930: rising room by room).

<!-- balance:manpower:start -->
| Lv | Tier | The company (Core Balancing Table manpower) | The limit the rungs bring by the level's reach (its target row) | Rooms bought at this level (the beds after) | Each one's price (goods WP + gold, before x base.housing.price) |
|---|---|---|---|---|---|
| 1 | T1 | 3 | 5 (5) | - | - |
| 2 | T1 | 4.368 | 5 (5) | room 1 (8 beds) | 0.3 WP + 7 gold |
| 3 | T1 | 5.703999999999999 | 5 (6) | - | - |
| 4 | T1 | 7.056 | 7 (7) | - | - |
| 5 | T1 | 8.472000000000001 | 8 (8) | room 2 (12 beds) | 0.8 WP + 17 gold |
| 6 | T1 | 10 | 10 (10) | - | - |
| 7 | T2 | 11.656000000000002 | 12 (12) | - | - |
| 8 | T2 | 13.408 | 13 (13) | room 3 (16 beds) | 3 WP + 61 gold |
| 9 | T2 | 15.232000000000001 | 15 (15) | - | - |
| 10 | T2 | 17.104 | 17 (17) | room 4 (20 beds) | 4 WP + 79 gold |
| 11 | T2 | 19 | 19 (19) | - | - |
| 12 | T3 | 20.936000000000003 | 21 (21) | room 5 (24 beds) | 7 WP + 141 gold |
| 13 | T3 | 22.927999999999997 | 23 (23) | - | - |
| 14 | T3 | 24.952 | 25 (25) | room 6 (28 beds) | 8.7 WP + 173 gold |
| 15 | T3 | 26.984 | 27 (27) | - | - |
| 16 | T3 | 29 | 29 (29) | room 7 (32 beds) | 11.4 WP + 229 gold |
| 17 | T4 | 31.000000000000004 | 31 (31) | - | - |
| 18 | T4 | 33 | 33 (33) | room 8 (36 beds) | 30.4 WP + 609 gold |
| 19 | T4 | 35 | 35 (35) | - | - |
| 20 | T4 | 37 | 37 (37) | room 9 (40 beds) | 40.2 WP + 804 gold |
| 21 | T4 | 39 | 40 (39) | - | - |
<!-- balance:manpower:end -->

### Prestige and time

The Prestige a purchase holds and the rungs (R40, R41, R77); the purchases by tier, the weeks a level and the XP to next (R49-R51).

<!-- balance:prestige:start -->
| Lv | 6 | 11 | 16 | 21 |
|---|---|---|---|---|
| Prestige held (shown) | 85 | 425 | 1704 | 5293 |
| A purchase of the tier holds | 4 | 9 | 27 | 48 |

| Rung | 0 | 1 | 2 | 3 | 4 | 5 | 9 | 14 | 19 | 29 | 39 | 59 | 79 | 99 | 104 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Week (a rung every 3) | 3 | 6 | 9 | 12 | 15 | 18 | 30 | 45 | 60 | 90 | 120 | 180 | 240 | 300 | 315 |
| Prestige held it needs | 22 | 25 | 28 | 31 | 34 | 38 | 56 | 83 | 116 | 216 | 376 | 1007 | 2345 | 4898 | 6368 |
| Manpower it adds | 0 | 0 | 1 | 0 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 1 | 0 | 0 |
| Manpower limit after it | 5 | 5 | 6 | 6 | 7 | 7 | 8 | 10 | 12 | 15 | 18 | 25 | 32 | 38 | 40 |

105 rungs in all; the manpower limit starts at 5 and ends at 40. A maxed Prestige building holds 534.
<!-- balance:prestige:end -->

<!-- balance:time:start -->
| Tier | Purchases in the tree | Tier | Build | Toggle | Special | Yield | Slot | Room | of them need items and servings | Holding Prestige | Bought (80%) | Tree purchases a week (its halves' purchases over their weeks at each half's rate, D-1165) | Weeks in the tier | Weeks a free level (Lv 1-3 the designer's, R28) | ΔPrestige over the tier | **Prestige a purchase holds** |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | 136 | 47 | 44 | 0 | 7 | 18 | 10 | 3 | 7 | 34 | 108.8 | 1.97 | 55.2 | 16.1 | 84.8 | 4 (4.02: the held at the end of Lv 6, the tier's peak) |
| T2 | 165 | 54 | 3 | 31 | 17 | 28 | 4 | 3 | 25 | 60 | 132 | 1.75 | 75.3 | 15.1 | 340.0 | 9 (9.86: the held at the end of Lv 11, the tier's peak) |
| T3 | 189 | 51 | 0 | 31 | 42 | 27 | 2 | 4 | 32 | 75 | 151.2 | 1.43 | 105.5 | 21.1 | 1278.6 | 27 (27.56: the held at the end of Lv 16, the tier's peak) |
| T4 | 143 | 1 | 0 | 31 | 44 | 32 | 0 | 3 | 32 | 64 | 114.4 | 1.10 | 129.5 | 25.9 | 3589.1 | 48 (48.94: the held at the end of Lv 21, the tier's peak) |

By half-tier (D-1165; base/tree.ts nodeHalf): TX opens a tier's content, TX.5 improves it; a half lasts as long as its purchases take (D-1103 point 669): its weeks are the tier's weeks x its purchases' share of their time at each half's rate; its TX weeks buy TX purchases, its TX.5 weeks the TX ones left then TX.5's.

| Half | Its levels (by the weeks) | Purchases | Tier | Build | Toggle | Special | Yield | Slot | Room | of them need items and servings | Holding Prestige | Bought (80%) | Tree purchases a week | Weeks its purchases take at that rate | Weeks the half has (D-1103 point 669) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | 1 to 5.51 | 77 | 0 | 44 | 0 | 2 | 18 | 10 | 3 | 0 | 18 | 61.6 | 1.97 | 31.3 | 31.3 |
| T1.5 | 5.51 to 7 | 59 | 47 | 0 | 0 | 5 | 0 | 0 | 0 | 7 | 16 | 47.2 | 1.97 | 23.9 | 23.9 |
| T2 | 7 to 8.84 | 61 | 3 | 3 | 17 | 3 | 28 | 4 | 3 | 0 | 44 | 48.8 | 1.76 | 27.8 | 27.8 |
| T2.5 | 8.84 to 12 | 104 | 51 | 0 | 14 | 14 | 0 | 0 | 0 | 25 | 16 | 83.2 | 1.75 | 47.5 | 47.5 |
| T3 | 12 to 13.40 | 53 | 0 | 0 | 17 | 3 | 27 | 2 | 4 | 0 | 43 | 42.4 | 1.44 | 29.5 | 29.5 |
| T3.5 | 13.40 to 17 | 136 | 51 | 0 | 14 | 39 | 0 | 0 | 0 | 32 | 32 | 108.8 | 1.43 | 76.0 | 76.0 |
| T4 | 17 to 18.95 | 56 | 0 | 0 | 17 | 4 | 32 | 0 | 3 | 0 | 48 | 44.8 | 1.11 | 40.3 | 50.4 |
| T4.5 | 18.95 to 21 | 87 | 1 | 0 | 14 | 40 | 0 | 0 | 0 | 32 | 16 | 69.6 | 1.10 | 63.3 | 79.1 |

633 purchases in all. Derived, not a target: Lv 20 is reached about week 314, Lv 21 (the grind, x2 Lv 20's weeks) about week 366.

| Level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Merc XP to next | 15 | 32 | 66 | 277 | 289 | 301 | 294 | 305 | 316 | 328 | 339 | 491 | 506 | 522 | 538 | 554 | 699 | 719 | 738 | 1516 |
| Skill XP to next | 10 | 20 | 40 | 161 | 161 | 161 | 151 | 151 | 151 | 151 | 151 | 211 | 211 | 211 | 211 | 211 | 259 | 259 | 259 | 518 |
<!-- balance:time:end -->

### Prices and the Contracts Office

One price a tier at its middle row (R49), its goods and gold parts; the office's prices from the peg (R46, R53).

<!-- balance:prices:start -->
| Half | Its levels (by the weeks: Lv L begins at L) | Priced at row (its middle week; row L at the middle of its weeks) | Progress WP a week (at that row) | Purchases a week | Price of a purchase (WP) | (gold) | Its goods part (WP) | Its gold part | Its materials by line (each required, an even share, D-1136) | Purchases in the tree | Tree purchases a week (less the things in kind, D-1058) | Prestige it holds |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | 1 to 5.51 | 4.04 | 4.2 | 2 | 2.1 | 21 | 0.7 | 14 | Yard: 3.67 wood; Works: 3.67 wood; Halls: 3.67 wood; Gate: 3.67 wood | 77 | 1.97 | 4 |
| T1.5 | 5.51 to 7 | 5.76 | 5.9 | 2 | 2.9 | 29 | 1 | 19 | Yard: 2.62 clay + 2.62 stone; Works: 2.62 wood + 2.62 stone; Halls: 2.62 clay + 2.62 hides; Gate: 2.62 clay + 2.62 stone | 59 | 1.97 | 4 |
| T2 | 7 to 8.84 | 7.42 | 16.7 | 2 | 8.4 | 84 | 2.8 | 56 | Yard: 14.70 planks; Works: 14.70 planks; Halls: 14.70 planks; Gate: 14.70 planks | 61 | 1.76 | 9 |
| T2.5 | 8.84 to 12 | 9.92 | 23.5 | 2 | 11.7 | 117 | 3.9 | 78 | Yard: 10.24 planks + 10.24 bricks; Works: 10.24 bricks + 10.24 iron; Halls: 10.24 planks + 10.24 furniture; Gate: 10.24 bricks + 10.24 iron | 104 | 1.75 | 9 |
| T3 | 12 to 13.40 | 12.20 | 43.1 | 2 | 21.5 | 215 | 7.2 | 143 | Yard: 18.90 bricks + 18.90 iron; Works: 18.90 bricks + 18.90 furniture; Halls: 18.90 furniture + 18.90 rugs; Gate: 18.90 bricks + 18.90 iron | 53 | 1.44 | 27 |
| T3.5 | 13.40 to 17 | 14.70 | 57.1 | 2 | 28.6 | 286 | 9.5 | 191 | Yard: 24.93 steel + 24.93 glassware; Works: 24.93 steel + 24.93 glassware; Halls: 24.93 rugs + 24.93 velvet; Gate: 24.93 steel + 24.93 glassware | 136 | 1.43 | 27 |
| T4 | 17 to 18.95 | 17.47 | 168.9 | 2 | 84.5 | 845 | 28.2 | 225 | Yard: 148.03 steel; Works: 74.02 steel + 74.02 glassware; Halls: 74.02 velvet + 74.02 rugs; Gate: 148.03 steel | 56 | 1.11 | 48 |
| T4.5 | 18.95 to 21 | 19.74 | 232.8 | 2 | 116.4 | 1164 | 38.8 | 310 | Yard: 101.84 machinery + 101.84 hardwood; Works: 101.84 machinery + 101.84 glassware; Halls: 101.84 luxury furniture + 101.84 hardwood; Gate: 101.84 machinery + 101.84 hardwood | 87 | 1.10 | 48 |

D-1103 point 669: a half lasts as long as its purchases take: TX ends where the tier's TX purchases run out at its rate (T1 at week 31.3, Lv 5.51: 57% of its 55.2 weeks; T2 at week 83.0, Lv 8.84: 37% of its 75.3 weeks; T3 at week 160.1, Lv 13.40: 28% of its 105.5 weeks; T4 at week 286.4, Lv 18.95: 39% of its 129.5 weeks); each half is priced at its middle week, a fractional row read between its two rows (the paper's lerp). A worker slot keeps its tier's one price (D-1066: its own ladder), the key table's at the tier's middle row: T1 Lv 3 1.6 WP (0.5 WP + 11 gold); T2 Lv 9 10.1 WP (3.4 WP + 67 gold); T3 Lv 14 26.0 WP (8.7 WP + 173 gold); T4 Lv 19 104.8 WP (34.9 WP + 279 gold); it pays its tier's TX materials. A tier step its peak row's (D-1103 point 620): T1 -> T2 Lv 6 1 WP + 21 gold; T2 -> T3 Lv 11 4.6 WP + 92 gold; T3 -> T4 Lv 16 11.4 WP + 229 gold.
<!-- balance:prices:end -->

<!-- balance:office:start -->
| Office tier | Priced at Lv | Side incomes a week (WP) | Offers a week | Surplus an offer, S (WP) | Supply bundle (WP), paid 1.5x | Loan fee (x the merc's base work) | Relic / Captive buyer (x the floor) | The row's Effectiveness |
|---|---|---|---|---|---|---|---|---|
| T1 | 3 | 1.4 | 1 | 1.4 | 3.7-7.4 | - | - | 4% |
| T2 | 9 | 8.8 | 2 | 4.4 | 5.9-11.7 | 2.21x | 1.43x | 33% |
| T3 | 14 | 22.9 | 2 | 11.5 | 7.6-15.3 | 3.4x | 1.44x | 87% |
| T4 | 19 | 77.3 | 2 | 38.6 | 17.2-34.3 | 6.81x | 1.37x | 195% |
<!-- balance:office:end -->

### Quests and loot

The quest budgets (R42, R43, R45), the loot on paper (R56-R67), the ticket counts, the box rungs (R78), the Value anchors (R75), the captive requests (R54) and the Inn's rarity (R70).

<!-- balance:quests:start -->
| Quest | Threat Lv | Merc WP | Mercs | Mercs x WP | Items | Multiplier | Budget (WP) | Gold | Items' share | Of the company's week | Quests winnable with the pack | Surplus on a win | Surplus expected | Its loot half pays (value a gold of budget: gold / goods / in kind, E-0382) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Easy | 6 | 3.92 | 2 | 7.8 | - | 2.15x | 16.9 | 169 | 0% | 48% | 95% | 9.4 | 5.2 | 0.65: 54% / 37% / 8% |
| Medium | 6 | 3.92 | 3 | 11.8 | 3.6 | 2.45x | 37.5 | 375 | 23% | 106% | 80% | 23.0 | 10.5 | 0.84: 44% / 23% / 33% |
| Medium | 11 | 9.18 | 3 | 27.5 | 7.7 | 2.45x | 86.2 | 862 | 22% | 59% | 80% | 52.8 | 24.1 | 0.84: 45% / 23% / 32% |
| Hard | 12 | 10.63 | 3 | 31.9 | 17.1 | 2.75x | 134.7 | 1347 | 35% | 72% | 70% | 88.6 | 35.2 | 1.04: 29% / 20% / 51% |
| Hard | 16 | 18.61 | 3 | 55.8 | 28.2 | 2.75x | 231.0 | 2310 | 34% | 50% | 70% | 152.0 | 60.5 | 1.04: 30% / 20% / 50% |
| Nightmare | 17 | 21.69 | 3 | 65.1 | 97.3 | 3.05x | 495.4 | 4954 | 60% | 85% | 60% | 346.8 | 113.8 | 1.26: 16% / 21% / 62% |
| Nightmare | 21 | 38.50 | 3 | 115.5 | 172.8 | 3.05x | 879.2 | 8792 | 60% | 67% | 60% | 615.7 | 202.7 | 1.26: 17% / 22% / 61% |
<!-- balance:quests:end -->

<!-- balance:loot:start -->
| Lv | Weekly quest | Coin share (D-1099 point 16) | Loot part (WP) | Value received a WP of it | Gold (WP, the gold half + the pull's, less the pack) | Goods at home value (WP) | In kind: tickets, items (WP) | The purchases' goods part (WP) | Of it bought at the stall | Morale goods the producers make (WP) | Recruit / captive / Material tickets a week | Lootboxes a week |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Easy | 88% | 0.7 | 1.10 | 0.6 | 0.1 | 0.0 | 0.3 | 0 | 2.3 | 0 / 0 / 0.052 | 0.09 |
| 2 | Easy | 87% | 1.0 | 1.09 | 0.9 | 0.1 | 0.0 | 0.7 | 0 | 4.8 | 0.042 / 0.008 / 0.105 | 0.17 |
| 3 | Easy | 87% | 2.7 | 1.08 | 2.5 | 0.2 | 0.1 | 1.1 | 0.9 | 8.3 | 0.280 / 0.054 / 0.104 | 0.03 |
| 6 | Easy | 88% | 5.1 | 1.08 | 4.8 | 0.4 | 0.1 | 2.0 | 1.7 | 27.1 | 0.291 / 0.056 / 0.097 | 0.03 |
| 7 | Medium | 78% | 18.0 | 1.05 | 9.3 | 1.3 | 1.9 | 4.6 | 3.2 | 37.2 | 0.233 / 0.045 / 0.302 | 0.02 |
| 9 | Medium | 79% | 25.2 | 1.05 | 13.3 | 1.8 | 2.5 | 5.9 | 4.1 | 64.1 | 0.235 / 0.045 / 0.289 | 0.02 |
| 11 | Medium | 79% | 34.5 | 1.05 | 18.2 | 2.5 | 3.4 | 8.1 | 5.6 | 104.2 | 0.236 / 0.046 / 0.288 | 0.02 |
| 12 | Hard | 65% | 67.4 | 1.04 | 18.7 | 4.7 | 11.9 | 10.1 | 5.4 | 130.1 | 0.226 / 0.044 / 0.371 | 0.02 |
| 14 | Hard | 66% | 87.5 | 1.04 | 25.2 | 6.0 | 14.7 | 12.4 | 6.4 | 196.4 | 0.226 / 0.044 / 0.363 | 0.02 |
| 16 | Hard | 65% | 115.5 | 1.04 | 32.9 | 7.9 | 19.7 | 16.3 | 8.4 | 293.4 | 0.226 / 0.044 / 0.363 | 0.02 |
| 17 | Nightmare | 50% | 297.2 | 1.05 | 19.7 | 24.0 | 70.0 | 28.9 | 4.8 | 360.6 | 0.223 / 0.043 / 0.399 | 0.02 |
| 19 | Nightmare | 50% | 403.5 | 1.05 | 27.4 | 32.6 | 94.6 | 38.3 | 5.7 | 541.0 | 0.223 / 0.043 / 0.398 | 0.02 |
| 21 | Nightmare | 51% | 527.5 | 1.05 | 38.0 | 42.9 | 121.7 | 50.7 | 7.8 | 775.5 | 0.223 / 0.043 / 0.393 | 0.02 |

| Ticket row | Weight (was 0.5 / 0.3 / 0.2) | Tickets a game from loot | The rows need | From the ladder (outside bonus) | How the need is counted |
|---|---|---|---|---|---|
| Recruit | 15.4 | 85.6 | 88 | 2 | the Lv 21 manpower (39) less the 3 starters less the ladder's 2 |
| Captive | 2.97 | 16.5 | 17 | 10 | half the recruits loot deals (D-1099 point 11: "half of mercs") |
| Relic | 223 | 117.4 | 120.5 | 12 | one relic a merc at the tier peaks, refilled at each anchor's star (D-1179; T1-T4: 0 / 28.5 / 43.5 / 58.5), less the ladder's, each tier (the Reliquary's 0 / 0 / 0 / 0 at the anchor's star or above sit outside, as the Inn's); loot deals T1 / T2 / T3 / T4 5.4 / 22.0 / 38.6 / 51.4, the ladder 2 / 3 / 4 / 3 |

**The box row** (R61, D-1100 point 14): its weight 1.38 is fitted so the highest box share a weight can bring under 10% is 10% (easy at Lv 1: 10%, 0% of it forced); a box's contents draw at its source's odds. Over 10% whatever the weight (a box is the only take-all row above Uncommon+, so a rarity where no ticket or item fits a small budget deals one): none. Boxes a game from loot: 8.1.

| Box rung | After rung | At Lv (week) | Worth (gold): a week of progress there (D-1099 point 23) |
|---|---|---|---|
| 1★ | 0 | 1 (0) | 9 |
| 2★ | 14 | 6 (39.1) | 61 |
| 3★ | 41 | 11 (115.5) | 277 |
| 4★ | 71 | 16 (215.0) | 686 |
| 5★ | 103 | 21 (365.6) | 2738 |

The ladder's recruit prizes past the first two unit tickets, as boxes (D-1099 point 25), [rung, star, worth]: [10, 1, 51] [19, 2, 61] [28, 2, 183] [37, 2, 238] [46, 3, 277] [55, 3, 466] [64, 3, 519] [73, 4, 686] [82, 4, 1566] [91, 4, 2095] [100, 4, 2412]. The ladder's consumable rungs pay a fixed table (D-1103 point 333, R87: P.prestige.ladder.rewards, written by E-0406 rewards.mts). The ladder's own tickets a game: 2 recruits, 10 captives, 12 relic Unknowns, 0 finished relics, 11 boxes.

| Anchor Lv | Relic from | Its value (gold) | Value star | Value bonus (the share divides by it) |
|---|---|---|---|---|
| 11 | the weekly quest's relic Unknown | 331 | 2★ | x1 |
| 16 | the weekly quest's relic Unknown | 1045 | 4★ | x1 |
| 21 | the weekly quest's relic Unknown | 4956 | 4★ | x1 |

| Broker's Hall (FT-109) at Lv | Captive Market merc (WP, no toggles) | Handler, toggles on (WP) | Average weekly captive (gold) | Its training (weeks of one Handler) | A Handler's toggle goods (WP a week) | S (gold) | Asked star's price | Team share of a job: no side quests | One every 4 weeks | Every 2 | Every week (harder) | A quest after its losses |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 6 | 3.9 | 3.9 | 173 | 4.4 | 0 | 26 | 15 | 0.82 | 0.85 | 0.88 | 0.95 | 2.04 |
| 11 | 7.7 | 10.7 | 292 | 2.7 | 1.5 | 60 | 50 | 0.73 | 0.78 | 0.83 | 0.94 | 1.96 |
| 16 | 12.7 | 24.6 | 418 | 1.7 | 5.9 | 151 | 120 | 0.63 | 0.71 | 0.79 | 0.98 | 1.92 |
| 21 | 23.6 | 53.4 | 632 | 1.2 | 14.9 | 507 | 300 | 0.54 | 0.70 | 0.86 | 1.22 | 2.13 |

| Inn / Captive Market at Lv | One worker's base WP | Effectiveness (whole, toggles on, as shown) | Ticket IR = k x WP x E |
|---|---|---|---|
| 1 | 1 | 101% | 12% |
| 6 | 3.5 | 112% | 46% |
| 11 | 6 | 153% | 107% |
| 16 | 8.5 | 219% | 218% |
| 21 | 11 | 350% | 450% |

k = 0.117 (INN_IR_TOP 4.5 / (base WP x E, its toggles on at what they show) at Lv 21). A reroll 10 gold.
<!-- balance:loot:end -->

### Effectiveness and relics

The sources and their sizes (R17-R20), the relic star table and the anchors (R72).

<!-- balance:effectiveness:start -->
| Source | Size | Opens | Price |
|---|---|---|---|
| Tier step | +10% each, T1 to T4 | a step a tier (the T1 step a tier-1 upgrade) | one purchase of its tier |
| Toggle | net +25% / 35% / 45% by its step, shown x2 | one a tier from T2; a step up a tier (a supplies upgrade) | one purchase to unlock, one a step; draws goods worth its net x the building's base WP a week |
| A relic's star table | by star 1-5★: 5% / 8% / 15% / 26% / 40% | from T2 (the split's first relic share); the quadratic through the designer's anchors (D-1046); D-1179: no building holds one, its half is in the toggles |
| The relic a unit holds | the star table on its unit's work and fights (half off its wanted Type, D-1179) | a work skill: working levels = the star's share x the merc's base WP / INCREMENT / (1 + the row's Effectiveness) (D-1061), a 3★ 15% and a 5★ 40% of its work at every level; Combat and Magic: ln(1 + the share) / ln(1.2) levels, the share of its damage on the fight's level table (D-1062): 1★ +0.3, 2★ +0.4, 3★ +0.8, 4★ +1.3, 5★ +1.8 |
| Gold level | +10% each | T4 only | 300 / 600 / 900 / 1200 / 2000 gold, each next x2; at production each past level 4 also holds Prestige, 20 more a level; 30 levels at most. The row: 89 levels at 16 production and 10 Prestige buildings, 61500 gold by Lv 21 (D-1103 points 3057, 3061, 4105, 4109) |
| A trait | +10% of its owner's own work in one building with toggles | every background and personality trait; none for the rest | free; the split counts 1 / 2 / 3 / 4 / 5% at Lv 1 / 6 / 11 / 16 / 21 (D-1103 points 4102, 4105) |
| A Prestige building's unique bonus | up to +30%; the table counts half, +15% | T4 only, as the gold levels (none at Lv 16, the whole at Lv 21) | out of a Prestige building's gold levels, so its row holds (D-1103 point 1189) |

| Lv | Target | Tier steps | Toggles (net) | Relics (the merc's) | Gold levels | Traits | A Prestige building: gold levels + unique bonus |
|---|---|---|---|---|---|---|---|
| 6 | 12% | 10% | 0% | 0% | 0% | 2% | 0% + 0% |
| 11 | 53% | 20% | 25% | 5% | 0% | 3% | 0% + 0% |
| 16 | 119% | 30% | 70% | 15% | 0% | 4% | 0% + 0% |
| 21 | 250% | 30% | 135% | 40% | 40% | 5% | 25% + 15% |

| Lv | Relics' share (the designer's) | Relics (the designer's anchors) | Star | A relic's share | The star table gives | In the split now (the merc's, D-1179) |
|---|---|---|---|---|---|---|
| 11 | 5% | 1 | 1★ | 5% | 5% | 5% |
| 16 | 15% | 1 | 3★ | 15% | 15% | 15% |
| 21 | 40% | 1 | 5★ | 40% | 40% | 40% |
<!-- balance:effectiveness:end -->

### Battle items

<!-- balance:items:start -->
| Battle item | Tier | Its budget (merc WP) | Pinned at Lv | **Value (WP)** | Gold | Goods a quest, before the Arsenal's discount |
|---|---|---|---|---|---|---|
| Climbing rope | T1 | 0.33 | 3 | 0.69 | 7 | 3.62 rope |
| Whetstone | T1 | 0.33 | 3 | 0.69 | 7 | 3.62 stone |
| Padded jack | T1 | 0.33 | 3 | 0.69 | 7 | 3.62 hides |
| Map | T2 | 0.33 | 9 | 2.22 | 22 | 11.65 parchment |
| Healing draught | T2 | 0.33 | 9 | 2.22 | 22 | 11.65 salve |
| Smelling salts | T2 | 0.33 | 9 | 2.22 | 22 | 11.65 salt |
| Coating: Venom | T3 | 1.30 | 14 | 18.21 | 182 | 95.59 acid |
| Coating: Corrosive | T3 | 1.30 | 14 | 18.21 | 182 | 95.59 acid |
| Coating: Soulbane | T3 | 1.30 | 14 | 18.21 | 182 | 95.59 acid |
| Withering rite | T3 | 1.30 | 14 | 18.21 | 182 | 95.59 charms |
| Null ward | T3 | 1.30 | 14 | 18.21 | 182 | 95.59 charms |
| Vigil charm | T3 | 1.30 | 14 | 18.21 | 182 | 95.59 charms |
| Fire ward scroll | T3 | 1.30 | 14 | 18.21 | 182 | 95.59 magic scrolls |
| Frost ward scroll | T3 | 1.30 | 14 | 18.21 | 182 | 95.59 magic scrolls |
| Storm ward scroll | T3 | 1.30 | 14 | 18.21 | 182 | 95.59 magic scrolls |
| Shrapnel Bomb | T3 | 1.30 | 14 | 18.21 | 182 | 95.59 bombs |
| Spirit Bomb | T3 | 1.30 | 14 | 18.21 | 182 | 95.59 bombs |
| Dark Bomb | T3 | 1.30 | 14 | 18.21 | 182 | 95.59 bombs |
| Turn undead scroll | T4 | 4.20 | 19 | 123.68 | 1237 | 324.63 spirit essence + 324.63 magic scrolls |
| Coating: Melting | T4 | 4.20 | 19 | 123.68 | 1237 | 324.63 fire essence + 324.63 acid |
| Chilling elixir | T4 | 4.20 | 19 | 123.68 | 1237 | 324.63 frost essence + 324.63 elixir |
| Blinding smoke | T4 | 4.20 | 19 | 123.68 | 1237 | 324.63 dark essence + 324.63 bombs |
<!-- balance:items:end -->

### Goods: values, units and recipes

R79, R80.

<!-- balance:goods:start -->
| Good | Tier | Standard cost (WP, the recipe split, R80) | Unit (R79: a need good pinned at its tier's item; another at its tier's unit, else in its window) | **Value a unit (WP)** | Gold | Need item | Draw a merc week (units, its item) | Made at: inputs a unit → work a unit (WP) |
|---|---|---|---|---|---|---|---|---|
| vegetables | T1 | 1 | T1 item (pinned) | 0.190 | 1.9 | T1 | 1 | Farm: gathered → 0.1905 |
| grain | T1 | 1 | T1 unit | 0.190 | 1.9 | - | - | Farm: gathered → 0.1905 |
| flax | T1 | 1 | T1 item (pinned) | 0.190 | 1.9 | T1 dread | 1.29 | Farm: gathered → 0.1905 |
| fruit | T1 | 1 | T1 item (pinned) | 0.190 | 1.9 | T1 | 1 | Farm: gathered → 0.1905 |
| flowers | T1 | 1 | T1 unit | 0.190 | 1.9 | - | - | Farm: gathered → 0.1905 |
| smokeleaf | T1 | 1 | T1 item (pinned) | 0.190 | 1.9 | T1 | 1 | Farm: gathered → 0.1905 |
| mandrake | T4 | 1.453 | T4 unit | 0.190 | 1.9 | - | - | Farm: 0.1247 growth serum → 0.1667 |
| eggs | T1 | 1 | T1 unit | 0.190 | 1.9 | - | - | Pasture: gathered → 0.1905 |
| milk | T1 | 1.250 | T1 item (pinned) | 0.190 | 1.9 | T1 | 1 | Pasture: 0.17 vegetables → 0.1581; Pasture: 0.17 grain → 0.1581 |
| meat | T2 | 1.250 | T2 item (pinned) | 0.190 | 1.9 | T2 | 1 | Pasture: 0.17 vegetables → 0.1581; Pasture: 0.17 grain → 0.1581 |
| wool | T2 | 1.250 | T2 item (pinned) | 0.190 | 1.9 | T3 | 1 | Pasture: 0.17 vegetables → 0.1581; Pasture: 0.17 grain → 0.1581 |
| fertilizer | T2 | 1 | T1 unit | 0.190 | 1.9 | - | - | Pasture: gathered → 0.1905 |
| bones | T2 | 1.250 | T2 unit | 0.190 | 1.9 | - | - | Pasture: 0.17 vegetables → 0.1581; Pasture: 0.17 grain → 0.1581 |
| silk | T4 | 1.734 | T4 unit | 0.190 | 1.9 | - | - | Pasture: 0.1225 fruit + 0.1899 soap → 0.131 |
| hides | T1 | 1 | T1 item (pinned) | 0.190 | 1.9 | T1 | 1 | Hunter's Lodge: gathered → 0.1905 |
| herbs | T1 | 1 | T1 item (pinned) | 0.190 | 1.9 | T1 | 1 | Hunter's Lodge: gathered → 0.1905 |
| fish | T1 | 1 | T1 item (pinned) | 0.190 | 1.9 | T2 dread | 1.29 | Hunter's Lodge: gathered → 0.1905 |
| mushrooms | T1 | 1 | T1 unit | 0.190 | 1.9 | - | - | Hunter's Lodge: gathered → 0.1905 |
| beasts | T4 | 1.750 | T4 item (pinned) | 0.190 | 1.9 | T4 dread | 1.29 | Hunter's Lodge: 0.4 cages + 0.1071 meat → 0.0939 |
| wood | T1 | 1 | T1 item (pinned) | 0.190 | 1.9 | T1 (build material) | 1 | Work Yard: gathered → 0.1905 |
| water | T1 | 1 | T1 item (pinned) | 0.190 | 1.9 | T1 | 1 | Work Yard: gathered → 0.1905 |
| sand | T1 | 1 | T1 unit | 0.190 | 1.9 | - | - | Work Yard: gathered → 0.1905 |
| clay | T1 | 1 | T1 unit | 0.190 | 1.9 | - | - | Work Yard: gathered → 0.1905 |
| bricks | T2 | 1.500 | T2 unit | 0.190 | 1.9 | - | - | Work Yard: 0.15 clay + 0.1667 coal → 0.1302 |
| hardwood | T4 | 1.430 | T4 unit | 0.190 | 1.9 | - | - | Work Yard: 0.4809 steel tools → 0.0989 |
| stone | T1 | 1 | T1 item (pinned) | 0.190 | 1.9 | T2 dread (build material) | 1.29 | Mine: gathered → 0.1905 |
| ore | T1 | 1 | T1 unit | 0.190 | 1.9 | - | - | Mine: gathered → 0.1905 |
| coal | T2 | 1 | T1 unit | 0.190 | 1.9 | - | - | Mine: gathered → 0.1905 |
| salt | T1 | 1 | T1 item (pinned) | 0.190 | 1.9 | T1 | 1 | Mine: gathered → 0.1905 |
| gems | T4 | 1.703 | T4 unit | 0.190 | 1.9 | - | - | Mine: 0.1688 stone + 0.1224 bombs → 0.135 |
| woodenware | T2 | 1.250 | T2 unit | 0.190 | 1.9 | - | - | Workshop: 0.189 wood → 0.1545 |
| planks | T1 | 1.250 | T1 item (pinned) | 0.190 | 1.9 | T1 (build material) | 1 | Workshop: 0.189 wood → 0.1545 |
| rope | T1 | 1.250 | T1 item (pinned) | 0.190 | 1.9 | T2 dread | 1.29 | Workshop: 0.105 flax → 0.1705 |
| furniture | T2 | 1.313 | T2 item (pinned) | 0.190 | 1.9 | T2 (build material) | 1 | Workshop: 0.2375 planks → 0.1453 |
| practice weapons | T2 | 1.625 | T2 item (pinned) | 0.190 | 1.9 | T3 dread | 1.29 | Workshop: 0.1918 planks + 0.2019 leather → 0.1155 |
| cushions | T3 | 1.625 | T3 item (pinned) | 0.190 | 1.9 | T3 | 1 | Workshop: 0.2019 linen + 0.1212 wool → 0.1289 |
| luxury furniture | T4 | 2.193 | T4 item (pinned) | 0.190 | 1.9 | T4 (build material) | 1 | Workshop: 0.154 hardwood + 0.1848 cushions + 0.2057 velvet → 0.0868 |
| glassware | T3 | 1.875 | T3 unit | 0.190 | 1.9 | - | - | Workshop: 0.126 sand + 0.1 lye + 0.14 coal → 0.1208 |
| linen | T1 | 1.250 | T1 item (pinned) | 0.190 | 1.9 | T1 | 1 | Tailor: 0.1 flax → 0.1714 |
| rags | T1 | 1.250 | T1 item (pinned) | 0.190 | 1.9 | T1 dread | 1.29 | Tailor: 0.26 hides → 0.141 |
| leather | T1 | 1.250 | T1 unit | 0.190 | 1.9 | - | - | Tailor: 0.26 hides → 0.141 |
| basic clothes | T2 | 1.313 | T2 item (pinned) | 0.190 | 1.9 | T2 | 1 | Tailor: 0.2381 linen → 0.1451; Tailor: 0.1429 wool → 0.1633 |
| boots | T2 | 1.313 | T2 item (pinned) | 0.190 | 1.9 | T2 | 1 | Tailor: 0.2381 leather → 0.1451 |
| hats | T1 | 1.313 | T1 item (pinned) | 0.190 | 1.9 | T1 | 1 | Tailor: 0.1 grain → 0.1714; Tailor: 0.1429 wool → 0.1633 |
| buckles | T3 | 1.688 | T3 item (pinned) | 0.190 | 1.9 | T3 | 1 | Tailor: 0.1852 leather + 0.3556 iron → 0.0875 |
| cloak | T3 | 1.625 | T3 item (pinned) | 0.190 | 1.9 | T3 | 1 | Tailor: 0.1154 wool + 0.1 oil → 0.1495; Tailor: 0.2644 velvet → 0.1401 |
| gloves | T3 | 1.625 | T3 item (pinned) | 0.190 | 1.9 | T3 | 1 | Tailor: 0.1923 leather + 0.1154 wool → 0.1319 |
| velvet | T3 | 1.719 | T3 item (pinned) | 0.190 | 1.9 | T3 (build material) | 1 | Tailor: 0.1818 linen + 0.1 dye → 0.1368 |
| fine clothes | T4 | 1.996 | T4 item (pinned) | 0.190 | 1.9 | T4 | 1 | Tailor: 0.1303 silk + 0.1566 linen + 0.1628 hides → 0.1048 |
| fine boots | T4 | 2.141 | T4 item (pinned) | 0.190 | 1.9 | T4 | 1 | Tailor: 0.146 leather + 0.1971 buckles + 0.1 dye → 0.1061 |
| iron | T1 | 1.500 | T1 unit | 0.190 | 1.9 | - | - | Smithy: 0.1083 ore + 0.1 wood → 0.1508; Smithy: 0.1083 ore + 0.1083 coal → 0.1492 |
| iron tools | T2 | 1.688 | T2 unit | 0.190 | 1.9 | - | - | Smithy: 0.2311 iron + 0.1144 planks → 0.1247 |
| chains | T2 | 1.375 | T2 item (pinned) | 0.190 | 1.9 | T3 dread | 1.29 | Smithy: 0.2836 iron → 0.1365 |
| cages | T3 | 1.750 | T3 item (pinned) | 0.190 | 1.9 | T3 dread | 1.29 | Smithy: 0.2414 steel + 0.2043 chains → 0.1056 |
| armaments | T3 | 2 | T3 unit | 0.190 | 1.9 | - | - | Smithy: 0.195 iron + 0.1 planks + 0.1016 leather → 0.1149 |
| steel | T3 | 1.625 | T3 unit | 0.190 | 1.9 | - | - | Smithy: 0.24 iron + 0.1 coal → 0.1257 |
| steel tools | T4 | 1.719 | T4 item (pinned) | 0.190 | 1.9 | T4 dread (durable) | 1.29 | Smithy: 0.2458 steel + 0.1123 planks → 0.1223 |
| armour | T4 | 2.063 | T4 item (pinned) | 0.190 | 1.9 | T4 | 1 | Smithy: 0.2048 steel + 0.1733 chains + 0.1 linen → 0.0994 |
| machinery | T4 | 2.031 | T4 unit | 0.190 | 1.9 | - | - | Smithy: 0.208 steel + 0.1 rope + 0.1 oil → 0.1128 |
| fine armaments | T4 | 2.264 | T4 unit | 0.190 | 1.9 | - | - | Smithy: 0.2297 armaments + 0.1866 steel + 0.1 hardwood → 0.0921 |
| oil | T1 | 1.250 | T1 unit | 0.190 | 1.9 | - | - | Alchemy Lab: 0.403 fish → 0.1137; Alchemy Lab: 0.155 flax → 0.161 |
| lye | T2 | 1.500 | T2 item (pinned) | 0.190 | 1.9 | T2 | 1 | Alchemy Lab: 0.2325 wood + 0.2325 water → 0.1019 |
| soap | T3 | 1.938 | T3 item (pinned) | 0.190 | 1.9 | T3 | 1 | Alchemy Lab: 0.1 oil + 0.12 lye + 0.1 flowers → 0.1295 |
| fragrance | T4 | 2.133 | T4 item (pinned) | 0.190 | 1.9 | T4 | 1 | Alchemy Lab: 0.1 flowers + 0.2407 moonshine + 0.3236 glassware → 0.0639 |
| bombs | T3 | 1.813 | T3 unit | 0.190 | 1.9 | - | - | Alchemy Lab: 0.3741 pottery + 0.2138 coal + 0.1283 fertilizer → 0.0541 |
| dye | T3 | 1.625 | T3 unit | 0.190 | 1.9 | - | - | Alchemy Lab: 0.1192 flowers + 0.1431 lye → 0.1405; Alchemy Lab: 0.31 mushrooms + 0.1431 lye → 0.1042 |
| acid | T3 | 1.664 | T3 item (pinned) | 0.190 | 1.9 | T3 dread | 1.29 | Alchemy Lab: 0.1164 flowers + 0.3085 moonshine → 0.1096; Alchemy Lab: 0.3027 mushrooms + 0.3085 moonshine → 0.0741 |
| growth serum | T4 | 1.813 | T4 unit | 0.190 | 1.9 | - | - | Alchemy Lab: 0.1283 fertilizer + 0.1603 bones + 0.4276 mana → 0.0541 |
| elixir | T4 | 2.168 | T4 item (pinned) | 0.190 | 1.9 | T4 | 1 | Alchemy Lab: 0.1299 mandrake + 0.3519 potion + 0.3351 honey → 0.0349 |
| lotions | T4 | 2.328 | T4 item (pinned) | 0.190 | 1.9 | T4 | 1 | Apothecary: 0.1 milk + 0.2013 honey + 0.1 oil + 0.1678 salve → 0.0821 |
| bandages | T1 | 1.313 | T1 item (pinned) | 0.190 | 1.9 | T1 | 1 | Apothecary: 0.2381 linen → 0.1451 |
| salve | T2 | 1.563 | T2 item (pinned) | 0.190 | 1.9 | T2 | 1 | Apothecary: 0.208 herbs + 0.1 oil → 0.1318 |
| pipeweed | T2 | 1.563 | T2 item (pinned) | 0.190 | 1.9 | T2 | 1 | Apothecary: 0.1 smokeleaf + 0.19 woodenware → 0.1353 |
| potion | T3 | 1.969 | T3 item (pinned) | 0.190 | 1.9 | T3 | 1 | Apothecary: 0.1651 herbs + 0.254 mana + 0.2262 glassware → 0.0676 |
| sweet resin | T3 | 1.563 | T3 item (pinned) | 0.190 | 1.9 | T3 | 1 | Apothecary: 0.1 smokeleaf + 0.3 honey → 0.1143 |
| medicines | T4 | 2.133 | T4 item (pinned) | 0.190 | 1.9 | T4 | 1 | Apothecary: 0.1538 bandages + 0.1 bones + 0.2308 potion → 0.0982 |
| tea | T4 | 2.188 | T4 unit | 0.190 | 1.9 | - | - | Apothecary: 0.1 flowers + 0.1286 sugar + 0.2143 honey + 0.1 milk → 0.0871 |
| opium | T4 | 2.109 | T4 item (pinned) | 0.190 | 1.9 | T4 | 1 | Apothecary: 0.1852 sweet resin + 0.2111 glassware + 0.1 flowers → 0.096 |
| gruel | T1 | 1.500 | T1 item (pinned) | 0.190 | 1.9 | T2 dread | 1.29 | Kitchen: 0.1 grain + 0.18 water → 0.1372; Kitchen: 0.1 vegetables + 0.18 water → 0.1372 |
| soup | T2 | 1.500 | T2 unit | 0.190 | 1.9 | - | - | Kitchen: 0.26 fish + 0.18 water → 0.1067; Kitchen: 0.26 mushrooms + 0.18 water → 0.1067 |
| sugar | T2 | 1.250 | T2 unit | 0.190 | 1.9 | - | - | Kitchen: 0.12 vegetables → 0.1676 |
| meal | T2 | 1.750 | T2 item (pinned) | 0.190 | 1.9 | T2 | 1 | Kitchen: 0.1 vegetables + 0.1029 eggs + 0.2229 fish → 0.1094; Kitchen: 0.1 vegetables + 0.2229 mushrooms + 0.2229 fish → 0.0865; Kitchen: 0.1 vegetables + 0.1029 eggs + 0.2229 mushrooms → 0.1094; Kitchen: 0.1029 eggs + 0.2229 fish + 0.2229 mushrooms → 0.086 |
| bread | T3 | 1.500 | T3 item (pinned) | 0.190 | 1.9 | T3 | 1 | Kitchen: 0.1 grain + 0.12 eggs → 0.1486 |
| cheese | T3 | 1.563 | T3 item (pinned) | 0.190 | 1.9 | T3 dread | 1.29 | Kitchen: 0.144 milk + 0.192 salt → 0.1265 |
| jerky | T3 | 1.563 | T3 item (pinned) | 0.190 | 1.9 | T3 | 1 | Kitchen: 0.144 meat + 0.192 salt → 0.1265 |
| preserved food | T3 | 1.813 | T3 item (pinned) | 0.190 | 1.9 | T3 | 1 | Kitchen: 0.2152 fish + 0.1655 salt + 0.2897 pottery → 0.0628; Kitchen: 0.1 vegetables + 0.1655 salt + 0.2897 pottery → 0.0847 |
| feast | T4 | 2.266 | T4 item (pinned) | 0.190 | 1.9 | T4 | 1 | Kitchen: 0.2086 meal + 0.1788 soup + 0.1862 jerky → 0.0812; Kitchen: 0.2086 meal + 0.1788 soup + 0.216 preserved food → 0.0756 |
| roast | T4 | 2.063 | T4 item (pinned) | 0.190 | 1.9 | T4 | 1 | Kitchen: 0.1091 meat + 0.1455 salt + 0.1891 herbs + 0.1891 mushrooms → 0.07 |
| sweets | T4 | 2.328 | T4 item (pinned) | 0.190 | 1.9 | T4 | 1 | Kitchen: 0.174 bread + 0.1812 cheese + 0.145 sugar + 0.1 fruit → 0.0762 |
| juice | T1 | 1.250 | T1 item (pinned) | 0.190 | 1.9 | T2 | 1 | Brewery: 0.12 fruit → 0.1676 |
| grog | T2 | 1.563 | T2 item (pinned) | 0.190 | 1.9 | T2 | 1 | Brewery: 0.216 sugar + 0.1728 water → 0.1164 |
| mead | T2 | 1.625 | T2 item (pinned) | 0.190 | 1.9 | T3 | 1 | Brewery: 0.3462 honey + 0.2192 woodenware → 0.0828 |
| beer | T3 | 1.813 | T3 item (pinned) | 0.190 | 1.9 | T3 | 1 | Brewery: 0.1 grain + 0.2152 herbs + 0.1966 woodenware → 0.093 |
| wine | T3 | 1.563 | T3 item (pinned) | 0.190 | 1.9 | T3 | 1 | Brewery: 0.1 fruit + 0.228 woodenware → 0.128 |
| moonshine | T3 | 1.656 | T3 item (pinned) | 0.190 | 1.9 | T3 | 1 | Brewery: 0.2264 grog + 0.1811 coal → 0.1129; Brewery: 0.2355 mead + 0.1811 coal → 0.1111 |
| mulled wine | T4 | 1.953 | T4 item (pinned) | 0.190 | 1.9 | T4 | 1 | Brewery: 0.192 wine + 0.288 honey + 0.1997 herbs → 0.061 |
| liqueur | T4 | 2.039 | T4 item (pinned) | 0.190 | 1.9 | T4 | 1 | Brewery: 0.1949 moonshine + 0.1471 juice + 0.1655 sugar → 0.0938 |
| honey | T1 | 1.250 | T1 unit | 0.190 | 1.9 | - | - | Shrine: 0.1 flowers → 0.1714 |
| charms | T2 | 1.500 | T2 unit | 0.190 | 1.9 | - | - | Shrine: 0.12 wood + 0.1733 herbs → 0.1346 |
| incense | T3 | 1.641 | T3 item (pinned) | 0.190 | 1.9 | T3 | 1 | Shrine: 0.1905 sweet resin + 0.1585 herbs → 0.124 |
| candles | T2 | 1.313 | T2 item (pinned) | 0.190 | 1.9 | T2 | 1 | Shrine: 0.2857 honey → 0.1361 |
| holy water | T3 | 1.625 | T3 item (pinned) | 0.190 | 1.9 | T3 | 1 | Shrine: 0.1108 water + 0.2769 charms → 0.1166 |
| spirit essence | T4 | 2.066 | T4 item (pinned) | 0.190 | 1.9 | T4 | 1 | Shrine: 0.2359 holy water + 0.2382 incense + 0.1936 mana → 0.0633 |
| mana | T1 | 1 | T1 unit | 0.190 | 1.9 | - | - | Mage Tower: gathered → 0.1905 |
| runestones | T2 | 1.500 | T2 unit | 0.190 | 1.9 | - | - | Mage Tower: 0.1167 stone + 0.2333 mana → 0.1238 |
| magic scrolls | T3 | 1.953 | T3 unit | 0.190 | 1.9 | - | - | Mage Tower: 0.1792 parchment + 0.224 ink + 0.1792 mana → 0.0796 |
| lightning essence | T4 | 2.227 | T4 unit | 0.190 | 1.9 | - | - | Mage Tower: 0.2554 machinery + 0.14 glassware + 0.1572 mana → 0.0852 |
| frost essence | T4 | 2.051 | T4 item (pinned) | 0.190 | 1.9 | T4 | 1 | Mage Tower: 0.1453 gems + 0.256 runestones + 0.1707 mana → 0.0815 |
| fire essence | T4 | 2.117 | T4 item (pinned) | 0.190 | 1.9 | T4 | 1 | Mage Tower: 0.1 bombs + 0.1095 moonshine + 0.1653 mana → 0.1191 |
| dark essence | T4 | 2.141 | T4 item (pinned) | 0.190 | 1.9 | T4 dread | 1.29 | Mage Tower: 0.1 mandrake + 0.1724 opium + 0.1635 mana → 0.1075 |
| parchment | T1 | 1.250 | T1 item (pinned) | 0.190 | 1.9 | T2 | 1 | Scriptorium: 0.156 hides → 0.1608; Scriptorium: 0.1 flax → 0.1714 |
| ink | T2 | 1.563 | T2 item (pinned) | 0.190 | 1.9 | T2 dread | 1.29 | Scriptorium: 0.1 coal + 0.1 oil → 0.1524 |
| books | T3 | 2.016 | T3 item (pinned) | 0.190 | 1.9 | T3 | 1 | Scriptorium: 0.1488 parchment + 0.186 ink + 0.1 leather → 0.1077 |
| tomes | T4 | 2.398 | T4 item (pinned) | 0.190 | 1.9 | T4 | 1 | Scriptorium: 0.2017 books + 0.2443 magic scrolls + 0.1524 holy water → 0.0765 |
| jewelry | T4 | 1.801 | T4 item (pinned) | 0.190 | 1.9 | T4 | 1 | Atelier: 0.1892 gems + 0.3332 runestones → 0.091 |
| games | T1 | 1.563 | T1 item (pinned) | 0.190 | 1.9 | T1 | 1 | Atelier: 0.256 parchment + 0.1152 wood → 0.1198 |
| rugs | T2 | 1.313 | T2 item (pinned) | 0.190 | 1.9 | T2 dread (build material) | 1.29 | Atelier: 0.1143 wool → 0.1687 |
| figurines | T3 | 1.719 | T3 item (pinned) | 0.190 | 1.9 | T3 | 1 | Atelier: 0.1164 stone + 0.1 dye → 0.1493; Atelier: 0.1 bones + 0.1 dye → 0.1524 |
| art | T2 | 1.703 | T2 item (pinned) | 0.190 | 1.9 | T2 | 1 | Atelier: 0.2349 parchment + 0.2936 ink → 0.0898 |
| fine art | T4 | 2.152 | T4 item (pinned) | 0.190 | 1.9 | T4 | 1 | Atelier: 0.1 silk + 0.1 dye + 0.1 oil → 0.1333 |
| pottery | T2 | 1.250 | T2 item (pinned) | 0.190 | 1.9 | T3 dread (durable) | 1.29 | Atelier: 0.144 clay → 0.1631 |
<!-- balance:goods:end -->

### Toggle draws

R18, R19.

<!-- balance:toggles:start -->
| Building | Toggle | Tier | Good (its tier) | W of the example (one worker at the tier's middle level) | Units a week at the T2 step (net 25%, Lv 9) | T3 step (35%, Lv 14) | T4 step (45%, Lv 19) |
|---|---|---|---|---|---|---|---|
| Library | Copying | T2 | parchment (T1) | 5 | 6.56 | 13.78 | 23.62 |
| Library | Reading Room | T3 | books (T3) | 7.5 | - | 13.78 | 23.62 |
| Library | Arcane Archive | T4 | tomes (T4) | 10 | - | - | 23.62 |
| Colosseum | Arena Sand | T2 | sand (T1) | 5 | 6.56 | 13.78 | 23.62 |
| Colosseum | Beer Stands | T3 | beer (T3) | 7.5 | - | 13.78 | 23.62 |
| Colosseum | Arena Elixirs | T4 | elixir (T4) | 10 | - | - | 23.62 |
| Salon | Gaming Tables | T2 | games (T1) | 5 | 6.56 | 13.78 | 23.62 |
| Salon | Wine Tastings | T3 | wine (T3) | 7.5 | - | 13.78 | 23.62 |
| Salon | Perfumed Rooms | T4 | fragrance (T4) | 10 | - | - | 23.62 |
| Tournament Grounds | Mead Tents | T2 | mead (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Tournament Grounds | Steel-Tipped Arrows | T3 | steel (T3) | 7.5 | - | 13.78 | 23.62 |
| Tournament Grounds | Champions' Arms | T4 | fine armaments (T4) | 10 | - | - | 23.62 |
| Museum | Sketches | T2 | art (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Museum | Runestone Hall | T3 | runestones (T2) | 7.5 | - | 13.78 | 23.62 |
| Museum | Portrait Gallery | T4 | fine art (T4) | 10 | - | - | 23.62 |
| Garden | Compost | T2 | fertilizer (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Garden | Statuary | T3 | figurines (T3) | 7.5 | - | 13.78 | 23.62 |
| Garden | Crystal Grotto | T4 | gems (T4) | 10 | - | - | 23.62 |
| Zoo | Feeding | T2 | meat (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Zoo | Enclosures | T3 | cages (T3) | 7.5 | - | 13.78 | 23.62 |
| Zoo | New Stock | T4 | beasts (T4) | 10 | - | - | 23.62 |
| Guild Hall | Carpets | T2 | rugs (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Guild Hall | Velvet Banners | T3 | velvet (T3) | 7.5 | - | 13.78 | 23.62 |
| Guild Hall | Grand Hall | T4 | luxury furniture (T4) | 10 | - | - | 23.62 |
| Armory | Oiling | T2 | oil (T1) | 5 | 6.56 | 13.78 | 23.62 |
| Armory | Weapon Racks | T3 | armaments (T3) | 7.5 | - | 13.78 | 23.62 |
| Armory | Armour Fittings | T4 | armour (T4) | 10 | - | - | 23.62 |
| Port | Sailor Charms | T2 | charms (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Port | Salted Cargo | T3 | preserved food (T3) | 7.5 | - | 13.78 | 23.62 |
| Port | Tea Clippers | T4 | tea (T4) | 10 | - | - | 23.62 |
| Farm | Fertilizing | T2 | fertilizer (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Farm | Weed Killer | T3 | acid (T3) | 7.5 | - | 13.78 | 23.62 |
| Farm | Growth Serum | T4 | growth serum (T4) | 10 | - | - | 23.62 |
| Pasture | Mash | T2 | gruel (T1) | 5 | 6.56 | 13.78 | 23.62 |
| Pasture | Salt Lick | T3 | salt (T1) | 7.5 | - | 13.78 | 23.62 |
| Pasture | Blessed Herd | T4 | spirit essence (T4) | 10 | - | - | 23.62 |
| Hunter's Lodge | Snares | T2 | rope (T1) | 5 | 6.56 | 13.78 | 23.62 |
| Hunter's Lodge | Trail Rations | T3 | jerky (T3) | 7.5 | - | 13.78 | 23.62 |
| Hunter's Lodge | Steel Traps | T4 | steel tools (T4) | 10 | - | - | 23.62 |
| Work Yard | Work Boots | T2 | boots (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Work Yard | Work Cloaks | T3 | cloak (T3) | 7.5 | - | 13.78 | 23.62 |
| Work Yard | Hobnailed Boots | T4 | fine boots (T4) | 10 | - | - | 23.62 |
| Mine | Grog Rations | T2 | grog (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Mine | Blasting | T3 | bombs (T3) | 7.5 | - | 13.78 | 23.62 |
| Mine | Hoists | T4 | machinery (T4) | 10 | - | - | 23.62 |
| Workshop | Blueprints | T2 | parchment (T1) | 5 | 6.56 | 13.78 | 23.62 |
| Workshop | Iron Tools | T3 | iron tools (T2) | 7.5 | - | 13.78 | 23.62 |
| Workshop | Lightning Lathes | T4 | lightning essence (T4) | 10 | - | - | 23.62 |
| Tailor | Fulling | T2 | lye (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Tailor | Scouring | T3 | soap (T3) | 7.5 | - | 13.78 | 23.62 |
| Tailor | Silk Weaving | T4 | silk (T4) | 10 | - | - | 23.62 |
| Smithy | Coal Hearth | T2 | coal (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Smithy | Smith's Gloves | T3 | gloves (T3) | 7.5 | - | 13.78 | 23.62 |
| Smithy | Fire Forge | T4 | fire essence (T4) | 10 | - | - | 23.62 |
| Alchemy Lab | Wax Seals | T2 | honey (T1) | 5 | 6.56 | 13.78 | 23.62 |
| Alchemy Lab | Glassware | T3 | glassware (T3) | 7.5 | - | 13.78 | 23.62 |
| Alchemy Lab | Catalysts | T4 | dark essence (T4) | 10 | - | - | 23.62 |
| Apothecary | Wooden Mortars | T2 | woodenware (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Apothecary | Tinctures | T3 | moonshine (T3) | 7.5 | - | 13.78 | 23.62 |
| Apothecary | Mandrake Root | T4 | mandrake (T4) | 10 | - | - | 23.62 |
| Kitchen | Firewood | T2 | wood (T1) | 5 | 6.56 | 13.78 | 23.62 |
| Kitchen | Crockery | T3 | pottery (T2) | 7.5 | - | 13.78 | 23.62 |
| Kitchen | Ice Cellar | T4 | frost essence (T4) | 10 | - | - | 23.62 |
| Brewery | Priming Sugar | T2 | sugar (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Brewery | Bread Starter | T3 | bread (T3) | 7.5 | - | 13.78 | 23.62 |
| Brewery | Aged Casks | T4 | hardwood (T4) | 10 | - | - | 23.62 |
| Shrine | Vestments | T2 | basic clothes (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Shrine | Altar Fire | T3 | sweet resin (T3) | 7.5 | - | 13.78 | 23.62 |
| Shrine | Holy Unguents | T4 | lotions (T4) | 10 | - | - | 23.62 |
| Mage Tower | Scribed Sigils | T2 | ink (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Mage Tower | Brewed Reagents | T3 | potion (T3) | 7.5 | - | 13.78 | 23.62 |
| Mage Tower | Spellbooks | T4 | tomes (T4) | 10 | - | - | 23.62 |
| Scriptorium | Candlelight | T2 | candles (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Scriptorium | Book Clasps | T3 | buckles (T3) | 7.5 | - | 13.78 | 23.62 |
| Scriptorium | Jeweled Covers | T4 | jewelry (T4) | 10 | - | - | 23.62 |
| Atelier | Egg Tempera | T2 | eggs (T1) | 5 | 6.56 | 13.78 | 23.62 |
| Atelier | Pigments | T3 | dye (T3) | 7.5 | - | 13.78 | 23.62 |
| Atelier | Lapis Blue | T4 | gems (T4) | 10 | - | - | 23.62 |
| Torture Chamber | Whips | T2 | leather (T1) | 5 | 6.56 | 13.78 | 23.62 |
| Torture Chamber | Acid Drip | T3 | acid (T3) | 7.5 | - | 13.78 | 23.62 |
| Torture Chamber | Shock | T4 | lightning essence (T4) | 10 | - | - | 23.62 |
| Pillory Hall | Bone Clubs | T2 | bones (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Pillory Hall | Branding Irons | T3 | iron (T1) | 7.5 | - | 13.78 | 23.62 |
| Pillory Hall | Hardwood Pillories | T4 | hardwood (T4) | 10 | - | - | 23.62 |
| Watchtower | Brick Battlements | T2 | bricks (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Watchtower | Signal Fires | T3 | bombs (T3) | 7.5 | - | 13.78 | 23.62 |
| Watchtower | Silk Bowstrings | T4 | silk (T4) | 10 | - | - | 23.62 |
| Broker's Hall | Shackles | T2 | chains (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Broker's Hall | Punishment Cages | T3 | cages (T3) | 7.5 | - | 13.78 | 23.62 |
| Broker's Hall | Opium Haze | T4 | opium (T4) | 10 | - | - | 23.62 |
| Training Ground | Sparring | T2 | practice weapons (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Training Ground | Manuals | T3 | books (T3) | 7.5 | - | 13.78 | 23.62 |
| Training Ground | Armoured Drill | T4 | armour (T4) | 10 | - | - | 23.62 |
| Training Pit | Leashes | T2 | rope (T1) | 5 | 6.56 | 13.78 | 23.62 |
| Training Pit | Weapons Drill | T3 | armaments (T3) | 7.5 | - | 13.78 | 23.62 |
| Training Pit | Masterwork Drill | T4 | fine armaments (T4) | 10 | - | - | 23.62 |
| Embassy | Sealed Letters | T2 | ink (T2) | 5 | 6.56 | 13.78 | 23.62 |
| Embassy | Diplomatic Wine | T3 | wine (T3) | 7.5 | - | 13.78 | 23.62 |
| Embassy | Gifts of State | T4 | jewelry (T4) | 10 | - | - | 23.62 |
<!-- balance:toggles:end -->

### Factions

One Embassy worker at a step's row, the ladder's decay, the value lane's rewards and quest favour (R106, R107).

<!-- balance:factions:start -->
| Lv | Base WP | The row's Effectiveness (its toggles' net share) | **One Embassy worker: the row's Merc WP (WP a week)** |
|---|---|---|---|
| 6 | 3.50 | 12% (0%) | 3.92 |
| 11 | 6 | 53% (25%) | 9.18 |
| 16 | 8.50 | 119% (70%) | 18.61 |
| 21 | 11 | 250% (135%) | 38.50 |

The decay curve (D-1103 point 1239), favour → decay a week, straight lines between: 20 → 1, 40 → 1, 40 → 19, 160 → 39, 640 → 81, 1000 → 100.

| Step | Decay (favour a week, on the curve) | (WP) | Embassy workers at its row |
|---|---|---|---|
| 10 | 0 | 0 | 0 |
| 20 | 0 | 0 | 0 |
| 40 | 19 | 9.50 | 1.03 |
| 80 | 25.7 | 12.83 | 1.40 |
| 160 | 39 | 19.50 | 1.05 |
| 320 | 53 | 26.50 | 1.42 |
| 640 | 81 | 40.50 | 1.05 |
| 1000 | 100 | 50 | 1.30 |

| Value step | Its row | WP a week | A reward (8 weeks) | gold |
|---|---|---|---|---|
| 40 | Lv 11 (medium) | 9.18 | 73.4 | 734 |
| 160 | Lv 16 (hard) | 18.61 | 148.9 | 1489 |
| 640 | Lv 21 (nightmare) | 38.50 | 308 | 3080 |

| Lv | Quest (its budget, WP) | Quest favour 10% (WP) | 30% with a weird mod | A request 10% of S | One faction a week at the cap (taking all its deals) | The free lane's 0.1 worker |
|---|---|---|---|---|---|---|
| 11 | medium 86.2 | 8.6 | 25.9 | 0.60 | 1.04 | 0.92 |
| 16 | hard 231.0 | 23.1 | 69.3 | 1.51 | 2.79 | 1.86 |
| 21 | nightmare 879.2 | 87.9 | 263.8 | 5.07 | 10.61 | 3.85 |
<!-- balance:factions:end -->

### Events

The director's star scheme, its weeks and WP by tier, the raids, the moodlets' Morale and the quest dangers' pay (R110-R117, D-1129; D-1131: no calm, the raids at the world level, the Windfall Cart at the row's Merc WP; D-1153: one random roll a week from week 10, 20% of weeks none; the raid clock at the held of Lv 6, a raid's take 2×).

<!-- balance:events:start -->
| The scheme (R110) | Weight | Gate (week) | How |
|---|---|---|---|
| −100% for a week (3★), bad | 1.125 | 20 | 8 x (3/8)² ; gate 10 + 10 x (3 - 2) |
| −100% for 4 weeks (4½★), bad | 0.258 | 35 | 8 x (3/8)^3.5 ; gate 10 + 10 x (4.5 - 2) |
| +100% for a week (3★), good | 1.125 | 20 | 8 x (3/8)² ; gate 10 + 10 x (3 - 2) |
| A rarer free ticket (3★) | 1.313 | Prestige tier 2 (rung week 47) | 3.5 x 3/8 |
| A rare free ticket (4★) | 0.492 | Prestige tier 3 (rung week 125) | 3.5 x (3/8)² |
| The escape attempt (3★, R112) | 7 | captives held (T2) | 1 in 24 weeks on the one roll with the spacing: r W0 / (1 - r), r = (1 + pb) / (24 pb), pb = 0.253, W0 26.88; as written 7: 1 in 24.0 weeks |

The one roll (R111, D-1153): from week 10 an event on 80% of the weeks, its side by P.events.sides among the open ones; the bad side open on 80% of the weeks (pb = 0.253 on an open week): 0.20 bad, 0.41 good and 0.18 company mood events a week. Nothing random before week 10.

| T1 weeks | Bad events a week | Good events a week | Of the bad, 3★ or more (by weight) |
|---|---|---|---|
| 10-14 | 0.20 | 0.41 | 23% |
| 15-19 | 0.20 | 0.41 | 22% |
| 20-55 | 0.20 | 0.41 | 24% |

| Tier (its middle row) | One production building (WP a week) | One need's week (WP) | The weekly quest's surplus | Windfall Cart (1.5 x the row's Merc WP) | Company WP | Progress WP |
|---|---|---|---|---|---|---|
| T1 (Lv 3): 3 buildings, 7.6 needs | 1.77 | 1.09 | 2.76 | 3.12 | 11.1 | 3.3 |
| T2 (Lv 9): 8 buildings, 7 needs | 5.73 | 9.16 | 17.62 | 10.00 | 86.7 | 20.3 |
| T3 (Lv 14): 14 buildings, 7 needs | 12.56 | 28.06 | 45.87 | 21.01 | 298.3 | 51.9 |
| T4 (Lv 19): 16 buildings, 7 needs | 37.02 | 77.29 | 154.57 | 44.17 | 895.2 | 209.5 |

| Tier | Bad a week | Good a week | Bad WP | Good WP | **Net WP a week** | Of the company's week | Of the progress | 3★+ bad / good a week |
|---|---|---|---|---|---|---|---|---|
| T1 | 0.20 | 0.41 | -0.09 | 0.46 | **0.37** | 3.3% | 11.2% | 0.049 / 0.015 |
| T2 | 0.20 | 0.41 | -0.55 | 1.43 | **0.88** | 1.0% | 4.3% | 0.050 / 0.033 |
| T3 | 0.20 | 0.41 | -1.51 | 2.98 | **1.47** | 0.5% | 2.8% | 0.050 / 0.039 |
| T4 | 0.20 | 0.41 | -4.54 | 7.01 | **2.47** | 0.3% | 1.2% | 0.050 / 0.039 |

The raid clock (R114, D-1153) opens at 84 Prestige held, the table's at Lv 6 (week 40), or while a faction's favour is below 0 (none on the table).

| Raids (R114) | Card (top open, the world level) | Its value V (WP) | 1.4 V | Gold held at the raid (WP; the take stops there, D-1166) | Won by the table | Leave / answer (WP vs a week with no raid) | Cost a raid, the better way | A week (every 18) | Of the company / progress |
|---|---|---|---|---|---|---|---|---|---|
| T1 (Lv 6) | easy | 17.3 | 24.2 | 39.9 | 95% | -24.2 / 2.0 | -2.0 (answer) | -0.11 | -0.3% / -1.8% |
| T2 (Lv 9) | medium | 64.4 | 90.1 | 42.2 (short: Raided −20) | 80% | -42.2 / -4.2 | 4.2 (answer) | 0.24 | 0.3% / 1.2% |
| T3 (Lv 14) | hard | 178.8 | 250.3 | 90.5 (short: Raided −20) | 70% | -90.5 / -36.4 | 36.4 (answer) | 2.02 | 0.7% / 3.9% |
| T4 (Lv 19) | hard | 373.6 | 523.0 | 247.8 (short: Raided −20) | 70% | -247.8 / -147.4 | 147.4 (answer) | 8.19 | 0.9% / 3.9% |

| Raided (−10 points over 8 weeks, R115) at Lv | Morale a week, the 8 weeks | Total | The level's Morale / its step | First week of the step | Points a level's step | The walkthrough's margin | Weeks it holds a merc |
|---|---|---|---|---|---|---|---|
| 6 | -2 -1 -1 -1 -1 -1 -1 -1 | -9 | 15 / 4 | 50% | 26.7 | 8.08 | 0 |
| 9 | -3 -3 -2 -2 -2 -1 -1 -1 | -15 | 32 / 7 | 43% | 21.9 | 2.61 | 2 |
| 14 | -7 -6 -5 -4 -3 -3 -2 -1 | -31 | 68 / 8 | 88% | 11.8 | 1.76 | 7 |
| 19 | -13 -11 -10 -8 -7 -5 -3 -2 | -59 | 131 / 20 | 65% | 15.3 | 1.83 | 8 |
| 6 (short, nothing taken) | -6 -5 -5 -4 -3 -2 -2 -1 | -28 | 15 / 4 | 150% | 26.7 | 8.08 | 0 |
| 9 (short, nothing taken) | -13 -11 -10 -8 -6 -5 -3 -2 | -58 | 32 / 7 | 186% | 21.9 | 2.61 | 7 |
| 14 (short, nothing taken) | -27 -24 -20 -17 -14 -10 -7 -3 | -122 | 68 / 8 | 338% | 11.8 | 1.76 | 8 |
| 19 (short, nothing taken) | -52 -46 -39 -33 -26 -20 -13 -7 | -236 | 131 / 20 | 260% | 15.3 | 1.83 | 8 |

| A swing at Lv (R116) | ±3 points (Morale) | ±5 points | Of the level's Morale (±3) | Of its step (±3) |
|---|---|---|---|---|
| 6 | 1 | 1 | 7% | 25% |
| 9 | 1 | 2 | 3% | 14% |
| 14 | 2 | 3 | 3% | 25% |
| 19 | 4 | 7 | 3% | 20% |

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
| Wage | 0.27 gold a point of base work | 10% of progress at the T2 middle level; the table ignores wages |
| A tile | 10 + 1 x k gold, k the tiles the building bought (D-1066) | a formality price: one building holding all the producers buys 16 tiles (280 g, 17.5 purchases) / 52 tiles (1846 g, 18.3 purchases) / 126 tiles (9135 g, 35.1 purchases) / 262 tiles (36811 g, 35.1 purchases) by Lv 6 / 11 / 16 / 21 |
| Training | 11.2 skill XP a point of the Trainer's output; 23.4 merc XP a point of the Pit's | a Trainer's week buys what a purchase buys: a T2 tier step pays back in 20.3 weeks, so a skill level is worth that many weeks of its +1 base WP |
| An injury's fee by star (1★ to 5★ in half stars) | 20 / 38 / 74 / 145 / 280 / 543 / 1051 / 2035 / 3939 | geometric, x1.94 a half star, from 1★ the designer's 20 gold to 5★ the weekly quest's injury cap at Lv 21 (D-1112, D-1113); a down deals the highest star whose fee is at most 0.6666666666666666 x (1 - 1/mult) of the quest's whole reward |
| One down on the weekly quest | 22% to 45% of its reward, 36% to 64% of a win's profit (Lv 3 to 21) | R95: a balanced quest costs about one down; its fee is inside the quest's pay (the table counts no treatment), shown here so the bill stays a deterrent at every level (Lv 1-2 over the cap: 1★ fixed) |
| Fed | 20% of the Food (Drink) item | one basic need of the five; the T1 walkthrough's home cover is 100% (the opening stock), so a company playing the table is never short |
| The Inn's row | +1 a 1 points of output | the designer (D-0668): "1star should be gone by wp 4, 1.5 by wp 8" |
| A captive's Resistance (the old Forge need), won over in its Training Pit conversion lesson against its Trainer's work on its best work skill, x 1.5 (D-1188, D-1244) | 2 / 3.3 / 5.5 / 9.2 / 15.2 | 1★ a skill-3 worker in a bare building, 5★ a skill-15 one with every step and upgrade (the old Forge mods frozen, D-1178) |
| A trait's old Morale point | 5% of the Morale to reach the merc's next level | D-0298's ±1 / ±2 points on a level step of about 10 (D-1054): a gloomy merc lags a level's item, never for good |
| A room relic's Morale | 1.43 a slot-score point | 5% of Lv 16's Morale for its 3★ anchor relic |
| An unmet basic need | Food -1.9, Drink -1.9, Hygiene -0.95, Clothing -0.95 | a tier-1 item's Morale at the T1 peak (Hygiene and Clothing half); the engine scales it by the merc's tier-1 item (t1Wp) |
| The quests' level | the Prestige tier held (21 tiers, each a level; tier N starts on the first rung landing at Lv N) | D-1103 point 1603: Prestige is the difficulty control; no clamp to the squad |
<!-- balance:misc:end -->

### Tunables, today's values

<!-- balance:tunables:start -->
| Tunable (tools/balance/tunables.mjs) | Value |
|---|---|
| `INCREMENT` | 0.5 |
| `EFF` | {1:0.01, 6:0.12, 11:0.53, 16:1.19, 21:2.5} |
| `TRAITS` | {1:0.01, 6:0.02, 11:0.03, 16:0.04, 21:0.05} |
| `STEPS` | {1:0, 6:0.1, 11:0.2, 16:0.3, 21:0.3} |
| `TOGGLES` | {1:0, 6:0, 11:0.25, 16:0.7, 21:1.35} |
| `RELICS` | {1:0, 6:0, 11:0.05, 16:0.15, 21:0.4} |
| `RELIC_SHARE` | {1:0, 6:0, 11:0.05, 16:0.15, 21:0.4} |
| `GOLD_LEVEL_GOLD` | [300, 600, 900, 1200, 2000] |
| `GOLD_LEVEL_PRESTIGE` | 20 |
| `GOLD_LEVEL_CAP` | 30 |
| `GOLD_LEVEL_SHARE` | 0.6 |
| `GOLD_LEVELS` | {1:0, 16:0, 21:0.4} |
| `TOGGLE_NET` | [0.25, 0.35, 0.45] |
| `TOGGLE_SHOWN` | 2 |
| `GOLD_LEVEL_PCT` | 0.1 |
| `GOLD_LEVEL_GROWTH` | 2 |
| `SKILL_GATE` | [1, 3, 6, 10] |
| `TIER_START` | [1, 7, 12, 17] |
| `TIER_PEAK` | [6, 11, 16, 21] |
| `TIER_MID` | [3, 9, 14, 19] |
| `MAX_LEVEL` | 21 |
| `SOFT_CAP` | 20 |
| `GRIND` | 2 |
| `MANPOWER` | {1:3, 6:10, 11:19, 16:29, 21:39} |
| `FREE` | {1:0, 6:1, 11:3, 16:4, 21:5} |
| `SQUAD_IN_FREE` | {1:0, 16:0, 21:1} |
| `MANPOWER_LIMIT` | {1:5} |
| `MANPOWER_LIMIT_OVER` | 0 |
| `MANPOWER_LIMIT_TOP` | 39 |
| `SQUAD_MANPOWER` | 5 |
| `MORALE_STAFF` | {1:0, 21:0} |
| `WALK_MORALE_STAFF` | {1:0, 6:0, 11:2, 16:5, 21:7} |
| `PRESTIGE_STAFF` | {1:0, 6:2, 11:4, 16:7, 21:10} |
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
| `T1_GOODS` | {1:4} |
| `MACRO` | [1, 6, 11, 16, 21] |
| `T1_ASK` | 10 |
| `UNMET_ITEMS` | {Food:1, Drink:1, Hygiene:0.5, Clothing:0.5} |
| `RELICS_PER_MERC` | 1.5 |
| `ROOM_RELIC_SHARE` | 0.05 |
| `PRODUCTION_BONUS` | 0 |
| `RECIPE_YIELD` | 4 |
| `INPUT_SHARE_OF` | {Farm:0.5, Pasture:0.6, Mine:1, Hunter's Lodge:1.3, Kitchen:0.9, Alchemy Lab:0.4, Work Yard:0.9, Workshop:0.95, Scriptorium:1.6, Smithy:1.6, Mage Tower:2, Atelier:1.4, Shrine:1.5, Brewery:0.8} |
| `INPUT_SHARE_AT` | {Alchemy Lab:1.55, Workshop:1.05, Mine:1.15, Scriptorium:0.6, Pasture:1.7, Mage Tower:0.7, Atelier:0.8, Brewery:1.2, Shrine:0.8, Smithy:0.65, Kitchen:1.2} |
| `INPUT_MIN` | 0.1 |
| `RAW_VALUE` | {gems:4} |
| `DRAW_MIN` | 0.1 |
| `TOGGLE_MIN` | 0.2 |
| `COMPLETENESS` | {own:[null, 0.75, 0.75, 1], lower:[null, [1], [1, 0.9], [1, 1, 1]]} |
| `LAW2_BAND` | {each:[0.6, 1.45], Tailor:[1.6, 2.4], Scriptorium:[0.35, 1.45]} |
| `QUEST` | {easy:{mult:2.15, pack:[], odds:0.95, from:1}, medium:{mult:2.45, pack:[1, 1, 1], odds:0.8, from:1}, hard:{mult:2.75, pack:[1, 1, 3], odds:0.7, from:3}, nightmare:{mult:3.05, pack:[1, 3, 4], odds:0.6, from:4}} |
| `RECRUIT_FACTOR` | 2.5 |
| `REWARD_CHECK_PASS` | 0.3 |
| `ITEM_WP` | [0.333, 0.333, 1.3, 4.2] |
| `PURCHASES` | [2, 2, 2, 2] |
| `SIDE_PEG` | 0.5 |
| `PROGRESS_SHARE` | 0.25 |
| `BOUGHT` | 0.8 |
| `GOODS_SHARE` | 0.333 |
| `UNLIMITED_COUNT` | 3 |
| `WP_TO_GOLD` | 10 |
| `SUPPLY_MULT` | [1.25, 1.5, 2, 2.5] |
| `OFFERS` | [1, 2, 2, 2] |
| `SUPPLY_SPREAD` | 0.333 |
| `GOODS_MARKUP` | [2, 3, 4, 5] |
| `RUNG_WEEKS` | 3 |
| `SUB_RUNGS` | 2 |
| `GATE_PRESTIGE` | [10, 20, 30, 40] |
| `MANPOWER_BEYOND` | [6000] |
| `RECRUIT_WEEKS` | [3, 4] |
| `STANDING_NAMES` | [Unknown, Obscure, Noticed, Mentioned, Familiar, Recognized, Well-Known, Reputable, Respected, Popular, Admired, Prominent, Renowned, Famous, Celebrated, Acclaimed, Illustrious, World-Famous, Fabled, Legendary, Legends Tier 1] |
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
| `START_BUILDINGS` | [Gate, Dormitory, Work Yard, War Room]: in v6 the last two are built by the player in week 1, with what they cost on top of the opening stock (D-1103 point 4406), so the paper stays as it is |
| `STARTERS` | 3 |
| `START_WOOD` | 10 |
| `ESCAPE_WEEKS` | 24 |
| `DEBT_RAID_WEEKS` | 18 |
| `NO_EVENT_SHARE` | 0.2 |
| `FIRST_EVENT_WEEK` | 10 |
| `RAID_TAKE` | 1.4 |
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
| `prestige.purchase` | `[3, 10, 26, 49]` | balance-numbers.md "time": the Prestige any Prestige-holding purchase of a tier holds (never a Job slot, D-1103 point 2533; never a build, point 2793); was [3, 9, 22, 45] |
<!-- params:end -->

## 6. Open questions for the designer

Only what no ruling settles yet:

**Checked against v6 on 2 January 2027 (folder 4); the page for the designer: https://claude.ai/artifact/V2VPR1kdKi2sPWugvRoB3t, source `airaider-data/balance-questions/`.** Of the 22 points still open:
- **Three questions wait for the designer there:** whether the first winter may cost mercs (v6's winter has 4 weeks, `leaveAt` is 3, so a company without stores can lose two; new), point 5 (an even fight costs about one injury) and point 35 (what is too much in store).
- **Gone with v6's new start** ([prestige-gates.md](prestige-gates.md)): 24, 25, 27, 32, 34, 53.
- **Already answered:** 12 (D-1103 point 4001, E-0765), 21 (see 43).
- **Claude's to settle in the balance pass (v6-work.md 6.13), no question:** 2, 8, 9, 26, 29, 30, 33, 38, 54, 55, 56, 57.

1. *(settled: the Forge's Effectiveness does nothing for now, D-1102 point 11)*
2. **The 5★ band reads the nightmare's whole budget** (R75, Claude's reading): 8,792 gold at Lv 21; the mean Lv 21 relic is 5,075 gold (4★, the loot block).
3. *(settled on paper, D-1144: the opening simulation staffs the Inn with the founder, the starters' one Leadership merc, for the hires the manpower rows ask, R118)* **Recruits in T1** (D-1100 point 31, the designer: "yes inn is the main early hiring source"). Loot and the Prestige ladder deliver about 1.9 recruits by Lv 6 against the 5 the manpower rows need, because the walkthrough does not staff the Inn. To do on paper: the T1-T3 walkthroughs staff the Inn for the hires the manpower rows need, and the loot recruit weight is refit to what is left.
4. *(settled: a medium+ card with fewer than three mercs free stays as built, dealt and unpickable until three can go; the designer, 2026-11-23: "dont bother thinking about medium+ card when 3 or fewer mercs are free???? not relevant??? player can just skip???")*
5. **The edge margin** (R100 step 5, E-0387): at the bare wipe edge a balanced quest of 3 costs 2-3 injuries; `edgeMargin` 0.85 puts it at one (R95's "a balanced fight may cost one"), Claude's reading of point 84's "slight multiplier". The window from a loss to no injury is about × 1.8 in squad power: a squad 15% under the table loses, about 2 × the table takes none.
6. *(settled: a hazard's fail is h of a normal fight, the fractions the designer's, the edge does not count the checks; R101, D-1103 points 216-217)*
7. *(settled by D-1103 point 675, D-1169: the reward check is booked at the designer's `REWARD_CHECK_PASS` 0.3, the lost prize out of the drops where the pull holds a piece, else the gold; the multipliers x1.22.)*
8. **The Map fills a pack slot that assumes fight Effectiveness** (R93's medium × 1.1 and nightmare's T1 / T2 slot): it helps only a check. Whether it counts in the balanced pack (R42) is not ruled.
9. **A dealt line lasts 0.93-0.96 × its length on average** (0.85-1.16, E-0387): the plain line is exact; matching each dealt line's length would take a walk of that line, a per-fight solve (point 143). Fine as a tendency?
10. *(settled: the "at least 1" floor stays, with a leeway of one everyday moodlet's Morale, at most 2, in the thresholds; R34, R109, D-1103 point 504, D-1132; the rival a fixed 1 Morale, so the leeway is 1 at every level and one rival holds no level-up, point 516, D-1133)*
11. *(settled: the Embassy has one toggle a tier, DEFAULT's, and its steps run on the full row; R19, R106, D-1103 points 500, 596, D-1132)*
12. **Couples come slower than the page's pace** (D-1123's observation, D-1128's paper): Good friend (40) takes chemistry about +3 or more and an interaction most weeks, which only the core squad's 3 pairs get, so a company holds about 0.6 Good-friend pairs and, with the orientation match about half the time, about 0.3 couples in the long run, against the page's 1 couple in 10 mercs by week 40. Friendships are on pace or ahead (5 in 8 mercs at week 80 on seed 3, about 8 in a company of 10 at the same rate per pair, against 4-6 by week 40); the notices (one every 2.6 weeks) are the Events page's "one every 2-3 weeks". Claude's romance numbers (from Good friend, 10% a good interaction) are the levers; not moved. **v6: romance from Friend (D-1103 point 4001, [family.md](family.md)); a rough model gives a wedding in nearly every game (E-0765).**
13. *(settled: no calm after a hard week, D-1103 point 502; D-1153: one random roll a week from week 10, the director deals 0.20 bad, 0.41 good and 0.18 mood events a week at every tier, R111)*
14. *(settled: a raid sits at the world level, D-1103 point 501; D-1131: the table's squad wins it at its difficulty's odds and answers it at every tier, R114)*
15. *(settled: D-1166 (D-1103 point 670): a lost or left raid never puts the company in debt; a company short of the 2× take loses what it holds and is Raided at −20; R114, and point 51 for the paper's pricing)*
16. *(settled: raids every 15-21 weeks, D-1103 point 1257; Raided's 8 weeks end before the next raid, R115)*
17. **"Mostly scary" late** (D-1126's open question 1; R110, R111): the scheme's gates are all in weeks 10-35 and its weights symmetric by star, so from week 35 the pool never changes: good events outnumber the bad 2 : 1 at every tier and a 3★ or bigger bad one comes about once in 20 weeks (mostly the escape). No existing formula ramps it; a week or tier ramp (the scariness curve by tier, the good side's weight falling, or the good side a step under the bad per star) is a design call. **Answered (D-1103 point 4440): not planned, maybe after Early Access (FT-186).**
18. *(settled: D-1103 point 505, D-1131: the Windfall Cart is 1-2 × a merc's WP as the table reads it, base WP × (1 + the row's Effectiveness) at the board's world level, R111)*
19. **A danger on a quest of 2-3 fights** (R117, E-0410): the stronger normal fights wear the squad more and the wear reaches the boss (R101's S ÷ S′), so Blood Moon is × 1.57 the threat on 2 fights (a merc falls before the boss on 3: past the closed form), a regional danger × 1.34 / 1.49, Dread Fog × 2 on 2 (a merc falls on 3), against the pay's × 1.4 / 1.25 / 2: the "same share" holds on one fight only. Pay by the card's fights (rewards = the threat − 1: +57%, +34% / +49%), keep the shown +40% / +25% (simple to read, a little short), or put the danger on the boss's fight only? **Answered (D-1103 point 4440): keep the shown pay, whatever the number of fights.**
20. *(settled: D-1103 point 1014: the War Room and the Contracts Office have no toggles (the Broker's Hall has Handlers and, since point 1823, toggles again); each pays at the row's Effectiveness target x its own over the row's tier steps)*

21. **T1 lasts 49.9 weeks** (R50): every production building opens at T1 (D-1103 points 526, 547), so T1's tree holds 123 purchases (their research and Build, their T1 yields, every building's T2 step bought in T1), and at 2 a week with `BOUGHT` 0.8 Lv 4-6 take 14.3 weeks each (Lv 1-3 stay the designer's 1 / 2 / 4). Derived, and game length is not a target (D-1032). The one number that could move it is `BOUGHT` (Claude's 0.8, the share of a tier's purchases a company buys by its peak, one number for every tier): a company may not open every workshop in T1. **Lean: keep** (derived; the pressure stays, gold has a use at every level).
22. *(settled: the dread items are pegged to the mercs' rule, one size, a thrall's Lv 21 dread goods over all 42 dread options, 0.246 WP; the designer, D-1103 point 1348: "Thrall is pegged to merc so nothing to discuss"; R38)*
23. *(settled by D-1103 points 1348-1350: the completeness is the target at Lv 21, one goods size, and the Lv 7 threshold asks `T1_ASK` 10 of the 14 T1 goods, the designer: "yes lets keep 10/14"; from T2 a tier's count is the row's goods over the one size; R31, R34, R36)*
24. **No stone, clay or hides at the start** (R25, R26, D-1139, D-1165): a T1 purchase (Lv 1-3, every build, yield and room) pays wood alone on every line, so stone, clay and hides enter with the T1.5 purchases (Lv 4-6, the T2 steps among them): clay from the Work Yard's clay yield, stone and hides from the stall (the walkthrough builds no Mine and no hides yield); their lowest points are 0. **Lean: keep** (derived); a fixed starting stone like `START_WOOD` would be the designer's.
25. **Clay has a maker from Lv 1 on the walkthrough** (R25, `WALK_MATERIALS`, Claude's plan): the T1.5 rows of the Yard and Halls lines pay half in clay and nothing the company starts with makes it, so the walkthrough buys the Work Yard's clay yield at Lv 1, ahead of its T1.5 buys; its eight named buys by Lv 2 (the Library, the Mess Hall, the Farm, the clay yield; the Tavern, the water yield, the Contracts Office, the Market) are T1 and pay wood (D-1165). From the stall the tree's T1 mix is wood alone and its T1.5 mix clay 36%, hides 31%, stone 19%, wood 14%. **Lean: keep.**
26. **The pull's goods pay a purchase's goods part whatever good they are** (R47, R80; E-0411's audit): the key row counts every good the pull deals against the goods part (a looted good frees producer work, D-1100 point 11), while a cost takes only its line's two materials (D-1136). Where the pull's goods exceed the goods part, the paper's stall buys nothing, and a real company short of steel or rugs pays the markup the table does not count. Today they are under it: 7.1 / 43.3 WP at Lv 14 / 19 against 15.1 / 53.4, so the stall buys 8.0 / 10.2 WP there (the loot block). Counting only the pull's materials (tracked by name) would raise the stall's share and cut the T3-T4 prices a good deal. **Lean: keep for now** (the table is a weekly WP ledger, R1: a freed producer can make the material) and look again with the designer's playtest.

27. **The engine's T1 company makes about 75-80% of the T1 rows** (R118, D-1144): with three starters (the Librarian a whole merc making Prestige, not goods), recruits at Lv 1 (R68), the founder's Inn weeks (the starters' one Leadership merc, D-0309's guarantee; a staffed week is one recruit and no quest), and the common skills' 1★ star cap (Nature and Athletics stop at Lv 5: XP x0.2 past it, so the Farm, Work Yard and Garden hands are Lv 5 at the T1 peak against the row's Lv 6), the simulation's stock falls through T1 to its lowest in the third winter (weeks 32-35), and the written opening pays it. Today the simulation runs on the engine's one T1 item a need against the core table's two (R118: it stays at Lv 2), so it is re-read when the engine has them. The table's rows (R1, R22: every producer at the row's merc WP) stay. **Lean: keep the rows and the derived opening** (R24's own method; the rows are the average company the later tiers stand on), or say if the T1 rows should read the engine's company instead (the rows' Lv 3-6 production 11.0 / 16.9 / 24.6 / 34.7 WP).
28. *(settled: the early limit is 10 at Lv 4, then the row, 39 at Lv 21, the free units in it; D-1161, D-1103 points 648, 1348, 2874; R77. Rooms are D-1200's 4-bed hold slots, R121)*
29. **The tier step's price and materials, Claude's reading** (D-1103 points 619, 620, 622; R17, R49, R122): every tier step at its tier's peak row's price (T1 → T2 3.4 WP: 23 gold + 1.1 WP of materials), the last of its building's buys, a T(k−1).5 purchase; the T1 step pays its line's T1.5 row (clay + stone Yard, wood + stone Works, clay + hides Halls; D-1165). No stone or hides at the start: the first step waits on the Market's stall, a Mine or the Hunter's Lodge (hides need Survival 3). **Lean: as built; confirm.**
30. **The grace pool's details, Claude's** (R119, D-1103 point 612): it starts full (3), regains one in weeks 12, 24, … (capped at 3), is read once a resolved week (previews show, never spend), and a short week is either in use over held or the held reading under a paid rung. **Lean: as built.**
31. *(settled: D-1200's hold slots; the Dormitory's build holds 4 beds, R121)*
32. **The opening simulation's plan is Claude's** (R118): the need buildings and the Inn bought ahead of the tree's rate, the Garden staffed once Prestige binds, the specific skills by the expected recruit, the third starter a fighter (75% of starts). A start whose second fighter is the Librarian, or with no Survival or Tailoring recruit by Lv 5-6, holds a level on Medicine or Clothing (the stall's herbs and linen are the player's gap filler). **Lean: keep as the paper's standard player.**
33. **T1's rungs are priced on the table's smoothed held** (R41, R11; D-1101 point 5): the simulation's whole staff pay rungs in lumps (today it pays rung 0 at week 3, as the table does, then holds at 15 Prestige: its run waits on the engine, R118). Reading T1's "held the week it falls due" from the simulation would price them on what a company holds. **Lean: keep the table's** (the designer's "option 1 is fine"), the simulation shows the lag.
34. **Lv 1 → 2 takes two weeks in the engine** (R28's one week, R103): research needs Prestige free and held is 0 until the first End week, so nothing that costs Prestige (the Mess Hall's research) can be bought in week 1; the walkthrough's Lv 1 serves Food. **Lean: a designer call: let the first research cost no Prestige (the Library's held arrives after it), or accept two weeks.**
35. **What is "too much" of a good or of gold** (R118, D-1103 point 652: "you never feels like you have too much rss"): no rule sizes a pile, so the simulation shows each good's and the gold's largest stock over T1 in weeks of use (the simulation block: vegetables 29.9, water 29.7, wood 69.9 weeks of use; gold 324.0 weeks of the mean spend, 3 gold a week; its run waits on the engine, R118). **Lean: too much is a good above the forecast's 4 weeks of its draw (R104's `forecastWeeks`, the stock a sensible player holds for a coming winter) past its winter stock-up, and gold above 4 weeks of the mean spend once the opening's cushion is spent (from the Market's week); both then become R118 assertions.**

36. *(settled: a half lasts as long as its purchases take, its boundary derived where the tier's TX purchases run out at its rate and each half priced at its middle week, D-1103 point 669: "yup"; R122, R29 holds)*
37. *(settled: a building opening past T1 buys its step to that tier with its build (TX) and its tier-1 one-offs clamp to that tier, D-1103 point 669: "yup"; R122)*
38. **Claude's readings in the half-tier build** (D-1165): a worker slot (its own ladder, D-1066) pays its tier's TX row and counts as a TX purchase on paper (its price row, the tier's middle level, ends TX); the Relic slots and the Auto tiles research are T2.5 purchases (the Auto tiles keep their gold, one T2 tier price); the gold levels keep one T4 tier price; the Skill Star-up (switched off, D-0632) pays its target tier's TX.5 row. **Lean: as built.**
39. *(settled: the progress rises at Lv 3, 2.1 → 3.7 WP from Lv 2; R35 holds)*
40. *(settled: R38's room check reads from T2; the designer, 2026-12-09: "eh its fine, T1 usually thrall is very few / non existant"; D-1103 point 1276.)*
41. *(settled: the reward table is re-placed on the ladder by the same rules (E-0406 rescale.mts) when the rungs change, D-1103 points 1278, 1334; the designer, 2026-12-09: "the reward table should just be re-scaled. the goal is there is it? for example, the "raise skill star" should coincide with tier changes")*
42. *(settled: kept as the Hard game's squeeze; the designer, 2026-12-04: "ok i think its fine. difficlty settings should fix that i think." Lower settings ease it, FT-036; E-0445 has the numbers)*
43. *(settled, then moved by D-1103 point 1463 to 2 a week in every tier: "later weeks are NAUTRALLY longer anyways, due to more mercs = more decisions". Before: the weeks are whatever the derivation gives at 2 / 2 / 1.5 / 1 a week; the designer, 2026-12-04: "49 75 133 207 is fine"; `PURCHASES` and `GRIND` stay)*
44. *(settled: R125's band 0.6-1.45, the Tailor 1.6-2.4, the Scriptorium 0.35-1.45; the designer, 2026-12-04, on the readings and the band: "the rest are fine".)*
45. *(settled: no seeds, D-1103 point 1293.)*
46. *(settled: "10 wood" read as 10 WP; the designer, 2026-12-04, on the readings and the band: "the rest are fine".)*
47. *(settled: "readjust" read as the item sizes staying; the designer, 2026-12-04, on the readings and the band: "the rest are fine".)*
48. *(settled: the Training Ground's and the Embassy's toggles stay outside the row, paid from the spare manpower; the designer, 2026-12-09: "its fine. toggles are standardized right?" (yes: one a tier from T2, each at its tier step's net); D-1103 point 1276.)*
49. *(settled: medium is 44.5 / 44.5 / 10 / 1, so Rare is 10%; the designer, 2026-12-09: "up to u, its w/e"; D-1103 point 1276.)*
50. *(settled: the Broker's Hall and the Captive Market hold no Prestige, the Contracts Office and the Market still do; the designer, 2026-12-09: "yes contract office and market should still do"; D-1103 point 1276.)*
51. *(settled: the paper takes no more than the gold held, as the engine does (D-1166), and shows a short company's Raided −20; the designer, 2026-12-09: "yes it should only count gold company has. this is already impl i think"; D-1103 point 1276.)*
52. *(settled: thralls a little behind at Lv 1-2 is accepted; the designer, 2026-12-09: "its fine"; D-1103 point 1276.)*
53. **Progress every week after the T1 hold of 2** (D-1103 points 652, 1310; the 2026-12-10 audit): with a T1 purchase holding 2 Prestige, holding purchases wait on the Prestige held (`--check` R40: 9 Prestige of purchases wait at Lv 6). The simulation cannot show the quiet weeks today: its run waits on the engine's two T1 items a need (R118: it stays at Lv 2, 51 of its 58 weeks with no progress). The designer's goal: "there should be PROGRESS each week but you never feels like you have too much rss" (point 652). The weeks are shown, not checked (point 653). **Lean: a T1 purchase holds 2 only from T1's second half (or the T1 Prestige staff's place opens a little earlier), so the opening weeks keep buying; or accept the quiet weeks as the T1 Prestige squeeze.**
54. **Waits on Prestige mid-tier** (R40; the audit): R40 bounds the purchases waiting at the peaks only; mid-tier the walkthrough has up to 25.9 T2 purchases waiting (181 Prestige at Lv 8), 20.6 at T3 and 10.7 at T4. No rule says how much waiting is fine. **Lean: a rule like R40's at the tier middles (Lv 3 / 9 / 14 / 19), at most one purchase's worth waiting.**
55. **The Warehouse's tier on paper** (R5; D-1103 points 311, 1336): the engine's Warehouse is tier 1 (point 311: "warehouse should be a T1 building so you can use the items you get"), but the paper reads tier 2 (D-0968), so its decay share at Lv 1-6 is 2.0% (the key table) where the Warehouse at tier 1 would make it smaller. **Lean: read tier 1** (a decay fix; the law's sizes are the rows' one size, R124, so no pinned value moves).
56. **The raid's purse** (R114; point 1276: "yes it should only count gold company has"): the paper reads the gold the company has as the week's gold coming in from T2 on (the table spends its gold as it comes), so the table's company is short at every tier from T2 and a lost raid is always Raided −20 on paper. No ruling picks this over the gold held across weeks. **Lean: keep it (the table spends what it earns; a player who saves gold shrinks the raid, which the table does not model).**
57. **The Embassy's lanes and the 1.1 workers** (R106): the header says a tier's two lanes take 1 to 1.1 workers; at the free steps 80 / 320 / 1000 the curve asks 1.41 / 1.43 / 1.30 workers' worth, the gift lane taking the rest. No ruling says the gifts sit outside the 1.1. **Lean: they do (a gift is the lane's prize, outside the worker budget, as the ladder's prizes sit outside the key table).**
58. *(settled: the designer, D-1103 point 1348: "Eff split: the freed point shoukd mobe to the T21 gold lebels. At low level just make thr eff total lower and well rebalance bazed on that": Lv 21 is tier steps 30, toggles 135, relics 30, gold levels 55; Lv 16 115%; R16, R17, R20)*
59. *(settled: the relics' own sizes stay (a skill +0.5 level a star, an attribute +0.5, a building +6%), though at Lv 21 a typical held relic gives about 27 points (E-0449 `sim/map2.mjs`) and the table counts 40; the designer, 2026-12-31, on making every relic half as strong again: "Nah. Its fine"; D-1103 point 4111. Don't raise it again.)*

Also settled: the War Room's Medium quests upgrade at tier 2 (E-0383, D-1100 point 26); production counts the Morale workers among the producers at the row's Merc WP (D-1103 point 1348, principle 17); a relic made outside loot is worth the easy quest's loot part (1 − 70%, derived, R76); the Prestige a purchase holds reads the tier peaks (D-1100 point 16); Lv 21 is 250% (D-1100 point 17); target completeness is the target at Lv 21, checked (R36, D-1103 point 1348); tier-3 goods wait for T2 (R84, D-1100 point 21); the in-tier dip in the progress share is fine (R48, D-1100 point 22); the table never buys goods with the squad's gold (D-1100 point 23); the 1★ Random and Specific Skill XP items at half (D-1100 point 25); easy through T1 (R44, R85, D-1100 point 26); Gold is a rarity tier of its own (R56, R61, D-1100 point 28); nightmare's Skill XP at 4★ (R66, D-1100 point 29). The squad by difficulty (D-1105, D-1103 point 925, R9): easy 2 (1 until the company has 5 manpower filled), medium, hard and nightmare always 3; the third slot opens when a medium+ card is picked, with no War Room upgrade for it.
