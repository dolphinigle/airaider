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
6. **Write the game's numbers** (`node tools/balance-apply.mjs --dry-run` first, then without the flag; `--check`'s `apply` indicator is empty after it), and **tell the designer it is ready to play.**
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
- **Reads:** every row: production = manpower × merc WP.
- **Check:** `R1` (production = (manpower − Morale staff) × merc WP + Morale staff × base WP × (1 + E − the toggles' share) = Morale + Prestige + decay + surplus at every row; the Morale goods are (producers + squad) × merc WP less the Prestige toggles' goods; a need building with output toggles would run at the full row, none since D-1103 point 983).
- **Status:** holds (E-0383): Lv 1 4 WP, Lv 3 10.25, Lv 21 1,205 (at 250%), every WP once.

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
- **Status:** holds (D-1144): Lv 1-2 read the engine's three starters (`STARTERS` 3, `start.starters`): D-1073's 4 at Lv 1 was the starting limit too ("three starters and room for one hire"), which `MANPOWER_LIMIT` is since D-1081 (5), so the company's row reads the starters; the 4th merc comes with the Inn at Lv 3 on the opening simulation (R118), so Lv 2 is 3 as well (D-1046's row was 3 / 4 / 5). The rooms at build follow (the manpower row at Lv 2: 4 → 3, a room for the 4th merc bought at Lv 3, 14 gold); past them the rooms' bands are the designer's (R121, D-1161).

**R9. The squad is the quest's difficulty's: easy 2 (1 until the company has 5 manpower filled, then 2 for good, D-1103 point 925), medium, hard and nightmare always 3; the row's squad column is its weekly quest's squad (R44), all the gold-gaining work** (quests and captive lessons, up to 3 units). With R44's weekly quest and R8's manpower row (3 / 3 / 5 at Lv 1-3) the column is 1 at Lv 1-2, 2 at Lv 3-6 (easy), 3 from Lv 7 (medium, then hard and nightmare). A 4th merc is special events only (R88).
- Designer: "medium pack agnet: make hard/nightmare not possible to do with two mercs." / "> paper prices easy at 3 mercs from lv 12 -- fix this" / "easy always 2" / "ok i think you should REMOVE the "upgrade" that unlocks merc third slot. instead, merc third slot is ALWAYS NECESSARY for medium/hard/nightmare quests." / "so third slot is "unlocked" when you pick a medium+ quest" / "anyways just do that." (D-1105); "week 1 easy quest still take 1 merc" / "the current system of 1 merc until a while is fine" (D-1106: the engine's step, 1 until a 2nd fighter reaches Lv 2, replaced by point 925); "feedback; switch to 2 mercs should only happen once you have 5 manpower", "5 FILLED manpower", "its a one off switch, once turned on, doesnt go back even if later manpower decrease" (D-1103 point 925: the engine counts the manpower in use, mercs and thralls at their share; the paper reads the manpower row, `SQUAD_MANPOWER` 5); "so for the pillar just fold into the squad one, assume player spend 3 units on "gold gaining activies" basically." (D-1094 point 36a).
- **Reads:** `SQUAD` (by difficulty and level); every row's weekly quest.
- **Check:** `R9` (each difficulty's squad at every level is the ruling's: easy 2 where the row's manpower holds `SQUAD_MANPOWER`, else 1; the row's squad is its weekly quest's, true by construction: keyRow reads `wq.n`).
- **Status:** holds (D-1105): replaces the rows 1 / 2 / 3-from-Lv 12 and the War Room's Squads of three upgrade (D-0940, removed; the 2026-11-18 reading "for 11 its still T2 and hence squad is likely still 2" read the squad by tier, the ruling reads it by difficulty). T2's row squad 2 → 3 (its weekly medium); easy is priced at 2 from Lv 12 (was 3). Point 924 moved easy's step from Lv 2 to Lv 3 (the manpower row's 5): Lv 2's squad 2 → 1, so its easy reward 65 → 32 gold (`loot.easyReward`), its side offer 1 → 0.5 WP (`contracts.surplusWp`) and the Unknown kinds' weights by 0.03 or less; R35's Lv 3 progress dip under Lv 2 is gone with it.

**R10. Producers are what the goods need, never what is left over;** the worker places bought follow from the goods (D-1069 point 4).
- Designer: "at level 6 only two producers seems extreme?" (2026-11-18); "bought worker places: pls see my guide earlier." (D-1069).
- **Reads:** the tier peaks: the goods the producers and the squad make (and every production worker's own toggles' goods, a fixed point), (producers + squad) × merc WP as R1 counts them (the Morale goods and the Prestige toggles' goods; T1 the walkthrough's draw), spread by the walkthrough's composition (R36, R123: the T1 basics at X1, then each tier's own items at their size, a tier's share even over its own options; the Prestige goods even over the Prestige toggles open), each good's work traced up its recipe (R80); each building's producers = its work / the merc WP.
- **Check:** `R10` (the places read (producers + squad) × merc WP; T1 the walkthrough's draw).
- **Status:** holds (E-0383; E-0447's audit: the Prestige toggles' goods, 6 / 35.7 / 133.7 WP at Lv 11 / 16 / 21, were left out, and the even spread over every option to the tier contradicted R123). The places at the peaks: with the production buildings' own toggles in (E-0447's second audit: each worker works base × (1 + E + tog) and draws base × tog of its toggles' goods, solved as a fixed point; the squad's share runs toggles like a producer's, so the places sum to the producers + squad): Lv 11 the Work Yard 2.01, the Tailor 1.78, the rest 0.12-1.30; Lv 16 the Tailor 2.22, the Work Yard 1.75, the rest 0.20-1.40; Lv 21 the Tailor 2.05, every other building 0.45-1.35 with jewelry at the Atelier (R125) (12 / 16 / 18 in all, the producers + squad). Places bought 1 / 2 / 2 / 2 by T1-T4 (was 0 / 1 / 1 / 1 on the even spread without the Prestige goods).

**R11. No Morale staff until the bought place (0 at Lv 6); Prestige staff fit the Prestige places less one building's** (D-1017; D-1134: one place a building; D-1103 point 1268: ten Prestige buildings, a merc company leaving out the Colosseum and a thrall company the Guild Hall).
- Designer: "i think moralse staff should still be 0 there." (2026-11-18).
- **Reads:** `MORALE_STAFF` 0 to Lv 7, then 2 / 5 / 7 at Lv 11 / 16 / 21; `PRESTIGE_STAFF` 1 / 2 / 4 / 6 / 9 at Lv 2 / 6 / 11 / 16 / 21.
- **Check:** `R11` (the staff rows at the bought places and anchors; Prestige staff ≤ the Prestige buildings' places, read from the content, less the largest building's). Was "within the 9 places", stale since D-1134 (8 places); to be rewritten in `derive.mjs` and `tables.mjs` with the re-derive (point 1268).
- **Status:** holds. The Prestige staff between the anchors are smoothed linearly and not rounded to whole mercs (principle 12; D-1101 point 5, the designer: "option 1 is fine."; E-0383 had rounded them), so the Prestige held climbs evenly level to level and follows a tier's purchases (R40); the rungs priced on it pay every 3 weeks (R41).

**R12. Morale (and Captive) buildings have no toggles;** they run at the row's Effectiveness less the toggles' share, their staff's Morale WP is read there, and production counts their staff there (R1; Claude's, D-1100 point 19). The exceptions keep their toggles: the Captive Market and the Torture Chamber (D-1068). The Dormitory's candles, books and mail (D-1103 points 982, 983) are Quarters need items, not toggles: "isnt it a need building now?". Prestige buildings run the full row; the Arsenal and the Forge keep their own Effectiveness.
- Designer: "morale buildings should not have toggles, and instead, just calc their mathing accordingly. this is fine because morale is basically "independent" of other maths." (2026-11-18T17:29); on the Dormitory, "(also, pls change the comfort needs. right now, each merc has TWO needs per tier right? change to just one need, then propose what toggles to use as T2, T3, T4 to replace it in dormiotry)" and "candle for T2, books for T3, mail for T4. change the mail in clothing to jewelry. this good?" (D-1103 point 982).
- **Reads:** every row's "Morale buildings' Effectiveness" (10 / 25 / 50 / 105% at Lv 6 / 11 / 16 / 21).
- **Check:** `R12` (the Morale buildings at E − the toggles' share, their staff's WP there; one Morale staff never over its need's goods budget, the tier's full set over the needs: its own items at X_t, the lower ones at X_t−1, R123).
- **Status:** holds (D-1139): seven Morale buildings now, the Dormitory serving Quarters with its Maid (D-1136); the need buildings have no toggles, as the page's DEFAULT has it (its toggles are need items).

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
| 16 | 120 | 30 | 70 (two at 35) | 20 | 0 |
| 21 | 250 | 30 | 135 (three at 45) | 45 | 40 (four levels; Claude's, D-1100 point 17) |

**A Prestige building's split** (D-1103 point 1189, the designer: "i think you can increase their shares from 20% to 30%. pls add half of this into the core balancing table and make note of it", then "the 15% addition is only added for T4 in the core balancing table -- subtract it from the "repeatable upgrade" contribution"): its unique bonus (up to +30% Effectiveness, `P.prestige.bonusEff`) counts half, +15%, at T4 only (none at Lv 16, the whole at Lv 21, ramped as the gold levels), and comes out of its gold levels (40% → 25% at Lv 21), so its row's target, and every derived number, holds. Production buildings keep the whole gold levels; the bonus's other half sits outside the table (section 5's notes).

No building holds a relic (D-1179); since D-1103 point 711 the relic the unit holds carries the designer's whole relics' share (5 / 20 / 45%, `RELICS` = `RELIC_SHARE`, R72) and the toggles keep their net 25 / 35 / 45% (R18; D-1179 had moved the building half into the toggles, 27.5 / 80 / 157.5, undone by point 711).

- Designer: "11: 20 from tier steps, 25 from toggles, 5 from relics (just combine both relics). 16: eff should be increased to 120. 30 from tier steps, 70 from toggles, 20 from relics (both merc and room)" (2026-11-18); "so at T6, you should be doing all the T1 stuffs PLUS UPGRADING IT TO T2 but not purchase any of the T2 upgrades. same with level 11, 16" (D-1079). The T2 step is a T1 purchase, a T1.5 one (R122), the last of its building's T1 buys, priced at the T1 peak row (Lv 6), between the T1 and T2 prices, and paying its line's T1.5 materials (clay + stone Yard, wood + stone Works, clay + hides Halls; D-1165, was `step1`); every tier step likewise a T(k−1).5 purchase at its tier's peak row (D-1103 points 619, 620; Claude's reading, D-1144, to confirm; R49). Fittings is removed (D-1079 point 2).
- **Reads:** the tier peaks (`STEPS`, `TOGGLES`, `RELICS`, `GOLD_LEVELS`); `RELIC_SHARE` (the designer's whole relic share).
- **Check:** `R17` (the sources sum to the target; the split at Lv 11 / 16 / 21 is the table above; `STEPS` = the steps bought by each peak, +10% a tier to T4; a Prestige building's split, its gold levels less `bonusEff / 2` plus that bonus at Lv 21 only, sums to the same target).
- **Status:** holds (E-0383: `GOLD_LEVELS[21]` 0.3 → 0.4).

**R18. A row's target counts net Effectiveness; a toggle shows twice its net and draws goods worth its net × the building's base WP.** One toggle a tier from T2, raised a step each tier: net 25 / 37.5 / 50% (D-1238; was 25 / 35 / 45%) (D-1103 point 711: unchanged by D-1179; the building relic's half went to the unit's relic, R72). Its upgrade is a −/+ spending level, each step behind an upgrade (D-1023).
- Designer: "it hsould be based on WP only right? os for example, say we want a toggle to add 25% EFFECTIVE effectiveness. then we can make the tooltip say: "+50% effectiveness, and the cost is wp proporpitonal to 25% of the building WP?" (D-1024); "toggle inputs, for example, are NOT consumptions. they are just effectiveness boost" (2026-11-18).
- **Reads:** `TOGGLE_NET`, `TOGGLE_SHOWN`; the toggles block.
- **Check:** `R18` (net 25 / 35 / 45%, shown twice; one worker's draw at every step between `TOGGLE_MIN` (0.2) and 60 units of the good, in R79's units).
- **Status:** holds.

**R19. A toggle draws a good of its own tier or lower.**
- Designer: "pls rmb to try and match the tier to the goods, BUT, it is okay forlower tier goods to fill higher tier ones. pls keep the core principles: believability too" (D-1103 point 591); the default company's toggles are ruled (point 596: "it looks good now"). Replaces D-1043's "T2 on T3 is a mistake in general".
- **Reads:** the toggles block (DEFAULT's toggles, one a tier T2-T4, the Laboratory T3-T4).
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
- **Status:** holds (E-0383): Lv 1 Morale 114%, surplus −16%; Lv 2 76%, −2%; Lv 3 0%; Lv 4-6 +16 / +15 / +25% (D-1101 point 5). On the T1 ledger the squad's week counts as goods every week (R1, D-1100 point 23), and from the written opening no good and no gold goes under 0. D-1128: the weekly ledger now runs the calendar's winters (R104) on every base's biome (R105), so the goods' lowest points fall in the first autumn and winter (weeks 6-11, Lv 3-4), not only at Lv 1-2: the opening is 6.34 vegetables, 7.14 water, 11.24 wood (was 3.16 / 4.54 / 10; the paper's other drift, about +0.1 vegetables and +0.45 water, is in it). D-1139 (the goods rework): the opening is 7.15 vegetables, 9.42 water, 10.1 wood, 3.05 clay, 0 stone and 130 gold (was 6.34 / 7.14 / 11.24, D-1136's placeholder 5.62 clay and 5.62 stone, 85 gold): water is the Work Yard's yield now, bought with the Tavern at Lv 2, so Lv 1 drinks the stock; the T1 materials pay half of every T1 cost (R25); before the stall the walkthrough buys its eight named purchases (the rate gives six), so Lv 1-2 spend more gold and goods.

- **D-1144 (the opening simulation, R118):** the written opening is each good's lowest point over T1 on the simulation (every biome, the fixed point from the written stock; the old level and weekly ledgers are shown, no longer the source): 39.82 vegetables, 32.77 water, 35.15 wood, 4.55 clay and 260 gold (was 7.15 / 9.42 / 10.1 / 3.05 / 0 stone, 130); no stone (no T1 cost takes it but the T2 step's, bought with the stall's stone and hides). The reward check is booked passed, as R101 has it; at the engine's odds the same plan ends T1 about 570 gold lower (section 6 point 7). The simulation's company makes about 75-80% of the T1 rows' production at Lv 3-6 (three starters, the Librarian a whole merc, recruits at Lv 1, the Inn weeks, the common skills' 1★ cap at Lv 5), so its stock falls through T1 to its lowest in the third winter (weeks 31-35), its gold lowest at week 18; the opening pays it (section 6 point 27).

**R25. The opening is a ledger by good:** each good's opening stock is its lowest point; no good runs under 0; food, water and wood from Lv 1, herbs next, linen last; no linen and no herbs at the start; the Market's stall only once the Market stands. **The building materials are goods of the ledger too** (D-1136, FT-048; D-1165, R122): a T1 cost (Lv 1-3, a build, a yield, a room) pays its goods part in wood on every line, a T1.5 cost (Lv 4-6, the T2 steps among them) in its line's T1.5 row (clay + stone Yard, wood + stone Works, clay + hides Halls); before the stall the walkthrough buys its own named purchases (the Library, the Mess Hall and the Farm, the Work Yard's clay yield at Lv 1, `WALK_MATERIALS`; the Tavern and the Work Yard's water yield, the Contracts Office and the Market at Lv 2: eight, Halls and Yard, so wood and clay), at least the tree's rate; from the stall the tree's T1 purchases' mix. Clay has a maker from the clay yield (nothing the company starts with makes it, and every Halls and Yard cost pays half in it); D-1165: clay, stone and hides enter only with the T1.5 purchases (D-1144's `step1` folded into the T1.5 row), the stone and the hides from the stall; the stall buys first the materials no standing maker makes, for their draw past the pull's of them, the rest of its buys wood and clay.
- Designer: "the idea is 1-6 starts with just food, water, wood. then add herbs. then add linen (the order of herb/linen doesnt matter)" (D-1052); "(1) start with 0 linen and make it "normal" for when starting out to be missing out of linen needs." and "to smooth out early game, i think i also want to make herbs by default have zero stock." (D-1046).
- **Reads:** Lv 1-6, the opening block.
- **Check:** `R25` (no herbs or linen at the start; no stall goods on the table or the ledger before the Market stands).
- **Status:** holds (E-0383): the walkthrough buys the Market at Lv 2, its stall from Lv 3 (`WALK_MARKET`, Claude's); the stall buys only the purchases' goods part past the pull's goods (D-1087 point 2), never Morale goods (D-1100 point 23). D-1139: the T1 materials on the stall are the Materials family's tier 1, open with the Market (D-1138); the opening's clay is its lowest point, 3.05 (week 1's four buys at 0.35 clay each before the clay yield makes, then the hands' share), stone 0 (no Works building before the stall: a Tailor or a workshop bought earlier needs stone from the stall or a Mine, section 6 point 24).

**R26. Starting wood is about 10 WP** (the designer's 10 wood at 1 WP a wood, read as 10 WP: Claude's reading, D-1103 point 977, to confirm; a wood is X1 since R79's consumption unit, so the floor is `START_WOOD` ÷ X1 = 26.38 wood), or the derived value if it is higher; the other starting goods as derived.
- Designer: "wood is particularly important because it gates buildings, so you have to have a decent supply at first. i suggest starting with 10 wood as starting point." (D-1100 point 5).
- **Reads:** the opening's starting stock.
- **Check:** `R26` (the written starting wood = max(`START_WOOD` ÷ the wood's value, the derived lowest point), in wood units).
- **Status:** holds (D-1103 point 980): the derived wood 32.39 (12.28 WP: wood's own lowest point raised by the fixed point, over the floor 26.38). Earlier (D-1128): the written wood 11.24, over `START_WOOD` 10 (the designer's): wood's own lowest point is 9.9 WP on the weekly ledger through the winters on every biome (R104, R105), and a run from 10 still dips (the autumn's hands on the Farm), so the fixed point raises it (was 10, the lowest point 5.4 with no calendar). Check: the written wood is at least max(10, the lowest point), and over 10 only where the fixed point raised it. D-1139: the written wood is 10.1: `START_WOOD` 10 (the designer's "about 10"), raised by the fixed point (a run from 10 dips 0.1 in the first autumn); its lowest point is 9.1 WP (on a Savanna base, the Work Yard down; half a T1 cost is clay or stone now, D-1136); the other T1 materials as derived, 3.05 clay and 0 stone (R25).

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

**R103. A basic need is unmet only when the merc got none of its goods; a ration drawn meets it, Food too.** The walkthrough charges the unmet penalty (`UNMET_ITEMS`) only for a basic need whose good the opening holds none of (`OPENING_OUT`) and whose building does not serve yet: Clothing until the Tailor's linen (Medicine has no penalty). Food serves from Lv 1 (the Mess Hall with the Library), so Food's old rule (unmet while on rations) never entered the paper: the first Morale step (1 to reach Lv 2: a Lv 1 merc gets 3.8 − 1.9 for Clothing) and everything after it stand. In the engine a week before the Mess Hall is built now reads −1.9 (Clothing) instead of −5.7: Lv 2 still waits on the Mess Hall.
- D-1103 point 1006 gates weekly Clothing and Medicine demand on the Laundry and Infirmary respectively. Thrall Wellbeing starts at the Captive Yard. The opening paper checks the standing room before charging these goods; `rations.test.ts` verifies each room independently.
- Designer: "the small questions up to u. ok pls recap what you going to build" (D-1103 point 497: Claude's call, one rule for every need); asked, "ok" / "keep" (point 499).
- **Reads:** the T1 walkthrough's needs served and out (Lv 1-6).
- **Check:** `R103` (every penalty the walkthrough charges is an out need's with no good and no serving building; Food first in `WALK_ORDER`).
- **Status:** holds (D-1128): no key moves.

**R104. The T1 ledger runs the engine's calendar: in a winter week the halt buildings make none of their Food goods, and a sensible player stocks them on the forecast.** The weekly whole-producer ledger reads `P.calendar` (a 12-week year from its second week: winters at weeks 9-11, 21-23, ...; the Farm, the Pasture and the Hunter's Lodge make no Food-group goods then: on the T1 walkthrough the Farm's vegetables stop, the Lodge's herbs go on). A hand's maker is the one whose goods hold the fewest weeks of draw, a good the coming winter stops counting the winter's weeks fewer once the forecast names it (`forecastWeeks` 4: from week 5). The opening holds each good's lowest point of this ledger (R24, R25). Winter is no cost in the table: a share of the year moves into the stock ahead of it; the Market's winter food (×2, at the T1 markup ×1.5: 30 gold a vegetable) is a gap filler, never planned (R47).
- Designer: "add calendar system where food production may be halted at certain weeks. the goal is like in rimworld, its to jumpstart the early game." (D-0426; "stockpiling and the Market's dearer winter food are the answers", its decision); principle 5 ("if benching found it not playalbe, the fix is to go back to MATHING and REPRODUCE it in the mathing process").
- **Reads:** the T1 rows by week (the weekly ledger; the winter block).
- **Check:** `R104` (a winter falls in T1; no halted good is made in a winter week; from the written opening no good goes under 0 through it).
- **Status:** holds (D-1128). Reproduced: D-1126's seed 7 emptied in its first winter with about 100 gold against Food at ×2. The paper had no calendar; with it, the old opening's company (3.16 vegetables, the hands by this week's stock alone) runs about 3.7 vegetables short by week 11, about 112 gold at the winter stall against the 47-51 gold the walkthrough holds then: it cannot buy its winter, it can only stock it. Stocking on the forecast (weeks 5-8, a hand on the Farm), the company holds 8.5 vegetables at week 8 and 2.1 after the winter (the second winter, at Lv 6: 18.3 → 9.9); the dips that moves into water and wood the opening holds (R26). Without the forecast stocking the opening would need 17.5 vegetables. So the paper holds with a stocking player: seed 7's empty winter is the auto-player's habit (no autumn stocking), not a number. D-1139: on the goods rework the first winter (weeks 9-11) takes the Plains company's vegetables from 8.8 to 2.0 and the second from 13.8 to 5.9; the opening's vegetables 7.15 (its lowest, 7.14, on a Waterside base, the Work Yard up and the Hunter's Lodge down: the hands' choice by weeks of stock moves with the biome).

**R105. The base's biome is ±10% on two gatherers' goods; the table's WP and its budget are unchanged, and the opening holds every biome.** The multiplier (`P.worldMap` 0.1 / 0.1, D-1125) is on the goods a tile makes, never on the work: a producer's WP is what the table counts (R1, R80). Over the cells a base can settle on (276), the Farm is ×0.9 on 42% and ×1.1 on 12% (mean ×0.970), the Work Yard ×1.016, the Hunter's Lodge, the Pasture and the Mine ×1.004-1.005: over T1's makers the goods per WP net about 0. A base's biome is random, so the opening holds each good's lowest point over every land biome (the winter block): a Farm-down base needs 6.34 vegetables against 4.80 on Plains.
- Designer: "forest can add +10% to hunting grounds but -10% to mines. Plains +10% to farms but -10% to hunting grounds, etc." (D-1103 point 451; Plains got no effect in the page's table, point 464).
- **Reads:** the T1 weekly ledger by biome.
- **Check:** `R105` (the biome is the designer's ±10%; the written opening holds each good's lowest point on every biome).
- **Status:** holds (D-1128). D-1139: a hand's maker is chosen by what the hand makes there, the biome in (a sensible player sees the yield): a Hunter's-Lodge-down base ran herbs 0.08 short with no opening herbs (R25) while the choice read the work at face value. The lowest points by biome: vegetables 4.54-7.14, water 6.62-8.40 (the written 9.42, raised by the fixed point), wood 6.46-9.13 (the designer's 10, raised to 10.1), clay 2.59-2.91 (the written 3.05), stone 0.

**R118. The opening simulation: T1 is written week by week from the engine's rules, and it sets the opening.** A sensible player's plan (`tools/balance/opening.mjs`, Claude's): the three starters as the engine deals them (the founder's 4★ battle skill and Leadership, Lore 2★ to the Librarian, Cooking 1½★ and, in 75% of starts, a battle skill to the third); whole people, each merc's Job skill growing by the engine's XP (its own level's bar over the key table's weeks there, faster under its level cap by R120, banked to one bar past Morale's support, cut past the star cap: the common skills cap at Lv 5); the purchases at the tree's rate, the need buildings and the Inn ahead of it, each research and node gated on the Prestige free at the last End week (none in week 1); the Librarian always, the Garden staffed once Prestige binds; the founder (the Leadership merc) on the Inn in a week the company is under the next level's manpower row (no quest that week), a recruit a staffed week, the ladder's recruit prizes, every recruit at Lv 1 (R68), a specific skill from the recruit whose expected count reaches one half (16% a recruit: Survival with the 4th, Tailoring with the 5th); the squad's week as the table counts it (R1: its 1x part as goods, the surplus as gold); the reward check at the engine's odds (3 easy cards; the squad's battle skill on 1 in 9 locations' gold curios); tiles, rooms, wages and the stock's and gold's decay as the engine charges them; the calendar's winters and the biomes (R104, R105).
- Designer: "yes. paper only. no played run, instead, you should have a "simulation" of what the first few weeks look like. for example, week 1 build library and staff library with work yard, week 2 build inn, week 3 hire and xxx, etc" (D-1103 point 612); "again didnt i tell u already to handle squad week as progress, player can manually convert gold to goods via market?" (point 614). The goal it is checked against, the designer (D-1103 point 652, D-1158): "its fine. the main goal ISNT the number of weeks requirement, but rather, that there should be PROGRESS each week but you never feels like you have too much rss".
- **Reads:** the T1 rows, the written thresholds and rungs, the engine's start, XP, Prestige, ladder and stall rules (E-0414's rule sheets).
- **Check:** `R118` (in use never over held but on grace); a week with no progress (no purchase, no skill level) is shown in the simulation block, not checked (D-1103 point 653, the designer: "dont bother simulation then as long as the paper one works."); `R24` and `R104` on its ledger. The piles (each good's and the gold's largest stock over T1 in weeks of use) are shown in the simulation block, not checked: no rule sizes "too much" yet (section 6 point 35). The old check (Lv 7 within 2 weeks of the table's T2 week) is retired: T1's length is not the goal (point 652).
- **Status:** holds (point 653: the progress weeks are shown, not checked). Shown: week 15 shows no progress (the week after week 14's burst: the Tailoring merc's room and hire, the Tailor, the flax yield and the Laundry, bought ahead of the tree's rate, so the rate's cap holds week 15's buys and no skill levels that week). With D-1158 (R120) Morale is the T1 clock: the leading merc reaches Lv 2 / 3 / 4 / 5 / 6 / 7 at weeks 2 / 2 / 4 / 12 / 20 / 31 (before D-1158: 2 / 3 / 7 / 16 / 27 / 38; the table 1 / 3 / 7 / 18 / 28.9 / 39.9), which stands (point 652). The largest stocks over T1, in weeks of use: water 7.6 (week 1), wood 8.2 (week 3), clay 8.1 (week 11), vegetables 3.4, gold 12.3 weeks of T1's mean spend (51 gold a week) at week 1 (the derived opening's cushion). As D-1144 left the rest: rung 0 (a recruit) at week 7, the Garden staffed once Prestige binds, no grace week spent; the zero-context audit's misses (E-0414) fixed in the formula. D-1161 (the limit 10, the rooms' bands, R77, R121): the limit 10 from week 13 (rung 1, was 9), the 8th / 9th / 10th mercs at weeks 15 / 16 / 22 (was the 8th at week 14 and no 9th in T1), their rooms at the T1 price (rooms 1-10, R121); every T1 week now shows progress (week 15 hires the 8th merc); the level weeks unchanged; the opening gold 650 → 790 on the paper (`start.gold` stays the temporary 200 in params.ts, D-1103 points 623, 929). The temporary `start.*` stays parked: the apply runs with `--except=start.`, and the temporary stock is converted by hand to R79's units at the same WP (13 vegetables → 34, 9 water → 24, 12 wood → 32, 3 clay → 8).

**R119. The Prestige grace pool (the designer's): a week the company is short of Prestige (in use over held, or the held under a paid manpower rung) spends one grace week, and that week nothing dims and no manpower falls; the pool holds 3 weeks, starts full and regains one every 12 weeks.**
- Designer: "ok i think the key thing is manpower. pls fix so not having enough prestige causing manpower issues have a grace period. the grace period is 3 weeks, and 1 week of grace period is refilled every 12 weeks to prevent abuse." and "actually its for prestige overall, not just pretigse -> manpower" (D-1103 point 612).
- **Reads:** `P.prestige.grace` { weeks: 3, refillWeeks: 12 } (the designer's numbers, not derived); the simulation's held and in use.
- **Check:** `R119` (the written pool is the designer's 3 and 12); the engine's `test/prestige-grace.test.ts`.
- **Status:** built (D-1144): `base/week.ts recountPrestige` spends it once a resolved week (previews never), both UIs show "grace n/3" and warn ("Prestige short: grace 2 of 3 weeks left"). On the simulation no week is short (R40's gate), so the pool is the player's cushion, not a planned cost.

**R120. Skill XP is faster far under the skill's level cap (the designer's).** A Job's and a quest's skill XP are read at the skill's own level (its bar over the key table's weeks there, `organicXp`), and each level they fill goes at x1 while the skill's level cap (the lower of what Morale supports and its star's soft cap, D-0298) is at most one level up, x (1 + (h - 1)) at h levels under it, at most x3: x2 two levels under, x3 from three (`P.roster.xpHeadroom` { perLevel: 1, max: 3 }: the designer's, D-1103 point 1013; was 0.5 and x2.5, Claude's); a lesson keeps its own rate (`P.training.xpPerWp` a point of its Trainer's work).
- Designer: "if the morale is high and their level cap is FAR from their current level, Xp gain should be faster." / "(the boos should be disabled ofc if they already hit their level soft cap)" / "there is the "expected week on that level" right? that should ONLy be true if the morale cap is like only 1 away. for example, say my merc is level 4, morale caps it at level 5. and requires 4 weeks. then yes 1/4 xp per week. but if my merc is level 3, morale caps at 5, the 3->4 should be faster." / "we still want training grounds etc to be useful, so dont overdo it, but we want low lever skills to level up fast" / "also i said morale cap, should have been skill elve cap (the minimum b/w morale cap and soft cap)" (D-1103 point 644, D-1158).
- **Reads:** the key table's weeks a level (`P.roster.levelWeeks`) and the skill XP table; the simulation's XP (R118).
- **Check:** `R120` (a week of work at x3 is at most a week of a lesson by a Trainer one level up at every level: Lv 1 15 against 15 XP (a tie, the designer's x3), Lv 2 10.6 against 20.5, Lv 3 5.3 against 26.3, from Lv 4 a fifth or less); the engine's `test/xp-headroom.test.ts`.
- **Status:** built (D-1158). On the simulation it shortens T1 by 7 weeks (T2 at week 31 against 38 before and the table's 39.9; R118's status); the table's weeks are kept, so Lv 3-7 come early on paper.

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
- **Reads:** the Morale block's options (a tier's items + the lower goods + its rooms); since R123 a lower good is raised at most to the size one tier below, so a tier's full set is its own items at X_t and every lower one at X_t−1 (T2 26.2, T3 82.8, T4 224.6 WP a merc).
- **Check:** `R33` (a tier's goods options = every lower tier's own once + its own).
- **Status:** holds (R123's full set, E-0447's audit).

**R34. The Morale to reach a level = the greatest convex minorant of 10 × what a merc on the row below gets on the walkthrough, less the leeway,** floored, its steps never shrinking. The leeway is one everyday moodlet's Morale at the row below (Beside a rival, a fixed 1 Morale at every level, D-1103 point 516; R109), at most 2 (`LEEWAY_MAX`, the designer's "1-2"), read on the hull without it: 1 Morale for every level-up (Lv 2-21).
- Designer: "lv 1 morale couldnt be met they should have made level 1 morale met by just building mess hall for example? like adjust the morale threshold??" (2026-11-19); "60 -> 70 -> 90 would be much beter because the graph isnt snaky, just convex (convex is fine)." (D-1057); on the moodlets' floor: "5) its fine. if neede you can give 1-2 morale leeways to the leveling requirements." (D-1103 point 504); "rival should cost fixed moral at 1 i think" (point 516).
- **Reads:** every row below the level; `P.moodlets` (the rival's fixed Morale, `kinds.rival.morale`).
- **Check:** `R34` (what a merc gets reads the row's Morale goods; the hull's three checks; on the written table the walkthrough's merc with one everyday moodlet against it, up to 2 of it, still reaches each level).
- **Status:** holds (D-1103 point 983): `morale.forLevel` back to D-1139's [0, 0, 0, 3, 6, 9, 13, 17, 26, 35, 44, 53, 62, 72, 83, 94, 106, 118, 135, 153, 171, 190]: the Dormitory's candles, books and mail are Quarters need items, so point 982's toggle Morale (1-3 more from Lv 14) is gone. Earlier (D-1133): `morale.forLevel` [0, 0, 0, 4, 8, 12, 16, 21, 29, 37, 45, 54, 63, 72, 83, 94, 105, 117, 134, 152, 170, 189] → [0, 0, 0, 4, 8, 12, 16, 21, 29, 37, 45, 54, 63, 72, 83, 94, 106, 118, 135, 153, 171, 190] (Lv 16-21 ask 1 more: the leeway there was 2, the rival's 2% of 105-170, and is now its fixed 1), and with it `morale.roomRelicPerPoint` 1.56 → 1.58 (5% of Lv 16's 106). The walkthrough's merc clears its next level, with no moodlet, by 1.90 / 1.69 / 1.48 / 1.27 / 2.96 / 1.75 at Lv 2-7, 10.4 / 4.93 / 4.40 / 2.73 at Lv 8-11, 1.29 / 1.65 / 2.44 / 2.50 / 1.99 at Lv 12-16 and 1.94 / 1.86 / 1.32 / 1.31 / 1.42 at Lv 17-21; with one rival along (1 Morale) by 0.90 / 0.69 / 0.48 / 0.27 / 1.96 / 0.75, 9.38 / 3.93 / 3.40 / 1.73, 0.29 / 0.65 / 1.44 / 1.50 / 0.99 and 0.94 / 0.86 / 0.32 / 0.31 / 0.42: **one rival holds no level-up at any level** (D-1132's thresholds left Lv 19-21 held by 0.6-0.7, the rival 3 Morale there). A second Morale against it still holds the level-ups with a margin under 2: Lv 2-5, 7, 12, 13 and now Lv 16-21 (D-1132's leeway of 2 had covered Lv 16-18). Lv 2 asks 0: a merc's −1.9 before the Mess Hall (Clothing unmet, R103) still holds it at Lv 1, so the Mess Hall stays Lv 2's gate. D-1132 had written the leeway's first table (1 Morale to Lv 14, 2 from Lv 15) over [0, 0, 1, 5, 9, 13, 17, 22, 30, 38, 46, 55, 64, 73, 84, 95, 107, 119, 136, 154, 172, 191], with `roomRelicPerPoint` 1.59 → 1.56. **D-1139 (the goods rework):** `morale.forLevel` → [0, 0, 0, 3, 6, 9, 13, 17, 26, 35, 44, 53, 62, 72, 83, 94, 106, 118, 135, 153, 171, 190]. The T1 walkthrough turns on five goods (R36), one need building a level, so its merc gets 1.9 / 5.7 / 9.5 / 13.3 / 19.0 / 19.0 Morale at Lv 1-6 (Lv 5 and 6 both five goods): the hull runs straight from Lv 2 to Lv 7 under the flat step, and each T1 level asks one more T1 item (Lv 3: 1 ... Lv 7: 5). With no moodlet the walkthrough's merc clears its next level by 1.9 / 2.7 / 3.5 / 4.3 / 6.0 / 2.0 at Lv 2-7, 15.3 / 6.9 / 5.4 / 3.7 at Lv 8-11 (Lv 7's merc draws the T1 peak's leftover goods, 0.64 WP a merc-week), 2.3 / 1.7 / 2.4 / 2.5 / 2.0 at Lv 12-16 and 1.9 / 1.9 / 1.3 / 1.3 / 1.4 at Lv 17-21: one rival along holds no level-up. Lv 8-12 ask 3, 2, 1, 1, 1 Morale less (the T1 hull starts lower); Lv 13-21 are unchanged.

**R35. No row falls behind the one before it:** the progress a week, the quest surplus and the Morale a merc only rise.
- Designer: "actually it DECREASES from 6 -> 7???" (D-1058).
- **Reads:** consecutive rows.
- **Check:** `R35` (the progress and the quest surplus never fall) and `R34` (the Morale a merc).
- **Status:** holds (flat from Lv 20 to 21, the cap).

**R36. Target completeness is a rough guideline, not an input:** the walkthrough sets each level's Morale (what a merc has turned on), and the share of a tier's Morale things that implies is shown by tier as a guideline (the morale block); it should come out about the same as the designer's %.
- Designer: "i told you earlier right we have this number the "target completeness", for each tier. This is the "how much of maximum if we do all the previous tier morale stuffs we need to complete to advance to next tier"." (2026-11-18); "target completeness: i mean its should e the same right? there is a % on each levela s a ROUGH GUIDELINE?" (D-1100 point 20).
- **Reads:** the tier peaks: a merc's Morale goods there over the tier's full set (R33, R123: own items at X_t, lower ones at X_t−1): 71 / 21 / 11 / 7% at T1-T4.
- **Check:** the completeness itself none (a guideline, shown in the morale block); the seventh need's counts `R36` (below).
- **The seventh need, Quarters** (D-1103 point 607): the designer, verbatim: "so for example, with the seventh need, prior to it we need 5/6 of the T1 goods to advance to T2 i think? with 7 we still want to require 5/7 instead for starters, but for T2 -> T3 youll have to see if its better to +1 or just keep same as b4." So at T1 a merc still turns on 5 goods to reach T2, now 5 of 7 (71%; was 5 of 6, 83%); from T2 on, the goods pass decides on paper whether the count is one more or the same, with the Core Balancing Table holding (point 606).
- **The counts, settled on paper (D-1139):** at T1 the walkthrough serves the five basic needs (`WALK_ORDER`: Food, Drink, Medicine, Hygiene, Clothing, one need building a level), so the Lv 7 threshold (17) asks 5 T1 goods of the 7 (four give 15.2); Entertainment's smokeleaf and Quarters' hides are the two a merc may leave (any five reach it). **From T2 on the count is the same as before, not one more:** a tier's count is the row's Morale goods a merc over its item size X_t (R31), and neither moves with the seventh need (the table holds, point 606): at the T2 peak a merc's 5.60 WP of goods is its five T1 basics (1.90 WP) and 3.0 T2 items on (the T2 walkthrough), as it was with six needs. One more would need a smaller X_t, a size rule of its own that no formula gives (principle 2), or more Morale WP a merc, which the table does not have. The seventh need's options lower the completeness instead (the guideline: T2 17%, T3 8%, T4 5%), so a merc has more ways to the same Morale. Quarters' per-merc picks (point 540; one a tier at T2-T4 since point 982, was two) are optional extras outside the options, so every threshold is reached without them.
- **Since R123 (D-1103 point 974):** a merc keeps what it drew at the tier before's peak at those sizes, so a tier's own items on are (the row's goods a merc − the tier before's peak's) ÷ X_t: 2.96 / 1.46 / 1.15 at the T2 / T3 / T4 peaks (2.46 / 0.99 / 0.79 at the middles; the T2 walkthrough was already this, the T1 basics at X1).
- **Check:** `R36` (the T1 items the Lv 7 threshold asks are 5 of the 7 T1 options; Quarters' items are its fixed goods, one a tier, so no pick enters the options).
- **Status:** holds (D-1139).

**R37. Thralls are pegged to mercs, and a thrall's upkeep share is derived from company parity:** one master to four thralls at equal levels, a thrall works by the merc's formula, and its upkeep T = z × (a merc's Morale goods + its share of the staff service + its wage). The share z is derived, never set: the share at which a thrall company (the squad and the masters, (m − squad) / (1 + k h), are mercs; every other place a thrall's, the Morale and Prestige places too; the Guild Hall left out) leaves what a merc company leaves on the same row, counting the masters' Torture Chamber toggle goods (base × tog a master) and the Prestige and Dormitory toggles' goods and the decay as the row has them: z = [supply − mercs U + W − dM − pGoods − dGoods − the masters' toggle goods − mercs w + m w] / [N (U + w)], read at Lv 11 / 16 / 21 (principle 12, the rows thralls live on), the lowest, rounded down to the tenth, so a thrall company comes out very slightly ahead. The Morale staff's service W splits by weight, a merc 1 and a thrall z: a merc gets W / (mercs + z thralls), a thrall z W / (…) as Terror; all of W is given out, so the split never changes the company's total. A thrall's dread goods are T less its share in the thrall company (the least a thrall gets).
- Designer: "make entertainer provide BOTH MORALE AND TERROR" (D-1067); on the service, "a merc counts as (1), a thrall counts as (3/4). so say you have 2 mercs 2 thralls, then a 100 wp entertainer effect on a merc is: 1 / (2 + 2 * 3/4), while effect on thrall is (3/4) / (2 + 2 * 3/4), yea?"; then "so now say that this number "3/4" should instead be DERIVED from this mathing, not fixed. if the facts change (eg we change thrallmaster to support 3 instead of 4) this should be re-derived. 0.7 is fine i think, make thralls very slightly better yea?" and "just make sure the mathing is correct, like taking care the torture chamber toggles etc" (D-1103 point 1269; replaces D-1060's fixed ¾, whose 4/3 consequence, D-1061, left out the masters' toggle goods and how the service spreads).
- **Reads:** every row; the morale and thralls blocks; `morale.thrallWeight` (the engine's weight, `base/wp.ts servicePoints`).
- **Check:** `R37` (U = the merc's Morale goods with the squad in + its staff service; 1 master : 4 thralls; z the lowest parity at Lv 11 / 16 / 21 rounded down to the tenth, at or under each; the engine's `morale.thrallWeight` = z; a master handles 4 thralls in the engine with the Chamber's toggles on).
- **Status:** holds (D-1103 point 1269, re-derived 2026-12-09): parity 0.783 / 0.754 / 0.765, so z = 0.7 (Y1 0.189, was 0.202 at ¾).

**R38. The dread items use the mercs' formula:** Y1 = a thrall's dread goods at the Lv 3 row ÷ the T1 dread items drawn there; Y_t = Y1 × P(mid_t) / P(mid_1).
- Designer: "shouldnt the formula is exactly the asme with mercs???" (D-1069).
- **Reads:** Lv 3 / 9 / 14 / 19.
- **Check:** `R38` (the mercs' formula; Terror's hull).
- **Status:** holds (D-1104): 0.202 / 0.661 / 1.420 / 2.938 (was 0.190 / 0.620 / 1.332 / 2.756). **The thralls' Terror per good at 2 / 4 / 4 / 4 options a need** (D-1103 points 543, 606, 608: "the same rule as Quarters, the table holds", Claude's lean taken so the pass is not blocked, flagged in section 6): the mercs' formula unchanged, so a thrall's upkeep stays the peg's (R37) and a dread item's draw stays Y_t; the 6 T1 dread items (two a need) are all drawn at Lv 3, so Y1 is the thrall's dread goods there over 6 (D-1139: no number moves).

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

**R123. A need's (and a dread's) goods are raised a tier later: to level 2 at T3, to level 3 at T4; level 4 is a T5 upgrade, outside the table.** The Second and Fine servings (`special:portions2`, `3`) of every need building and of the dread buildings (Thrall Mess, Discipline Yard, Captive Yard) open a tier after their level; the Lavish servings (level 4) sit in the building's T5 slot (priced at T4.5 like the T5 upgrade, behind the building's own T5 blueprint, which no faction gives a need building yet, FT-072; D-1103 point 981), like the T5 upgrade (R108) no purchase of the table. At tier t a merc's lower goods draw at most level t − 1 and the tier's own items level t. **The item sizes do not move** (Claude's reading of the designer's "readjust", D-1103 point 977, to confirm, section 6 point 47; R30 and R31 never read the raise): the walkthrough keeps what a merc drew at the tier before's peak at its own sizes and adds own-tier items, 2.46 / 0.99 / 0.79 a merc at the T2 / T3 / T4 middle rows (R36), so the Morale share of every row, the points and the thresholds stay; the worker places spread the goods by that mix (R10). Keeping every lower good and raising it all would draw 9.87 WP a merc at Lv 14 (the basics and the T2 peak's items at X2) against the row's 8.20, so a raise is the player's choice, not the walkthrough's plan. The dread items' full set follows the same rule (R38's room).
- Designer: "Do remember that we have a "increase consumption" toggle for lower goods right? so the wood consumption is increased. BTW, after playtesting, this "increased consumption" toggle is too OP, can you re-balance so this toggle is unlocked on tier higher? for example, the "increase wood consumption to tier 2" value toggle is unlocked at T3, and similarly the "increase to tier 3 amount" is at T4. at T4, you can also buy the increase to t4 amount, but thats locked behind blueprints (put them inside factions like the T5 unlocker blueprints for now). by re-balance, i mean to go back to the core balancing table, see how many % of wp goes to morale each week, and readjust with the notion that on Tier 3 for eample, player have access to all the tier 2 and lower morale needs at Tier 2 wp, and the Tier 3 needs at tier 3 wp. this is because the toggle is otherwise too OP: player can just keep making MORE of the base items without making the newer, harder items." (D-1103 point 974).
- Designer (point 981): "i like the previous compromise of upgrade that allows consumption of goods to be increased to be unlockable only on tier T(X+1). so previously i said that the T4 is unlockable at T4 too right with blueprint? ditch that idea, make it a T5 unlockable (for when we do T5 later, which is a todo for release or after)".
- **Reads:** the engine's tree (the servings' node tiers); the Morale block.
- **Check:** `R123` (the Second and Fine servings sit at T3 and T4, as the engine's tree reads them; the Lavish servings in the T5 slot (T4.5) and among no purchases).
- **Status:** holds (D-1103 points 977, 981). The other reading of "readjust" (the same number of new items each tier) would give sizes 0.379 / 1.239 / 1.358 / 2.357 WP (E-0447 round 2).

**R124. The designer's law: the Morale WP a merc needs is each row's, whatever the goods and their units.** The item sizes come from the rows alone (R30, R31) and every need and dread item draws its size in WP whatever its good's unit (the units it draws × the unit = its size), so no recipe, unit or yield moves the Morale share of a row.
- Designer: "the LAW part is that (1) morale should still take the same amt of WP to fulfill, (2) we want roughly even workers at the production buildings at T4" (D-1103 point 980).
- **Reads:** `morale.levelWp`, `morale.dreadLevelWp`; the goods block.
- **Check:** `R124` (X_t is the law's, `LAW1_LEVEL_WP` 0.379 / 1.239 / 2.664 / 5.513 as HEAD derived them when the law was given, and comes from the rows alone; every item's good × the units it draws = its size; a row's Morale WP moves only by the Dormitory toggles' share).
- **Status:** holds (D-1103 points 980, 983): `morale.levelWp` 0.379 / 1.239 / 2.664 / 5.513, unchanged by the goods pass, and the Morale WP a merc unchanged at every row (Lv 21 21.10): point 982's Dormitory toggles became Quarters need items (point 983), so no row's Morale moves.

**R125. The designer's law: the production buildings need roughly even workers at T4.** At the Lv 21 row, with every toggle on (the production buildings' own, the Prestige buildings' and the Dormitory's, R10's places), each production building's places sit inside `LAW2_BAND`: 0.6-1.45 workers, the Tailor 1.6-2.4 (two, point 976), the Scriptorium 0.35-1.45 (its 0.4 accepted, point 977). The band is Claude's (section 6).
- Designer: (point 980, R124's words) "(2) we want roughly even workers at the production buildings at T4".
- **Reads:** R10's places at Lv 21; `LAW2_BAND`.
- **Check:** `R125` (every production building inside its band).
- **Status:** holds once jewelry is made at the Atelier (D-1103 point 982: the designer's "you can move jewelry to atelier if it makes the WP more balanced"; with the production buildings' own toggles in, E-0447's second audit): the Tailor 2.06, the Smithy 1.38, the Atelier 1.34, the Work Yard 1.30, the Pasture 1.27, the Mine 1.19, the Workshop 1.11, the Kitchen 1.07, the Brewery 1.05, the Apothecary 1.02, the Farm 1.01, the Laboratory 0.95, the Shrine 0.93, the Alchemy Lab 0.92, the Hunter's Lodge 0.91, the Scriptorium 0.48 (point 983: candles, books and mail drawn as Quarters need items, the Smithy's mail up from 1.30). With jewelry at the Smithy the Smithy needs 1.48 (over the band). Point 982's Dormitory toggles, in the designer's words: "candle for T2, books for T3, mail for T4. change the mail in clothing to jewelry. this good?".

### 3.5 Prestige

**R40. The Prestige a purchase holds = the tier peaks' Prestige ÷ the purchases bought in the tier.**
- Designer: "for determining prestige cost, yea use the level 6, 11, 16, and 21 prestiges." / "and divide into the buildings etc." (2026-11-18).
- Designer: "the rule is we use 1, 6, 11, 16, 21 to guide first, THEN smooth it over all the other levels. this is because theyre the "jump" levels" (D-1100 point 16).
- **Reads:** Lv 6 / 11 / 16 / 21, smoothed over the levels between.
- **Check:** `R40`: a tier's hold = the Prestige held at its peak's end, less what the lower tiers' purchases hold, over the holding purchases it buys; a tier never holds less than the one below; on the walkthrough a holding purchase is bought once the Prestige held covers it (the engine's gate), in use never over held, and at each peak at most one purchase still waits.
- **Status:** holds (re-derived 2026-12-09, D-1103 points 1267-1268): 1 / 5 / 15 / 33 Prestige by tier, was 1 / 3 / 9 / 21 in the game (E-0383's 2 / 3 / 10 / 23): the people buildings' purchases hold none (93 / 102 / 120 / 89 of 126 / 181 / 209 / 153 purchases hold), so each holding one holds more of the same Prestige; the Armory's and the Port's purchases join. Mid-tier the walkthrough waits on Prestige: no T2 purchase and at most 10.2 T3 purchases wait, none at the peaks. The Prestige staff are smoothed linearly between the jump levels (R11). It reads the held at the end of each peak level (the next row's start), Claude's choice (D-1102 point 12, the designer: "up to u"): a tier's purchases are bought through its peak, so the held at its end covers them. D-1139 (the goods rework): 1 / 3 / 9 / 21 (raw 1.58 / 3.29 / 9.66 / 21.92): T1's purchases nearly double (98, was about 50: every production building opens at T1 now, D-1103 point 526, their research, Build, T1 yields and T2 steps), so the Prestige held at the T1 peak (74) spreads over more of them; T2-T4 hold a little less as their purchases grew too (214 / 210 / 157). The Market's 14 stall upgrades (D-1138's "12 today" was written before the goods port) are purchases like any node of their tier, holding its Prestige.

**R41. The Prestige ladder is an outside bonus:** its prizes sit outside the progress and the quest budget; a rung lands about every 3 weeks at every level; the manpower the rungs give is the row's manpower at the level reached. **A rung's price is the Prestige held the week it falls due** (the rows' held, linear in weeks between the levels' reach; the Prestige staff smoothed, R11), so prices and pacing are both even. **The limit follows the held (D-1076):** a rung's manpower counts only while the Prestige held, read with everyone home, reaches it; its prize stays paid. On the table the held never falls (the Prestige staff smoothed, R11), so the limit at a level's reach is the rungs paid by then.
- Designer: "nah prestige ladder shouldb e outside bonus. just scale it so the player keeps getting rewarded every few weeks." (2026-11-18); "manpower limit falls when prestige falls: should be yes." (D-1076, D-1103 point 609; held with everyone home, Claude's option 1); "the 20 -> 50 prestige gap is very noticable in the ladder, why?" / "there are some really weird ones too like 19 20 23 50 51???" (D-1101 point 1); "option 1 is fine." (D-1101 point 5).
- **Reads:** the rows' Prestige held and manpower; `RUNG_WEEKS`.
- **Check:** `R41` (a level without its row's manpower when reached; a rung not above the one before, a +1 twin; a rung paying under RUNG_WEEKS − 1 or over RUNG_WEEKS + 1 weeks after the one before; D-1076: a row's Prestige held under the row before's, which would drop the limit).
- **Status:** holds (D-1101 point 5): D-1161: the prices unchanged, rung 1 +3 manpower (the limit 10 from week 6), the later adds re-derived to the row + 1 and Lv 17-21's smoothed limit (36 at the end, R77); D-1144: 24, 34, 40, 45, 49, 54, 59, 65, 70, 77, 88, 99 ... (rung 1 +2 manpower, the limit +1, R77); earlier: 24, 34, 43, 52, 62, 73, 94, 114, 121, 127, 134 ... (D-1105; rung 11 was 133); every rung pays 2-4 weeks after the last. Replaces D-1053's T1 step a level (+1 twins 19, 20 / 50, 51) and D-1101 point 1's line over the jump levels alone (a rung every 1.4 to 6 weeks from T2). In play the Prestige held jumps when a Scribe is added (whole mercs), so a player may pass two rungs in a week there. D-1139: 318 rungs (24, 34, 40, 45, 49, 54, 59, 65, 70, 78, 90 ...; was 353 on the paper, 278 written): T1 lasts 39 weeks now (R50), so its held climbs slower a week.

### 3.6 Quests and progress

**R42. The quest budget = (mercs × the merc WP at the threat's level + the balanced pack's items ÷ the Arsenal's Effectiveness) × the difficulty's multiplier;** the merc WP's Effectiveness is the row's target, x the War Room's own over the row's tier steps (D-1103 point 1014: `rowPay`; the War Room has no toggles, so on schedule it pays the row's). The balanced pack is one item a merc of the difficulty's squad of 3 (R9): medium three T1, hard two T1 + one T3, nightmare one T1/T2 + one T3 + one T4; easy carries none. The last column is the share of the difficulty's quests winnable with the balanced pack: that share is won for sure, the rest cannot be won; no in-fight luck is budgeted. The one quest table:

| Quest | Multiplier | Balanced pack | Quests winnable with it |
|---|---|---|---|
| Easy | 1.75× | none | ~95% |
| Medium | 2× | three T1 (one a merc) | ~80% |
| Hard | 2.25× | two T1 + one T3 | ~70% |
| Nightmare | 2.5× | one T1/T2 + one T3 + one T4 | ~60% (80-90% matched and fully packed) |

- Designer: "shouldnt the item share be part of the calc? for example, say on medium 6. it has a battle item costing 1/4 of the merc wp right? so the calc should be: (2 x 7.2 + 1/4 * 7.2) x 2.5?" / "ok still too high. how about 1.75, 2x, 2.25, and 2.5x?" / "nvm two T1 and one T3 is the way" / "nightmare odds should be fixed is all" (2026-11-18); "war room effectiveness should be change to nicrease the reward budget instead" (D-1019); "pls rebalance the core balancing table so that quests on MEDIUM difficulty is balanced assuming all mercs there are given an item, for hard, two mercs with T1 item and one with T3, for nightmare, one T1, one T3, and one T4. afaik on medium its currently balanced by only having an item on one merc." (D-1104); "medium pack agnet: make hard/nightmare not possible to do with two mercs." / "> paper prices easy at 3 mercs from lv 12 -- fix this" / "easy always 2" / "ok i think you should REMOVE the "upgrade" that unlocks merc third slot. instead, merc third slot is ALWAYS NECESSARY for medium/hard/nightmare quests." / "so third slot is "unlocked" when you pick a medium+ quest" / "anyways just do that." (D-1105); "the "80% odd" is incorrect. it means that 80% of that quests have 100% chance, the other 20% has 0% chance is what it meant. pls fix whatever gave you that wrong impression. so luck thing should not be budgeted." (2026-11-22).
- **Reads:** the threat's row and the difficulty's squad (R9); `QUEST`; the quests block.
- **Check:** `R42` (each difficulty's budget at Lv 3 / 9 / 14 / 19 by the formula, its squad R9's, the pack computed apart; the multipliers and packs are the table's; a packed difficulty's pack is one item a merc of its squad at every level it can be packed).
- **Status:** holds (D-1105): medium at its squad of 3 with three T1 everywhere (D-1104 priced it at 2 mercs and 2 T1 in T2): its budget at Lv 6 30.1 WP (301 gold, was 20.1 / 201), at Lv 11 68.4 (684, was 45.6 / 456); its expected surplus 11.2 / 25.2 WP (was 7.5 / 16.8). Easy at 2 from Lv 12: its whole reward at Lv 16 577 gold (was 865), Lv 21 1,191 (was 1,786). The per-merc flag is gone (`QUEST.medium.pack` [1, 1, 1]). Hard and nightmare unchanged. D-1139: easy's whole reward at Lv 16 is 655 gold (the card at its own level, E-0410's dropped offset).

**R43. A battle item's budget is ⅓ / ⅓ / 1.3 / 4.2 of a merc's WP by tier, its value read at the tier's middle row;** the T3 and T4 shares are raised from 1× and 3× for the Arsenal's discount.
- Designer: "let's make T1 and T2 share at 1/3 of a merc Wp, T3 at 1x merc WP, and T4 and 3x merc WP." / "if it makes quest reward too low you can increase the T3/T4 WP cost multiplier" (2026-11-18).
- **Reads:** Lv 3 / 9 / 14 / 19 (`ITEM_WP`); the items block.
- **Check:** `R43`.
- **Status:** holds.

**R44. One quest a week, the best expected surplus the company can pack for:** easy through T1, medium from T2 (Lv 7), hard from T3, nightmare from T4.
- Designer: "medium is not doable at those levels anyways isnt it?" / "(1) easy through T1." (D-1100 point 26: medium in T1 assumed a battle item the T1 walkthrough never buys); the rest Claude's close of the time design (2026-11-18), the walkthrough's plan (`WALK_MEDIUM` 7, D-1055, D-1100 point 26).
- **Reads:** every row's "Weekly quest".
- **Check:** `R44` (the weekly quest is the best expected surplus of the difficulties the company can pack for, and never one the board does not deal yet: the engine's unlock, its War Room upgrade's tier).
- **Status:** holds (E-0383, D-1100 point 26: `WALK_MEDIUM` 2 → 7). The War Room's Medium quests upgrade moved from tier 1 to tier 2 (E-0383, the final audit), so the board deals medium from T2 as the table plays it. D-1105: medium at its squad of 3 (expected surplus 13.5 WP at Lv 7) is still the best from Lv 7, over easy at 2.

**R45. A quest's surplus is its whole expected pay over its 1x part (the squad's WP and its pack: budget ÷ multiplier), in whatever form it is paid.**
- Designer: "quest surplus is quest surplus isnt it, the drops doesnt matter???" (D-1058); "gold and quests are mainly for PROGRESS." (D-1100 point 10). "Over its 1x part" is D-1058's derivation.
- **Reads:** every row's "Quest surplus expected".
- **Check:** `R45`: the surplus against quantities computed apart from `quest()`: the 1x part from the squad, the card's level and the pack (R42's formula), the gold's keep from the engine's fights, the drops' keep from the board's placing; the expected surplus never over a win's.
- **Status:** holds (D-1105): 2.11 / 19.0 / 56.2 / 189.6 WP at Lv 3 / 9 / 14 / 19 (easy through T1; Lv 9 was 12.6 with medium at 2 mercs, D-1104). D-1139: 2.9 / 19.0 / 49.8 / 160.0 WP (the quest keys applied: easy at its own level, D-1129's fights).

**R46. Side incomes are pegged at ½ the quest surplus and never exceed it.**
- Designer: "for now peg side income to be half or a third of quest surplus." / "side income should NEVER exceed quest surplus." / "the share can fluctuate a bit" (2026-11-18).
- **Reads:** every row from the Contracts Office's purchase (Lv 2, `WALK_OFFICE`).
- **Check:** `R46` (side = ½ the surplus from `WALK_OFFICE`, never over it).
- **Status:** holds (D-1105): 1.06 / 9.5 / 28.1 / 94.8 WP (Lv 9 was 6.32). D-1139: 1.5 / 9.5 / 24.9 / 80.0 WP.

**R47. Progress = the quest's surplus + the side incomes; gold and quests are for progress.** Goods a pull deals past the purchases' goods part are no progress: goods cannot be sold, and a looted good frees producer work (D-1100 point 11), the Morale budget's (E-0383, the final audit). The table converts no gold into Morale; the Market at its markup is a gap filler.
- Designer: "WP pays for progress from quest surplus and other "side incomes", e.g., request boards, relic requests." (2026-11-18); "(1) why does gold become morale? but yes generally through market with markup, but i thought the main way isnt by converting gold." (D-1100 point 10).
- **Reads:** every row's "Progress WP a week".
- **Check:** `R47` (with R49): each tier's walkthrough affords the purchases the time block counts: the gold in pays their gold part and, past the pull's goods, their goods part at the stall; at each tier's last level at most one purchase waits on gold (T4's, the cap's: shrinking over Lv 20 and paid at Lv 21, R50); progress = the spendable surplus + things in kind.
- **Status:** holds (D-1105): 3.0 / 27.2 / 79.7 / 210.6 WP at Lv 3 / 9 / 14 / 19 (Lv 9 was 18.0 with medium at 2 mercs, D-1104). The T2-T4 walkthroughs pay the stall's markup on the purchases' goods part, as the T1 ledger does; T2 and T3 clear their backlog by their peaks, T4 is down to 3.0 purchases at Lv 20 and pays them at the cap. The table never buys goods with the squad's gold (D-1100 point 23). D-1139: 4.1 / 27.3 / 71.9 / 176.2 WP (the quest keys applied, R49). The T2-T4 walkthroughs buy the purchases' materials at the stall from a tier's first level, though bricks and furniture wait on "Stall: Materials, T2", rugs on "Cloth and Remedies, T2" and velvet, steel and glassware on their T3 upgrades: those upgrades are counted purchases of their tier (R51), bought with the tier's first buys (Claude's reading). The pull's goods pay the goods part first in WP whatever good they are (R80's freed producer work), so the stall buys nothing from T3: section 6 point 26.

**R48. Progress grows; its share of the company's week may dip inside a tier.** The table's progress is one quest a week and the side incomes pegged to it; in play the Contracts Office, relic forging and captive selling are progress too, so the company has more progress "slots" than the table's one quest, and the in-tier dip is fine.
- Designer: "the progress WP should get increasingly higher, and the percentage should not drop, ideally should remain roughly the same" (2026-11-18); "(1) its fine. in practice you get more "slots", since contract office, relic forging, and captive selling is progress too. do write there." (D-1100 point 22).
- **Reads:** every row's "Progress WP a week" and "Progress / company WP".
- **Check:** `R35` (the progress never falls); the share is shown in the Core Balancing Table, not an indicator.
- **Status:** holds (D-1100 point 22): the share is 42% at Lv 2 to 21% at Lv 6, 41% → 23% over T2, 31% → 22% over T3, 28% → 20% over T4 (D-1105; T2 was 27% → 15%). D-1139: 65% at Lv 2 to 25% at Lv 6, 41% → 23% over T2, 27% → 19% over T3, 23% → 19% over T4.

**R49. Purchases a week are 2 / 2 / 1.5 / 1 in T1-T4 (D-1103 point 979; were 2 / 1.5 / 1 / ½); a purchase's total price (gold + goods) = the progress a week ÷ purchases a week at its half-tier's middle week (R122; a worker slot at its tier's middle row); a tier step's the same at its tier's peak row (Lv 6 / 11 / 16; tier nodes run to T4, the postgame T5 upgrade is a T4.5 special at `cost.half`).** The goods are inside the price (a third, Claude's). The designer on the step: "in general, the T1->T2, T2->T3 etc upgrade that gives 10% ef should be priced between the two tier prices" and "it should be the final upgrade purchased for that" (D-1103 point 620): 3.9 / 24.3 / 92.0 WP (`base.cost.tierStep` [1.3, 26] / [8.1, 162] / [30.7, 613]; was the tier prices 2.1 / 18.2 / 71.9, D-1144). The T1 steps are 36 of T1's 99 purchases (`D.stepT1`); the stall mix and the opening simulation pay them at their price and materials.
- Designer: "pls fix T2, T3, and T4 so ithe bought per week is roughlY: T1 is perfect at 2. T2 should be increased to 2 (its a bit too slow). T3 increased to 1.5, T4 to 1. so weeks in tier goal is roguhly, 50, then 60, then 100, then 300-400 (this is the "endgame")" (D-1103 point 979); earlier "so you SHOULD NOT decide number of weeks, insetad you should DECIDE the "number of purchases per week" in that table." / "ok try 2 / 1.5 / 1 / 0.5." / "(for the upgrade cost, rmb the price should INCLUDe material cost. for example, 33 gold can be 20 gold + 1 wood)" (2026-11-18; "ok try …" 2026-11-19).
- **Reads:** Lv 3 / 9 / 14 / 19; the prices block.
- **Check:** `R49` (`PURCHASES`; each tier's goods part + gold part = its price); `R122` the same by half.
- **Status:** holds (D-1103 points 979, 982): 1.8 / 12.0 / 42.7 / 253.0 WP a tier's purchase, 18 / 120 / 427 / 2,530 gold; the tier steps 1.2 / 5.4 / 18.3 WP (23 / 107 / 365 gold); the T1 steps are 44 of T1's 122 purchases. Earlier (D-1105): 1.52 / 18.1 / 79.7 / 421.3 WP, 15 / 181 / 797 / 4,213 gold (T2 was 12.0 / 120 with medium at 2 mercs, D-1104); T2 counts 197 purchases (the Squads of three upgrade gone, was 198). Weeks a level T2 23.6 / T3 43.1 / T4 94.9 (were 23.9 / 43.2 / 96.4). **D-1139 (the goods rework and the parked quest keys):** 2.06 / 18.2 / 71.9 / 352.4 WP, 21 / 182 / 719 / 3,524 gold. T1 rose because the easy card is priced at its own level now (E-0410: the engine dropped the level offset, easy −1, D-1103 point 51; the paper had kept it in the written keys), so easy pays P(L), not P(L − 1); T3 and T4 are D-1129's re-derivation (the engine's fights), never written before. The goods part (a third) is paid in its line's two materials, half each (D-1136): T1 0.35 wood + 0.35 clay (Yard, Halls) or stone (Works); T2 planks + bricks, bricks + iron, planks + furniture; T3 steel + glassware or rugs + velvet; T4 machinery + steel, machinery + glassware, luxury furniture + rugs (the prices block). The stall's markup on them is each material's own tier's (base/tree.ts stallGold): 1.5 / 1.75 / 2.71 / 3.21 on the tree's mix by tier (was the purchase's tier's 1.5 / 2 / 3 / 4).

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
- **Reads:** the rows at each half's middle week (row 3.90 / 5.73 / 7.46 / 9.96 / 12.15 / 14.65 / 17.24 / 19.62); the weeks a level (R50) and each half's tree rate; the prices and time blocks; each half's purchases (the paper counts the engine's `nodeHalf`).
- **Check:** `R122` (each tier's boundary where its TX purchases run out; the boundary the prices read is the one the purchases give, to 1% of the tier's weeks; each half's price its middle week's row; its goods part + gold part = its price; each tier's purchases its two halves'); the engine's `test/half-tiers.test.ts` (the classification, every node's price and materials by its half, and the loop-free invariant: every material a purchase at half h pays, and every good feeding its recipe, is unlocked before h, read from the ledger's recipes).
- **Status:** built (D-1165, point 669). The boundary: T1 at week 22.5 (Lv 5.47, 58% of its 38.8 weeks), T2 at week 88.6 (Lv 8.92, 38% of 129.9), T3 at week 228.0 (Lv 13.30, 26% of 227.5), T4 at week 562.6 (Lv 18.49, 30% of 559.1). Prices (WP / gold; goods WP + gold): T1 2.6 / 26 (0.9 + 17), T1.5 3.7 / 37 (1.2 + 25), T2 14.3 / 143 (4.8 + 95), T2.5 21.0 / 210 (7 + 140), T3 55.5 / 555 (18.5 + 370), T3.5 78.2 / 782 (26.1 + 521), T4 276.6 / 2,766 (92.2 + 1,844), T4.5 381.1 / 3,811 (127 + 2,541); the slots' tier prices and the steps' unchanged in method. Purchases on paper by half: 56 / 40 / 83 / 134 / 55 / 155 / 46 / 111 (the engine's nodes: 19 / 5 / 42 / 85 / 39 / 107 / 38 / 156, plus 144 steps and 21 slots). The walkthrough buys every tier's bought purchases by its peak; the gold left at the boundary 651 / 930 / 19,531 (T2 / T3 / T4), the TX.5 weeks' purchases 15,008 / 64,604 / 225,641 gold against 15,705 / 65,950 / 294,781, the peak's gold 697 / 1,346 / 69,141; a few levels wait on gold for a moment (at most 5.1 purchases, Lv 14). T4's weeks hold the grind (Lv 20 twice, R50), so its rate finds nothing to buy for 31.4 purchases (Lv 18's last TX weeks and Lv 20), and its gold goes to the gold levels. Was (the middle level as the boundary, D-1165): TX idle at Lv 9, 14 and 19 with gold piled to 4,353 / 28,325 / 143,120 and T2.5 / T3.5 1,296 / 4,750 gold short. D-1103 point 979 (2 / 2 / 1.5 / 1 a week): `base.cost.half` [0.8, 16] / [1.1, 23] / [3.3, 65] / [4.7, 93] / [11.7, 235] / [15.8, 317] / [67.2, 1344] / [93.1, 1863] (WP of goods, gold) T1 to T4.5.

**R50. Weeks a level are derived from the purchases a level opens, never set, except Lv 1-3 (R28, D-1079 point 1); game length is not a target; the soft cap is 20 and Lv 21 is a grind** (twice Lv 20's weeks, Claude's).
- Designer: "game length is fine", "longer better as long as progress i amde", "that was the old AI who set it. length of game ISNT a target." / "level soft cap should remain 20. 21 is achievable with grind" (D-1032).
- **Reads:** the time block.
- **Check:** `R50` (Lv 20 is `GRIND` × its pace, Lv 21 has no end; `SOFT_CAP` 20).
- **Status:** holds. D-1139: T1 has 98 purchases (was about 50: every production building opens at T1, D-1103 points 526, 547; each its research and Build, its T1 yields and the T2 step bought in T1), so Lv 4-6 take 10.8 weeks each and T1 39.5 weeks (was 5.6 and 24); T2 25.6 a level (214 purchases), T3 45.5 (210), T4 111.7 (157); Lv 20 at about week 730, Lv 21 about 953 (was 832). Game length is not a target (D-1032); the longer T1 is section 6 point 21. **D-1103 point 979** (2 / 2 / 1.5 / 1 a week): T1 49.3 weeks, T2 75.7 (15.1 a level), T3 133.9 (26.8), T4 209.4 to Lv 21's reach (41.9 a level, Lv 20 83.8); Lv 21 at week 468. A little over the designer's accepted 49 / 75 / 133 / 207: point 982's Dormitory toggles add three purchases a tier. The designer's weeks goal (50 / 60 / 100 / 300-400) was then settled on the derivation's: "49 75 133 207 is fine" (section 6 point 43).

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
- **Status:** holds (D-1105): T2's side incomes 9.5 WP a week, S 4.8 an offer, the office's W for toggles 7.1 (were 6.3 / 3.2 / 4.7).

**R54. A captive request pays like a quest, with its own multipliers:** easy 1.75, medium 2, hard 3, nightmare 4.
- Designer: "captive trainer "income" should be the same as quests" (D-1094 point 32); "hard multiplier should be higher then. maybe 3x. and nightmare 4x. (different from quests)." (D-1094 point 31).
- **Reads:** the loot block's captive request table.
- **Check:** `R54`.
- **Status:** holds.

**R55. Wages stay out of the table and small in the engine** (10% of progress at the T2 middle, Claude's).
- Designer: "wages and decay are also minor can ignore i think" (2026-11-18; decay since entered the table, R5).
- **Reads:** Lv 9 (`WAGE_SHARE`).
- **Check:** `R55`.
- **Status:** holds (D-1105): 0.39 gold a point of base work (was 0.26: T2's progress grew with medium's squad of 3); the engine's whole-gold wage reaches 1 gold a merc a week at Lv 2 (round(0.59), was Lv 3), and the starting gold, the T1 ledger's lowest point, is 85 (was 75). D-1139: the wage unchanged; the starting gold 130 (R24).

### 3.7 Loot and rewards

**R56. Every reward pays its difficulty's share of its budget in gold, flat: easy 70%, medium 60%, hard 50%, nightmare 40%; the loot engine spends all the rest. In the pull, Gold is a rarity tier of its own below Common: each draw is Gold with its source difficulty's chance, easy 50%, medium 40%, hard 25%, nightmare 10%,** and a Gold draw pays the budget left in gold and ends the pull. A Supply reads easy's chance, a Broker request its difficulty's, a quest's or a request's box contents its source's; the Prestige ladder's boxes have no Gold tier (no source; Claude's).
- Designer: "the quest reward (and likely every other reward, eg reqeuest reward) should all be: "70% is gold, then 30% is GIVEN to the loot engine" for easy, 60 50 40 for other difficulties" / "loot engine is correct that it should put ALL of its budget to use. the FAULT is in the quest" (D-1100 point 1); "i think GOLD should be a TIER of its own under common, its GOLD. then factor in the GOLD PROBABILITY so everything should feel the same" / "so lootbox contains nothing but gold has no rarity but the "gold" rarity with fixed percentage or something" / "make it: 50%, 40%, 25%, 10% i think." (D-1100 point 28).
- **Reads:** every quest and request (`COIN_SHARE`, `P.loot.questGold`, `P.loot.goldChance`).
- **Check:** `R56` (`questGold` = `COIN_SHARE` = 70 / 60 / 50 / 40%; `goldChance` = 50 / 40 / 25 / 10%).
- **Status:** holds (E-0383, D-1100 point 28 built in the engine, `loot/index.ts`, and the paper, `loot.mjs`): the gold share of a reward's value at Lv 3 / 9 / 14 / 19 is easy 88 / 85 / 84 / 83%, medium 81 / 77 / 76 / 76%, hard 67 / 64 / 64 / 64%, nightmare 50 / 47 / 48 / 48%.

**R57. At most two non-gold draws a pull.**
- Designer: "also i think loot engine right now can roll up to 3 non gold reward. make it two at most instead of three." (D-1100 point 2).
- **Reads:** the pull (`P.loot.draws`).
- **Check:** `R57`.
- **Status:** holds (the second non-gold draw ends the pull, the rest in gold; a Gold draw ends it too, R56).

**R58. Each difficulty's rarity odds are a table by word:** easy 90 / 10 (no Rare); medium Rare 10%, Epic 1%; hard Epic 5%; nightmare Epic 10%; Legendary kept (hard 1%, nightmare 3%), nightmare Mythic 0.1% kept.
- Designer: "ok fix this. easy: 90% common 10% uncommon. medium: rare should be around 10%. epic around 1%. hhard epic is around 5%. nightmare epic is around 10%. legendary rate iis good." (D-1100 point 3).
- **Reads:** `P.loot.odds`.
- **Check:** `R58` (each named word of `P.loot.odds` within 0.5 points of the designer's).
- **Status:** holds (E-0383: the written table has nightmare Mythic at 0.1%). The Gold chance comes first (R56); the table is the rarity of a draw that is not Gold.

**R59. The base odds: Rare + Rare+ 10%, Epic + Epic+ 2%;** Common takes the rest. They serve the Prestige ladder's boxes (no source difficulty) and the Inn and the Captive Market.
- Designer: "lower the base odds a bit so that E and E+ are 2%." / "and R and R+ are 10% (both combined btw)" (D-1100 point 4).
- **Reads:** the base odds.
- **Check:** `R59`.
- **Status:** holds. The ladder's boxes read the base odds at their star's increased rarity, with no Gold tier (R56).

**R60. Easy quests pay mostly gold and goods.**
- Designer: "easy quests etc should mostly give eneric rewards, i.e., mostly just gold and goods." (D-1100).
- **Reads:** easy at Lv 1-11.
- **Check:** `R60` (easy at Lv 1-11: things in kind under 5% of its pay).
- **Status:** holds: easy's things in kind are 0 / 0.2 / 0.4% of its pay at Lv 1 / 3 / 6.

**R61. A lootbox is at most about 10% of rewards, its contents draw at the source's odds, and a box is never forced:** a quest's or a request's box draws at its source's odds and Gold chance (an easy box stays Common or Uncommon); a ladder box, with no source difficulty, at the base odds (R59). A rarity whose only fitting thing is a lootbox rolls down a tier like one where nothing fits, and below Common it lands on Gold (the rest in gold), so a box is never the only choice. The box row's weight is fitted on paper so no difficulty deals a box in more than 10% of its quests at any level the table plays it.
- Designer: "(5) yes thats too much boxes??? boxs should appear as reward like 10% of the time or less." (D-1100 point 14); "i keep getting RARE lootboxes from easy. change easy so it can no longer drop rate, and just max at uncommon" (D-1100); "i think GOLD should be a TIER of its own under common, its GOLD. then factor in the GOLD PROBABILITY so everything should feel the same" / "so lootbox contains nothing but gold has no rarity but the "gold" rarity with fixed percentage or something" / "make it: 50%, 40%, 25%, 10% i think." (D-1100 point 28) (the roll-down past a box-only rarity to Gold is Claude's, shown in the Quest Reward Simulator).
- **Reads:** every difficulty at every level the table plays it, and the Supplies; the loot block's "Lootboxes a week".
- **Check:** `R61`: no difficulty, at any level the table plays it, and no Supply deals a box in more than `BOX_SHARE` of its pulls; no forced box ever (only a box fits the rarity drawn).
- **Status:** holds (E-0383): the box row's weight 0.323 (0.333 at E-0383), read at every level the board deals a difficulty (the engine's unlock): easy 0-8.1% of its quests (Lv 1-21), medium 6.0-7.0% (from Lv 7), hard 7.9-8.5% (from Lv 12), nightmare 9.9% (from Lv 17, the fit's binding case within its 3% band); a Supply at most 8.1% (D-1105's probe of the paper's `loot.boxAt`; no block prints them). No forced box. Loot deals 124.5 boxes a game (D-1105's print, the fit's binding case now nightmare at Lv 19; the ranges are E-0383's). D-1139: the box weight 0.312 (the fit), 142.1 boxes a game.

**R62. A thing's price from the budget, per gold of its value:** goods 0.8, recruit, captive and relic tickets 1.0 (D-1178: the relic ticket took the Material's place), Skill XP and every item 1.0, a lootbox 0.9; gold is no row (R56).
- Designer: "recruit and captiev tickets should be 1.0 multiplier with the new system, theyre very cheap. material ticket should be 1.0. skill xp should be 1.0 all the items should be 1.0. lootbox should be 0.9." (D-1098 point 36); "i think GOLD should be a TIER of its own under common" (D-1100 point 28).
- **Reads:** the loot table's rows.
- **Check:** `R62` (each row's price; no gold row).
- **Status:** holds (E-0383: the gold row removed).

**R63. The ticket rows' weights are fitted so loot deals the counts a game the rows need:** recruits = the Lv 21 manpower less the 3 starters less the ladder's 2; captives = half the recruit tickets loot deals; relic tickets (D-1179; were D-1178's anchor relics in the slots) = one relic a merc on the manpower row at each tier's anchor star (1★ T2, 3★ T3, 5★ T4; the row holds no thralls, who hold one from the Reliquary's tier 2 outside it), less the ladder's, each tier floored at 0; the Reliquary's tickets sit outside the count, as the Inn's recruits do (R69; D-1103 point 710) (one weight; the tiers' gaps accepted).
- Designer: "captive, recruit and material ticket weighting should be tuned by balancer so that they hit its rarity goal (the how many we want per game thing)." (D-1098 point 37); "lets put captive tickets per game to be half of mercs for now." (D-1099 point 11); "3 is fine, material scarcty is fine." (D-1099 point 24).
- **Reads:** the whole game; the loot block's ticket table.
- **Check:** `R63` (the engine runs the fitted weights, within 3%; and a count off its target).
- **Status:** holds (D-1179): `loot.ticketWeights` refitted, recruit / captive / relic / box 0.221 / 0.131 / 1.33 / 0.364 → 0.183 / 0.0804 / 0.181 / 0.236: the relic need fell from the slots' 149.6 a game to the mercs' (T2 18, T3 27, T4 34), and the Reliquary's tickets cover T2 (107.6 at 1★ or above) and most of T3, so loot deals about 35 relic tickets a game (was 150). Before (D-1133, D-1103 point 516: "balance number for material ticket just adjust?"): `loot.ticketWeights` written to the paper's fit, recruit / captive / material 0.0707 / 0.106 / 0.969 → 0.0663 / 0.1 / 0.939 (box 0.323 kept): 29.2 recruits, 14.7 captives and 140.0 Materials a game (the targets 29 / 14.6 / 138.8, within 3%). The key is one object, so the recruit and captive weights moved with the material's (inside the check's 0.03 band before, so only the material was flagged). D-1105's print was 0.0707 / 0.106 / 0.969 for 29.2 / 14.5 / 134.2 against 29 / 14.6 / 137.4; the paper's loot model moved since. D-1139: 0.06 / 0.0902 / 0.894 / 0.312 (box) for 29.4 recruits, 14.7 captives and 147.7 Materials a game (the targets 29 / 14.5 / 144.6).

**R64. The drops a loss keeps on paper are what the engine banks.** Every drop sits in the chest after the last fight (R101), so a loss keeps none; the gold a loss keeps is the fights' won before it, a loss equally likely at each fight: the mean of (f − 1) ÷ (2f) over the engine's fights (`P.foes.fights`: easy 1, medium 2, hard 2 or 3, nightmare 3; the table models the engine, D-1055).
- Designer: none; the engine's rule (Claude's derivation).
- **Reads:** every difficulty's drop factor.
- **Check:** `R64` (the drops' keep is the odds; `quest()` pays the pull's drops at it) and `R45` (the gold's keep from `P.foes.fights`).
- **Status:** holds (D-1129, E-0410's audit): the paper read the fights from `P.quest.length`, gone since E-0387 moved them to `P.foes.fights`, so every quest had 1 fight and a loss kept no gold, and the drops sat on the old boss node. Re-derived on today's paper: the expected surplus at Lv 9 / 14 / 19 17.0 / 41.9 / 126.6 → 19.0 / 49.8 / 159.8 WP, the prices T2-T4 16.8 / 51.9 / 183.9 → 18.1 / 71.8 / 353.1 WP, a T4 level 217.5 → 101.1 weeks. No key written (the quest keys are the parked drift); the reward check's prize passed before a loss is section 6 point 7.

**R65. Every lean works the same: a leaned row weighs 3 plain rows of weight 1, 5 with the super lean (a T4 War Room upgrade), ticket rows included;** the fitted ticket weights do not shrink a lean (D-1099 point 22). A lean's ticket flood and coin shift are accepted.
- Designer: "Lean should truple. A t4 upgrade give an option for super lean at 5x." / "Uea lean 3x and 5x good. Isnt that for all leans?" (D-1099 points 17, 22); "(2) its fine." (D-1099 point 27).
- **Reads:** the loot table.
- **Check:** `R65`.
- **Status:** holds.

**R66. Item levels:** a consumable is priced by a level (the easy quest's gold reward there); Raise a skill from Lv 11 (every raise from 2½★), Skill XP items from Lv 1, Annul a skill and Add a skill at Lv 16; an item with no star gets one fixed star. **A Skill XP item holds its value in XP: the easy reward at its level × its form's scale, so that each form's 4★ fits the lowest nightmare draw at nightmare's first level** (Lv 17, the loot part × (1 − the ±10% variance): every nightmare draw fits a 4★; derived, `P.loot.skillXpScale`: Specific 4.24, Random 5 (the cap), Generic 3.16, never above D-1097 point 32's ×5). A 1★ Random or Specific Skill XP item is half its form's (`P.loot.skillXpOneStar`).
- Designer: D-1097 points 8-12, 20, 25 and 32 (the designer's words are in D-1097); "i suggest lowering the 1* random/specific skill xp item to be half that." (D-1100 point 25); "you want to rebalance skil xp so that nightmare gives 4* skill XP instea dof 3.5* skill xp (by rebalance i mean reduce its contained xp thereforer educing its value)" (D-1100 point 29).
- **Reads:** the tier rows Lv 1 / 6 / 11 / 16 / 21; the nightmare quest at Lv 17 (its budget × (1 − 40%) × (1 − the variance)).
- **Check:** `R66` (the first levels of Raise, Annul, Add a skill and Skill XP; the 1★ half; the lowest nightmare draw at Lv 17 fits each Skill XP form the nightmare rows deal at 4★, its scale never over ×5).
- **Status:** holds (E-0383, the final audit: anchored at Lv 17's lowest draw, was Lv 19's mean, a coin flip). Values by star, the old ×5 → now: Specific 45 / 565 / 1,365 / 4,325 / 8,930 → 25 / 320 / 773 / 2,448 / 5,055; Random 45 / 360 / 990 / 3,270 / 6,785 → 34 / 270 / 741 / 2,448 / 5,080; Generic 265 / 825 / 2,800 / 5,810 / 8,930 → 112 / 348 / 1,180 / 2,448 / 3,763 gold (and XP). D-1105 (easy at 2 from Lv 12: the easy reward at the 4★ level fell by a third, so the scales rose by half): Specific 38 / 480 / 1,158 / 2,448 / 5,054; Random 45 / 360 / 990 / 2,180 / 4,520 (at the ×5 cap, its 4★ under the draw); Generic 167 / 521 / 1,178 / 2,448 / 3,763 gold (and XP): the 4★ anchor holds, the 1★-3★ items are worth half again what they were. D-1139: the scales 3.24 / 4.21 / 2.34 (Specific / Random / Generic; Random under its x5 cap again): the easy reward and the nightmare draw at their own levels.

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

**R70. The Inn's and the Captive Market's increased rarity = k × the staff's WP × the building's whole Effectiveness (1 at 100%, toggles included, the Prestige-short dimming in), +300% at Lv 21.**
- Designer: "ok looks good. but just smooth it out so the formula is just simple like WP * effectiveness * [fixed number] for the rarity." / "so lets aim for 300% at 21." (D-1099 points 14-15); "(3) fix it." (D-1100 point 12); "inn: rarity use the whole eff ofc???? whyw ouldnt it???" (D-1101 point 6).
- **Reads:** the Lv 21 row (`INN_IR_TOP`).
- **Check:** `R70` (k × the Lv 21 base WP × the building's whole E = +600%, D-1103 point 1114; was +300%).
- **Status:** holds (D-1101 point 6, the designer: "inn: rarity use the whole eff ofc????"): k 0.056 at the whole E 4.85 at Lv 21; an Inn at 100% with one worker +6% at Lv 1 (was +0%: the bonus only, Claude's reading of D-1099 point 14, retired).

**R71. Deriving one system leaves the others alone:** a tunable that is independent stays independent.
- Designer: "just to be clear: this does NOT change how long it is for mercs to level naturally right, that TUNABLE is independent from this right?" (2026-11-20, D-1094 point 30).
- **Reads:** n/a.
- **Check:** not on paper.
- **Status:** holds.

### 3.9 Relics and Values

**R72. The relics' share of the split comes from the designer's anchors:** one 1★ relic at Lv 11 (5%), two 3★ at Lv 16 (building + room, 10% each), two at Lv 21 (45%; their 5★ is Claude's reading). D-1179, D-1103 point 711 (the designer: "for buildings with worker: do NOT change. instead, buff relics to give the same amount of eff as it was before (basically doubling them i think?). for buildings WITHOUT worker, keep 10%, just make them slightly wear and rebalance around it"): no building holds a relic, so ONE relic on its unit carries each anchor's whole share (`RELIC_ANCHORS` n 1: 3★ 20% at Lv 16, 5★ 45% at Lv 21; the star table about doubles above 1★), and a staffed building's Effectiveness through its workers is as before; the toggles are unchanged (R18); the Arsenal and the Warehouse, staffless, lose their relic share (`ARSENAL_E` = 1 + the tier steps). The relics' share starts at the tier whose row first needs it (T2); no slot opens (the Reliquary opens the Relic menu at T1).
- **Since D-1237 and D-1238 (BT-025):** with the rolled mods the share is a typical relic's, never the ideal one: `RELICS` = `RELIC_SHARE` = 5 / 15 / 30% at Lv 11 / 16 / 21, an average over every merc (E-0449 `sim/map2.mjs`: the held skill mod about 20 / 21 / 26 with the relic's star setting the mods' rarity). The Effectiveness targets hold (R16): the toggles took the 5 and 15 points the cut freed (R17, R18: net 25 / 37.5 / 50%). The relic anchors and star table below are kept only for the Morale mod's size (5% of Lv 16's Morale at 3★) and the relic ticket count (R63); no engine number reads the star table.
- Designer: "in level 11 relic share 5* its like 1 star relic. 20% is like TWO three star relics, one in the building, one in the merc, each contributing 10%. same with 45%." (D-1046); "relic slot opening in tier should be DERIVED from the effectiveness table." (2026-11-18).
- **Reads:** Lv 11 / 16 / 21 (`RELIC_ANCHORS`); the effectiveness block.
- **Check:** `R72` (the anchors; the share from T2; the star table meets the anchors; the merc's relic + the toggles' building half = the designer's share; no building tree holds a relic node).
- **Status:** holds (D-1179).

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
- **Status:** holds (E-0383): the 5★ band is 6,569 gold (a nightmare's whole budget at Lv 21; was 2,553, its coin under D-1099). D-1105: the 4★ band is 577 gold (easy at 2 at Lv 16, was 865 at 3), so the mean Lv 16 Material (861) reads 4★ (was 3★); the mean Lv 21 Material is 3,430, 4★. D-1139: the bands 18 / 135 / 315 / 655 / 6,569; the mean Lv 16 Material 661 (4★), Lv 21 3,412 (4★).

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
- **Status:** holds (D-1161): the plateau 9 → 10, the end 35 → 36; the rungs' manpower re-derived (rung 1 +2 → +3; the T4 rungs bring 36). The Dormitory holds 10 rooms at T1 (R121), so the limit's T1 places all have a room at the T1 price.

**R121. A room's (and a cell block's) price rises room by room, D-1066's way: bought room k costs the key table's price at the first level whose manpower row passes the beds it adds to; the Prison's cells the same.** Housing is hold slots of `base.housing.beds` (4) beds, one with the build (D-1200); room k (0-based) brings beds 4(k+1)+1 to 4(k+2), so it is bought at the first row whose manpower passes 4(k+1): Lv 3 / 7 / 9 / 11 / 13 / 15 / 18 / 21 (the company 5 / 10 / 14 / 18 / 21 / 25 / 29 / 34), past Lv 21 the last for every further room (D-1066). `base.cost.room` holds those rows' prices split as a tier's (R49). **The engine charges the designer's gold instead (D-1103 point 933: "ok make it like: 12, 100, 200, 400, 800, 1600, 10k, 20k each after"; point 937: the second at half, 50; `base.housing.gold`, the last for every further room, the Dormitory and the Prison alike), and `cost.room` gives each room's materials their share of that gold** (was x `base.housing.price` 4, the Dormitory's first x ¼ (point 929), past the top band x `extraRoomGrowth` 2 a room (D-0809 point 3)). The bands of `band` (3) slots stay the tier gate (T1 12 beds, T4 48); a room pays its gate tier's TX materials (R122).
- Designer: "in general you should make so dorm prices go progressively up instead of on ladders. also it should be built from the build menu not upgrade / researhc menu" (D-1103 point 930); "thrall rooms should be the same" (D-1161, D-1103 point 648); D-1066's precedent: "the slot prices should increase each time, so when i say T1 T1 T1, should be like T1 early, T1 mid, T1 late".
- **Reads:** the manpower row (R8), the key table's price, `base.housing`; the manpower block.
- **Check:** `R121` (each room's level is the first row whose manpower passes its beds; the written `base.cost.room` rises room by room; the company's Lv 21 manpower within the top band's 48 beds).
- **Status:** holds (D-1103 point 930). Not yet carried into the opening simulation and the purchase counts, which still model D-1161's one-bed rooms (`ROOM_BANDS`, `D.roomCaps`; BT-023).

**R78. The ladder's prizes:** its first relic prize is a finished relic, later ones relic tickets (D-1027; D-1178: were Material tickets); its first two unit tickets are recruits and its later recruit prizes are boxes (D-1028, D-1099 point 25); a ladder box is worth one week of progress at the level where its rung lands, 1★ to 5★ (D-1099 point 23).
- Designer: "4 yes agree" (D-1099 point 25, keeping only the first two recruit prizes); the box worth is D-1099 point 23's call (the designer's words are in D-1099).
- **Reads:** the box rungs at Lv 1 / 6 / 11 / 16 / 21: worth = the row's progress × 10.
- **Check:** `R78` (two recruit prizes; each box rung a week of progress where it lands).
- **Status:** holds (D-1105: the 2★ recruit boxes are worth 193 / 272 / 316, were 128 / 180 / 209, a week of T2's progress). Each star box's Prestige is the held at its level's reach (at least 1), so it pays the week its level (Lv 1 / 6 / 11 / 16 / 21) is reached (D-1101: midway between two rungs it paid a level late).

### 3.11 The market and goods

**R79. A need good's unit is one merc-week of its own tier's item (the consumption unit), a gathered need good a T1 unit; every other good's unit is set by its chain so each recipe reads at most one unit of each input and its product is worth at least each input.** A need good (one a need or dread item draws) is pinned at X_t of its own tier (R31: 0.379 / 1.239 / 2.664 / 5.513 WP at T1-T4), a gathered need good at X1 (coal included). A gathered good no item draws is free like any other: most land on X1, five in a window (flowers, eggs, mushrooms, salt, fertilizer; point 977's "coal and fertilizer at T1 size" is superseded for fertilizer by point 980). Every other good's unit is free inside the window its recipes allow: worth at least its own inputs and at most each product (hard), and where it can, small enough that its products take at most one unit of it and large enough that it takes at most one of each input (soft). It takes its own tier's consumption unit (a gathered good X1) when that fits, else the window's middle (Claude's pick), the free goods settled together from the pinned ones. Where two units ask more than one input a unit, the recipe takes one unit and its maker works the rest (R80). A unit's size cancels out of every WP and worker count (E-0447 round 2) except where the one-unit cap binds: there (29 recipes, e.g. steel tools' planks, bread's grain, holy water's water) the input's share falls under the quarter and its maker works more, which moves at most about 0.1 of a worker a building at Lv 21 (toward the Smithy, the Kitchen, the Apothecary). Otherwise it only sets how a recipe reads: raw goods plenty and cheap, processed goods fewer and dearer a unit. Replaces the linen rule (a need good's unit halved until a merc-week of its item drew over `DRAW_MIN`) and its toggle twin (D-1051).
- Designer: "i think we should base it on CONSUMPTION so its easy to remember. For example, say we want at Tier 1, wood consumption per merc is 1 wood per merc per week. Then at Tier 2, we want 1 furniture per merc per week. On Tier 3, one cushion per merc per week. on Tier 4, one luxury furniture per merc per week." (D-1103 point 974); "a core question is: this is counter intuitive i think. from player persepctive, raw goods is "plenty", and processed goods is rare, this is doing the reverse right?" (point 973); "ok i think im fine with the rest. go ahead and implement eveyrthing, and make sure paper balancing works etc." (point 977: every gathered good a T1 unit, Claude's pick); "1/4 input to work split is NOT a law." and "so for example, say wood is being fed both as a need and material. with the preivous formula, it means we require DOUBLE wood production, therefore making workyard a very resource intensive workplace. instead we want the work to be shifted to the new building, e.g., furniture, it should be "efficient" in that a small piece of wood produces a lot of runiture, but its hidden simply by making 1 piece of furniture worth more?" (point 980).
- **Reads:** R31's item sizes (`morale.levelWp`); the goods block (each good's unit: pinned, its tier's, or its window's).
- **Check:** `R79` (a need good's unit is its tier's item size; every recipe takes at most one unit of each input and its product is worth at least each input; a free good's window is not empty; a merc-week of a need good's item draws over `DRAW_MIN`, 0.1 units) and `R18` (a toggle's draw in these units).
- **Status:** holds (D-1103 points 977, 980): 80 need goods pinned, 20 other goods at their tier's unit, 11 in their window (flowers, eggs, mushrooms, fertilizer, salt, iron, steel, armaments, books, charms, tea); 29 recipes take one unit of an input where the ¼ split asks more (a smaller input share, R80). Every merc item draws one unit a merc-week or more (a lower good raised 2.15-3.27), a thrall's 0.53-1.74 units; the toggles draw 0.74 to 35.6 units a worker. A seeded yield upgrade costs `SEED_WP` (3, D-0305, D-0308's 3 gathered units at 1 WP) in its good's units: 8 at X1 (`base.seedUnits`; the flowers' and mushrooms' units are larger, section 6).

**R80. A good's value is exactly the WP that makes it; every recipe is equally effective; a recipe takes a quarter set of its inputs per WP of the maker's work, or a smaller input share, never a larger one** (the ceiling is Claude's reading of the designer's "1/4 input to work split is NOT a law" and point 980's "we want the work to be shifted to the new building"). The quarter is per WP of work (in standard units), not a share of value: the inputs are 20% of leather's value, 46% of mail's, 54% of luxury furniture's. In standard units (a gathered input 1 WP) a recipe turns one set of its inputs (one standard unit each) into `RECIPE_YIELD` (4) standard units at 1 WP of work a unit, so a made standard unit costs its dearest recipe's inputs ÷ 4 + 1 WP of work, with no chain bonus (`PRODUCTION_BONUS` 0). The standard unit only carries that split; a recipe is written per unit made in R79's units (leather, T1: 0.2 hides + 0.30 WP of tailoring → 1 leather; boots, T2: 0.78 leather + 0.94 WP → 1 boots; furniture, T2: 0.78 planks + 0.94 WP); where R79's units would ask more than one unit of an input, it takes one and the maker's work is the rest (point 980: "1/4 input to work split is NOT a law"), so the work moves downstream, never up (steel tools: 0.69 steel + 1 planks + 3.83 WP). A cheaper recipe of the same good makes the same value with more work a unit. A good from loot is worth its WP (it frees that much producer work), and the opening's ledger credits each looted good as itself.
- Designer: "We will value things by WP. for example, we can try to set 1 wood = 1 wp, etc." / "cheapest recipe notion shouldnt exist. all recipes should be equally effective. if the ingredients are cheaper, then it should "produce less"." (2026-11-18); "(2) ??? why is this question even here? isnt goods value derived from WP????" (D-1100 point 11); "dont look at how engine values goods now" (2026-11-18: the values come from the goods ledger, never the engine's); on the yields, "1 hide -> 2 leather ... at maximum efficiency at T4, one worker per production building is sufficient (maybe 2 on some very high demand places)" and "actually with this change i think you can ditch the 5%" (D-1103 point 972); "i think "n" is correct, but it should instead be things like 0.25 wood -> 1 clothes instead of 1 wood -> 4 clothes, so the value is hgiher because its harder to make?" / "and do check the math agan before you implement later." (point 973).
- **Reads:** the goods block (`RECIPE_YIELD`, `PRODUCTION_BONUS`, `RAW_VALUE`: gems 4, D-1046, read by no gathered good since gems are made).
- **Check:** `R80` (each written recipe's inputs at their values plus its work make its good's value a unit, within the rounding, and its work is positive: every recipe equally effective, no bonus; the loot model's goods by name sum to its tier-1 goods, kept apart, and the ledger credits that split at the drops' keep).
- **Status:** holds (D-1103 point 977, E-0447; the paper's places, R10): at Lv 21 with every toggle on (R125: the production buildings' own, the Prestige buildings' and the Dormitory's) the Tailor needs 2.05 workers and every other production building 0.45-1.35 (jewelry at the Atelier) (18 in all, the producers + squad; R125), with glassware and bombs at the Laboratory, dye and rugs at the Atelier and lotions at the Apothecary (points 976, 977). The goods need exactly the producers + squad of each row (no bonus); the 5% bonus had made the same goods about 5 / 8 / 11% cheaper in work at Lv 11 / 16 / 21 than the table counts, and Hard's 95% draw (point 975) is the cushion now. E-0383, D-1139: the ledger credits the pull's ration goods and T1 materials as themselves (`K.t1` in `loot.mjs`, every tier-1 good by name); every one of the 111 goods valued by the rule (`data/balance.json`).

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

**R87. The ladder's consumable rungs pay a fixed table** (D-1103 points 3 and 333, E-0406; `P.prestige.ladder.rewards`, written by `experiments/E-0406-*/rewards.mts` from the proposal docs/design/prestige-ladder.artifact.html): every consumable rung, once each, pays its row: `item:kind[:form][:star]` (a specific Skill XP item's skill drawn from the rung's own stream) or `gold:N`. Was a draw by rarity (D-0976, mostly healing potions) and seven fixed generic raises.
- **The raises at the cusps:** an X★ raise lifts (X−½)★ to X★, so it lands on the first consumable rung at the level the (X−½)★ star cap is reached (`levelStarCap`: 7, 9, ..., 19). The best-skill raise (2½★ to 5★) is at the cusp, Raise any skill (2★ to 5★) a level after; the 2★ exists only as Raise any skill, at Lv 7.
- **Rare copies:** 3 Attribute trades, 3 Reroll an attack, 2 Annul a skill, Add a craft skill 1★ and 3★, Add a martial skill 1★ and 3★, each at or after its own `P.loot.itemLevel`.
- **Potions:** 18, two of each star 1★ to 5★, from the level the weekly quest first deals that star or more (its injury cap x its reward, D-1112; 5★ at Lv 20, the last level with rungs), the second copy midway to the next star's first.
- **The rest:** Skill XP, Skill XP, gold in turn (110 and 55 on today's 278 rungs); the XP forms specific, random, generic in turn, each at its form's star nearest the rung's value; gold the value. A rung's value = 0.876% of the company's week (the key table's Company WP x `WP_TO_GOLD`), at least 20 gold. Past the table a consumable rung pays the last gold rung's gold. Claude's rules on the designer's split ("18 healing potions (2 copies of each star), 50 gold, 100 skill XP or something like that").
- **Total:** 38,148 gold over the game (potions 11,452, Skill XP 9,083, gold 3,126, raises 8,991, rares 5,496); the drawn ladder paid 24,349.
- **Check:** `R87` (the table covers every consumable rung once; 18 potions two a star; Raise any skill 2★ to 5★ and Raise main skill 2½★ to 5★, each best one first). balance-apply writes nothing for it; re-run rewards.mts when the rungs are re-applied.
- **Status:** holds: rungs 39 (2★), 61 (2½★), 90 (3★), 119 (3½★), 182 (4★), 274 (4½★), 275 (5★) (D-1105; were 62, 183, 278, 279). D-1139: re-placed on the re-applied ladder (318 rungs; E-0411 `rungs.mjs` rebuilds E-0406's rungs.json from the paper, then rewards.mts): the raises at rungs 13 (Lv 7), 30, 38, 47, 55, 71, 86, 101, 117, 131, 169, 206, 243 (Lv 20); 238 consumable rungs, 18 potions, 130 Skill XP, 65 gold, 12 rares, 41,965 gold over the game (was 38,148).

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

**R93. A squad's combat Effectiveness = (1 + its room relic) × (1 + its ability mods) × (1 + its battle items): in a fight every factor multiplies.** The merc's own by level: the relic it holds 0 / 0 / 5 / 20 / 45% at Lv 1 / 6 / 11 / 16 / 21 (R72's anchors whole, D-1103 point 711: the unit's relic carries the share the building and the room split; the split's `RELICS`, held by the unit); the ability mods +10% each at the count table's mean at the star the star cap needs (1 / 1½ / 2½ / 4 / 5★: 0.5 / 0.95 / 1.95 / 3.41 / 4.1 mods, D-0294, D-0298), one factor 1 + 10% × the count (Claude's reading); together 5 / 9.5 / 25.5 / 60.9 / 104.5% (D-1103 point 711; were 5 / 9.5 / 22.5 / 47.5 / 72.7% at the merc's half). The battle items by difficulty, not by level: the balanced pack's items multiplied, an unconditional T1 / T2 +15% on its carrier, a T3 counter +25% and a T4 counter +35% for the whole squad when it meets its mod (it disables the mod and deals that much more to the foes with it): easy × 1, medium × 1.15 (three T1), hard × 1.375 ((1.15 + 1.15 + 1) ÷ 3 × 1.25), nightmare × 1.772 ((1.15 + 1 + 1) ÷ 3 × 1.25 × 1.35). D-1103 point 321 (the designer: "battle items should be slightly stronger in power. instead of 10/20/30 make it 15/25/35."; asked, the foes grow with the items) raised them from +10 / 20 / 30% (× 1.1 / 1.28 / 1.612); the numbers below are the old +10% wordings, each now +15%. Attributes and traits are static, Morale's cap, injuries and a short start only lower: none is a source. An ability gives none (it is on the ability budget, D-0306). The work's sources still add (R17). **The T1 / T2 items at +10% on their carrier** (E-0387, derived: the fight rests on HP × damage, so +10% of either is +10%; read at medium, the pack's difficulty, 2 fights): Whetstone +10% damage (was 25%); Padded jack +10% max HP (was 25%); Bandages +10% of max HP over the quest (D-1103 point 1250: 25%), spread over its between-fight heals, 10% ÷ (fights − 1) each (was 20% each; medium's one heal +10%, a 3-fight quest's two +5%; the audit's fix); Healing draught 30% of max HP once, below half (D-1103 point 1074; was 15%, 10%, 50%); Smelling salts up at 10% HP once, no injury (D-1103 point 1249; was 15%, and 30% before); Map: every squad check's chance x 2 while a squad merc carries it, one Map a quest (points 1079, 1072; x 1.5 on its carrier's checks at point 1071; was +15% on its effective level, +30% added to the odds).
- Designer: "so effectivenses is just relic + mods i think." and "thats good." (D-1103 points 71-72); "battle items is PER difficulty, and DOES NOT SCALE WITH LEVEL." (point 71); "yes it should stay at 10/20/30" (point 78); "its an EXTRA MULTIPLICATIVE MULTPLIER" (point 79); "actually for combat i think the factors above are all multiplicative with each other" (point 80); asked whether a T3 / T4 counter gives the table's hard and nightmare numbers, the pack's factor rising to × 1.28 / × 1.61: "t3 20%. t4 30%. for example, t3 coating can be: deal 20% more damage to enemies with thorn and disable it" (point 122). How an item reaches its share: an unconditional T1 / T2 item a generic share, a T3 / T4 item when it counters the exact mechanic (point 76).
- **Reads:** R72's anchors; the mod count table by star; the star cap; the difficulty.
- **Check:** not on paper yet (the combat paper).
- **Status:** accepted (point 122 raised hard from × 1.2 and nightmare from × 1.3; point 321 the items to +15 / 25 / 35%); at each difficulty's own tier: easy 5-9.5%, medium 40.9% (Lv 11), hard 102.8% (Lv 16), nightmare 206% (Lv 21) (E-0410's audit; were 34.7 / 88.8 / 178.4% at the old +10 / 20 / 30%, as the foe budgets below still are). The foe budgets a merc (R95, Quest Play 5h) at Lv 1 / 6 / 11 / 16 / 21: hard 67 / 245 / 470 / 802 / 1216, nightmare 85 / 309 / 592 / 1011 / 1531.

**R94. A merc's damage a second = its base WP × 5 × (1 + its combat Effectiveness, R93); every HP and damage number is a whole number.** So a Lv 1 merc deals 5.25 a second at easy, a Lv 21 merc 95 to 168 (easy to nightmare, R93's factors at +15% items; E-0410).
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
- **Status:** holds (D-1132): `factions.value` wp 7.5 / 12.75 / 23.65 → 9 / 18.7 / 38.5, `factions.decay` [1, 0.8, 15.8, 16.5, 27, 28.1, 49.9, 52] → [1, 0.8, 18.8, 19.8, 39.2, 41.1, 80.7, 84.7]: D-1128's toggle-less reading undone, and on today's table the full row gives the page's numbers back exactly (1.04 / 1.10 / 1.05 / 1.10 / 1.05 / 1.10 workers from 40 to 1000). D-1139: the Embassy's toggles are DEFAULT's now (point 596: Sealed Letters, ink; Diplomatic Wine, wine; Gifts of State, jewelry; one a tier T2-T4, so the full row still holds); no number moves. D-1103 point 1239 (the designer: "pls propose how to make the decay rate smooth insted of laddering at certain checkpoints"; "for 1000 should be 100"; "we want decay rate at 40 to be maintained"): `factions.decay` (one value a step) gave way to `factions.decayCurve`, straight lines through (10, 0), (40, 19), (160, 39), (640, 81), (1000, 100), the three value steps the formula's and the ends the designer's; the gift lane fills by the decay's worth less the unit lane's `share`, so the two match at every favour (between the value steps the decay takes up to 1.4 workers, the gift taking the rest). D-1103 point 1248 (the designer: "20 should be the new threshold for decays, no decay at 20 or lower"): the first point is (20, 0), was (10, 0). D-1103 point 1252 (the designer: "make it so favour decay also at like -1 or -2 per week at 40 ... up until 40, the only route is gift route which takes very little"; "pls figure out the math properly. as usual derive not guess"): from 20 to 40 only the free lane runs, so the decay there is its upkeep over favourWp, whole favour: 0.385 / 0.5 = 0.77, 1 a week; the curve is (20, 1), (40, 1), (40, 19), (160, 39), (640, 81), (1000, 100), a point's own value holding from its favour on (40 reads 19, the value lane's).

**R107. Quest favour is free, outside the budget, and pays the free lane's extra 0.1:** a faction quest's win gives 10% of its budget in favour (30% with a weird mod, half of them: 20% on average), a request 10% of its surplus S; one faction's share of the faction deals at the cap (1 a week over 9 factions, quests 2 : requests 1) pays at least the free lane's 0.1 worker at Lv 11 / 16 / 21.
- Designer: "in general, i suggest for faction quests, it rewards the usual budget, but it has a free, out-of-calc bonus of like 20% as FAVOUR." (D-1103 point 365); "for requests, the favor bonus should be reduced to 10% since it does not add difficulties. for quest, it should be 10%, but ones with weird mods gets increased to 30% (so average stays at 20%)." (point 402); "so on average, should have ONE non relation event quest/contract per day is good." (point 407).
- **Reads:** the quest budgets at Lv 11 / 16 / 21 (medium 68.4, hard 185.3, nightmare 656.9 WP), S (the office block), the factions block.
- **Check:** `R107` (the shares 10 / 30 / 10%; one faction's deals a week at least the 0.1 worker).
- **Status:** holds (D-1128): a quest's favour 6.8 / 20.5 WP at Lv 11, 18.5 / 55.6 at Lv 16 (the page had 21.8 / 65.5 on the old hard budget 218.2), 65.7 / 197 at Lv 21; a request 0.6 / 1.1 / 2.0 WP; one faction's deals 1.0 / 2.8 / 9.8 WP a week against the 0.1 worker's 0.9 / 1.87 / 3.85 on the full row (D-1132; 0.75 / 1.28 / 2.37 on D-1128's toggle-less reading) (relation events add 0.5 deals a week each, more).

**R108. The T5 upgrade is postgame: no purchase of the table, outside the split.** Its blueprint comes only from a faction's 1000 step (the T4 cap; one building a faction, the rest have no source), so like the ladder's prizes (R41) it sits outside the table: the purchases do not count it (R51) and its +10% is no source in R17.
- Designer: "(wait im wrong. blueprint should be for T5 buldings, which is "future todo")", "for POSTGAME buildings" and "i think for now, we can IMPLEMENT T5 upgrade on all buidlings, which just adds a flat 10% effectiveness. they are LOCKED behind blueprints" (D-1103 point 368).
- **Reads:** the purchases (the time block).
- **Check:** `R108` (no T5 upgrade among the purchases).
- **Status:** holds (D-1128): counted, the 42 buildings' T5 upgrades had made 42 T4 purchases (T4 143 → 184, its weeks a level 94.9 → 272 on today's paper). The Market lost its Trader slot, its toggles and Effectiveness (D-1122): no paper line read them; the tree count follows the engine (T2's toggles 27 → 26), and the Market's plain Unknown (10% at tier 1, 50 / 75 / 100% at tiers 2-4, now unstaffed) is a recruit source outside R63's fit, as the Inn is (section 6 point 3).

### 3.14 Events (D-1129)

The events sit outside the table (R83: an event's goods are no consumption); these rules say what they cost or give a tier's week, on the engine's own director, rows and clocks (the "events" block, section 5). The design's line: "Balance: the director's good and bad weeks and the raids' expected loss against their pay are worked out on paper after the design (math, no bench)." (the Events page, "Rules"); the designer, on the events' numbers: "the above i'll leave to you." (D-1103 point 495).

**R110. The director's star scheme is D-0406's own: a type's weight × 3/8 a star from its family's plain row, its gate 10 weeks a star from week 10 at 2★.** D-0406's weights go 1★ 8 → 2★ 3, its gates 2★ (the strong output) week 10 → 2½★ (Blood Moon) week 15. So the −100% and the +100% (3★) weigh 8 × (3/8)² = 1.125 from week 20, the 4½★ catastrophe 8 × (3/8)^3.5 = 0.258 from week 35, the rarer free tickets 3.5 × 3/8 = 1.313 (3★) and 3.5 × (3/8)² = 0.492 (4★) at Prestige tiers 2 and 3 (the rungs' world level, D-1126: rung 77 at about week 231, rung 146 at about week 438). The scheme is symmetric by star (D-0406's mild 8 / 8, strong 3 / 3): "the more of them are bad" at the higher stars has no rule in it (section 6 point 17). Dread Fog's week-20 gate is D-0406's own, off its 2★ (D-1126's star).
- Designer: "for the goods -x%, add a  -100% and +100% 3* events. add a 4.5* event of these thats -100% and lasts for 4 weeks -- in general for higher tiers, events should be "scary", like in rimworld where most of the endgame events are scary with ocassional good ones." / "For the free ticket one, it should have several versions each with rarer versions of the ticket, and correpsondily rarer chance of happening (the hgiher ones locked behind high prestige and the event should say it is attracted by your prestige or something)." (D-1103 point 478).
- **Reads:** `P.events.weights`, `P.events.minWeek`; the Event list's stars (the engine's rows).
- **Check:** `R110` (each derived weight within 0.5% of the scheme's, each derived gate the scheme's).
- **Status:** holds (D-1129): the 4½★ 0.42 → 0.258, its gate 20 → 35; the good +100% 0.42 → 1.125, its gate 15 → 20; the bad −100%'s gate 15 → 20; the tickets 1.3 / 0.49 → 1.313 / 0.492 (D-1126's placeholders); Refugees (2★, new in D-1126) from week 10 (none, E-0410). The free tickets' plain row keeps D-0406's free recruit's no gate, as Dread Fog keeps its 20.

**R111. The director on paper: one random roll a week from week `FIRST_EVENT_WEEK` (10), no event on `NO_EVENT_SHARE` (0.2) of the weeks; its weeks a tier in closed form, its WP by what each event bends at the tier's middle row.** The roll is the engine's pacing (events/director.ts, D-1153): from week 10 a week deals an event at e = 0.8, its side (bad, good, company mood) by `P.events.sides` (D-0406's roll chances bad 0.3 and good 0.45, D-1127's mood 0.2, in their ratio) among the open sides; the bad side is shut the week after a bad event (the 2-week spacing), so on an open week bad comes at pb = e × 0.3 ÷ 0.95 = 0.253 and bad events come at pb ÷ (1 + pb) = 0.20 a week, good 0.41 and company mood 0.18 (a shut week gives its share to good and mood). Nothing random before week 10; the pools' gates and fits pick only which events those are (no calm: D-0406's skipped bad slot after a hard week is removed, D-1103 point 502). The events a player's own doing causes (milestones, the calendar, threats, the factions', the relationships', the moments) are not the roll's and sit outside this rule. What an event does: a production event ±10 / 50 / 100% of one building's week (the row's producers' WP over the buildings the tier stands: T1 the walkthrough's three makers at Lv 3, then R10's places by the peak, a whole worker or more), the 4½★ four weeks of it; a need event one need's week (the row's Morale goods over the needs drawn); Market Closed nothing (forecast a week ahead, the stall's buys come a week early); a quest danger the week's quest surplus (the table's squad is under edgeMargin of the danger's card, so it skips it and works at home, R1, R117); a regional one only when no card of the weekly difficulty lies outside its region (one of six a card); the Windfall Cart its goods, 1-2 × the row's Merc WP (the engine's base WP × (1 + the row's Effectiveness) at the board's world level, D-1103 point 505: 3.1 / 10.1 / 21.6 / 44.7 WP at the middles); a free ticket its loot value (R67, a Material its outside value too, R76) at the hardest open difficulty's odds, one or two up for the rarer ones; Refugees 2.5 recruits at easy's. By tier: bad events 0.20 a week, good 0.41, company mood 0.18; the net **gives** +0.38 / +1.14 / +2.25 / +3.81 WP a week at T1-T4 (3.7 / 1.2 / 0.7 / 0.5% of the company's week, 9.2 / 4.2 / 3.1 / 2.2% of its progress). By count the good outnumber the bad about 2 : 1 at every tier, and 3★ or bigger bad events come about once in 20 weeks from T2 (mostly the escape), flat from week 35 (section 6 point 17).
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

**R114. Raids on paper: the clock opens at the Prestige the table holds at Lv 6 (or while a faction's favour is below 0); at the world level the table's squad wins a raid at its difficulty's odds, so a sensible player answers it; a lost or left one takes `RAID_TAKE` (2) × its pay, into debt.** A raid (and a debtor's, which takes its form) is the board's top open difficulty (the nightmare aside) at the world level, paid as the time's ordinary quest (D-1103 point 501; point 486's level above dropped): the table's squad is the card's balanced squad (× 1 the threat, over R100's 0.85 loss line), so it wins at the difficulty's odds, 95 / 80 / 70 / 70% at T1-T4 (easy, medium, hard, hard), and a win costs the balanced quest's one down, its fee inside the table's pay (R95). Answering is the week's send (point 483), so the weekly quest is forgone; a loss keeps the card's fights' gold (R45) and pays the rest of the squad's downs at the fee its reward deals (D-1112). Left or lost, the raiders take 2 × the card's value (point 638: 28 / 107 / 302 / 608 WP at Lv 6 / 9 / 14 / 19), into debt when the gold held is short (point 515: no cap at the purse). Against a week with no raid, answering costs 1.6 / 26.8 / 118.0 / 292.5 WP and leaving 27.7 / 106.5 / 302.4 / 608.3: **answer at every tier**. The clock (point 637) opens once the Prestige held reaches the table's at Lv 6, the T1 peak (a jump level, principle 12): `P.threats.raidFromHeld` 73, rounded down so the table's company at Lv 6 meets it, held the week Lv 6 is reached (week 29); the debt route (any faction below 0 favour) is off on the table, which holds no debt. Then a raid every 10-14 weeks (point 515; 12 on average): 0.13 / 2.23 / 9.83 / 24.38 WP a week, 0.4 / 2.4 / 3.1 / 2.9% of the company's week and 1.7 / 8.2 / 13.7 / 13.8% of its progress (T1's row is its Lv 6 weeks only).
- Designer: "(1) yes, the warning ist he deadline. no "advance warning" for this. the deadline should be longer, eg, 4 weeks ish. ... (5) 2-3x i i think it should bite." (D-1103 point 486); "cut it. raid level is just based on prestige, which is the "ladder" in our game." (point 485); raids "start once the company holds a set Prestige (about week 10)" (the Events page, point 487); "pls fix raid so its not one level above the world then?" (point 501); "(1) lost raid should put you in debt if you have insufficient gold. (2) 6-8 weeks between raids is too short. make it 12." / "10-14*" (point 515); "raids should only happen from T2 OR if you have negative favor. early raids too devasataing" / "raids should only start at certain prestige" / "that roughly correspond to level 6 mercs" (point 637); "losing a raid should be 2x its pay" (point 638).
- **Reads:** the Prestige held at Lv 6 (the prestige block), the quests at the tier middles (T1 at Lv 6, the first raid's), R100's margin, the T1 weekly ledger's gold, the injury fees (the misc block).
- **Check:** `R114` (`P.threats.raidFromHeld` the table's held at Lv 6; `P.threats.raidTake` the designer's 2).
- **Status:** holds as the paper's reading (a tendency, D-1103 point 84). D-1153: the clock moved from the third rung (43 held, week 9, a T1 card at Lv 4) to the held at Lv 6 (point 637), the take from 2-3× rolled (2.5 on average) to 2× (point 638): a raid cost 0.11 / 2.68 / 11.72 / 28.16 WP a week before. D-1131: the level up dropped (point 501): a level above was × 1.45 / 1.32 / 1.24-1.33 / 1.18-1.25 the threat over the card's fights, the table's squad 0.69-0.82 of the card's, so it won none and left them all at 0.5 / 5.0 / 10.7 / 27.6 WP a week (9-18% of the progress). D-1103 point 515: the purse cap dropped (a lost raid took only the gold held, 3.3 / 7.7 / 21.1 / 42.4 WP, and a left one the week's quest gold, so a raid cost 0.3 / 7.0 / 33.6 / 122.6 WP every 7 weeks, 0.7 / 3.7 / 6.7 / 9.9% of the progress); now the full take lands on the 5 / 20 / 30 / 30% of raids lost, so a raid costs more though it comes less often; the designer keeps it (point 516: "lost raids is fine since theyre easier now"; section 6 point 15 settled, D-1133).

**R115. A moodlet's Morale, the raids' included: a point is 1% of the Morale to reach the merc's level, rounded, at least 1, fading evenly (R109).** Raided (−10 over 8 weeks) at Lv 6 / 9 / 14 / 19 (Lv 6 the first raid's since D-1153, was Lv 4) is −1 every week / −4 → −1 / −8 → −1 / −15 → −2 (in all −8 / −17 / −36 / −69 Morale), its first week 25 / 44 / 73 / 83% of the level's step (Lv 6's step 4, its margin with the leeway 1.96: it holds no level-up); a level's step is 50 / 22 / 13 / 12 points (the Events page's "15 points cost about a level" holds at T3). At the walkthrough's margin with R34's leeway (1.27 / 4.40 / 2.50 / 1.31; D-1133: the leeway at Lv 19 is the rival's fixed 1, was 2.31 at D-1132's 2, and 0.27 / 3.4 / 1.5 / 0.31 with none) it holds a merc's next level 0 / 0 / 6 / 8 of its 8 weeks (D-1132: 0 / 0 / 6 / 7; with no leeway 8 / 1 / 7 / 8); with raids answered (R114) it lands only on a lost one (5 / 20 / 30 / 30% of the raids, one every 12 weeks, point 515), about −0.03 / −0.28 / −0.9 / −1.7 Morale a merc-week on average, and its 8 weeks end before the next raid (10 weeks at the soonest) (D-1131: −0.06 / −0.5 / −1.5 / −3.0 at one every 7 weeks; while raids were left, D-1129, it was given every 7 weeks, before it ended: a standing −1 / −2.3 / −5 / −9.7).
- Designer: "(4) ill guesswork 10 (see how the point -> morale translates though)." (D-1103 point 487); point 444 as R109.
- **Reads:** `P.morale.forLevel`; the walkthroughs' margins.
- **Check:** none (outside the table, R109).
- **Status:** shown for the designer: section 6 point 16. D-1139: the T1 and early T2 thresholds are lower (Lv 4 asks 6, was 8; Lv 9 35, was 37), so Raided's first week is 33 / 44% of the step at Lv 4 / 9 and the walkthrough's margins there are 4.27 / 5.40.

**R116. Company mood is even and slight; the solo moments lean good and are slighter still.** Mood: the one roll's mood side (R111), 0.18 a week from week 10 (D-1153; was its own roll, 1 in 5), good or bad evenly; a good event gives 2.9 point-weeks a merc (everyone +3 for a week; A Holy Day +5 over 2 weeks to one race, about a third of the company), a bad one 3.2 (The Dread Hum to one gender, about half): −0.03 points a merc-week, about 0 (D-1131: the calm that skipped its bad side, +0.29 from T2, is removed with the bad roll's, R111). A ±3 swing is 1 / 1 / 2 / 5 Morale at Lv 6 / 9 / 14 / 19 (Lv 6 since D-1153, the first raid's level): 8 / 3 / 2 / 3% of the level's Morale, 11-28% of its step, for one week (D-1133's thresholds, the same as D-1132's here: Lv 19 asks 153, was 152). Solo moments: 1 in 3 a week to one merc, evenly among the moments that fit it, so one with kin and an origin faction gets +2 point-weeks a moment, one with an origin faction only +6 (An Old Comrade has no bad twin outside a conflict), kin only 0; spread over the company that is under 0.1 points a merc-week.
- Designer: "nah this is not that. this is like rimworlds' random aurora etc events. its just a random mood gain/loss. minor 1-1.5 star hotline events" (D-1103 point 494); the solo moments "1 in 3 a week, a merc not again within 6 weeks, ±3 Morale" (point 492).
- **Reads:** `P.events.sides.mood`, `P.events.mood`, `P.moments`, `P.moodlets.kinds`; the tier middles.
- **Check:** `R116` (mood's expected points a merc-week within ±0.1).
- **Status:** holds (D-1129). One race's third and one gender's half of the company, and Worried's 5 weeks left of a conflict, are Claude's readings. D-1139: with the lower T1 thresholds a ±3 swing is 17% of the Lv 4 merc's Morale and 11-33% of a level's step.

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
- **The designer's:** `RELICS_PER_MERC` (the relic tickets loot deals a tier, per merc on the manpower row: the designer's "im not getting enough relics in my game", Claude's 1.5, D-1103 point 1073) `RECRUIT_FACTOR` (2.5, loot recruits a game over the manpower the rows add, D-1169) `REWARD_CHECK_PASS` (0.3, the reward check's pass rate the quest pay is booked at, D-1169) `ROUTE_SHARE` (0.9: the captive route earns "slightly less" than questing, the designer's, 0.9 Claude's, D-1173) `SKILL_GATE` (a good's skill gate by its tier, [1, 3, 6, 10], D-1167) `INJURY_FIRST` (the fee ladder's 1★ at 20 gold, D-1112; geometric up to the Lv 21 weekly quest's cap, D-1113) `TRAIT_SHARE` (0.05: ±1 / ±2 points ±5% / ±10% of the next level's Morale, D-1102 point 10) `INCREMENT` (D-1051) `EFF` (2026-11-18; Lv 21 250%, D-1100 point 17) `STEPS` `TOGGLES` `RELICS` `GOLD_LEVELS` (2026-11-18; Lv 21 40%, four levels, Claude's, D-1100 point 17; D-1103 point 711: `RELICS` the unit's relic's whole share, `TOGGLES` unchanged, R17) `RELIC_SHARE` (the designer's relics' share 5 / 20 / 45%, D-1046, which the anchors read) `RELIC_VALUE_STAR` (4: the anchors' share is met at a 4★ Value, D-1103 point 766: "re-paper the relic effects, so that the OLD effect aim (45% i think) is assuming 4* value"; Value is +20% a star, `P.relic.valueBonus`) `TOGGLE_NET` `TOGGLE_SHOWN` (D-1024) `GOLD_LEVEL_PCT` `GOLD_LEVEL_GROWTH` (D-1023) `QUEST` `ITEM_WP` (2026-11-18) `PURCHASES` (2 / 2 / 1.5 / 1: "T1 is perfect at 2. T2 should be increased to 2 (its a bit too slow). T3 increased to 1.5, T4 to 1", D-1103 point 979) `SIDE_PEG` (2026-11-18) `GOODS_MARKUP` (D-1085) `MANPOWER` (D-1046, D-1070, D-1073) `MANPOWER_LIMIT` (D-1081; Lv 4 10, D-1161) `MANPOWER_LIMIT_OVER` (1, the limit past Lv 4 the row + 1, D-1103 point 611, D-1144) `MANPOWER_LIMIT_TOP` (36 at Lv 21, D-1161) `ROOM_BANDS` (10 / 20 / 30 / 40, D-1161) `WP_TO_GOLD` (accepted 2026-11-19) `OPENING_OUT` `RAW_VALUE` (D-1046) `RELIC_ANCHORS` (D-1046; the Lv 21 5★ Claude's) `LEVEL_WEEKS` (D-1079) `THRALL_UPKEEP_SHARE` `THRALLS_PER_MASTER` (D-1060) `INN_IR_TOP` (D-1099 point 15) `COIN_SHARE` (D-1100 point 1) `START_WOOD` (D-1100 point 5; read as 10 WP since D-1103 point 977, Claude's) `PRODUCTION_BONUS` (0: "you can ditch the 5%", D-1103 point 972) `BOX_SHARE` (D-1100 point 14) `ESCAPE_WEEKS` (the escape attempt "1 every 24 weeks, can be less", D-1103 point 487) `DEBT_RAID_WEEKS` (a debtor "on average maybe one raid every 18 weeks", point 487) `NO_EVENT_SHARE` (0.2: "sometimes can be no events too (liek 20% of the time or something?)", D-1103 point 635, D-1153) `FIRST_EVENT_WEEK` (10: "events should only start from like week 10", point 635) `RAID_TAKE` (2: "losing a raid should be 2x its pay", point 638) `LEEWAY_MAX` (2: "if neede you can give 1-2 morale leeways to the leveling requirements", point 504; R34's leeway is one everyday moodlet's Morale, at most this; D-1132; with the rival a fixed 1 Morale, point 516, the leeway is 1 at every level and the cap does not bind, D-1133).
- **Claude's** (open to the designer): `INJURY_CAP_SHARE` (⅔ of a won quest's profit share, accepted by the designer, D-1112) `SOFT_CAP` (the designer's 20) `GRIND` `POINTS_PER_WP` `TOGGLE_MIN` `TILE_STEP_GOLD` (D-1066) `WALK_MEDIUM` `WALK_OFFICE` `WALK_MARKET` `WALK_ORDER` `WALK_MAKERS` `WALK_MATERIALS` (the walkthrough's plan, D-1045, D-1050, D-1055; `WALK_MARKET` E-0383; `WALK_MATERIALS` D-1139: the Work Yard's clay yield at Lv 1) `MORALE_STAFF` `PRESTIGE_STAFF` (beyond the designer's Lv 16 / 21 splits) `OLD_MORALE_POINTS` (D-1054) `OLD_FORGE_MODS` (D-1178: the Forge's tier-step and upgrade mods 0.05 / 0.25, frozen as the Warden's Resistance's inputs when the Forge went) `UNMET_ITEMS` `ROOM_RELIC_SHARE` `DRAW_MIN` (R79's check) `LAW1_LEVEL_WP` (R124: the item sizes as the designer's law found them, point 980, HEAD's derivation then) `LAW2_BAND` (R125's band, 0.6-1.45, the Tailor 1.6-2.4, the Scriptorium 0.35-1.45: Claude's, section 6) `RECIPE_YIELD` (4: E-0447's best whole number, under the designer's "i think "n" is correct", D-1103 points 973, 977) `SEED_WP` (3 WP: D-0305, D-0308's 3 gathered units kept in WP, D-1103 point 977) `PROGRESS_SHARE` (a check target only) `BOUGHT` `GOODS_SHARE` `UNLIMITED_COUNT` `OFFERS` `SUPPLY_SPREAD` `RUNG_WEEKS` (from "every few weeks") `WAGE_SHARE` `WORK_XP` `WORK_XP_PER_LEVEL` `SKILL_XP_WORK`.

## 4. The Core Balancing Table

Generated by `node tools/balance-table.mjs --doc` from the tunables; never edited by hand. One row a level, Lv 1 to 21. **The columns:** the level and its tier; the row's target Effectiveness (R16) and the Merc WP it gives (R2); progression a merc (the gap to the row below, R3); manpower (R8); the company's WP: production, every merc's WP with the Morale staff at E − toggles, and consumption (R1, R3); the Morale, Prestige, decay and surplus shares of the production (R4, R5: in T1 the Morale share is the walkthrough's draw and the surplus the stock carried, under 0 paid by the opening at Lv 1-2, R24); Morale WP, the Morale buildings' Effectiveness and their staff's WP (R12); Prestige WP and its toggles' goods (R7); the split into squad, producers, Morale staff and Prestige staff (R8-R11) and the Prestige completeness it gives; Morale WP a merc and the Morale to reach the level (R34); the weekly quest, its surplus on a win and expected, the side incomes and the progress a week (R44-R47) and its share of the company's week (R48); purchases a week and the price of a purchase in WP and gold (R49); the multiplier the 25% progress check would need; weeks at the level and the week reached (R50).

<!-- balance:key-table:start -->
| Level | Tier | Effectiveness | Merc WP | Progression a merc | Manpower | Company WP = production = consumption (R1) | Morale share (T1: the walkthrough's draw) | Prestige share | Decay share (half from Morale, half from Prestige, R5) | Surplus share = stock carried (T1; under 0 the opening stock pays, R24) | Morale WP | Morale buildings' Effectiveness | Morale staff WP (at it) | Prestige WP | Prestige goods WP (its toggles) | Squad | Producers | Morale staff | Prestige staff | Prestige completeness | Morale WP a merc | Morale to reach this level (shown) | Weekly quest | Quest surplus on a win | Quest surplus expected | Side incomes (½ the quest surplus) | Progress WP a week (the quest's whole surplus + side incomes, D-1058) | Progress / company WP | Purchases a week | Price of a purchase (WP, its tier's one price) | Price of a purchase (gold) | Multiplier the 25% check needs | Weeks at the level | Week reached |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | T1 | 0% | 1 | 0 | 3 | 3 | 114% | 0% | 2.0% | -16% | 3.4 | 0% | 0 | 0 | 0 | 1 | 2 | 0 | 0 | 0 of 8 = 0% | 1.14 | 0 | Easy | 1.2 | 0.7 | 0 | 0.9 | 30% | 2 | 1.8 | 18 | 1.58x (has 2.15x) | 1 | 0 |
| 2 | T1 | 0% | 1.50 | 0.50 | 3 | 4.5 | 76% | 32% | 2.0% | -10% | 3.4 | 0% | 0 | 1.5 | 0 | 1 | 1 | 0 | 1 | 1 of 8 = 13% | 1.14 | 0 | Easy | 1.8 | 1.0 | 0.5 | 2.1 | 46% | 2 | 1.8 | 18 | 1.58x (has 2.15x) | 2 | 1 |
| 3 | T1 | 3% | 2.05 | 0.55 | 5 | 10.3 | 74% | 24% | 2.0% | 0% | 7.6 | 3% | 0 | 2.5 | 0 | 2 | 1.8 | 0 | 1.3 | 1.3 of 8 = 16% | 1.52 | 3 | Easy | 5.0 | 2.8 | 1.4 | 3.7 | 36% | 2 | 1.8 | 18 | 1.49x (has 2.15x) | 4 | 3 |
| 4 | T1 | 5% | 2.63 | 0.58 | 6 | 15.8 | 58% | 24% | 2.0% | 16% | 9.1 | 5% | 0 | 3.8 | 0 | 2 | 2.5 | 0 | 1.5 | 1.5 of 8 = 19% | 1.52 | 6 | Easy | 6.4 | 3.5 | 1.8 | 4.8 | 30% | 2 | 1.8 | 18 | 1.58x (has 2.15x) | 14.1 | 7 |
| 5 | T1 | 8% | 3.22 | 0.60 | 7 | 22.6 | 59% | 24% | 2.0% | 15% | 13.3 | 8% | 0 | 5.4 | 0 | 2 | 3.3 | 0 | 1.8 | 1.8 of 8 = 22% | 1.90 | 9 | Easy | 7.8 | 4.4 | 2.2 | 5.8 | 26% | 2 | 1.8 | 18 | 1.67x (has 2.15x) | 14.1 | 21 |
| 6 | T1 | 10% | 3.85 | 0.63 | 8 | 30.8 | 49% | 24% | 2.0% | 25% | 15.2 | 10% | 0 | 7.4 | 0 | 2 | 4 | 0 | 2 | 2 of 8 = 25% | 1.90 | 13 | Easy | 9.4 | 5.2 | 2.6 | 7.0 | 23% | 2 | 1.8 | 18 | 1.75x (has 2.15x) | 14.1 | 35 |
| 7 | T2 | 18% | 4.72 | 0.87 | 10 | 47.2 | 74% | 24% | 1.8% | 0% | 35.0 | 13% | 0 | 11.4 | 0.5 | 3 | 4.6 | 0 | 2.4 | 2.4 of 8 = 30% | 3.50 | 17 | Medium | 28.2 | 13.1 | 6.6 | 17.9 | 38% | 2 | 12.0 | 120 | 1.79x (has 2.45x) | 15.1 | 49 |
| 8 | T2 | 26% | 5.67 | 0.95 | 12 | 68.0 | 74% | 24% | 1.8% | 0% | 50.3 | 16% | 0 | 16.5 | 1.3 | 3 | 6.2 | 0 | 2.8 | 2.8 of 8 = 35% | 4.19 | 26 | Medium | 33.8 | 15.7 | 7.9 | 21.4 | 31% | 2 | 12.0 | 120 | 1.89x (has 2.45x) | 15.1 | 64 |
| 9 | T2 | 34% | 6.70 | 1.03 | 14 | 93.8 | 74% | 25% | 1.7% | 0% | 69.1 | 19% | 0 | 23.0 | 2.4 | 3 | 7.8 | 0 | 3.2 | 3.2 of 8 = 40% | 4.94 | 35 | Medium | 39.7 | 18.5 | 9.3 | 24.1 | 26% | 2 | 12.0 | 120 | 2.01x (has 2.45x) | 15.1 | 80 |
| 10 | T2 | 42% | 7.81 | 1.11 | 16 | 123.9 | 73% | 25% | 1.7% | 0% | 90.7 | 22% | 6.7 | 31.0 | 4.0 | 3 | 8.4 | 1 | 3.6 | 3.6 of 8 = 45% | 5.67 | 44 | Medium | 46.1 | 21.5 | 10.8 | 28.0 | 23% | 2 | 12.0 | 120 | 2.11x (has 2.45x) | 15.1 | 95 |
| 11 | T2 | 50% | 9 | 1.19 | 18 | 159 | 73% | 26% | 1.7% | 0% | 115.7 | 25% | 15 | 40.7 | 6 | 3 | 9 | 2 | 4 | 4 of 8 = 50% | 6.43 | 53 | Medium | 53.0 | 24.7 | 12.4 | 32.2 | 20% | 2 | 12.0 | 120 | 2.21x (has 2.45x) | 15.1 | 110 |
| 12 | T3 | 64% | 10.66 | 1.66 | 19 | 198.1 | 71% | 28% | 1.6% | 0% | 139.9 | 30% | 16.9 | 55.0 | 9.7 | 3 | 9.6 | 2 | 4.4 | 4.4 of 8 = 55% | 7.36 | 62 | Hard | 92.0 | 37.7 | 18.8 | 50.6 | 26% | 1.50 | 42.7 | 427 | 2.39x (has 2.75x) | 26.6 | 125 |
| 13 | T3 | 78% | 12.46 | 1.80 | 21 | 255.6 | 70% | 28% | 1.6% | 0% | 179.3 | 35% | 18.9 | 72.2 | 14.4 | 3 | 11.2 | 2 | 4.8 | 4.8 of 8 = 60% | 8.54 | 72 | Hard | 107.0 | 43.9 | 22.0 | 57.7 | 23% | 1.50 | 42.7 | 427 | 2.49x (has 2.75x) | 26.6 | 152 |
| 14 | T3 | 92% | 14.40 | 1.94 | 23 | 319.5 | 69% | 29% | 1.6% | 0% | 221.8 | 40% | 31.5 | 92.6 | 20.3 | 3 | 11.8 | 3 | 5.2 | 5.2 of 8 = 65% | 9.64 | 83 | Hard | 122.8 | 50.3 | 25.2 | 64.1 | 20% | 1.50 | 42.7 | 427 | 2.59x (has 2.75x) | 26.6 | 178 |
| 15 | T3 | 106% | 16.48 | 2.08 | 25 | 392.5 | 69% | 30% | 1.6% | 0% | 269.8 | 45% | 46.4 | 116.5 | 27.3 | 3 | 12.4 | 4 | 5.6 | 5.6 of 8 = 70% | 10.79 | 94 | Hard | 139.8 | 57.2 | 28.6 | 72.9 | 19% | 1.50 | 42.7 | 427 | 2.68x (has 2.75x) | 26.6 | 205 |
| 16 | T3 | 120% | 18.70 | 2.22 | 27 | 475.2 | 68% | 30% | 1.5% | 0% | 323.6 | 50% | 63.8 | 144.2 | 35.7 | 3 | 13 | 5 | 6 | 6 of 8 = 75% | 11.98 | 106 | Hard | 157.9 | 64.7 | 32.3 | 82.2 | 17% | 1.50 | 42.7 | 427 | 2.77x (has 2.75x) | 26.6 | 232 |
| 17 | T4 | 146% | 22.14 | 3.44 | 28 | 582.6 | 66% | 33% | 1.5% | 0% | 382.8 | 63% | 73.3 | 191.1 | 49.3 | 3 | 13.4 | 5 | 6.6 | 6.6 of 8 = 83% | 13.67 | 118 | Nightmare | 372.8 | 129.2 | 64.6 | 186.1 | 32% | 1 | 253.0 | 2530 | 2.64x (has 3.05x) | 41.6 | 258 |
| 18 | T4 | 172% | 25.84 | 3.70 | 29 | 703.8 | 64% | 35% | 1.4% | 0% | 447.1 | 76% | 83.6 | 246.7 | 65.7 | 3 | 13.8 | 5 | 7.2 | 7.2 of 8 = 90% | 15.42 | 135 | Nightmare | 435.8 | 151.6 | 75.8 | 219.3 | 31% | 1 | 253.0 | 2530 | 2.68x (has 3.05x) | 41.6 | 300 |
| 19 | T4 | 198% | 29.80 | 3.96 | 30 | 839.5 | 62% | 37% | 1.4% | 0% | 516.3 | 89% | 94.5 | 311.8 | 85.0 | 3 | 14.2 | 5 | 7.8 | 7.8 of 8 = 98% | 17.21 | 153 | Nightmare | 502.2 | 174.7 | 87.3 | 253.0 | 30% | 1 | 253.0 | 2530 | 2.71x (has 3.05x) | 41.6 | 341 |
| 20 | T4 | 224% | 34.02 | 4.22 | 32 | 1011.8 | 60% | 38% | 1.3% | 0% | 611.8 | 102% | 127.3 | 386.8 | 107.6 | 3 | 14.6 | 6 | 8.4 | all 8 + 0.4 second Gladiator place | 19.12 | 171 | Nightmare | 573.4 | 199.4 | 99.7 | 289.0 | 29% | 1 | 253.0 | 2530 | 2.77x (has 3.05x) | 83.2 | 383 |
| 21 | T4 | 250% | 38.50 | 4.48 | 34 | 1205.0 | 60% | 39% | 1.3% | 0% | 717.3 | 115% | 165.5 | 472.6 | 133.7 | 3 | 15 | 7 | 9 | all 8 + 1 second Gladiator place | 21.10 | 190 | Nightmare | 649.5 | 226.5 | 113.2 | 328.9 | 27% | 1 | 253.0 | 2530 | 2.83x (has 3.05x) | 0 | 466 |
<!-- balance:key-table:end -->

**What `--check` finds today** (the indicators, then what is left open as a rule rather than a number):

<!-- balance:indicators:start -->
- **R38**: Lv 5: a thrall's dread goods 1.5 over its dread items' 1.21 (tunable: the dread sizes)
- **R38**: Lv 6: a thrall's dread goods 1.5 over its dread items' 1.21 (tunable: the dread sizes)
- **R87**: the ladder's reward table (239 rows for 117 consumable rungs) (tunable: the ladder)

Left open, a rule and not a number:
- T2: 12.2 relics come (loot 9.2 + the ladder 3; the Reliquary's 75.7 at the anchor's star or above sit outside, D-1103 point 710) against the 18 the anchors give the mercs (one each, D-1179; accepted, D-1099 point 24)
- T3: 22.7 relics come (loot 19.7 + the ladder 3; the Reliquary's 6.4 at the anchor's star or above sit outside, D-1103 point 710) against the 27 the anchors give the mercs (one each, D-1179; accepted, D-1099 point 24)
- T4: 39.6 relics come (loot 33.6 + the ladder 6; the Reliquary's 0.1 at the anchor's star or above sit outside, D-1103 point 710) against the 34 the anchors give the mercs (one each, D-1179; accepted, D-1099 point 24)
- The star cap (D-0298: a skill stops at 4 levels a star + 1) holds a Job skill under the merc's level for low-star workers: skill = level needs 2.5★ at Lv 11, 3.8★ at Lv 16, 5★ at Lv 21. By design (D-1100 point 7): 4★ workers carry the table to Lv 16-17, and 5★ workers for Lv 18-21 are the endgame's find.
- Quarters' per-merc picks (D-1103 point 540: "optional extras"; 1 a tier at T2-T4 from pools of 19 / 20 / 15) sit outside the options and the walkthrough, so every threshold is reached without them; a merc's pick drawn is Morale over its row, like a room relic's.
- A Prestige building's unique bonus (up to 30% Effectiveness, D-1103 points 1188, 1189) is half in the table: +15% at T4 only (none at Lv 16, the whole at Lv 21, as the gold levels), taken out of the Prestige buildings' gold levels (40% -> 25% at Lv 21), so their Effectiveness row holds; its other half, and a relic's star in Prestige, sit outside the table, as the ladder's prizes do.
<!-- balance:indicators:end -->

## 5. Derived blocks

Generated by `--doc`, like the table. Each block keeps its marker name, which the cites in `params.ts` name (`balance-numbers.md "key-table"` and the like: that page now points here).

### The opening and the walkthroughs

The opening stock and gold (R24-R26), the paper walkthrough of T1 by level, by good and by week, and the walkthroughs of T2 to T4.

<!-- balance:opening:start -->
|  | Value | How (every term a row's) |
|---|---|---|
| Starting gold | 445 | the lowest point of T1's gold on the ledgers below (a week's spending before its pay): the quest's surplus gold over its 1x part and the side incomes, against the T1 purchases a week's gold part (3.2 WP: 1.98 x 16 gold at Lv 1-3, D-1165; the T1.5 price from Lv 4), the purchases' materials the row buys at the stall from Lv 3 (D-1087 point 2) and the wages, so gold never goes under 0 |
| Starting wood (the Hygiene draw and the purchases' goods part) | 12.3 WP | the larger of START_WOOD (10 WP, the designer's 10 wood at 1 WP a wood: 26.38 wood today, R26) and wood's lowest point (11.5 WP; the purchases' goods part 1.6 WP a week at Lv 1-3: 1.98 x 0.8 WP, all wood on every line, D-1165) |
| Starting building materials (the purchases' goods part, D-1136) | 0 clay, 0 stone, 0 hides | each its lowest point (R24-R26): before the stall stands (Lv 3) the walkthrough's own buys (the Library, the need buildings and their makers, the Contracts Office, the Market: builds and yields, T1 purchases, D-1165) pay their lines' T1 materials (wood 100% / clay 0% / hides 0% / stone 0%); from the stall the tree's T1 mix (wood 100%) at Lv 1-3 and its T1.5 mix (clay 35% / hides 30% / stone 20% / wood 15%) at Lv 4-6, the materials no standing maker makes bought there for their draw past the pull's |
| Starting goods (the ration goods drawn: not linen, not herbs) | 16.0 WP | each good's lowest point: its draw less its makers' work (the producers and the squad, its 1x part as goods, R1) and the pull's goods of it (the T1 goods by maker, below; the opening Scribe off Lv 1's producers) |
| Starting stock | 10.63 vegetables, 31.67 water, 32.39 wood, 0 herbs, 0 linen, 0 clay, 0 stone, 0 hides | at each good's value |
| Goods left at the T1 peak | 203.7 WP | the T1 surplus column's goods on the level ledger; drawn at Lv 7 over its weeks (1.35 WP a merc-week on top of its row's goods, counted in Lv 8's threshold) |
| Gold at the T1 peak | 78 | carried into T2: its price is pinned at its middle row, so its early levels need it (the T2 walkthrough); no separate tier-upgrade sink |
| Manpower limit at the start | 5 | the Lv 1 row; rung 0 adds 2 |
| Rooms (and cells) | Lv 3: 12 g / Lv 7: 59 g / Lv 9: 80 g / Lv 11: 107 g / Lv 13: 257 g / Lv 15: 324 g / Lv 18: 1462 g / Lv 21: 2193 g | D-1103 point 930: room k (a hold slot of 4 beds, the first with the build) at the key table's price at the first level whose manpower passes its beds, rising room by room; the last for every further room. D-1103 point 933: the engine charges the designer's gold (base.housing.gold: 12 / 50 / 200 / 400 / 800 / 1600 / 10000 / 20000, the last for every further room); this row gives each room's materials share |

**The paper walkthrough of T1** (balance.md principle 5: a failure is reproduced here first): a company that plays the table, one row a level. Morale needs: the Mess Hall with the Library at Lv 1, then one basic need building a level (Food, Drink, Medicine, Hygiene, Clothing); the company reaches T2 on 5 of the 7 T1 goods (D-1103 point 607): Entertainment (smokeleaf) and Quarters (hides) wait for later; no linen and no herbs at the start (D-1046), so Clothing is unmet (its penalty counted in the threshold) and Medicine undrawn (no penalty) until their buildings; a company that makes no linen is short where Clothing first counts, unless it makes the Morale another way (e.g. the Mess Hall's T2 goods early: no rule forces Clothing). Early producers: the Work Yard (Athletics), the Farm (Nature) and the Hunter's Lodge (Survival), common skills every merc has.

| Lv | From week | Weeks | Mercs (squad / Scribes / producers); the rungs' limit at its reach | Need buildings serving (out: no good yet) | Purchases this level (before) | Goods made a week (WP) | Drawn a merc-week (the item x needs drawn) | A tier-1 item's draw (WP) | Home cover | Morale a merc gets | Morale to reach the next level | A gloomy merc (−1 / −2 old points, a trait 10% / 20% of the next level's Morale): as is; with the next need building early | With no linen ever: Morale | Prestige held / in use at the end | Gold at the start | Stock at the start (WP) | XP to next: a quester's quests / a home worker's weeks |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 1 | 3 (1 / 1 / 1); 5 | 1 (Clothing, Medicine out: −1.9) | 4 (0) | 2 | 1.14 | 0.379 | 100% | 1.9 | 0 | 1.9 / 1.9; 5.7 / 5.7 | 1.9 | 15 / 4 | 445 | 27.1 | 15: 1 quests / 1 weeks |
| 2 | 1 | 2 | 3 (1 / 1 / 1); 5 | 2 (Clothing, Medicine out: −1.9) | 4 (4) | 3 | 1.14 | 0.379 | 100% | 5.7 | 3 | 5.5 / 5.4; 9.3 / 9.2 | 5.7 | 25 / 7 | 387 | 22.5 | 32: 2.0 quests / 2.0 weeks |
| 3 | 3 | 4 | 5 (2 / 1.3 / 1.8); 7 | 3 (Clothing out: −1.9) | 7.9 (8) | 7.7 | 1.52 | 0.379 | 100% | 9.5 | 6 | 9.2 / 8.9; 13.0 / 12.7 | 9.5 | 38 / 14 | 344 | 18.7 | 66: 4 quests / 4 weeks |
| 4 | 7 | 14.1 | 6 (2 / 1.5 / 2.5); 10 | 4 (Clothing out: −1.9) | 27.9 (15.9) | 11.8 | 1.52 | 0.379 | 100% | 13.3 | 9 | 12.8 / 12.4; 16.6 / 16.2 | 13.3 | 54 / 39 | 295 | 17.3 | 243: 14.1 quests / 14.1 weeks |
| 5 | 21.1 | 14.1 | 7 (2 / 1.8 / 3.3); 10 | 5 | 25.9 (43.8) | 16.9 | 1.90 | 0.379 | 100% | 19.0 | 13 | 18.3 / 17.7; 18.3 / 17.7 | 13.3 | 74 / 62 | 208 | 52.9 | 254: 14.1 quests / 14.1 weeks |
| 6 | 35.2 | 14.1 | 8 (2 / 2 / 4); 10 | 5 | 27.9 (69.7) | 23.1 | 1.90 | 0.379 | 100% | 19.0 | 17 | 18.1 / 17.3; 18.1 / 17.3 | 13.3 (short: linen, or the Morale another way, e.g. T2 goods early) | 114 / 87 | 150 | 103.3 | 264: 14.1 quests / 14.1 weeks |

**The T1 goods by maker** (D-1050, D-1053, R80): each basic good a week, WP: drawn (the mercs' items or rations, wood with the purchases' goods part of 1.6) = made (the producers and the squad on its standing makers, in proportion to its draw less the pull's goods of it: the squad's week counts as goods one for one, R1, D-1100 point 23) + the pull's goods of it (each looted good as itself, D-1100 point 11; the purchases' materials also what the row buys at the stall from Lv 3) + the stock. The opening holds each good's lowest point.

| Lv | Makers standing | Producers' and the squad's WP / the pull's T1 goods WP | vegetables: drawn / made / pull (+ stall); stock start → end | water: drawn / made / pull (+ stall); stock start → end | wood: drawn / made / pull (+ stall); stock start → end | linen: drawn / made / pull (+ stall); stock start → end | herbs: drawn / made / pull (+ stall); stock start → end | clay: drawn / made / pull (+ stall); stock start → end | stone: drawn / made / pull (+ stall); stock start → end | hides: drawn / made / pull (+ stall); stock start → end |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Work Yard, Farm | 2 / 0.06 | 1.14 / 0.41 / 0.01; 7.5 → 6.8 | 1.14 / 0 / 0.01; 8.0 → 6.8 | 4.34 / 1.59 / 0.01; 11.6 → 8.9 | not drawn; 0 → 0.0 | not drawn; 0 → 0.0 | 0 / 0 / 0.01; 0 → 0.0 | 0 / 0 / 0.01; 0 → 0.0 | 0 / 0 / 0.01; 0 → 0.0 |
| 2 | Work Yard, Farm | 3 / 0.08 | 1.14 / 0.68 / 0.01; 6.8 → 5.9 | 1.14 / 0.68 / 0.01; 6.8 → 5.9 | 2.74 / 1.64 / 0.01; 8.9 → 6.7 | not drawn; 0.0 → 0.0 | not drawn; 0.0 → 0.0 | 0 / 0 / 0.01; 0.0 → 0.0 | 0 / 0 / 0.01; 0.0 → 0.0 | 0 / 0 / 0.01; 0.0 → 0.0 |
| 3 | Work Yard, Farm, Hunter's Lodge | 7.69 / 0.23 | 1.90 / 1.73 / 0.03; 5.9 → 5.3 | 1.90 / 1.73 / 0.03; 5.9 → 5.4 | 3.48 / 2.36 / 0.03 (+ 0.91); 6.7 → 6.0 | not drawn; 0.0 → 0.1 | 1.90 / 1.87 / 0.03; 0.0 → 0.0 | 0 / 0 / 0.03; 0.0 → 0.1 | 0 / 0 / 0.03; 0.0 → 0.1 | 0 / 0 / 0.03; 0.0 → 0.1 |
| 4 | Work Yard, Farm, Hunter's Lodge | 11.81 / 0.30 | 2.28 / 2.98 / 0.04; 5.3 → 15.7 | 2.28 / 2.98 / 0.04; 5.4 → 15.8 | 3.86 / 3.62 / 0.04 (+ 1.10); 6.0 → 18.7 | not drawn; 0.1 → 0.7 | 2.28 / 2.24 / 0.04; 0.0 → 0.0 | 0 / 0 / 0.04; 0.1 → 0.7 | 0 / 0 / 0.04; 0.1 → 0.7 | 0 / 0 / 0.04; 0.1 → 0.7 |
| 5 | Work Yard, Farm, Hunter's Lodge, Tailor (+ the Farm's flax) | 16.93 / 0.36 | 2.65 / 3.75 / 0.04; 15.7 → 31.9 | 2.65 / 3.75 / 0.04; 15.8 → 31.9 | 3.55 / 4.11 / 0.04 (+ 0.65); 18.7 → 36.3 | 2.65 / 2.61 / 0.04; 0.7 → 0.7 | 2.65 / 2.61 / 0.04; 0.0 → 0.0 | 0.38 / 0.09 / 0.04 (+ 0.28); 0.7 → 1.1 | 0.21 / 0 / 0.04 (+ 0.17); 0.7 → 0.7 | 0.33 / 0 / 0.04 (+ 0.28); 0.7 → 0.7 |
| 6 | Work Yard, Farm, Hunter's Lodge, Tailor (+ the Farm's flax) | 23.10 / 0.44 | 3.03 / 5.36 / 0.06; 31.9 → 65.4 | 3.03 / 5.36 / 0.06; 31.9 → 65.5 | 3.38 / 5.70 / 0.06 (+ 0.15); 36.3 → 72.0 | 3.03 / 2.98 / 0.06; 0.7 → 0.7 | 3.03 / 2.98 / 0.06; 0.0 → 0.0 | 0.83 / 0.73 / 0.06 (+ 0.37); 1.1 → 5.6 | 0.46 / 0 / 0.06 (+ 0.41); 0.7 → 0.7 | 0.71 / 0 / 0.06 (+ 0.66); 0.7 → 0.7 |

**The T1 opening week by week, whole producers** (D-1054): each week every producer works one standing maker, the one whose goods hold the fewest weeks of their net draw (herbs and linen first until their week is covered: no opening stock); researched makers stand from week 2; the squad's members are hands among them (its 1x part as goods). Stock from the written opening (WP); the opening holds each good's lowest point of this ledger (from a zero stock) or the level ledger above.

| Week | Lv | Producers' work by maker (WP) | vegetables | water | wood | linen | herbs | clay | stone | hides | Gold |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | Library 1, Work Yard 1, squad 1 | 2.79 | 10.81 | 12.27 | 0 | 0 | 0 | 0 | 0 | 430 |
| 2 | 1 | Library 1, Work Yard 1, squad 1 | 2.42 | 9.62 | 7.44 | 0 | 0 | 0 | 0 | 0 | 334 |
| 3 | 3 | Library 2, Work Yard 2 | 1.24 | 8.43 | 8.26 | 0 | 0 | 0 | 0 | 0 | 324 |
| 4 | 3 | Library 2, Work Yard 2, Farm 1 | 0.70 | 6.87 | 7.90 | 0 | 0 | 0 | 0 | 0 | 297 |
| 5 | 4 | Library 2.50, Farm 1.50, Work Yard 1, squad 3 | 3.19 | 4.95 | 6.16 | 0 | 0 | 0 | 0 | 0 | 302 |
| 6 | 4 | Library 2.50, Work Yard 4, Farm 3 | 3.78 | 2.71 | 6.20 | 0 | 0 | 0 | 0 | 0 | 228 |
| 7 | 4 | Library 2.50, Farm 4, Work Yard 2, Hunter's Lodge 1, squad 4 | 7.21 | 0.30 | 2.09 | 0 | 0 | 0 | 0 | 0 | 199 |
| 8 | 4 | Library 2.50, Farm 4.50, Work Yard 2.50, Hunter's Lodge 2, squad 5 | 8.75 | 0.89 | 3.01 | 0 | 0 | 0 | 0 | 0 | 246 |
| 9 | 4 | Library 2.50, Work Yard 4.50, Hunter's Lodge 2, squad 5 | 5.88 | 1.63 | 4.19 | 0 | 0 | 0 | 0 | 0 | 260 |
| 10 | 4 | Library 2.50, Work Yard 5.50, Hunter's Lodge 2.50, squad 5 | 3.12 | 2.96 | 6.24 | 0 | 0 | 0 | 0 | 0 | 264 |
| 11 | 4 | Library 2.50, Work Yard 6.50, Hunter's Lodge 2.50, squad 5 | 0.45 | 4.62 | 8.94 | 0 | 0 | 0 | 0 | 0 | 276 |
| 12 | 4 | Library 2.50, Farm 5, Work Yard 2.50, Hunter's Lodge 2.50, squad 5 | 4.09 | 4.20 | 8.29 | 0 | 0 | 0 | 0 | 0 | 302 |
| 13 | 4 | Library 2.50, Farm 5, Work Yard 2.50, Hunter's Lodge 2.50, squad 5 | 6.22 | 4.37 | 8.48 | 0 | 0 | 0 | 0 | 0 | 327 |
| 14 | 4 | Library 2.50, Farm 5, Work Yard 2.50, Hunter's Lodge 2.50, squad 5 | 8.27 | 4.49 | 8.73 | 0 | 0 | 0 | 0 | 0 | 352 |
| 15 | 5 | Library 3, Garden 2.50, Work Yard 2.50, Farm 2.50, Hunter's Lodge 2.50, squad 5 | 7.83 | 4.60 | 8.97 | 0 | 0 | 0 | 0 | 0 | 376 |
| 16 | 5 | Library 3, Garden 2.50, Work Yard 2.50, Farm 2.50, Hunter's Lodge 2.50, Tailor 1, squad 5 | 5.36 | 3.25 | 6.55 | 0 | 0 | 0 | 0 | 0 | 368 |
| 17 | 5 | Library 3, Garden 2.50, Work Yard 2.50, Farm 2.50, Hunter's Lodge 2.50, Tailor 2, squad 6 | 9.53 | 1.86 | 4.34 | 0 | 0 | 0 | 0 | 0 | 436 |
| 18 | 5 | Library 3, Garden 2.50, Work Yard 2.50, Farm 2.50, Hunter's Lodge 2.50, Tailor 2, squad 6 | 9.90 | 1.17 | 3.29 | 0 | 0 | 0 | 0 | 0 | 471 |
| 19 | 5 | Library 3, Garden 2.50, Work Yard 2.50, Farm 2.50, Hunter's Lodge 3, Tailor 2.50, squad 6 | 9.72 | 0.98 | 2.99 | 0 | 0 | 0 | 0 | 0 | 507 |
| 20 | 5 | Library 3, Garden 2.50, Work Yard 2.50, Farm 2.50, Hunter's Lodge 3, Tailor 2.50, squad 6 | 9.54 | 0.74 | 2.74 | 0 | 0 | 0 | 0 | 0 | 541 |
| 21 | 5 | Library 3, Garden 2.50, Work Yard 2.50, Farm 2.50, Hunter's Lodge 3, Tailor 2.50, squad 6 | 6.28 | 1.05 | 3.19 | 0 | 0 | 0 | 0 | 0 | 574 |
| 22 | 5 | Library 3, Garden 2.50, Work Yard 3, Farm 2.50, Hunter's Lodge 3, Tailor 2.50, squad 6 | 3.14 | 1.56 | 3.93 | 0 | 0 | 0 | 0 | 0 | 606 |
| 23 | 5 | Library 3, Garden 2.50, Work Yard 3, Farm 2.50, Hunter's Lodge 3, Tailor 2.50, squad 6 | 0.10 | 2.31 | 2.93 | 0 | 0 | 1.49 | 0 | 0 | 638 |
| 24 | 5 | Library 3, Garden 3, Work Yard 3, Farm 2.50, Hunter's Lodge 3, Tailor 2.50, squad 6 | 1.80 | 1.82 | 2.38 | 0 | 0 | 1.48 | 0 | 0 | 669 |
| 25 | 6 | Library 3.50, Work Yard 5.50, Garden 3, Farm 2.50, Hunter's Lodge 3, Tailor 3 | 1.22 | 0.78 | 1.24 | 0 | 0 | 1.47 | 0 | 0 | 640 |
| 26 | 6 | Library 3.50, Work Yard 5.50, Garden 3, Farm 4, Hunter's Lodge 3, Tailor 3 | 1.75 | 0 | 0 | 0 | 0 | 1.47 | 0 | 0 | 597 |
| 27 | 6 | Library 3.50, Garden 3, Work Yard 4, Farm 4.50, Hunter's Lodge 3, Tailor 3, squad 6 | 2.37 | 0 | 0.16 | 0 | 0 | 1.46 | 0 | 0 | 625 |
| 28 | 6 | Library 3.50, Garden 3, Work Yard 4.50, Farm 5, Hunter's Lodge 3.50, Tailor 3, squad 7 | 3.46 | 0.85 | 1.26 | 0 | 0 | 1.45 | 0 | 0 | 658 |
| 29 | 6 | Library 3.50, Garden 3, Work Yard 5, Farm 5.50, Hunter's Lodge 3.50, Tailor 3, squad 7 | 10.34 | 0 | 0 | 0 | 0 | 1.44 | 0 | 0 | 675 |
| 30 | 6 | Library 3.50, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3, squad 7 | 12.22 | 1.30 | 1.75 | 0 | 0 | 1.15 | 0 | 0 | 686 |
| 31 | 6 | Library 3.50, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3, squad 7 | 13.44 | 2.49 | 3.09 | 0 | 0 | 1.40 | 0 | 0 | 698 |
| 32 | 6 | Library 3.50, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3, squad 7 | 14.48 | 3.58 | 4.27 | 0 | 0 | 1.60 | 0 | 0 | 709 |
| 33 | 6 | Library 3.50, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3, squad 7 | 10.32 | 5.01 | 5.80 | 0 | 0 | 1.96 | 0 | 0 | 721 |
| 34 | 6 | Library 3.50, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3.50, squad 7 | 6.30 | 6.48 | 7.37 | 0 | 0 | 2.26 | 0 | 0 | 731 |
| 35 | 6 | Library 3.50, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3.50, squad 7 | 2.43 | 7.89 | 8.97 | 0 | 0 | 2.55 | 0 | 0 | 742 |
| 36 | 6 | Library 3.50, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3.50, squad 7 | 7.52 | 7.76 | 8.78 | 0 | 0 | 2.55 | 0 | 0 | 752 |
| 37 | 6 | Library 3.50, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3.50, squad 7 | 8.90 | 9.16 | 10.38 | 0 | 0 | 2.85 | 0 | 0 | 763 |
| 38 | 6 | Library 3.50, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3.50, squad 7 | 10.29 | 10.61 | 11.87 | 0 | 0 | 3.14 | 0 | 0 | 772 |
| 39 | 7 | Library 4, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3.50, squad 7 | 11.64 | 11.95 | 13.40 | 0 | 0 | 3.48 | 0 | 0 | 782 |
| 40 | 7 | Library 4, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3.50, squad 7 | 12.98 | 13.33 | 14.87 | 0 | 0 | 3.78 | 0 | 0 | 791 |
| 41 | 7 | Library 4, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 3.50, Tailor 3.50, squad 7 | 20.65 | 11.87 | 13.26 | 0 | 0 | 3.42 | 0 | 0 | 801 |
| 42 | 7 | Library 4, Garden 3, Work Yard 5.50, Farm 5.50, Hunter's Lodge 4, Tailor 3.50, squad 8 | 23.57 | 12.95 | 14.43 | 0 | 0 | 3.66 | 0 | 0 | 820 |
| 43 | 7 | Library 4, Garden 3, Work Yard 5.50, Farm 6, Hunter's Lodge 4, Tailor 3.50, squad 8 | 25.27 | 14.72 | 16.40 | 0 | 0 | 4.05 | 0 | 0 | 839 |
| 44 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 3.50, squad 8 | 27.11 | 16.63 | 18.45 | 0 | 0 | 4.49 | 0 | 0 | 857 |
| 45 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 3.50, squad 8 | 22.51 | 18.78 | 20.79 | 0 | 0 | 4.97 | 0 | 0 | 876 |
| 46 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 3.50, squad 8 | 18.08 | 20.92 | 23.16 | 0 | 0 | 5.40 | 0 | 0 | 893 |
| 47 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 3.50, squad 8 | 13.79 | 23.04 | 25.47 | 0 | 0 | 5.88 | 0 | 0 | 910 |
| 48 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 3.50, squad 8 | 21.72 | 22.37 | 24.74 | 0 | 0 | 5.71 | 0 | 0 | 927 |
| 49 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 23.73 | 24.44 | 27.02 | 0 | 0 | 6.20 | 0 | 0 | 975 |
| 50 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 25.58 | 26.34 | 29.06 | 0 | 0 | 6.58 | 0 | 0 | 991 |
| 51 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 27.69 | 28.54 | 31.48 | 0 | 0 | 7.09 | 0 | 0 | 1068 |
| 52 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 29.84 | 30.72 | 33.85 | 0 | 0 | 7.54 | 0 | 0 | 1144 |
| 53 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 38.66 | 29.80 | 32.81 | 0 | 0 | 7.50 | 0 | 0 | 1218 |
| 54 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 41.58 | 31.48 | 34.72 | 0 | 0 | 7.71 | 0 | 0 | 1290 |
| 55 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 43.54 | 33.49 | 36.91 | 0 | 0 | 8.16 | 0 | 0 | 1360 |
| 56 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 45.47 | 35.49 | 39.05 | 0 | 0 | 8.61 | 0 | 0 | 1429 |
| 57 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 40.24 | 38.03 | 41.86 | 0 | 0 | 9.16 | 0 | 0 | 1496 |
| 58 | 7 | Library 4, Garden 3, Work Yard 6, Farm 6, Hunter's Lodge 4, Tailor 4, squad 8 | 35.19 | 40.61 | 44.61 | 0 | 0 | 9.70 | 0 | 0 | 1562 |

**The paper walkthrough of T2** (D-1048, D-1049, D-1165): 15.1 weeks a level (T2's 180 purchases x 0.8 bought by the peak / 1.90 tree purchases a week (its halves' rates 1.90 / 1.90: 2 less the Unknown drops, D-1058) / 5 levels); a rung every 3 weeks brings the manpower; a merc draws its row's goods (the producers' and the squad's WP, R1; items at 1.24 WP a tier-2 option, or a lower good raised by [+]). D-1103 point 669: T2's TX weeks (to Lv 9.00, week 79.6: 40% of the tier's) buy its 72 TX purchases (57.6 bought at 65 gold), its TX.5 weeks the TX ones left, then its 108 TX.5 purchases (86.4 at 93 gold); a level splits its weeks at the boundary. Gold at the boundary: 74; at the peak: 129, with 0 of the tier's bought purchases still unbought (0 TX, 0 TX.5; 0 waiting on gold) when T3 opens. The TX.5 weeks' purchases cost 8035 gold against the 8165 they have (the boundary's 74 + their own 8091); the rate finds nothing to buy for 0 purchases (0 weeks).

| Lv | Half (its TX weeks) | From week | Weeks | Mercs → next (rungs; the limit the rungs paid give at its reach) | Squad / Morale staff / Prestige staff / producers | Purchases at the rate / bought (idle: none left in its half; backlog: waiting on gold) | Left unbought after it: TX / TX.5 | A level: need items / toggles / tier steps (its half's) | Effectiveness: target = steps + toggles + relics + gold levels | Drawn a merc-week (tier items on) | Morale / Prestige / surplus share | Morale a merc gets → next level needs | Gold start → end (its use: purchases) | Prestige held / in use |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 7 | T2 (15.1) | 49.3 | 15.1 | 10 → 12 (4; 11) | 3 / 0 / 2.4 / 4.6 | 28.8 / 27.1 (idle 0; backlog 1.7) | 30.5 / 86.4 | 0 / 9.0 / 1.5 | 18% = 12% + 5% + 1% + 0% | 4.84 (2.4) | 74% / 24% / 0% | 48.4 → 26 | 48 → 0 | 165 / 155 |
| 8 | T2 (15.1) | 64.5 | 15.1 | 12 → 14 (5; 13) | 3 / 0 / 2.8 / 6.2 | 28.8 / 30.5 (idle 0; backlog 0) | 0.1 / 86.4 | 0 / 9.0 / 1.5 | 26% = 14% + 10% + 2% + 0% | 4.19 (1.9) | 74% / 24% / 0% | 41.9 → 35 | 0 → 73 | 230 / 230 |
| 9 | T2.5 (0.0) | 79.6 | 15.1 | 14 → 16 (5; 15) | 3 / 0 / 3.2 / 7.8 | 28.8 / 25.7 (idle 0; backlog 3.2) | 0 / 60.8 | 10.7 / 5.0 / 15.6 | 34% = 16% + 15% + 3% + 0% | 4.94 (2.5) | 74% / 25% / 0% | 49.4 → 44 | 73 → 0 | 310 / 304 |
| 10 | T2.5 (0) | 94.7 | 15.1 | 16 → 18 (5; 17) | 3 / 1 / 3.6 / 8.4 | 28.8 / 28.9 (idle 0; backlog 3.0) | 0 / 31.9 | 10.7 / 5.0 / 15.7 | 42% = 18% + 20% + 4% + 0% | 5.25 (2.7) | 73% / 25% / 0% | 56.7 → 53 | 0 → 0 | 407 / 387 |
| 11 | T2.5 (0) | 109.9 | 15.1 | 18 → 19 (5; 19) | 3 / 2 / 4 / 9 | 28.8 / 31.9 (idle 0; backlog 0) | 0 / 0 | 10.7 / 5.0 / 15.7 | 50% = 20% + 25% + 5% + 0% | 5.59 (3.0) | 73% / 26% / 0% | 64.3 → 62 | 0 → 129 | 550 / 478 |

**The paper walkthrough of T3** (D-1048, D-1049, D-1165): 26.6 weeks a level (T3's 212 purchases x 0.8 bought by the peak / 1.27 tree purchases a week (its halves' rates 1.28 / 1.27: 1.5 less the Unknown drops, D-1058) / 5 levels); a rung every 3 weeks brings the manpower; a merc draws its row's goods (the producers' and the squad's WP, R1; items at 2.66 WP a tier-3 option, or a lower good raised by [+]). D-1103 point 669: T3's TX weeks (to Lv 13.64, week 168.8: 33% of the tier's) buy its 70 TX purchases (56 bought at 235 gold), its TX.5 weeks the TX ones left, then its 142 TX.5 purchases (113.6 at 317 gold); a level splits its weeks at the boundary. Gold at the boundary: 263; at the peak: 406, with 0 of the tier's bought purchases still unbought (0 TX, 0 TX.5; 0 waiting on gold) when T4 opens. The TX.5 weeks' purchases cost 36011 gold against the 36417 they have (the boundary's 263 + their own 36154); the rate finds nothing to buy for 0 purchases (0 weeks).

| Lv | Half (its TX weeks) | From week | Weeks | Mercs → next (rungs; the limit the rungs paid give at its reach) | Squad / Morale staff / Prestige staff / producers | Purchases at the rate / bought (idle: none left in its half; backlog: waiting on gold) | Left unbought after it: TX / TX.5 | A level: need items / toggles / tier steps (its half's) | Effectiveness: target = steps + toggles + relics + gold levels | Drawn a merc-week (tier items on) | Morale / Prestige / surplus share | Morale a merc gets → next level needs | Gold start → end (its use: purchases) | Prestige held / in use |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 12 | T3 (26.6) | 125.0 | 26.6 | 19 → 21 (9; 20) | 3 / 2 / 4.4 / 9.6 | 34.1 / 33.1 (idle 0; backlog 1.0) | 22.9 / 113.6 | 0 / 11.6 / 1.2 | 64% = 22% + 34% + 8% + 0% | 6.47 (0.3) | 71% / 28% / 0% | 73.6 → 72 | 129 → 0 | 722 / 722 |
| 13 | T3 (17.1) | 151.7 | 26.6 | 21 → 23 (9; 22) | 3 / 2 / 4.8 / 11.2 | 34.0 / 33.6 (idle 0; backlog 1.4) | 0 / 102.8 | 4.5 / 9.0 / 5.9 | 78% = 24% + 43% + 11% + 0% | 7.64 (0.8) | 70% / 28% / 0% | 85.4 → 83 | 0 → 0 | 926 / 926 |
| 14 | T3.5 (0) | 178.3 | 26.6 | 23 → 25 (9; 24) | 3 / 3 / 5.2 / 11.8 | 33.8 / 30.4 (idle 0; backlog 4.8) | 0 / 72.5 | 12.5 / 4.5 / 14.3 | 92% = 26% + 52% + 14% + 0% | 8.27 (1.0) | 69% / 29% / 0% | 96.4 → 94 | 0 → 0 | 1165 / 1165 |
| 15 | T3.5 (0) | 204.9 | 26.6 | 25 → 27 (9; 26) | 3 / 4 / 5.6 / 12.4 | 33.8 / 34.6 (idle 0; backlog 4.1) | 0 / 37.9 | 12.5 / 4.5 / 14.3 | 106% = 28% + 61% + 17% + 0% | 8.94 (1.3) | 69% / 30% / 0% | 107.9 → 106 | 0 → 0 | 1442 / 1442 |
| 16 | T3.5 (0) | 231.6 | 26.6 | 27 → 28 (9; 28) | 3 / 5 / 6 / 13 | 33.8 / 37.9 (idle 0; backlog 0) | 0 / 0 | 12.5 / 4.5 / 14.3 | 120% = 30% + 70% + 20% + 0% | 9.62 (1.5) | 68% / 30% / 0% | 119.8 → 118 | 0 → 406 | 1911 / 1810 |

**The paper walkthrough of T4** (D-1048, D-1049, D-1165): 41.6 weeks a level (T4's 160 purchases x 0.8 bought by the peak / 0.77 tree purchases a week (its halves' rates 0.77 / 0.77: 1 less the Unknown drops, D-1058) / 4 levels; Lv 20 twice (the grind), Lv 21 the cap); a rung every 3 weeks brings the manpower; a merc draws its row's goods (the producers' and the squad's WP, R1; items at 5.51 WP a tier-4 option, or a lower good raised by [+]). D-1103 point 669: T4's TX weeks (to Lv 18.95, week 339.2: 39% of the tier's) buy its 62 TX purchases (49.6 bought at 1345 gold), its TX.5 weeks the TX ones left, then its 98 TX.5 purchases (78.4 at 1863 gold); a level splits its weeks at the boundary. Gold at the boundary: 17288; at the peak: 51500, with 0 of the tier's bought purchases still unbought (0 TX, 0 TX.5; 0 waiting on gold) at the cap. The TX.5 weeks' purchases cost 146059 gold against the 197559 they have (the boundary's 17288 + their own 180271); the rate finds nothing to buy for 32 purchases (41.6 weeks).

| Lv | Half (its TX weeks) | From week | Weeks | Mercs → next (rungs; the limit the rungs paid give at its reach) | Squad / Morale staff / Prestige staff / producers | Purchases at the rate / bought (idle: none left in its half; backlog: waiting on gold) | Left unbought after it: TX / TX.5 | A level: need items / toggles / tier steps (its half's) | Effectiveness: target = steps + toggles + relics + gold levels | Drawn a merc-week (tier items on) | Morale / Prestige / surplus share | Morale a merc gets → next level needs | Gold start → end (its use: purchases) | Prestige held / in use |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 17 | T4 (41.6) | 258.2 | 41.6 | 28 → 29 (13; 30) | 3 / 5 / 6.6 / 13.4 | 31.9 / 29.4 (idle 0; backlog 2.4) | 20.2 / 78.4 | 0 / 9.8 / 0 | 146% = 30% + 83% + 25% + 8% | 11.05 (0.3) | 66% / 33% / 0% | 136.7 → 135 | 406 → 0 | 2467 / 2339 |
| 18 | T4 (39.4) | 299.8 | 41.6 | 29 → 30 (14; 31) | 3 / 5 / 7.2 / 13.8 | 31.9 / 21.9 (idle 12.4; backlog 0) | 0 / 76.7 | 0.7 / 9.5 / 0 | 172% = 30% + 96% + 30% + 16% | 12.53 (0.5) | 64% / 35% / 0% | 154.2 → 153 | 0 → 16592 | 3118 / 2732 |
| 19 | T4.5 (0) | 341.5 | 41.6 | 30 → 32 (14; 33) | 3 / 5 / 7.8 / 14.2 | 32.1 / 32.1 (idle 0; backlog 0) | 0 / 44.6 | 13.8 / 4.9 / 0 | 198% = 30% + 109% + 35% + 24% | 14.06 (0.8) | 62% / 37% / 0% | 172.1 → 171 | 16592 → 10898 | 3868 / 3302 |
| 20 | T4.5 (0) | 383.1 | 83.2 | 32 → 34 (28; 34) | 3 / 6 / 8.4 / 14.6 | 64.2 / 44.6 (idle 19.6; backlog 0) | 0 / 0 | 27.5 / 9.8 / 0 | 224% = 30% + 122% + 40% + 32% | 15.14 (1.0) | 60% / 38% / 0% | 191.2 → 190 | 10898 → 51500 | 4726 / 4095 |
| 21 | T4.5 (0) | 466.3 | 0 | 34 → 34 (0; 36) | 3 / 7 / 9 / 15 | 0 / 0 (idle 0; backlog 0) | 0 / 0 | 0 / 0 / 0 | 250% = 30% + 135% + 45% + 40% | 16.23 (1.2) | 60% / 39% / 0% | 211.0 → cap | 51500 → 51500 | 4726 / 4095 |

**The old numbers reproduce the stall:** every tier-1 item drew the peak's 1.2 WP from Lv 1 (a ration 0.025 on top) and Lv 2 asked 10 Morale. The game's Lv 1 is 3 mercs with one producer (a quester and a Scribe), so the company drew 3.6 WP of vegetables a week against 1 made: the 15 vegetables lasted 5.8 weeks, a home worker needed 4.9 weeks of XP, and once the stock was out the Mess Hall gave 3.3 Morale against 10: nobody past Lv 1-2 (seeds 3 and 7, weeks 5-6).
<!-- balance:opening:end -->

### The opening simulation

T1 written week by week as a sensible player plays it, every step read from the engine's rules (D-1144, D-1103 point 612: "you should have a "simulation" of what the first few weeks look like"; `tools/balance/opening.mjs`; R118). It sets the written opening (R24-R26) and checks the thresholds (R34) and the grace pool (R119). The squad's week is the table's (R1): its 1x part as goods, its surplus as gold.

<!-- balance:simulation:start -->
|  | The simulation | The table |
|---|---|---|
| Starters | 3: F the founder (a 4★ battle skill, Leadership 2★), A (Lore 2★, the Librarian), B (Cooking 1½★ and a 2★ battle skill: the 2nd fighter, 75% of starts); Nature and Athletics 1★ each | 3 (Lv 1-2 rows 3 / 3) |
| Specific skills from recruits | a recruit holds a given specific skill at 16% (P.roster's slots over the 17 work skills): the 4th recruit brings Survival (the Hunter's Lodge, Medicine), the 5th Tailoring (the Tailor, Clothing), on expectation | every producer works at the row's merc WP (R22) |
| Week each level is reached (the leading merc) | Lv 2 2, Lv 3 2, Lv 4 4, Lv 5 14, Lv 6 24, Lv 7 38 | Lv 2 1, Lv 3 3, Lv 4 7, Lv 5 21.1, Lv 6 35.2, Lv 7 49.3 |
| T2 opens (a merc at Lv 7) | week 38 | week 49.3 |
| The opening it needs (each good's lowest point over T1 on every biome, from the written opening never under 0) | 10.63 vegetables, 31.67 water, 32.39 wood, 0 herbs, 0 linen, 0 clay, 0 stone, 0 hides; 445 gold | R24-R26: the written opening |
| Grace weeks spent (P.prestige.grace, D-1103 point 612) | 0 | held never under in use on the table (R40) |
| T1 weeks with no progress (R118: no purchase, no skill level; D-1103 point 652) | week 17 of 38 | every week (the designer's goal) |
| The largest stock over T1, in weeks of use (a good: its week's draw and the purchases' goods; gold: T1's mean spend a week) | vegetables 3.8 (week 32), water 9.5 (week 1), wood 7.3 (week 3), linen 0 (week 25), clay 3.8 (week 38), gold 15.1 (week 38); mean spend 51 gold a week | shown, not checked: no rule sizes "too much" yet (section 6 point 35) |
| The reward check (R101: booked as passed on the table) | passed at 35% at a card of Lv 4 (3 easy cards, the squad's battle skill on 1 in 9 locations' gold curios): the quest's gold over its 1x part 33 gold against 54 passed; over T1 the plan ends at 198 gold at the odds, 991 passed (the written opening books it passed) | section 6 point 7 |

| Week | Lv | The player does | Squad (card Lv) | Mercs: Lv / Job skill Lv @ Job | Morale a merc → the next level asks | Prestige held / in use (grace) | Mercs / limit (rooms) | Gold | Stock (units): vegetables / water / wood / herbs / linen / clay |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | build Library | F (Lv 1) | F 1/1 @ quest, A 1/1 @ Library, B 1/1 @ Work Yard | -1.9 → 0 | 10 / 0 (3) | 3 / 5 (3) | 430 | 7.4 / 28.5 / 32.4 / 0 / 0 / 0 |
| 2 | 1 | research Mess Hall; build Mess Hall; research Farm; build Farm; research Tavern; build Tavern; Work Yard water yield; research Bathhouse; build Bathhouse; research Inn; build Inn | F (Lv 1) | F 3/3 @ quest, A 3/3 @ Library, B 3/3 @ Work Yard | 9.5 → 0 | 11 / 6 (3) | 3 / 5 (3) | 334 | 6.4 / 25.4 / 19.6 / 0 / 0 / 0 |
| 3 | 3 | Inn week: F recruits, no quest | none (Inn week) | F 3/2 @ Inn, A 3/3 @ Library, B 3/3 @ Work Yard | 9.5 → 6 | 21 / 6 (3) | 3 / 5 (3) | 324 | 3.3 / 22.2 / 21.8 / 0 / 0 / 0 |
| 4 | 3 | room 4; hire R1 → Farm; Inn week: F recruits, no quest | none (Inn week) | F 3/3 @ Inn, A 4/4 @ Library, B 4/4 @ Work Yard, R1 2/2 @ Farm | 9.5 → 6 | 21 / 6 (3) | 4 / 5 (4) | 297 | 1.8 / 18.1 / 20.8 / 0 / 0 / 0 |
| 5 | 4 | room 5; hire R2 → Work Yard; rung 0 (◆24): a recruit | F + B (Lv 2) | F 3/3 @ quest, A 4/4 @ Library, B 4/2 @ quest, R1 3/3 @ Farm, R2 2/2 @ Work Yard | 9.5 → 9 | 26 / 6 (3) | 5 / 7 (5) | 302 | 8.4 / 13.0 / 16.3 / 0 / 0 / 0 |
| 6 | 4 | room 6; hire R3 → Farm; Work Yard clay yield; Inn week: F recruits, no quest; tile 3 at Work Yard; tile 4 at Work Yard; tile 3 at Farm | none (Inn week) | F 4/4 @ Inn, A 4/4 @ Library, B 4/4 @ Work Yard, R1 4/4 @ Farm, R2 3/3 @ Work Yard, R3 2/2 @ Farm | 9.5 → 9 | 26 / 7 (3) | 6 / 7 (6) | 228 | 10.0 / 7.1 / 16.4 / 0 / 0 / 0 |
| 7 | 4 | room 7; hire R4 (Survival) → Hunter's Lodge; research Contracts Office; build Contracts Office; research Hunter's Lodge; build Hunter's Lodge; research Infirmary; build Infirmary; tile 4 at Farm | F + B (Lv 3) | F 4/4 @ quest, A 4/4 @ Library, B 4/3 @ quest, R1 4/4 @ Farm, R2 4/4 @ Work Yard, R3 3/3 @ Farm, R4 3/3 @ Hunter's Lodge | 13.3 → 9 | 26 / 10 (3) | 7 / 7 (7) | 199 | 19.0 / 0.8 / 5.5 / 0 / 0 / 0 |
| 8 | 4 | tile 5 at Farm | F + B (Lv 4) | F 4/4 @ quest, A 4/4 @ Library, B 4/4 @ quest, R1 4/4 @ Farm, R2 4/4 @ Work Yard, R3 4/4 @ Farm, R4 3/3 @ Hunter's Lodge | 13.3 → 9 | 26 / 10 (3) | 7 / 7 (7) | 246 | 23.1 / 2.4 / 7.9 / 0 / 0 / 0 |
| 9 (winter) | 4 | research Garden; build Garden; research Market; build Market; tile 5 at Work Yard | F + B (Lv 4) | F 4/4 @ quest, A 4/4 @ Library, B 4/4 @ quest, R1 4/2 @ Work Yard, R2 4/4 @ Work Yard, R3 4/2 @ Work Yard, R4 4/4 @ Hunter's Lodge | 13.3 → 9 | 27 / 12 (3) | 7 / 7 (7) | 260 | 15.5 / 4.3 / 11.0 / 0 / 0 / 0 |
| 10 (winter) | 4 | 2 other T1 purchases (2 T1, 0 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall); tile 6 at Work Yard; tile 3 at Hunter's Lodge | F + B (Lv 4) | F 4/4 @ quest, A 4/4 @ Library, B 4/4 @ quest, R1 4/3 @ Work Yard, R2 4/4 @ Work Yard, R3 4/3 @ Work Yard, R4 4/4 @ Hunter's Lodge | 13.3 → 9 | 27 / 14 (3) | 7 / 7 (7) | 264 | 8.2 / 7.8 / 16.5 / 0 / 0 / 0 |
| 11 (winter) | 4 | 2 other T1 purchases (2 T1, 0 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall); tile 7 at Work Yard | F + B (Lv 4) | F 4/4 @ quest, A 4/4 @ Library, B 4/4 @ quest, R1 4/4 @ Work Yard, R2 4/4 @ Work Yard, R3 4/4 @ Work Yard, R4 4/4 @ Hunter's Lodge | 13.3 → 9 | 28 / 16 (3) | 7 / 7 (7) | 276 | 1.2 / 12.2 / 23.6 / 0 / 0 / 0 |
| 12 | 4 | 2 other T1 purchases (2 T1, 0 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 4) | F 4/4 @ quest, A 4/4 @ Library, B 4/4 @ quest, R1 4/4 @ Farm, R2 4/4 @ Work Yard, R3 4/4 @ Farm, R4 4/4 @ Hunter's Lodge | 13.3 → 9 | 28 / 18 (3) | 7 / 7 (7) | 302 | 10.8 / 11.1 / 21.9 / 0 / 0 / 0 |
| 13 | 4 | 2 other T1 purchases (2 T1, 0 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 4) | F 4/4 @ quest, A 4/4 @ Library, B 4/4 @ quest, R1 4/4 @ Farm, R2 4/4 @ Work Yard, R3 4/4 @ Farm, R4 4/4 @ Hunter's Lodge | 13.3 → 9 | 28 / 20 (3) | 7 / 7 (7) | 327 | 16.4 / 11.5 / 22.4 / 0 / 0 / 0 |
| 14 | 4 | 2 other T1 purchases (2 T1, 0 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 4) | F 4/4 @ quest, A 5/5 @ Library, B 4/4 @ quest, R1 4/4 @ Farm, R2 4/4 @ Work Yard, R3 4/4 @ Farm, R4 4/4 @ Hunter's Lodge | 13.3 → 9 | 29 / 22 (3) | 7 / 7 (7) | 352 | 21.8 / 11.8 / 23.0 / 0 / 0 / 0 |
| 15 | 5 | 2 other T1 purchases (2 T1, 0 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall); R1 → Garden (Prestige); rung 1 (◆34): limit +3; rung 2 (◆40); rung 3 (◆43); rung 4 (◆47); rung 5 (◆50); rung 6 (◆54); rung 7 (◆58); rung 8 (◆62): a recruit; rung 9 (◆66); rung 10 (◆70) | F + B (Lv 4) | F 4/4 @ quest, A 5/5 @ Library, B 4/4 @ quest, R1 4/4 @ Garden, R2 4/4 @ Work Yard, R3 4/4 @ Farm, R4 4/4 @ Hunter's Lodge | 13.3 → 13 | 71 / 24 (3) | 7 / 10 (7) | 376 | 20.7 / 12.1 / 23.7 / 0 / 0 / 0 |
| 16 | 5 | room 8; hire R5 (Tailoring) → Tailor; research Tailor; build Tailor; Farm flax yield; research Laundry; build Laundry | F + B (Lv 4) | F 5/5 @ quest, A 5/5 @ Library, B 5/5 @ quest, R1 4/4 @ Garden, R2 4/4 @ Work Yard, R3 4/4 @ Farm, R4 4/4 @ Hunter's Lodge, R5 3/3 @ Tailor | 19.0 → 13 | 72 / 27 (3) | 8 / 10 (8) | 368 | 14.1 / 8.6 / 17.3 / 0 / 0 / 0 |
| 17 | 5 | - | F + B (Lv 5) | F 5/5 @ quest, A 5/5 @ Library, B 5/5 @ quest, R1 4/4 @ Garden, R2 4/4 @ Work Yard, R3 4/4 @ Farm, R4 4/4 @ Hunter's Lodge, R5 3/3 @ Tailor | 19.0 → 13 | 74 / 27 (3) | 8 / 10 (8) | 436 | 25.1 / 4.9 / 11.4 / 0 / 0 / 0 |
| 18 | 5 | 2 other T1 purchases (2 T1, 0 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 5) | F 5/5 @ quest, A 5/5 @ Library, B 5/5 @ quest, R1 4/4 @ Garden, R2 4/4 @ Work Yard, R3 4/4 @ Farm, R4 5/5 @ Hunter's Lodge, R5 4/4 @ Tailor | 19.0 → 13 | 74 / 29 (3) | 8 / 10 (8) | 471 | 26.1 / 3.1 / 8.7 / 0 / 0 / 0 |
| 19 | 5 | 2 other T1 purchases (2 T1, 0 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 5) | F 5/5 @ quest, A 5/5 @ Library, B 5/5 @ quest, R1 4/4 @ Garden, R2 4/4 @ Work Yard, R3 4/4 @ Farm, R4 5/5 @ Hunter's Lodge, R5 4/4 @ Tailor | 19.0 → 13 | 75 / 31 (3) | 8 / 10 (8) | 507 | 25.6 / 2.6 / 7.9 / 0 / 0 / 0 |
| 20 | 5 | 2 other T1 purchases (2 T1, 0 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 5) | F 5/5 @ quest, A 5/5 @ Library, B 5/5 @ quest, R1 4/4 @ Garden, R2 4/4 @ Work Yard, R3 4/4 @ Farm, R4 5/5 @ Hunter's Lodge, R5 4/4 @ Tailor | 19.0 → 13 | 75 / 33 (3) | 8 / 10 (8) | 541 | 25.2 / 2.0 / 7.2 / 0 / 0 / 0 |
| 21 (winter) | 5 | 2 other T1 purchases (2 T1, 0 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall); rung 11 (◆76) | F + B (Lv 5) | F 5/5 @ quest, A 5/5 @ Library, B 5/5 @ quest, R1 4/4 @ Garden, R2 5/5 @ Work Yard, R3 4/4 @ Farm, R4 5/5 @ Hunter's Lodge, R5 4/4 @ Tailor | 19.0 → 13 | 76 / 35 (3) | 8 / 10 (8) | 574 | 16.6 / 2.8 / 8.4 / 0 / 0 / 0 |
| 22 (winter) | 5 | 2 other T1 purchases (2 T1, 0 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 5) | F 5/5 @ quest, A 5/5 @ Library, B 5/5 @ quest, R1 4/4 @ Garden, R2 5/5 @ Work Yard, R3 4/4 @ Farm, R4 5/5 @ Hunter's Lodge, R5 4/4 @ Tailor | 19.0 → 13 | 76 / 37 (3) | 8 / 10 (8) | 606 | 8.3 / 4.1 / 10.4 / 0 / 0 / 0 |
| 23 (winter) | 5 | 2 other T1 purchases (2 T1, 0 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 5) | F 5/5 @ quest, A 5/5 @ Library, B 5/5 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 4/4 @ Farm, R4 5/5 @ Hunter's Lodge, R5 4/4 @ Tailor | 19.0 → 13 | 77 / 39 (3) | 8 / 10 (8) | 638 | 0.3 / 6.1 / 7.7 / 0 / 0 / 3.9 |
| 24 | 5 | 2 other T1 purchases (2 T1, 0 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 5) | F 5/5 @ quest, A 6/6 @ Library, B 5/5 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 4/4 @ Farm, R4 5/5 @ Hunter's Lodge, R5 5/5 @ Tailor | 19.0 → 13 | 83 / 41 (3) | 8 / 10 (8) | 669 | 4.8 / 4.8 / 6.3 / 0 / 0 / 3.9 |
| 25 | 6 | 2 other T1 purchases (2 T1, 0 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall); Inn week: F recruits, no quest; rung 12 (◆84) | none (Inn week) | F 5/4 @ Inn, A 6/6 @ Library, B 5/4 @ Work Yard, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 5/5 @ Hunter's Lodge, R5 5/5 @ Tailor | 19.0 → 17 | 85 / 43 (3) | 8 / 10 (8) | 640 | 3.2 / 2.1 / 3.3 / 0 / 0 / 3.9 |
| 26 | 6 | room 9; hire R6 → Farm; 1 other T1 purchase (1 T1, 0 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall); Inn week: F recruits, no quest | none (Inn week) | F 5/4 @ Inn, A 6/6 @ Library, B 5/4 @ Work Yard, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 5/5 @ Hunter's Lodge, R5 5/5 @ Tailor, R6 2/2 @ Farm | 19.0 → 17 | 87 / 44 (3) | 9 / 10 (9) | 597 | 4.6 / 0 / 0 / 0 / 0 / 3.9 |
| 27 | 6 | room 10; hire R7 → Work Yard; 1 other T1 purchase (1 T1, 0 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 5) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 5/5 @ Tailor, R6 3/3 @ Farm, R7 2/2 @ Work Yard | 19.0 → 17 | 91 / 45 (3) | 10 / 10 (10) | 625 | 6.3 / 0 / 0.4 / 0 / 0 / 3.8 |
| 28 | 6 | 2 other T1 purchases (2 T1, 0 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall); tile 4 at Hunter's Lodge; rung 13 (◆93) | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 5/5 @ Tailor, R6 4/4 @ Farm, R7 3/3 @ Work Yard | 19.0 → 17 | 93 / 47 (3) | 10 / 10 (10) | 658 | 9.1 / 2.2 / 3.3 / 0 / 0 / 3.8 |
| 29 | 6 | 2 other T1 purchases (2 T1, 0 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall); tile 6 at Farm | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 5/5 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 94 / 49 (3) | 10 / 10 (10) | 675 | 27.3 / 0 / 0 / 0 / 0 / 3.8 |
| 30 | 6 | 2 other T1 purchases (0 T1, 2 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 5/5 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 95 / 51 (3) | 10 / 10 (10) | 686 | 32.2 / 3.4 / 4.6 / 0 / 0 / 3.0 |
| 31 | 6 | 2 other T1 purchases (0 T1, 2 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 5/5 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 95 / 53 (3) | 10 / 10 (10) | 698 | 35.4 / 6.6 / 8.1 / 0 / 0 / 3.7 |
| 32 | 6 | 2 other T1 purchases (0 T1, 2 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 5/5 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 95 / 55 (3) | 10 / 10 (10) | 709 | 38.2 / 9.4 / 11.3 / 0 / 0 / 4.2 |
| 33 (winter) | 6 | 2 other T1 purchases (0 T1, 2 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 6/6 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 95 / 57 (3) | 10 / 10 (10) | 721 | 27.2 / 13.2 / 15.3 / 0 / 0 / 5.2 |
| 34 (winter) | 6 | 2 other T1 purchases (0 T1, 2 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 6/6 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 96 / 59 (3) | 10 / 10 (10) | 731 | 16.6 / 17.1 / 19.4 / 0 / 0 / 5.9 |
| 35 (winter) | 6 | 2 other T1 purchases (0 T1, 2 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 6/6 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 96 / 61 (3) | 10 / 10 (10) | 742 | 6.4 / 20.8 / 23.7 / 0 / 0 / 6.7 |
| 36 | 6 | 2 other T1 purchases (0 T1, 2 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 6/6 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 97 / 63 (3) | 10 / 10 (10) | 752 | 19.8 / 20.5 / 23.2 / 0 / 0 / 6.7 |
| 37 | 6 | 2 other T1 purchases (0 T1, 2 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 6) | F 6/6 @ quest, A 6/6 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 6/6 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 97 / 65 (3) | 10 / 10 (10) | 763 | 23.5 / 24.2 / 27.4 / 0 / 0 / 7.5 |
| 38 | 6 | 2 other T1 purchases (0 T1, 2 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 6) | F 6/6 @ quest, A 7/7 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 6/6 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 17 | 97 / 67 (3) | 10 / 10 (10) | 772 | 27.1 / 28.0 / 31.3 / 0 / 0 / 8.3 |
| 39 | 7 | 2 other T1 purchases (0 T1, 2 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall); rung 14 (◆101) | F + B (Lv 6) | F 6/6 @ quest, A 7/7 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 6/6 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 26 | 103 / 69 (3) | 10 / 10 (10) | 782 | 30.7 / 31.5 / 35.3 / 0 / 0 / 9.2 |
| 40 | 7 | 2 other T1 purchases (0 T1, 2 T1.5: 86% of the T1.5 ones tier steps; stone and hides from the stall) | F + B (Lv 6) | F 6/6 @ quest, A 7/7 @ Library, B 6/6 @ quest, R1 5/5 @ Garden, R2 5/5 @ Work Yard, R3 5/5 @ Farm, R4 6/6 @ Hunter's Lodge, R5 6/6 @ Tailor, R6 4/4 @ Farm, R7 4/4 @ Work Yard | 19.0 → 26 | 103 / 71 (3) | 10 / 10 (10) | 791 | 34.2 / 35.1 / 39.2 / 0 / 0 / 10.0 |
<!-- balance:simulation:end -->

### Winter and the base's biome

The T1 weekly ledger through the first two winters on the Plains run (R104), then each good's lowest point by the base's biome, from no stock (R105). D-1128: the other generated blocks on this page were last written before tonight's systems (the paper's drift is parked for the designer's quest-difficulty playthrough); these two are today's.

<!-- balance:winter:start -->
| Week (the forecast from week 5; winter 9-11, 21-23) | Vegetables | Water | Wood | Clay | Stone | Hides |
|---|---|---|---|---|---|---|
| 4 | 0.70 | 6.87 | 7.90 | 0 | 0 | 0 |
| 8 | 8.75 | 0.89 | 3.01 | 0 | 0 | 0 |
| 9 (winter) | 5.88 | 1.63 | 4.19 | 0 | 0 | 0 |
| 10 (winter) | 3.12 | 2.96 | 6.24 | 0 | 0 | 0 |
| 11 (winter) | 0.45 | 4.62 | 8.94 | 0 | 0 | 0 |
| 12 | 4.09 | 4.20 | 8.29 | 0 | 0 | 0 |
| 20 | 9.54 | 0.74 | 2.74 | 0 | 0 | 0 |
| 21 (winter) | 6.28 | 1.05 | 3.19 | 0 | 0 | 0 |
| 22 (winter) | 3.14 | 1.56 | 3.93 | 0 | 0 | 0 |
| 23 (winter) | 0.10 | 2.31 | 2.93 | 1.49 | 0 | 0 |
| 24 | 1.80 | 1.82 | 2.38 | 1.48 | 0 | 0 |

| The base's biome (its gatherers) | Vegetables: lowest point (WP) | Water: lowest point (WP) | Wood: lowest point (WP) | Clay: lowest point (WP) | Stone: lowest point (WP) | Hides: lowest point (WP) |
|---|---|---|---|---|---|---|
| Plains | 0 | 0 | 0 | 0 | 0 | 0 |
| Forest (Hunter's Lodge +, Mine -) | 0 | 0 | 0 | 0 | 0 | 0 |
| Jungle (Farm +, Pasture -) | 0 | 0 | 0 | 0 | 0 | 0 |
| Riverlands (Farm +, Hunter's Lodge -) | 0 | 0 | 0 | 0 | 0 | 0 |
| Savanna (Hunter's Lodge +, Work Yard -) | 0 | 0 | 0 | 0 | 0 | 0 |
| Hills (Pasture +, Farm -) | 0 | 0 | 0 | 0 | 0 | 0 |
| Mountains (Mine +, Pasture -) | 0 | 0 | 0 | 0 | 0 | 0 |
| Waterside (Work Yard +, Hunter's Lodge -) | 0 | 0 | 0 | 0 | 0 | 0 |
| Marsh (Work Yard +, Farm -) | 0 | 0 | 0 | 0 | 0 | 0 |
| Taiga (Hunter's Lodge +, Farm -) | 0 | 0 | 0 | 0 | 0 | 0 |
| Tundra (Pasture +, Farm -) | 0 | 0 | 0 | 0 | 0 | 0 |
| Desert (Work Yard +, Farm -) | 0 | 0 | 0 | 0 | 0 | 0 |
| Volcanic (Mine +, Farm -) | 0 | 0 | 0 | 0 | 0 | 0 |

The opening holds each good's highest of these, rounded up, and the run from it never dips (the fixed point): 10.63 vegetables, 31.67 water, 32.39 wood, 0 clay, 0 stone, 0 hides.
<!-- balance:winter:end -->

### Morale and Terror

The options and item sizes by tier (R30, R31-R33), the Morale and Terror to reach each level (R34), a thrall's upkeep, Defiance and the peg (R37-R39).

<!-- balance:morale:start -->
| Tier | Peak Lv | Goods a merc needs at the peak (WP a week) | The tier's full Morale goods (WP a merc week) | Options (goods items to the tier + its rooms) | **One option's draw (WP a merc week)** | Its Morale (shown) | Thralls: dread goods at the peak (T less the staff service) | Dread options (to the tier) | **A dread item's draw at the tier** (the mercs' formula, D-1069) | Its Terror | Against a merc's per-option draw |
|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | 6 | 1.90 | 2.65 | 7 + 0 | 0.379 | 3.8 | 1.50 | 6 | 0.202 | 2.0 | 0.75x |
| T2 | 11 | 5.59 | 27.44 | 27 + 0 | 1.239 | 12.4 | 4.14 | 18 | 0.661 | 6.6 | 3.19x |
| T3 | 16 | 9.62 | 86.74 | 47 + 0 | 2.664 | 26.6 | 6.85 | 30 | 1.420 | 14.2 | 6.93x |
| T4 | 21 | 16.23 | 235.45 | 67 + 0 | 5.513 | 55.1 | 11.25 | 42 | 2.938 | 29.4 | 12.13x |

**Target completeness, a guideline** (R36, D-1100 point 20: "a ROUGH GUIDELINE"): the share of a tier's full Morale set a merc has on at the tier's peak on the walkthrough (its Morale goods a merc there over the tier's options at their size): T1 71%, T2 20%, T3 11%, T4 7%. Not an input and not an indicator.

| Level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Morale to reach it | 0 | 0 | 3 | 6 | 9 | 13 | 17 | 26 | 35 | 44 | 53 | 62 | 72 | 83 | 94 | 106 | 118 | 135 | 153 | 171 | 190 |
| Terror to reach it (a thrall: ¾ of a merc's Morale goods, staff service and wage, D-1060, D-1064) | 0 | 2 | 4 | 6 | 8 | 11 | 14 | 21 | 28 | 35 | 42 | 49 | 56 | 65 | 74 | 83 | 92 | 104 | 117 | 131 | 146 |
| A thrall's upkeep T: its staff service + its dread goods (WP, D-1067) | 0.85: 0 + 0.85 | 0.93: 0 + 0.93 | 1.21: 0 + 1.21 | 1.21: 0 + 1.21 | 1.50: 0 + 1.50 | 1.50: 0 + 1.50 | 2.70: 0 + 2.70 | 3.29: 0 + 3.29 | 3.85: 0 + 3.85 | 4.40: 0.42 + 3.98 | 4.97: 0.83 + 4.14 | 5.67: 0.89 + 4.78 | 6.55: 0.90 + 5.65 | 7.46: 1.37 + 6.09 | 8.32: 1.86 + 6.46 | 9.21: 2.36 + 6.85 | 10.48: 2.62 + 7.86 | 11.79: 2.88 + 8.90 | 13.13: 3.15 + 9.98 | 14.64: 3.98 + 10.66 | 16.12: 4.87 + 11.25 |
| Its Defiance (the row's Merc WP, D-1063) | 1 | 1.50 | 2.05 | 2.63 | 3.22 | 3.85 | 4.72 | 5.67 | 6.70 | 7.81 | 9 | 10.66 | 12.46 | 14.40 | 16.48 | 18.70 | 22.14 | 25.84 | 29.80 | 34.02 | 38.50 |
| Thralls a master handles, the Chamber's toggles off / on (its row's E holds their net) | 4 / 4 | 4 / 4 | 4 / 4 | 4 / 4 | 4 / 4 | 4 / 4 | 3.83 / 4 | 3.68 / 4 | 3.55 / 4 | 3.44 / 4 | 3.33 / 4 | 3.17 / 4 | 3.03 / 4 | 2.92 / 4 | 2.82 / 4 | 2.73 / 4 | 2.65 / 4 | 2.59 / 4 | 2.54 / 4 | 2.49 / 4 | 2.46 / 4 |
| The group's net a manpower point over a merc's, toggles off / on (the peg 4/3 = 1.333) | 1.33 / 1.333 | 1.33 / 1.333 | 1.33 / 1.333 | 1.33 / 1.333 | 1.33 / 1.333 | 1.33 / 1.333 | 1.27 / 1.333 | 1.20 / 1.333 | 1.15 / 1.333 | 1.11 / 1.333 | 1.08 / 1.333 | 1.03 / 1.333 | 0.98 / 1.333 | 0.94 / 1.333 | 0.92 / 1.333 | 0.90 / 1.333 | 0.89 / 1.333 | 0.89 / 1.333 | 0.89 / 1.333 | 0.88 / 1.333 | 0.88 / 1.333 |
| Staff service a merc at the row | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4.2 | 8.3 | 8.9 | 9 | 13.7 | 18.6 | 23.6 | 26.2 | 28.8 | 31.5 | 39.8 | 48.7 |
| Tier-1 items that reach it | 0 | 0 | 1 | 2 | 3 | 4 | 5 | 7 | 7 + | 7 + | 7 + | 7 + | 7 + | 7 + | 7 + | 7 + | 7 + | 7 + | 7 + | 7 + | 7 + |
<!-- balance:morale:end -->

**The thrall walkthrough:** a company that builds the Prison when T2 opens, every captive broken into a thrall (an upper bound), against the same manpower in mercs.

<!-- balance:thralls:start -->
| Tier | Opens (week) | Captives a week (one every N weeks) | Captives over the tier | Thralls held by its peak (all broken, an upper bound) | Dread items on to hold its first level | To climb past its peak (of the options) | Masters at the peak (toggles on): Defiance / a master's Control, whole | Their manpower | Thralls' net less the masters' upkeep (WP a week) | The same manpower in mercs | Gain (whole masters) | Gain at the exact masters (the peg) | Of the company's WP (whole) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T2 | 49.3 | 0.022 (45.4) | 1.7 | 1.7 | 3 | 7 of 18 | 0.42 → 1 | 1.8 | 0.1 | 4.4 | -4.3 | 1 | -2.7% |
| T3 | 125 | 0.026 (37.8) | 3.5 | 5.2 | 3 | 5 of 30 | 1.3 → 2 | 4.6 | 24.7 | 29.5 | -4.8 | 8.3 | -1.0% |
| T4 | 258.2 | 0.028 (35.9) | 5.8 | 11 | 3 | 4 of 42 (Lv 21, the cap) | 2.75 → 3 | 8.5 | 181.4 | 144.4 | 37 | 46.7 | 3.1% |
<!-- balance:thralls:end -->

**Morale and Prestige in WP at the tier peaks** (R13):

<!-- balance:units:start -->
| Lv | Merc WP | Morale share | **Morale a merc (WP a week)** | shown | Manpower | **Prestige held (company WP)** | shown | Prestige a merc (WP) |
|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 114% | **1.1** | 11 | 3 | **0** | 0 | 0 |
| 6 | 3.85 | 49% | **1.9** | 19 | 8 | **7.4** | 74 | 0.9 |
| 11 | 9 | 73% | **6.4** | 64 | 18 | **40.7** | 407 | 2.3 |
| 16 | 18.70 | 68% | **12.0** | 120 | 27 | **144.2** | 1442 | 5.3 |
| 21 | 38.50 | 60% | **21.1** | 211 | 34 | **472.6** | 4726 | 13.9 |
<!-- balance:units:end -->

### Manpower and rooms

The company's manpower (the Core Balancing Table's row, R8) against the limit the rungs give (R77), and the rooms the company buys at each level with their price (R121; D-1103 point 930: rising room by room).

<!-- balance:manpower:start -->
| Lv | Tier | The company (Core Balancing Table manpower) | The limit (the rungs bring it by the level's reach) | Rooms bought at this level (the beds after) | Each one's price (goods WP + gold, before x base.housing.price) |
|---|---|---|---|---|---|
| 1 | T1 | 3 | 5 | - | - |
| 2 | T1 | 3 | 6 | - | - |
| 3 | T1 | 5 | 7 | room 1 (8 beds) | 0.6 WP + 12 gold |
| 4 | T1 | 6 | 10 | - | - |
| 5 | T1 | 7 | 10 | - | - |
| 6 | T1 | 8 | 10 | - | - |
| 7 | T2 | 10 | 11 | room 2 (12 beds) | 3 WP + 59 gold |
| 8 | T2 | 12 | 13 | - | - |
| 9 | T2 | 14 | 15 | room 3 (16 beds) | 4 WP + 80 gold |
| 10 | T2 | 16 | 17 | - | - |
| 11 | T2 | 18 | 19 | room 4 (20 beds) | 5.4 WP + 107 gold |
| 12 | T3 | 19 | 20 | - | - |
| 13 | T3 | 21 | 22 | room 5 (24 beds) | 12.8 WP + 257 gold |
| 14 | T3 | 23 | 24 | - | - |
| 15 | T3 | 25 | 26 | room 6 (28 beds) | 16.2 WP + 324 gold |
| 16 | T3 | 27 | 28 | - | - |
| 17 | T4 | 28 | 30 | - | - |
| 18 | T4 | 29 | 31 | room 7 (32 beds) | 73.1 WP + 1462 gold |
| 19 | T4 | 30 | 33 | - | - |
| 20 | T4 | 32 | 34 | - | - |
| 21 | T4 | 34 | 36 | room 8 (36 beds) | 109.6 WP + 2193 gold |
<!-- balance:manpower:end -->

### Prestige and time

The Prestige a purchase holds and the rungs (R40, R41, R77); the purchases by tier, the weeks a level and the XP to next (R49-R51).

<!-- balance:prestige:start -->
| Lv | 6 | 11 | 16 | 21 |
|---|---|---|---|---|
| Prestige held (shown) | 74 | 407 | 1442 | 4726 |
| A purchase of the tier holds | 1 | 3 | 9 | 21 |

| Rung | 0 | 1 | 2 | 3 | 4 | 5 | 9 | 14 | 19 | 29 | 39 | 59 | 79 | 99 | 155 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Week (a rung every 3) | 3 | 6 | 9 | 12 | 15 | 18 | 30 | 45 | 60 | 90 | 120 | 180 | 240 | 300 | 468 |
| Prestige held it needs | 24 | 34 | 40 | 43 | 47 | 50 | 66 | 101 | 150 | 285 | 502 | 941 | 1590 | 2469 | 4743 |
| Manpower it adds | 2 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Manpower limit after it | 7 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 11 | 15 | 19 | 24 | 28 | 31 | 36 |

156 rungs in all; the manpower limit starts at 5 and ends at 36. A maxed Prestige building holds 534.
<!-- balance:prestige:end -->

<!-- balance:time:start -->
| Tier | Purchases in the tree | Build | Tier | Toggle | Special | Yield | Slot | Room | of them need items and servings | Holding Prestige | Bought (80%) | Tree purchases a week (its halves' purchases over their weeks at each half's rate, D-1165) | Weeks in the tier | Weeks a free level (Lv 1-3 the designer's, R28) | ΔPrestige over the tier | **Prestige a purchase holds** |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | 122 | 41 | 44 | 0 | 12 | 17 | 2 | 6 | 0 | 109 | 97.6 | 1.98 | 49.3 | 14.1 | 73.9 | 1 (1.31: the held at the end of Lv 6, the tier's peak) |
| T2 | 180 | 3 | 50 | 33 | 20 | 27 | 4 | 11 | 32 | 163 | 144 | 1.90 | 75.7 | 15.1 | 332.8 | 3 (3.55: the held at the end of Lv 11, the tier's peak) |
| T3 | 212 | 1 | 50 | 34 | 47 | 26 | 2 | 10 | 42 | 185 | 169.6 | 1.27 | 133.2 | 26.6 | 1035.6 | 9 (9.68: the held at the end of Lv 16, the tier's peak) |
| T4 | 160 | 0 | 0 | 34 | 51 | 25 | 0 | 8 | 42 | 136 | 128 | 0.77 | 208.1 | 41.6 | 3283.5 | 21 (21.44: the held at the end of Lv 21, the tier's peak) |

By half-tier (D-1165; base/tree.ts nodeHalf): TX opens a tier's content, TX.5 improves it; a half lasts as long as its purchases take (D-1103 point 669): its weeks are the tier's weeks x its purchases' share of their time at each half's rate; its TX weeks buy TX purchases, its TX.5 weeks the TX ones left then TX.5's.

| Half | Its levels (by the weeks) | Purchases | Build | Tier | Toggle | Special | Yield | Slot | Room | of them need items and servings | Holding Prestige | Bought (80%) | Tree purchases a week | Weeks its purchases take at that rate | Weeks the half has (D-1103 point 669) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | 1 to 5.54 | 71 | 41 | 0 | 0 | 5 | 17 | 2 | 6 | 0 | 63 | 56.8 | 1.98 | 28.7 | 28.7 |
| T1.5 | 5.54 to 7 | 51 | 0 | 44 | 0 | 7 | 0 | 0 | 0 | 0 | 46 | 40.8 | 1.98 | 20.6 | 20.6 |
| T2 | 7 to 9.00 | 72 | 3 | 3 | 18 | 6 | 27 | 4 | 11 | 0 | 60 | 57.6 | 1.90 | 30.3 | 30.3 |
| T2.5 | 9.00 to 12 | 108 | 0 | 47 | 15 | 14 | 0 | 0 | 0 | 32 | 103 | 86.4 | 1.90 | 45.4 | 45.4 |
| T3 | 12 to 13.64 | 70 | 1 | 2 | 19 | 10 | 26 | 2 | 10 | 0 | 59 | 56 | 1.28 | 43.7 | 43.7 |
| T3.5 | 13.64 to 17 | 142 | 0 | 48 | 15 | 37 | 0 | 0 | 0 | 42 | 126 | 113.6 | 1.27 | 89.5 | 89.5 |
| T4 | 17 to 18.95 | 62 | 0 | 0 | 19 | 10 | 25 | 0 | 8 | 0 | 53 | 49.6 | 0.77 | 64.8 | 81.0 |
| T4.5 | 18.95 to 21 | 98 | 0 | 0 | 15 | 41 | 0 | 0 | 0 | 42 | 83 | 78.4 | 0.77 | 101.7 | 127.1 |

674 purchases in all. Derived, not a target: Lv 20 is reached about week 383, Lv 21 (the grind, x2 Lv 20's weeks) about week 466.

| Level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Merc XP to next | 15 | 32 | 66 | 243 | 254 | 264 | 295 | 307 | 318 | 329 | 341 | 620 | 639 | 659 | 679 | 699 | 1124 | 1155 | 1186 | 2434 |
| Skill XP to next | 10 | 20 | 40 | 141 | 141 | 141 | 151 | 151 | 151 | 151 | 151 | 266 | 266 | 266 | 266 | 266 | 416 | 416 | 416 | 832 |
<!-- balance:time:end -->

### Prices and the Contracts Office

One price a tier at its middle row (R49), its goods and gold parts; the office's prices from the peg (R46, R53).

<!-- balance:prices:start -->
| Half | Its levels (by the weeks: Lv L begins at L) | Priced at row (its middle week; row L at the middle of its weeks) | Progress WP a week (at that row) | Purchases a week | Price of a purchase (WP) | (gold) | Its goods part (WP) | Its gold part | Its materials by line (each required, an even share, D-1136) | Purchases in the tree | Tree purchases a week (less the things in kind, D-1058) | Prestige it holds |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | 1 to 5.54 | 4.02 | 4.8 | 2 | 2.4 | 24 | 0.8 | 16 | Yard: 2.11 wood; Works: 2.11 wood; Halls: 2.11 wood | 71 | 1.98 | 1 |
| T1.5 | 5.54 to 7 | 5.77 | 6.8 | 2 | 3.4 | 34 | 1.1 | 23 | Yard: 1.45 clay + 1.45 stone; Works: 1.45 wood + 1.45 stone; Halls: 1.45 clay + 1.45 hides | 51 | 1.98 | 1 |
| T2 | 7 to 9.00 | 7.50 | 19.6 | 2 | 9.8 | 98 | 3.3 | 65 | Yard: 8.70 planks; Works: 8.70 planks; Halls: 8.70 planks | 72 | 1.90 | 3 |
| T2.5 | 9.00 to 12 | 10.00 | 28.0 | 2 | 14.0 | 140 | 4.7 | 93 | Yard: 6.20 planks + 1.90 bricks; Works: 1.90 bricks + 2.57 iron; Halls: 6.20 planks + 1.90 furniture | 108 | 1.90 | 3 |
| T3 | 12 to 13.64 | 12.32 | 52.9 | 1.50 | 35.3 | 353 | 11.8 | 235 | Yard: 4.76 bricks + 6.44 iron; Works: 4.76 bricks + 4.76 furniture; Halls: 4.76 furniture + 4.76 rugs | 70 | 1.28 | 9 |
| T3.5 | 13.64 to 17 | 14.82 | 71.3 | 1.50 | 47.5 | 475 | 15.8 | 317 | Yard: 4.19 steel + 2.97 glassware; Works: 4.19 steel + 2.97 glassware; Halls: 6.37 rugs + 2.97 velvet | 142 | 1.27 | 9 |
| T4 | 17 to 18.95 | 17.47 | 201.8 | 1 | 201.8 | 2018 | 67.3 | 1345 | Yard: 35.72 steel; Works: 17.86 steel + 12.63 glassware; Halls: 12.63 velvet + 27.15 rugs | 62 | 0.77 | 21 |
| T4.5 | 18.95 to 21 | 19.74 | 279.5 | 1 | 279.5 | 2795 | 93.2 | 1863 | Yard: 8.45 machinery + 24.74 steel; Works: 8.45 machinery + 17.49 glassware; Halls: 8.45 luxury furniture + 37.60 rugs | 98 | 0.77 | 21 |

D-1103 point 669: a half lasts as long as its purchases take: TX ends where the tier's TX purchases run out at its rate (T1 at week 28.7, Lv 5.54: 58% of its 49.3 weeks; T2 at week 79.6, Lv 9.00: 40% of its 75.7 weeks; T3 at week 168.8, Lv 13.64: 33% of its 133.2 weeks; T4 at week 339.2, Lv 18.95: 39% of its 208.1 weeks); each half is priced at its middle week, a fractional row read between its two rows (the paper's lerp). A worker slot keeps its tier's one price (D-1066: its own ladder), the key table's at the tier's middle row: T1 Lv 3 1.8 WP (0.6 WP + 12 gold); T2 Lv 9 12.0 WP (4 WP + 80 gold); T3 Lv 14 42.7 WP (14.2 WP + 285 gold); T4 Lv 19 253.0 WP (84.3 WP + 1687 gold); it pays its tier's TX materials. A tier step its peak row's (D-1103 point 620): T1 -> T2 Lv 6 1.2 WP + 23 gold; T2 -> T3 Lv 11 5.4 WP + 107 gold; T3 -> T4 Lv 16 18.3 WP + 365 gold.
<!-- balance:prices:end -->

<!-- balance:office:start -->
| Office tier | Priced at Lv | Side incomes a week (WP) | Offers a week | Surplus an offer, S (WP) | Supply bundle (WP), paid 1.5x | Loan fee (x the merc's base work) | Relic / Captive buyer (x the floor) | The row's Effectiveness | Its W for toggles (side income at 0%) |
|---|---|---|---|---|---|---|---|---|---|
| T1 | 3 | 1.4 | 1 | 1.4 | 3.7-7.3 | - | - | 3% | 1.3 |
| T2 | 9 | 9.3 | 2 | 4.6 | 6.2-12.3 | 2.27x | 1.38x | 34% | 6.9 |
| T3 | 14 | 25.2 | 3 | 8.4 | 5.6-11.2 | 3.04x | 1.2x | 92% | 13.1 |
| T4 | 19 | 87.3 | 5 | 17.5 | 7.8-15.5 | 4.73x | 1.07x | 198% | 29.3 |
<!-- balance:office:end -->

### Quests and loot

The quest budgets (R42, R43, R45), the loot on paper (R56-R67), the ticket counts, the box rungs (R78), the Value anchors (R75), the captive requests (R54) and the Inn's rarity (R70).

<!-- balance:quests:start -->
| Quest | Threat Lv | Merc WP | Mercs | Mercs x WP | Items | Multiplier | Budget (WP) | Gold | Items' share | Of the company's week | Quests winnable with the pack | Surplus on a win | Surplus expected | Its loot half pays (value a gold of budget: gold / goods / in kind, E-0382) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Easy | 6 | 3.85 | 2 | 7.7 | - | 2.15x | 16.6 | 166 | 0% | 54% | 95% | 9.4 | 5.2 | 0.66: 51% / 45% / 4% |
| Medium | 6 | 3.85 | 3 | 11.6 | 3.5 | 2.45x | 36.9 | 369 | 23% | 120% | 80% | 22.9 | 10.6 | 0.86: 48% / 32% / 20% |
| Medium | 11 | 9 | 3 | 27 | 7.5 | 2.45x | 84.5 | 845 | 22% | 53% | 80% | 53.0 | 24.7 | 0.87: 48% / 37% / 15% |
| Hard | 12 | 10.66 | 3 | 32.0 | 17.2 | 2.75x | 135.2 | 1352 | 35% | 68% | 70% | 92.0 | 37.7 | 1.09: 31% / 36% / 33% |
| Hard | 16 | 18.70 | 3 | 56.1 | 28.3 | 2.75x | 232.1 | 2321 | 34% | 49% | 70% | 157.9 | 64.7 | 1.09: 31% / 37% / 32% |
| Nightmare | 17 | 22.14 | 3 | 66.4 | 99.3 | 3.05x | 505.6 | 5056 | 60% | 87% | 60% | 372.8 | 129.2 | 1.33: 19% / 45% / 36% |
| Nightmare | 21 | 38.50 | 3 | 115.5 | 172.8 | 3.05x | 879.2 | 8792 | 60% | 73% | 60% | 649.5 | 226.5 | 1.33: 20% / 45% / 34% |
<!-- balance:quests:end -->

<!-- balance:loot:start -->
| Lv | Weekly quest | Coin share (D-1099 point 16) | Loot part (WP) | Value received a WP of it | Gold (WP, the gold half + the pull's, less the pack) | Goods at home value (WP) | In kind: tickets, items (WP) | The purchases' goods part (WP) | Of it bought at the stall | Morale goods the producers make (WP) | Recruit / captive / Material tickets a week | Lootboxes a week |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Easy | 88% | 0.6 | 1.09 | 0.6 | 0.1 | 0.0 | 0.3 | 0 | 3.4 | 0 / 0 / 0.038 | 0.05 |
| 2 | Easy | 88% | 1.0 | 1.10 | 0.9 | 0.1 | 0.0 | 0.7 | 0 | 3.4 | 0.012 / 0.001 / 0.076 | 0.11 |
| 3 | Easy | 88% | 2.6 | 1.10 | 2.4 | 0.3 | 0.0 | 1.2 | 0.9 | 7.6 | 0.091 / 0.011 / 0.065 | 0.09 |
| 6 | Easy | 87% | 5.0 | 1.10 | 4.4 | 0.7 | 0.1 | 2.3 | 1.6 | 15.2 | 0.104 / 0.011 / 0.048 | 0.09 |
| 7 | Medium | 81% | 18.0 | 1.09 | 10.2 | 2.0 | 0.9 | 5.7 | 3.7 | 35.4 | 0.115 / 0.028 / 0.130 | 0.10 |
| 9 | Medium | 81% | 25.4 | 1.09 | 14.6 | 2.7 | 1.2 | 7.6 | 4.9 | 70.0 | 0.117 / 0.027 / 0.121 | 0.10 |
| 11 | Medium | 81% | 33.8 | 1.09 | 19.5 | 3.7 | 1.5 | 10.2 | 6.5 | 102 | 0.114 / 0.025 / 0.114 | 0.09 |
| 12 | Hard | 67% | 67.6 | 1.09 | 21.7 | 8.4 | 7.5 | 14.4 | 6.0 | 124.6 | 0.149 / 0.034 / 0.157 | 0.12 |
| 14 | Hard | 67% | 90.3 | 1.09 | 29.3 | 11.1 | 9.8 | 18.1 | 7.0 | 192.8 | 0.142 / 0.030 / 0.150 | 0.12 |
| 16 | Hard | 67% | 116.0 | 1.09 | 38.1 | 14.2 | 12.3 | 23.3 | 9.1 | 263.5 | 0.143 / 0.030 / 0.138 | 0.12 |
| 17 | Nightmare | 53% | 303.4 | 1.11 | 29.5 | 54.8 | 44.8 | 47.1 | 0 | 313.8 | 0.198 / 0.036 / 0.163 | 0.16 |
| 19 | Nightmare | 53% | 408.3 | 1.11 | 42.6 | 74.0 | 58.0 | 65.0 | 0 | 427.5 | 0.197 / 0.035 / 0.165 | 0.16 |
| 21 | Nightmare | 54% | 527.5 | 1.11 | 57.6 | 96.3 | 72.6 | 85.4 | 0 | 559.4 | 0.196 / 0.035 / 0.160 | 0.16 |

| Ticket row | Weight (was 0.5 / 0.3 / 0.2) | Tickets a game from loot | The rows need | From the ladder (outside bonus) | How the need is counted |
|---|---|---|---|---|---|
| Recruit | 0.41 | 73.9 | 75.5 | 2 | the Lv 21 manpower (34) less the 3 starters less the ladder's 2 |
| Captive | 0.216 | 14.2 | 14.5 | 12 | half the recruits loot deals (D-1099 point 11: "half of mercs") |
| Relic | 0.977 | 65.3 | 67 | 12 | one relic a merc at the tier peaks, refilled at each anchor's star (D-1179; T1-T4: 0 / 18 / 27 / 34), less the ladder's, each tier (the Reliquary's 0 / 75.7 / 6.4 / 0.1 at the anchor's star or above sit outside, as the Inn's); loot deals T1 / T2 / T3 / T4 2.8 / 9.2 / 19.7 / 33.6, the ladder 0 / 3 / 3 / 6 |

**The box row** (R61, D-1100 point 14): its weight 0.353 is fitted so the highest box share a weight can bring under 10% is 10% (nightmare at Lv 19: 10%, 0% of it forced); a box's contents draw at its source's odds. Over 10% whatever the weight (a box is the only take-all row above Uncommon+, so a rarity where no ticket or item fits a small budget deals one): none. Boxes a game from loot: 60.4.

| Box rung | After rung | At Lv (week) | Worth (gold): a week of progress there (D-1099 point 23) |
|---|---|---|---|
| 1★ | 0 | 1 (0) | 9 |
| 2★ | 10 | 6 (35.2) | 70 |
| 3★ | 35 | 11 (109.9) | 322 |
| 4★ | 76 | 16 (231.6) | 822 |
| 5★ | 154 | 21 (466.3) | 3289 |

The ladder's recruit prizes past the first two unit tickets, as boxes (D-1099 point 25), [rung, star, worth]: [12, 2, 70] [24, 2, 214] [36, 3, 322] [48, 3, 506] [60, 3, 641] [72, 3, 729] [84, 4, 822] [96, 4, 1861] [108, 4, 2193] [120, 4, 2530] [132, 4, 2890] [144, 4, 2890]. The ladder's consumable rungs pay a fixed table (D-1103 point 333, R87: P.prestige.ladder.rewards, written by E-0406 rewards.mts). The ladder's own tickets a game: 2 recruits, 12 captives, 12 relic Unknowns, 1 finished relics, 12 boxes.

| Anchor Lv | Relic from | Its value (gold) | Value star | Value bonus (the share divides by it) |
|---|---|---|---|---|
| 11 | the weekly quest's relic Unknown | 328 | 2★ | x1.80 |
| 16 | the weekly quest's relic Unknown | 947 | 4★ | x1.80 |
| 21 | the weekly quest's relic Unknown | 4654 | 4★ | x1.80 |

| Captive request (easy) at Lv | Ask XP (two lessons) | Ask WP | Budget at the row's E (gold) | Weeks (Trainers) | Surplus a Trainer-week (WP) | A quester-week's surplus (WP) |
|---|---|---|---|---|---|---|
| 6 | 36 | 7.2 | 139 | 2.5 (1) | 2.7 | 2.6 |
| 11 | 240 | 48 | 1260 | 3 (2) | 13 | 8.2 |
| 16 | 620 | 124 | 4774 | 3.5 (2) | 50.5 | 21.6 |
| 21 | 1500 | 300 | 18375 | 4 (2) | 192.2 | 75.5 |

| Inn / Captive Market at Lv | One worker's base WP | Effectiveness (whole, toggles on, as shown) | Ticket IR = k x WP x E |
|---|---|---|---|
| 1 | 1 | 100% | 6% |
| 6 | 3.5 | 110% | 22% |
| 11 | 6 | 175% | 59% |
| 16 | 8.5 | 290% | 138% |
| 21 | 11 | 485% | 299% |

k = 0.056 (INN_IR_TOP 3 / (base WP x E, its toggles on at what they show) at Lv 21). The Broker's Hall's toggles' W by tier: 1.5 / 3.8 / 11.3 / 15 WP; a reroll 10 gold.
<!-- balance:loot:end -->

### Effectiveness and relics

The sources and their sizes (R17-R20), the relic star table and the anchors (R72).

<!-- balance:effectiveness:start -->
| Source | Size | Opens | Price |
|---|---|---|---|
| Tier step | +10% each, T1 to T4 | a step a tier (the T1 step a tier-1 upgrade) | one purchase of its tier |
| Toggle | net +25% / 35% / 45% by its step, shown x2 | one a tier from T2; a step up a tier (a supplies upgrade) | one purchase to unlock, one a step; draws goods worth its net x the building's base WP a week |
| A relic's star table | by star 1-5★: 3% / 6% / 11% / 17% / 25% | from T2 (the split's first relic share); the quadratic through the designer's anchors (D-1046); D-1179: no building holds one, its half is in the toggles |
| The relic a unit holds | the star table on its unit's work and fights (half off its wanted Type, D-1179) | a work skill: working levels = the star's share x the merc's base WP / INCREMENT / (1 + the row's Effectiveness) (D-1061), a 3★ 11% and a 5★ 25% of its work at every level; Combat and Magic: ln(1 + the share) / ln(1.2) levels, the share of its damage on the fight's level table (D-1062): 1★ +0.2, 2★ +0.3, 3★ +0.6, 4★ +0.9, 5★ +1.2 |
| Gold level | +10% each | T4 only | 2530 gold, each next x1.5 (three: 12018); off production also 21 Prestige, each next +11 |
| A Prestige building's unique bonus | up to +30%; the table counts half, +15% | T4 only, as the gold levels (none at Lv 16, the whole at Lv 21) | out of a Prestige building's gold levels, so its row holds (D-1103 point 1189) |

| Lv | Target | Tier steps | Toggles (net) | Relics (the merc's) | Gold levels | A Prestige building: gold levels + unique bonus |
|---|---|---|---|---|---|---|
| 6 | 10% | 10% | 0% | 0% | 0% | 0% + 0% |
| 11 | 50% | 20% | 25% | 5% | 0% | 0% + 0% |
| 16 | 120% | 30% | 75% | 15% | 0% | 0% + 0% |
| 21 | 250% | 30% | 150% | 30% | 40% | 25% + 15% |

| Lv | Relics' share (the designer's) | Relics (the designer's anchors) | Star | A relic's share | The star table gives | In the split now (the merc's, D-1179) |
|---|---|---|---|---|---|---|
| 11 | 5% | 1 | 1★ | 5% | 3% | 5% |
| 16 | 20% | 1 | 3★ | 20% | 11% | 20% |
| 21 | 45% | 1 | 5★ | 45% | 25% | 45% |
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
| Smelling salts | T2 | 0.33 | 9 | 2.23 | 22 | 1.32 salt |
| Coating: Venom | T3 | 1.30 | 14 | 18.72 | 187 | 7.03 poison |
| Coating: Corrosive | T3 | 1.30 | 14 | 18.72 | 187 | 7.03 poison |
| Coating: Soulbane | T3 | 1.30 | 14 | 18.72 | 187 | 7.03 poison |
| Withering rite | T3 | 1.30 | 14 | 18.72 | 187 | 11.63 charms |
| Null ward | T3 | 1.30 | 14 | 18.72 | 187 | 11.63 charms |
| Vigil charm | T3 | 1.30 | 14 | 18.72 | 187 | 11.63 charms |
| Fire ward scroll | T3 | 1.30 | 14 | 18.72 | 187 | 7.03 magic scrolls |
| Frost ward scroll | T3 | 1.30 | 14 | 18.72 | 187 | 7.03 magic scrolls |
| Storm ward scroll | T3 | 1.30 | 14 | 18.72 | 187 | 7.03 magic scrolls |
| Shrapnel Bomb | T3 | 1.30 | 14 | 18.72 | 187 | 7.03 bombs |
| Spirit Bomb | T3 | 1.30 | 14 | 18.72 | 187 | 7.03 bombs |
| Dark Bomb | T3 | 1.30 | 14 | 18.72 | 187 | 7.03 bombs |
| Turn undead scroll | T4 | 4.20 | 19 | 125.16 | 1252 | 11.35 spirit essence + 23.49 magic scrolls |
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
| fertilizer | T2 | 1 | 1.690 WP (its window 0.72-2.66) | 1.690 | 16.9 | - | - | Pasture: gathered → 1.6897 |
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
| salt | T1 | 1 | 1.690 WP (its window 0.72-2.66) | 1.690 | 16.9 | - | - | Mine: gathered → 1.6897 |
| gems | T4 | 1.703 | T4 unit | 5.513 | 55.1 | - | - | Mine: 1 stone + 0.5506 bombs → 3.6666 |
| woodenware | T2 | 1.250 | T2 unit | 1.239 | 12.4 | - | - | Workshop: 0.6537 wood → 0.9915 |
| planks | T1 | 1.250 | T1 item (pinned) | 0.379 | 3.8 | T2 (build material) | 3.27 | Workshop: 0.2 wood → 0.3034 |
| rope | T1 | 1.250 | T1 item (pinned) | 0.379 | 3.8 | T2 dread | 1.74 | Workshop: 0.2 flax → 0.3034 |
| pottery | T2 | 1.250 | T2 item (pinned) | 1.239 | 12.4 | T3 dread (durable) | 1.15 | Workshop: 0.6537 clay → 0.9915 |
| furniture | T2 | 1.313 | T2 item (pinned) | 1.239 | 12.4 | T2 (build material) | 1 | Workshop: 0.7782 planks → 0.9443 |
| practice weapons | T2 | 1.625 | T2 item (pinned) | 1.239 | 12.4 | T3 dread | 1.15 | Workshop: 0.6285 planks + 0.6285 leather → 0.7627 |
| cushions | T3 | 1.625 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Workshop: 1 linen + 0.4133 wool → 1.7723 |
| luxury furniture | T4 | 2.164 | T4 item (pinned) | 5.513 | 55.1 | T4 (build material) | 1 | Workshop: 0.6744 furniture + 0.3885 cushions + 0.4109 velvet → 2.5473 |
| linen | T1 | 1.250 | T1 item (pinned) | 0.379 | 3.8 | T1 | 1 | Tailor: 0.2 flax → 0.3034 |
| rags | T1 | 1.250 | T1 item (pinned) | 0.379 | 3.8 | T1 dread | 0.53 | Tailor: 0.2 hides → 0.3034 |
| leather | T1 | 1.250 | T1 item (pinned) | 0.379 | 3.8 | T2 dread | 1.74 | Tailor: 0.2 hides → 0.3034 |
| basic clothes | T2 | 1.313 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Tailor: 0.7782 linen → 0.9443; Tailor: 0.2381 wool → 0.9443 |
| boots | T2 | 1.313 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Tailor: 0.7782 leather → 0.9443 |
| hats | T2 | 1.313 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Tailor: 0.6225 grain → 1.0033; Tailor: 0.2381 wool → 0.9443 |
| buckles | T3 | 1.688 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Tailor: 1 leather + 0.6465 iron → 1.6926 |
| cloak | T3 | 1.625 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Tailor: 0.4133 wool + 1 oil → 1.7723; Tailor: 0.2644 velvet → 1.9595 |
| gloves | T3 | 1.625 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Tailor: 1 leather + 0.4133 wool → 1.7723 |
| velvet | T3 | 1.719 | T3 unit | 2.664 | 26.6 | - | - | Tailor: 1 linen + 0.2364 dye → 1.6548 |
| fine clothes | T4 | 1.992 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Tailor: 0.4464 velvet + 1 linen + 1 hides → 3.565 |
| fine boots | T4 | 2.141 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Tailor: 1 leather + 0.4078 buckles + 0.3927 dye → 3.001 |
| iron | T1 | 1.500 | 0.916 WP (its window 0.59-1.24) | 0.916 | 9.2 | - | - | Smithy: 0.4024 ore + 0.4024 wood → 0.6105; Smithy: 0.4024 ore + 0.4024 coal → 0.6105 |
| iron tools | T2 | 1.688 | T2 item (pinned) | 1.239 | 12.4 | T3 dread (durable) | 1.15 | Smithy: 0.3008 iron + 0.6052 planks → 0.7345 |
| cages | T3 | 1.719 | T3 item (pinned) | 2.664 | 26.6 | T3 dread | 0.53 | Smithy: 0.3342 steel + 1 rope → 1.6549 |
| armaments | T3 | 2 | 1.671 WP (its window 0.92-2.43) | 1.671 | 16.7 | - | - | Smithy: 0.3422 iron + 0.6886 planks + 0.6886 leather → 0.8357 |
| steel | T3 | 1.625 | 1.884 WP (its window 1.30-2.46) | 1.884 | 18.8 | - | - | Smithy: 0.4748 iron + 0.7643 coal → 1.1593 |
| steel tools | T4 | 1.719 | T4 item (pinned) | 5.513 | 55.1 | T4 dread (durable) | 0.53 | Smithy: 0.6916 steel + 1 planks → 3.8304 |
| mail | T4 | 2.141 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Smithy: 0.5553 steel + 1 linen + 0.4078 buckles → 3.0009 |
| machinery | T4 | 2.031 | T4 item (pinned) | 5.513 | 55.1 | T4 (build material) | 1 | Smithy: 0.5852 steel + 1 rope + 1 oil → 3.6516 |
| oil | T1 | 1.250 | T1 item (pinned) | 0.379 | 3.8 | T2 | 3.27 | Alchemy Lab: 0.2 fish → 0.3034; Alchemy Lab: 0.2 flax → 0.3034 |
| lye | T2 | 1.500 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Alchemy Lab: 0.5447 wood + 0.5447 water → 0.8263 |
| soap | T3 | 1.938 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Alchemy Lab: 1 oil + 0.416 lye + 0.3632 flowers → 1.4252 |
| poison | T3 | 1.664 | T3 item (pinned) | 2.664 | 26.6 | T3 dread | 0.53 | Alchemy Lab: 0.4229 flowers + 0.2488 moonshine → 1.6008; Alchemy Lab: 0.4196 mushrooms + 0.2488 moonshine → 1.6008 |
| fragrance | T4 | 2.133 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Alchemy Lab: 0.6828 flowers + 0.4018 moonshine + 0.4548 glassware → 2.5846 |
| lotions | T4 | 2.328 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Apothecary: 1 milk + 0.597 honey + 1 oil + 0.7463 salve → 3.0892 |
| bandages | T1 | 1.313 | T1 item (pinned) | 0.379 | 3.8 | T2 | 3.27 | Apothecary: 0.2381 linen → 0.2889 |
| salve | T2 | 1.563 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Apothecary: 0.5229 herbs + 0.6537 oil → 0.7932 |
| pipeweed | T2 | 1.563 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Apothecary: 0.5229 smokeleaf + 0.2 woodenware → 0.7932 |
| potion | T3 | 2.133 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Apothecary: 0.8234 herbs + 0.1941 moonshine + 0.2198 glassware → 1.249 |
| sweet resin | T3 | 1.563 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Apothecary: 1 smokeleaf + 0.4299 honey → 1.7517 |
| medicines | T4 | 2.252 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Apothecary: 1 bandages + 0.7715 salve + 0.49 potion → 2.8719 |
| tea | T4 | 2.188 | 1.947 WP (its window 1.24-2.65) | 1.947 | 19.5 | - | - | Apothecary: 0.2351 flowers + 0.2244 sugar + 0.2244 honey + 0.7334 milk → 0.8901 |
| opium | T4 | 2.109 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Apothecary: 0.3832 sweet resin + 0.4599 glassware + 0.6904 flowers → 2.6133 |
| gruel | T1 | 1.500 | T1 item (pinned) | 0.379 | 3.8 | T2 dread | 1.74 | Kitchen: 0.1667 grain + 0.1667 water → 0.2528; Kitchen: 0.1667 vegetables + 0.1667 water → 0.2528 |
| soup | T2 | 1.500 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Kitchen: 0.5447 fish + 0.5447 water → 0.8263; Kitchen: 0.2166 mushrooms + 0.5447 water → 0.8262 |
| sugar | T2 | 1.250 | T2 unit | 1.239 | 12.4 | - | - | Kitchen: 0.6537 vegetables → 0.9915 |
| meal | T2 | 1.750 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Kitchen: 0.4669 vegetables + 0.2104 eggs + 0.4669 fish → 0.7082; Kitchen: 0.4669 vegetables + 0.1856 mushrooms + 0.4669 fish → 0.7083; Kitchen: 0.4669 vegetables + 0.2104 eggs + 0.1856 mushrooms → 0.7082; Kitchen: 0.2104 eggs + 0.4669 fish + 0.1856 mushrooms → 0.7082 |
| bread | T3 | 1.500 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Kitchen: 1 grain + 0.5275 eggs → 1.8406 |
| cheese | T3 | 1.563 | T3 item (pinned) | 2.664 | 26.6 | T3 dread | 0.53 | Kitchen: 1 milk + 0.2522 salt → 1.8584 |
| jerky | T3 | 1.563 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Kitchen: 0.4299 meat + 0.2522 salt → 1.7048 |
| preserved food | T3 | 1.813 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Kitchen: 0.9689 fish + 0.2174 salt + 0.3706 pottery → 1.4697; Kitchen: 0.9689 vegetables + 0.2174 salt + 0.3706 pottery → 1.4697 |
| feast | T4 | 2.266 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Kitchen: 0.8589 meal + 0.7362 soup + 0.3568 jerky → 2.5851; Kitchen: 0.8589 meal + 0.7362 soup + 0.4139 preserved food → 2.433 |
| roast | T4 | 2.063 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Kitchen: 0.6739 meat + 0.3954 salt + 1 herbs + 0.7006 mushrooms → 2.9618 |
| sweets | T4 | 2.328 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Kitchen: 0.3333 bread + 0.3472 cheese + 0.597 sugar + 1 fruit → 2.5807 |
| juice | T1 | 1.250 | T1 item (pinned) | 0.379 | 3.8 | T2 | 3.27 | Brewery: 0.2 fruit → 0.3034 |
| grog | T2 | 1.563 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Brewery: 0.2 sugar + 0.5229 water → 0.7932 |
| mead | T2 | 1.625 | T2 item (pinned) | 1.239 | 12.4 | T3 | 2.15 | Brewery: 0.1923 honey + 0.1923 woodenware → 0.7627 |
| beer | T3 | 1.813 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Brewery: 0.9689 grain + 0.9689 herbs + 0.3706 woodenware → 1.4696 |
| wine | T3 | 1.563 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Brewery: 1 fruit + 0.4299 woodenware → 1.7517 |
| moonshine | T3 | 1.656 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Brewery: 0.5069 grog + 1 coal → 1.6563; Brewery: 0.5272 mead + 1 coal → 1.6311 |
| mulled wine | T4 | 1.953 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Brewery: 0.4139 wine + 0.7116 honey + 1 herbs → 3.1488 |
| liqueur | T4 | 2.039 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Brewery: 0.4202 moonshine + 1 juice + 0.6816 sugar → 3.1692 |
| charms | T1 | 1.500 | 1.609 WP (its window 0.94-2.28) | 1.609 | 16.1 | - | - | Shrine: 0.7073 wood + 0.7073 herbs → 1.0729 |
| incense | T3 | 1.641 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Shrine: 0.2381 sweet resin + 1 herbs → 1.6503 |
| candles | T2 | 1.313 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Shrine: 0.2381 honey → 0.9443 |
| holy water | T3 | 1.625 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Shrine: 1 water + 0.382 charms → 1.6698 |
| spirit essence | T4 | 2.191 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Shrine: 0.5862 charms + 0.3836 holy water + 0.3873 incense → 2.5157 |
| glassware | T3 | 1.875 | T3 unit | 2.664 | 26.6 | - | - | Laboratory: 0.9366 sand + 0.4299 lye + 0.9366 coal → 1.4206 |
| bombs | T3 | 1.813 | T3 unit | 2.664 | 26.6 | - | - | Laboratory: 0.3706 pottery + 0.9689 coal + 0.2174 fertilizer → 1.4697 |
| magic scrolls | T3 | 2.236 | T3 unit | 2.664 | 26.6 | - | - | Laboratory: 0.9816 parchment + 0.3754 ink + 0.2384 potion → 1.1912 |
| lightning essence | T4 | 1.977 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Laboratory: 0.2569 machinery + 0.4908 glassware → 2.789 |
| frost essence | T4 | 1.926 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Laboratory: 0.2211 gems + 0.4235 salt + 0.4235 fertilizer → 2.8625 |
| fire essence | T4 | 2.325 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Laboratory: 0.4033 bombs + 0.3685 moonshine + 0.197 jewelry → 2.3707 |
| dark essence | T4 | 2.447 | T4 item (pinned) | 5.513 | 55.1 | T4 dread | 0.53 | Laboratory: 0.3518 poison + 0.4261 books + 0.2155 opium → 2.2524 |
| parchment | T1 | 1.250 | T1 unit | 0.379 | 3.8 | - | - | Scriptorium: 0.2 hides → 0.3034; Scriptorium: 0.2 flax → 0.3034 |
| ink | T2 | 1.563 | T2 unit | 1.239 | 12.4 | - | - | Scriptorium: 0.5229 coal + 0.6537 oil → 0.7932 |
| books | T3 | 2.016 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Scriptorium: 1 parchment + 0.4165 ink + 1 leather → 1.3891 |
| jewelry | T4 | 1.832 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Atelier: 0.2324 gems + 0.6489 steel → 3.0089 |
| dye | T3 | 1.625 | T3 unit | 2.664 | 26.6 | - | - | Atelier: 0.433 flowers + 0.496 lye → 1.6393; Atelier: 0.4297 mushrooms + 0.496 lye → 1.6392 |
| games | T1 | 1.563 | T1 item (pinned) | 0.379 | 3.8 | T2 | 3.27 | Atelier: 0.2 parchment + 0.16 wood → 0.2427 |
| rugs | T2 | 1.313 | T2 unit | 1.239 | 12.4 | - | - | Atelier: 0.2381 wool → 0.9443 |
| figurines | T3 | 1.656 | T3 item (pinned) | 2.664 | 26.6 | T3 | 1 | Atelier: 1 stone + 0.2453 dye → 1.6311 |
| instruments | T2 | 1.563 | T2 item (pinned) | 1.239 | 12.4 | T3 | 2.15 | Atelier: 0.6537 planks + 0.5229 hides → 0.7932 |
| art | T2 | 1.703 | T2 item (pinned) | 1.239 | 12.4 | T2 | 1 | Atelier: 0.5997 parchment + 0.2294 ink → 0.7277 |
| fine art | T4 | 2.148 | T4 item (pinned) | 5.513 | 55.1 | T4 | 1 | Atelier: 0.4139 velvet + 0.3913 dye + 1 oil → 2.9884 |
<!-- balance:goods:end -->

### Toggle draws

R18, R19.

<!-- balance:toggles:start -->
| Building | Toggle | Tier | Good (its tier) | W of the example (one worker at the tier's middle level) | Units a week at the T2 step (net 25%, Lv 9) | T3 step (35%, Lv 14) | T4 step (45%, Lv 19) |
|---|---|---|---|---|---|---|---|
| Library | Copying | T2 | parchment (T1) | 5 | 3.30 | 6.92 | 11.87 |
| Library | Reading Room | T3 | books (T3) | 7.5 | - | 0.99 | 1.69 |
| Library | Arcane Archive | T4 | magic scrolls (T3) | 10 | - | - | 1.69 |
| Colosseum | Arena Sand | T2 | sand (T1) | 5 | 3.30 | 6.92 | 11.87 |
| Colosseum | Armed Bouts | T3 | armaments (T3) | 7.5 | - | 1.57 | 2.69 |
| Colosseum | Beast Fights | T4 | beasts (T4) | 10 | - | - | 0.82 |
| Salon | Gaming Tables | T2 | games (T1) | 5 | 3.30 | 6.92 | 11.87 |
| Salon | Musicians | T3 | instruments (T2) | 7.5 | - | 2.12 | 3.63 |
| Salon | Perfumed Rooms | T4 | fragrance (T4) | 10 | - | - | 0.82 |
| Armory | Oiling | T2 | oil (T1) | 5 | 3.30 | 6.92 | 11.87 |
| Armory | Refitting | T3 | buckles (T3) | 7.5 | - | 0.99 | 1.69 |
| Armory | Mail Coats | T4 | mail (T4) | 10 | - | - | 0.82 |
| Museum | Sketches | T2 | art (T2) | 5 | 1.01 | 2.12 | 3.63 |
| Museum | Talismans | T3 | charms (T1) | 7.5 | - | 1.63 | 2.80 |
| Museum | Portrait Gallery | T4 | fine art (T4) | 10 | - | - | 0.82 |
| Garden | Compost | T2 | fertilizer (T2) | 5 | 0.74 | 1.55 | 2.66 |
| Garden | Statuary | T3 | figurines (T3) | 7.5 | - | 0.99 | 1.69 |
| Garden | Crystal Grotto | T4 | gems (T4) | 10 | - | - | 0.82 |
| Zoo | Feeding | T2 | meat (T2) | 5 | 1.01 | 2.12 | 3.63 |
| Zoo | Enclosures | T3 | cages (T3) | 7.5 | - | 0.99 | 1.69 |
| Zoo | New Stock | T4 | beasts (T4) | 10 | - | - | 0.82 |
| Guild Hall | Carpets | T2 | rugs (T2) | 5 | 1.01 | 2.12 | 3.63 |
| Guild Hall | Velvet Banners | T3 | velvet (T3) | 7.5 | - | 0.99 | 1.69 |
| Guild Hall | Grand Hall | T4 | luxury furniture (T4) | 10 | - | - | 0.82 |
| Farm | Fertilizing | T2 | fertilizer (T2) | 5 | 0.74 | 1.55 | 2.66 |
| Farm | Straw Hats | T3 | hats (T2) | 7.5 | - | 2.12 | 3.63 |
| Farm | Steel Ploughs | T4 | steel tools (T4) | 10 | - | - | 0.82 |
| Pasture | Mash | T2 | gruel (T1) | 5 | 3.30 | 6.92 | 11.87 |
| Pasture | Salt Lick | T3 | salt (T1) | 7.5 | - | 1.55 | 2.66 |
| Pasture | Blessed Herd | T4 | spirit essence (T4) | 10 | - | - | 0.82 |
| Hunter's Lodge | Snares | T2 | rope (T1) | 5 | 3.30 | 6.92 | 11.87 |
| Hunter's Lodge | Cage Traps | T3 | cages (T3) | 7.5 | - | 0.99 | 1.69 |
| Hunter's Lodge | Steel Traps | T4 | steel tools (T4) | 10 | - | - | 0.82 |
| Work Yard | Work Boots | T2 | boots (T2) | 5 | 1.01 | 2.12 | 3.63 |
| Work Yard | Work Gloves | T3 | gloves (T3) | 7.5 | - | 0.99 | 1.69 |
| Work Yard | Hobnailed Boots | T4 | fine boots (T4) | 10 | - | - | 0.82 |
| Mine | Candles | T2 | candles (T2) | 5 | 1.01 | 2.12 | 3.63 |
| Mine | Blasting | T3 | bombs (T3) | 7.5 | - | 0.99 | 1.69 |
| Mine | Hoists | T4 | machinery (T4) | 10 | - | - | 0.82 |
| Workshop | Blueprints | T2 | parchment (T1) | 5 | 3.30 | 6.92 | 11.87 |
| Workshop | Iron Tools | T3 | iron tools (T2) | 7.5 | - | 2.12 | 3.63 |
| Workshop | Steel Tools | T4 | steel tools (T4) | 10 | - | - | 0.82 |
| Tailor | Fulling | T2 | lye (T2) | 5 | 1.01 | 2.12 | 3.63 |
| Tailor | Dye Vats | T3 | dye (T3) | 7.5 | - | 0.99 | 1.69 |
| Tailor | Mechanical Looms | T4 | machinery (T4) | 10 | - | - | 0.82 |
| Smithy | Coal Hearth | T2 | coal (T2) | 5 | 3.30 | 6.92 | 11.87 |
| Smithy | Smith's Gloves | T3 | gloves (T3) | 7.5 | - | 0.99 | 1.69 |
| Smithy | Fire Forge | T4 | fire essence (T4) | 10 | - | - | 0.82 |
| Alchemy Lab | Crucibles | T2 | pottery (T2) | 5 | 1.01 | 2.12 | 3.63 |
| Alchemy Lab | Glassware | T3 | glassware (T3) | 7.5 | - | 0.99 | 1.69 |
| Alchemy Lab | Catalysts | T4 | dark essence (T4) | 10 | - | - | 0.82 |
| Apothecary | Wooden Mortars | T2 | woodenware (T2) | 5 | 1.01 | 2.12 | 3.63 |
| Apothecary | Tinctures | T3 | moonshine (T3) | 7.5 | - | 0.99 | 1.69 |
| Apothecary | Blessed Remedies | T4 | spirit essence (T4) | 10 | - | - | 0.82 |
| Kitchen | Firewood | T2 | wood (T1) | 5 | 3.30 | 6.92 | 11.87 |
| Kitchen | Crockery | T3 | pottery (T2) | 7.5 | - | 2.12 | 3.63 |
| Kitchen | Ice Cellar | T4 | frost essence (T4) | 10 | - | - | 0.82 |
| Brewery | Priming Sugar | T2 | sugar (T2) | 5 | 1.01 | 2.12 | 3.63 |
| Brewery | Bottling | T3 | glassware (T3) | 7.5 | - | 0.99 | 1.69 |
| Brewery | Lagering | T4 | frost essence (T4) | 10 | - | - | 0.82 |
| Shrine | Votive Candles | T2 | candles (T2) | 5 | 1.01 | 2.12 | 3.63 |
| Shrine | Incense | T3 | incense (T3) | 7.5 | - | 0.99 | 1.69 |
| Shrine | Holy Unguents | T4 | lotions (T4) | 10 | - | - | 0.82 |
| Laboratory | Reagents | T3 | potion (T3) | 7.5 | - | 0.99 | 1.69 |
| Laboratory | Focus Gems | T4 | gems (T4) | 10 | - | - | 0.82 |
| Scriptorium | Candlelight | T2 | candles (T2) | 5 | 1.01 | 2.12 | 3.63 |
| Scriptorium | Book Clasps | T3 | buckles (T3) | 7.5 | - | 0.99 | 1.69 |
| Scriptorium | Jeweled Covers | T4 | jewelry (T4) | 10 | - | - | 0.82 |
| Atelier | Egg Tempera | T2 | eggs (T1) | 5 | 1.49 | 3.12 | 5.35 |
| Atelier | Pigments | T3 | dye (T3) | 7.5 | - | 0.99 | 1.69 |
| Atelier | Lapis Blue | T4 | gems (T4) | 10 | - | - | 0.82 |
| Torture Chamber | Whips | T2 | leather (T1) | 5 | 3.30 | 6.92 | 11.87 |
| Torture Chamber | Truth Serum | T3 | poison (T3) | 7.5 | - | 0.99 | 1.69 |
| Torture Chamber | Shock | T4 | lightning essence (T4) | 10 | - | - | 0.82 |
| Reliquary | Polishing Balm | T2 | salve (T2) | 5 | 1.01 | 2.12 | 3.63 |
| Reliquary | Blessed Wash | T3 | holy water (T3) | 7.5 | - | 0.99 | 1.69 |
| Reliquary | Curio Cabinets | T4 | luxury furniture (T4) | 10 | - | - | 0.82 |
| Training Ground | Sparring | T2 | practice weapons (T2) | 5 | 1.01 | 2.12 | 3.63 |
| Training Ground | Manuals | T3 | books (T3) | 7.5 | - | 0.99 | 1.69 |
| Training Ground | Armoured Drill | T4 | mail (T4) | 10 | - | - | 0.82 |
| Training Pit | Leashes | T2 | rope (T1) | 5 | 3.30 | 6.92 | 11.87 |
| Training Pit | Weapons Drill | T3 | armaments (T3) | 7.5 | - | 1.57 | 2.69 |
| Training Pit | Opium Haze | T4 | opium (T4) | 10 | - | - | 0.82 |
| Embassy | Sealed Letters | T2 | ink (T2) | 5 | 1.01 | 2.12 | 3.63 |
| Embassy | Diplomatic Wine | T3 | wine (T3) | 7.5 | - | 0.99 | 1.69 |
| Embassy | Gifts of State | T4 | jewelry (T4) | 10 | - | - | 0.82 |
<!-- balance:toggles:end -->

### Factions

One Embassy worker at a step's row, the ladder's decay, the value lane's rewards and quest favour (R106, R107).

<!-- balance:factions:start -->
| Lv | Base WP | The row's Effectiveness (its toggles' net share) | **One Embassy worker: the row's Merc WP (WP a week)** |
|---|---|---|---|
| 6 | 3.50 | 10% (0%) | 3.85 |
| 11 | 6 | 50% (25%) | 9 |
| 16 | 8.50 | 120% (70%) | 18.70 |
| 21 | 11 | 250% (135%) | 38.50 |

| Step | Decay (favour a week) | (WP) | Embassy workers at its row |
|---|---|---|---|
| 10 | 1 | 0.50 | 0 |
| 20 | 0.8 | 0.40 | 0.04 |
| 40 | 18.8 | 9.40 | 1.04 |
| 80 | 19.8 | 9.90 | 1.10 |
| 160 | 39.2 | 19.60 | 1.05 |
| 320 | 41.1 | 20.55 | 1.10 |
| 640 | 80.7 | 40.35 | 1.05 |
| 1000 | 84.7 | 42.35 | 1.10 |

| Value step | Its row | WP a week | A reward (8 weeks) | gold |
|---|---|---|---|---|
| 40 | Lv 11 (medium) | 9 | 72 | 720 |
| 160 | Lv 16 (hard) | 18.70 | 149.6 | 1496 |
| 640 | Lv 21 (nightmare) | 38.50 | 308 | 3080 |

| Lv | Quest (its budget, WP) | Quest favour 10% (WP) | 30% with a weird mod | A request 10% of S | One faction a week at the cap (taking all its deals) | The free lane's 0.1 worker |
|---|---|---|---|---|---|---|
| 11 | medium 84.5 | 8.5 | 25.4 | 0.62 | 1.28 | 0.90 |
| 16 | hard 232.1 | 23.2 | 69.6 | 1.08 | 3.48 | 1.87 |
| 21 | nightmare 879.2 | 87.9 | 263.8 | 2.26 | 13.11 | 3.85 |
<!-- balance:factions:end -->

### Events

The director's star scheme, its weeks and WP by tier, the raids, the moodlets' Morale and the quest dangers' pay (R110-R117, D-1129; D-1131: no calm, the raids at the world level, the Windfall Cart at the row's Merc WP; D-1153: one random roll a week from week 10, 20% of weeks none; the raid clock at the held of Lv 6, a raid's take 2×).

<!-- balance:events:start -->
| The scheme (R110) | Weight | Gate (week) | How |
|---|---|---|---|
| −100% for a week (3★), bad | 1.125 | 20 | 8 x (3/8)² ; gate 10 + 10 x (3 - 2) |
| −100% for 4 weeks (4½★), bad | 0.258 | 35 | 8 x (3/8)^3.5 ; gate 10 + 10 x (4.5 - 2) |
| +100% for a week (3★), good | 1.125 | 20 | 8 x (3/8)² ; gate 10 + 10 x (3 - 2) |
| A rarer free ticket (3★) | 1.313 | Prestige tier 2 (rung week 129) | 3.5 x 3/8 |
| A rare free ticket (4★) | 0.492 | Prestige tier 3 (rung week 249) | 3.5 x (3/8)² |
| The escape attempt (3★, R112) | 7 | captives held (T2) | 1 in 24 weeks on the one roll with the spacing: r W0 / (1 - r), r = (1 + pb) / (24 pb), pb = 0.253, W0 26.88; as written 7: 1 in 24.0 weeks |

The one roll (R111, D-1153): from week 10 an event on 80% of the weeks, its side by P.events.sides among the open ones; the bad side open on 80% of the weeks (pb = 0.253 on an open week): 0.20 bad, 0.41 good and 0.18 company mood events a week. Nothing random before week 10.

| T1 weeks | Bad events a week | Good events a week | Of the bad, 3★ or more (by weight) |
|---|---|---|---|
| 10-14 | 0.20 | 0.41 | 23% |
| 15-19 | 0.20 | 0.41 | 22% |
| 20-49 | 0.20 | 0.41 | 24% |

| Tier (its middle row) | One production building (WP a week) | One need's week (WP) | The weekly quest's surplus | Windfall Cart (1.5 x the row's Merc WP) | Company WP | Progress WP |
|---|---|---|---|---|---|---|
| T1 (Lv 3): 3 buildings, 4 needs | 1.20 | 1.90 | 2.75 | 3.07 | 10.3 | 3.7 |
| T2 (Lv 9): 10 buildings, 7 needs | 5.23 | 9.99 | 18.51 | 10.05 | 93.8 | 24.1 |
| T3 (Lv 14): 14 buildings, 7 needs | 12.14 | 27.55 | 50.30 | 21.60 | 319.5 | 64.1 |
| T4 (Lv 19): 15 buildings, 7 needs | 28.21 | 61.08 | 174.67 | 44.70 | 839.5 | 253.0 |

| Tier | Bad a week | Good a week | Bad WP | Good WP | **Net WP a week** | Of the company's week | Of the progress | 3★+ bad / good a week |
|---|---|---|---|---|---|---|---|---|
| T1 | 0.20 | 0.41 | -0.09 | 0.45 | **0.36** | 3.5% | 9.8% | 0.048 / 0.012 |
| T2 | 0.20 | 0.41 | -0.56 | 1.38 | **0.83** | 0.9% | 3.4% | 0.050 / 0.016 |
| T3 | 0.20 | 0.41 | -1.56 | 2.96 | **1.40** | 0.4% | 2.2% | 0.050 / 0.033 |
| T4 | 0.20 | 0.41 | -4.43 | 6.19 | **1.76** | 0.2% | 0.7% | 0.050 / 0.039 |

The raid clock (R114, D-1153) opens at 73 Prestige held, the table's at Lv 6 (week 36), or while a faction's favour is below 0 (none on the table).

| Raids (R114) | Card (top open, the world level) | Its value V (WP) | 2 V | Won by the table | Leave / answer (WP vs a week with no raid) | Cost a raid, the better way | A week (every 12) | Of the company / progress |
|---|---|---|---|---|---|---|---|---|
| T1 (Lv 6) | easy | 17.1 | 34.1 | 95% | -34.1 / 1.4 | -1.4 (answer) | -0.12 | -0.4% / -1.7% |
| T2 (Lv 9) | medium | 65.6 | 131.2 | 80% | -131.2 / -22.0 | 22.0 (answer) | 1.84 | 2.0% / 7.6% |
| T3 (Lv 14) | hard | 188.5 | 377.0 | 70% | -377.0 / -121.8 | 121.8 (answer) | 10.15 | 3.2% / 15.8% |
| T4 (Lv 19) | hard | 386.6 | 773.2 | 70% | -773.2 / -317.4 | 317.4 (answer) | 26.45 | 3.2% / 10.5% |

| Raided (−10 points over 8 weeks, R115) at Lv | Morale a week, the 8 weeks | Total | The level's Morale / its step | First week of the step | Points a level's step | The walkthrough's margin | Weeks it holds a merc |
|---|---|---|---|---|---|---|---|
| 6 | -1 -1 -1 -1 -1 -1 -1 -1 | -8 | 13 / 4 | 25% | 30.8 | 1.96 | 0 |
| 9 | -4 -3 -3 -2 -2 -1 -1 -1 | -17 | 35 / 9 | 44% | 25.7 | 5.39 | 0 |
| 14 | -8 -7 -6 -5 -4 -3 -2 -1 | -36 | 83 / 11 | 73% | 13.3 | 2.43 | 6 |
| 19 | -15 -13 -11 -10 -8 -6 -4 -2 | -69 | 153 / 18 | 83% | 11.8 | 1.11 | 8 |

| A swing at Lv (R116) | ±3 points (Morale) | ±5 points | Of the level's Morale (±3) | Of its step (±3) |
|---|---|---|---|---|
| 6 | 1 | 1 | 8% | 25% |
| 9 | 1 | 2 | 3% | 11% |
| 14 | 2 | 4 | 2% | 18% |
| 19 | 5 | 8 | 3% | 28% |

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
| Wage | 0.34 gold a point of base work | 10% of progress at the T2 middle level; the table ignores wages |
| A tile | 10 + 1 x k gold, k the tiles the building bought (D-1066) | a formality price: one building holding all the producers buys 12 tiles (186 g, 10.3 purchases) / 52 tiles (1846 g, 15.4 purchases) / 109 tiles (6976 g, 16.3 purchases) / 163 tiles (14833 g, 5.9 purchases) by Lv 6 / 11 / 16 / 21 |
| Training | 9.4 skill XP a point of the Trainer's output; 19.7 merc XP a point of the Pit's | a Trainer's week buys what a purchase buys: a T2 tier step pays back in 24.1 weeks, so a skill level is worth that many weeks of its +1 base WP |
| An injury's fee by star (1★ to 5★ in half stars) | 20 / 38 / 74 / 145 / 280 / 543 / 1051 / 2035 / 3939 | geometric, x1.94 a half star, from 1★ the designer's 20 gold to 5★ the weekly quest's injury cap at Lv 21 (D-1112, D-1113); a down deals the highest star whose fee is at most 0.6666666666666666 x (1 - 1/mult) of the quest's whole reward |
| One down on the weekly quest | 23% to 45% of its reward, 34% to 61% of a win's profit (Lv 3 to 21) | R95: a balanced quest costs about one down; its fee is inside the quest's pay (the table counts no treatment), shown here so the bill stays a deterrent at every level (Lv 1-2 over the cap: 1★ fixed) |
| Fed | 20% of the Food (Drink) item | one basic need of the five; the T1 walkthrough's home cover is 100% (the opening stock), so a company playing the table is never short |
| The Inn's row | +1 a 1 points of output | the designer (D-0668): "1star should be gone by wp 4, 1.5 by wp 8" |
| A captive's Resistance (the old Forge need), won over in its Training Pit conversion lesson against its Trainer's Leadership work, x 1.5 (D-1188, D-1244, D-1103 point 1060) | 2 / 3.3 / 5.5 / 9.2 / 15.2 | 1★ a skill-3 worker in a bare building, 5★ a skill-15 one with every step and upgrade (the old Forge mods frozen, D-1178) |
| A trait's old Morale point | 5% of the Morale to reach the merc's next level | D-0298's ±1 / ±2 points on a level step of about 10 (D-1054): a gloomy merc lags a level's item, never for good |
| A room relic's Morale | 0.98 a slot-score point | 5% of Lv 16's Morale for its 3★ anchor relic |
| An unmet basic need | Food -3.79, Drink -3.79, Hygiene -1.9, Clothing -1.9 | a tier-1 item's Morale at the T1 peak (Hygiene and Clothing half); the engine scales it by the merc's tier-1 item (t1Wp) |
| The world level | 1 + 0.128 a rung, never under the squad's level | the rungs of the whole game spread over the levels |
<!-- balance:misc:end -->

### Tunables, today's values

<!-- balance:tunables:start -->
| Tunable (tools/balance/tunables.mjs) | Value |
|---|---|
| `INCREMENT` | 0.5 |
| `EFF` | {1:0, 2:0, 6:0.1, 11:0.5, 16:1.2, 21:2.5} |
| `STEPS` | {1:0, 6:0.1, 11:0.2, 16:0.3, 21:0.3} |
| `TOGGLES` | {1:0, 6:0, 11:0.25, 16:0.7, 21:1.35} |
| `RELICS` | {1:0, 6:0, 11:0.05, 16:0.2, 21:0.45} |
| `RELIC_SHARE` | {1:0, 6:0, 11:0.05, 16:0.2, 21:0.45} |
| `GOLD_LEVELS` | {1:0, 16:0, 21:0.4} |
| `TOGGLE_NET` | [0.25, 0.35, 0.45] |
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
| `ROOM_BANDS` | [10, 20, 30, 40] |
| `SQUAD_MANPOWER` | 5 |
| `MORALE_STAFF` | {1:0, 7:0, 11:2, 16:5, 21:7} |
| `PRESTIGE_STAFF` | {1:0, 2:1, 6:2, 11:4, 16:6, 21:9} |
| `PRESTIGE_BUILDINGS` | 8 |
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
| `ROOM_RELIC_SHARE` | 0.05 |
| `PRODUCTION_BONUS` | 0 |
| `RECIPE_YIELD` | 4 |
| `RAW_VALUE` | {gems:4} |
| `DRAW_MIN` | 0.1 |
| `TOGGLE_MIN` | 0.2 |
| `LAW1_LEVEL_WP` | [0.379, 1.239, 2.664, 5.513] |
| `LAW2_BAND` | {each:[0.6, 1.45], Tailor:[1.6, 2.4], Scriptorium:[0.35, 1.45]} |
| `SEED_WP` | 3 |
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
| `OFFERS` | [1, 2, 3, 5] |
| `SUPPLY_SPREAD` | 0.333 |
| `GOODS_MARKUP` | [1.5, 2, 3, 4] |
| `RUNG_WEEKS` | 3 |
| `INN_IR_TOP` | 3 |
| `COIN_SHARE` | {easy:0.7, medium:0.6, hard:0.5, nightmare:0.4} |
| `BOX_SHARE` | 0.1 |
| `RELIC_VALUE_STAR` | 4 |
| `RELIC_ANCHORS` | {11:{star:1, n:1}, 16:{star:3, n:1}, 21:{star:5, n:1}} |
| `THRALLS_PER_MASTER` | 4 |
| `THRALL_UPKEEP_SHARE` | 0.75 |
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
| `prestige.purchase` | `[1, 5, 15, 33]` | balance-numbers.md "time": the Prestige any Prestige-holding purchase of a tier holds (research by its build tier, a capped slot by its copy's tier); was [1, 3, 9, 21] |
<!-- params:end -->

## 6. Open questions for the designer

Only what no ruling settles yet (E-0383's fix pass):
1. *(settled: the Forge's Effectiveness does nothing for now, D-1102 point 11)*
2. **The 5★ band reads the nightmare's whole budget** (R75, Claude's reading): 6,569 gold at Lv 21; its gold alone (3,427) let the mean Lv 21 Material reach 5★ under the Gold tier.
3. *(settled on paper, D-1144: the opening simulation staffs the Inn with the founder, the starters' one Leadership merc, for the hires the manpower rows ask, R118)* **Recruits in T1: answered, the follow-up was open** (D-1100 point 31, the designer: "yes inn is the main early hiring source"). Loot and the Prestige ladder deliver about 1.9 recruits by Lv 6 against the 5 the manpower rows need, because the walkthrough never staffs the Inn. To do on paper: the T1-T3 walkthroughs staff the Inn for the hires the manpower rows need, and the loot recruit weight is refit to what is left.
4. *(settled: a medium+ card with fewer than three mercs free stays as built, dealt and unpickable until three can go; the designer, 2026-11-23: "dont bother thinking about medium+ card when 3 or fewer mercs are free???? not relevant??? player can just skip???")*
5. **The edge margin** (R100 step 5, E-0387): at the bare wipe edge a balanced quest of 3 costs 2-3 injuries; `edgeMargin` 0.85 puts it at one (R95's "a balanced fight may cost one"), Claude's reading of point 84's "slight multiplier". The window from a loss to no injury is about × 1.8 in squad power: a squad 15% under the table loses, about 2 × the table takes none.
6. *(settled: a hazard's fail is h of a normal fight, the fractions the designer's, the edge does not count the checks; R101, D-1103 points 216-217)*
7. *(settled by D-1103 point 675, D-1169: the reward check is booked at the designer's `REWARD_CHECK_PASS` 0.3, the lost prize out of the drops where the pull holds a piece, else the gold; the multipliers x1.22.)* Was: **A failed reward check lowers the quest's expected pay** (R96 keeps the table's rewards; R45 the whole expected pay): the prize is now at most 40% of the budget (R101's cap, D-1103 point 212), and a check at the quest level fails 30%. Count the prize at its odds in the table, or raise the pull? Not ruled. D-1144's simulation (R118) reads the engine's odds: with 3 easy cards and the squad's battle skill on 1 in 9 locations' gold curios, the check passes about 36% at a card of Lv 4, so the easy quest's gold over its 1x part is about 18 gold against 34 booked passed, and the same T1 plan ends about 570 gold lower (from the written opening: −257 against +312 at T1's end). The written opening books it passed (R101: "luck thing should not be budgeted"). **Lean: a designer call: count the prize at its odds in the table (the T1 opening about 830 gold, or fewer T1 purchases), or keep it passed and let the player's card pick and the check skills carry it.**
8. **The Map fills a pack slot that assumes fight Effectiveness** (R93's medium × 1.1 and nightmare's T1 / T2 slot): it helps only a check. Whether it counts in the balanced pack (R42) is not ruled.
9. **A dealt line lasts 0.93-0.96 × its length on average** (0.85-1.16, E-0387): the plain line is exact; matching each dealt line's length would take a walk of that line, a per-fight solve (point 143). Fine as a tendency?
10. *(settled: the "at least 1" floor stays, with a leeway of one everyday moodlet's Morale, at most 2, in the thresholds; R34, R109, D-1103 point 504, D-1132; the rival a fixed 1 Morale, so the leeway is 1 at every level and one rival holds no level-up, point 516, D-1133)*
11. *(settled: the Embassy has toggles, Guest Linens / Travelling Cloaks / Jewelled Gifts, and its steps are back on the full row; R106, D-1103 points 500, 503, 506, D-1132)*
12. **Couples come slower than the page's pace** (D-1123's observation, D-1128's paper): Good friend (40) takes chemistry about +3 or more and an interaction most weeks, which only the core squad's 3 pairs get, so a company holds about 0.6 Good-friend pairs and, with the orientation match about half the time, about 0.3 couples in the long run, against the page's 1 couple in 10 mercs by week 40. Friendships are on pace or ahead (5 in 8 mercs at week 80 on seed 3, about 8 in a company of 10 at the same rate per pair, against 4-6 by week 40); the notices (one every 2.6 weeks) are the Events page's "one every 2-3 weeks". Claude's romance numbers (from Good friend, 10% a good interaction) are the levers; not moved.
13. *(settled: the calm after a hard week is removed, D-1103 point 502; D-1153: one random roll a week from week 10, the director deals 0.20 bad, 0.41 good and 0.18 mood events a week at every tier, R111)*
14. *(settled: a raid sits at the world level, D-1103 point 501; D-1131: the table's squad wins it at its difficulty's odds and answers it at every tier, R114)*
15. *(settled: the full take, into debt, stays (2× since D-1103 point 638, was 2-3×); the designer, D-1103 point 516: "lost raids is fine since theyre easier now"; R114, D-1133)*
16. *(settled: raids every 15-21 weeks, D-1103 point 1257 (was 10-14, point 515); Raided's 8 weeks now end before the next raid, R115)*
17. **"Mostly scary" late** (D-1126's open question 1; R110, R111): the scheme's gates are all in weeks 10-35 and its weights symmetric by star, so from week 35 the pool never changes: good events outnumber the bad 2 : 1 at every tier and a 3★ or bigger bad one comes about once in 20 weeks (mostly the escape). No existing formula ramps it; a week or tier ramp (the scariness curve by tier, the good side's weight falling, or the good side a step under the bad per star as D-1126 had) is a design call.
18. *(settled: the Windfall Cart's size was a bug, D-1103 point 505; D-1131: 1-2 × a merc's WP as the table reads it, base WP × (1 + the row's Effectiveness) at the board's world level, R111)*
19. **A danger on a quest of 2-3 fights** (R117, E-0410): the stronger normal fights wear the squad more and the wear reaches the boss (R101's S ÷ S′), so Blood Moon is × 1.57 the threat on 2 fights (a merc falls before the boss on 3: past the closed form), a regional danger × 1.34 / 1.49, Dread Fog × 2 on 2 (a merc falls on 3), against the pay's × 1.4 / 1.25 / 2: the "same share" holds on one fight only. Pay by the card's fights (rewards = the threat − 1: +57%, +34% / +49%), keep the shown +40% / +25% (simple to read, a little short), or put the danger on the boss's fight only?
20. *(settled: D-1103 point 1014: the War Room, the Contracts Office and the Broker's Hall have no toggles; each pays at the row's Effectiveness target x its own over the row's tier steps, as the paper always budgeted)*

21. **T1 now lasts 39.5 weeks** (R50, D-1139): every production building opens at T1 (D-1103 points 526, 547), so T1's tree holds 98 purchases (their research and Build, their T1 yields, every building's T2 step bought in T1; was about 50), and at 2 a week with `BOUGHT` 0.8 Lv 4-6 take 10.8 weeks each (was 5.6; Lv 1-3 stay the designer's 1 / 2 / 4). Derived, and game length is not a target (D-1032). The one number that could move it is `BOUGHT` (Claude's 0.8, the share of a tier's purchases a company buys by its peak, one number for every tier): a company may not open every workshop in T1. **Lean: keep** (derived; the pressure stays, gold has a use at every level).
22. **The thralls' Terror per good at 2 / 4 / 4 / 4 options** (D-1103 points 606, 608): Claude's lean taken so the pass was not blocked: the mercs' formula unchanged (R38), so a dread item draws Y 0.202 / 0.661 / 1.420 / 2.938 WP and a thrall's upkeep stays the peg's (R37): no number moved. **Lean: keep.**
23. **From T2 on a tier asks the same number of goods as before, not one more** (R36, D-1103 point 607: "for T2 -> T3 youll have to see if its better to +1 or just keep same as b4"): the count is the row's Morale goods a merc over its item size (R31), and the seventh need moves neither (the table holds, point 606); one more would need an item size rule of its own (no formula gives one) or more Morale a merc than the table has. The seventh need's options lower the completeness instead (T2 17%, T3 8%, T4 5%). **Lean: the same.**
24. **No stone, clay or hides at the start** (R25, R26, D-1139, D-1165): a T1 purchase (Lv 1-3, every build, yield and room) pays wood alone on every line, so stone, clay and hides enter with the T1.5 purchases (Lv 4-6, the T2 steps among them): clay from the Work Yard's clay yield, stone and hides from the stall (the walkthrough builds no Mine and no hides yield); their lowest points are 0. **Lean: keep** (derived); a fixed starting stone like `START_WOOD` would be the designer's.
25. **Clay has a maker from Lv 1 on the walkthrough** (R25, `WALK_MATERIALS`, Claude's plan): the T1.5 rows of the Yard and Halls lines pay half in clay and nothing the company starts with makes it, so the walkthrough buys the Work Yard's clay yield at Lv 1, ahead of its T1.5 buys; its eight named buys by Lv 2 (the Library, the Mess Hall, the Farm, the clay yield; the Tavern, the water yield, the Contracts Office, the Market) are T1 and pay wood (D-1165). From the stall the tree's T1 mix is wood alone and its T1.5 mix clay 31%, hides 25%, stone 25%, wood 19%. **Lean: keep.**
26. **The pull's goods pay a purchase's goods part whatever good they are** (R47, R80; E-0411's audit): the key row counts every good the pull deals against the goods part (a looted good frees producer work, D-1100 point 11), while a cost takes only its line's two materials (D-1136). At T3-T4 the pull's goods (20.6 / 96.9 WP at Lv 14 / 19) exceed the goods part (17.7 / 33), so the paper's stall buys nothing there, and a real company short of steel or rugs pays the markup the table does not count. Counting only the pull's materials (tracked by name) would raise the stall's share and cut the T3-T4 prices a good deal. **Lean: keep for now** (the table is a weekly WP ledger, R1: a freed producer can make the material) and look again with the designer's playtest.

27. **The engine's T1 company makes about 75-80% of the T1 rows** (R118, D-1144): with three starters (the Librarian a whole merc making Prestige, not goods), recruits at Lv 1 (R68), the founder's Inn weeks (the starters' one Leadership merc, D-0309's guarantee; a staffed week is one recruit and no quest), and the common skills' 1★ star cap (Nature and Athletics stop at Lv 5: XP x0.2 past it, so the Farm, Work Yard and Garden hands are Lv 5 at the T1 peak against the row's Lv 6), the simulation's stock falls through T1 to its lowest in the third winter (weeks 32-35), and the written opening pays it: 39.82 vegetables, 32.77 water, 35.15 wood, 4.55 clay and 260 gold (was 7.15 / 9.42 / 10.1 / 3.05, 130). The table's rows (R1, R22: every producer at the row's merc WP) stay. **Lean: keep the rows and the derived opening** (R24's own method; the rows are the average company the later tiers stand on), or say if the T1 rows should read the engine's company instead (Lv 3-6 production about 7.3 / 13.3 / 19.9 / 24.5 WP against 10.3 / 15.8 / 22.6 / 30.8).
28. *(settled: the early limit is 10 at Lv 4, the row + 1 after it, 36 at Lv 21; the rooms' bands 10 / 20 / 30 / 40; D-1161, D-1103 point 648; R77, R121)*
29. **The tier step's price and materials, Claude's reading** (D-1103 points 619, 620, 622; R17, R49, R122): every tier step at its tier's peak row's price (T1 → T2 3.9 WP: 26 gold + 1.3 WP), the last of its building's buys, a T(k−1).5 purchase; the T1 step pays its line's T1.5 row (clay + stone Yard, wood + stone Works, clay + hides Halls; D-1165 folded `step1` into it). No stone or hides at the start: the first step waits on the Market's stall, a Mine or the Hunter's Lodge (hides need Survival 3). **Lean: as built; confirm.**
30. **The grace pool's details, Claude's** (R119, D-1103 point 612): it starts full (3), regains one in weeks 12, 24, … (capped at 3), is read once a resolved week (previews show, never spend), and a short week is either in use over held or the held reading under a paid rung. **Lean: as built.**
31. **The rooms at build follow the manpower row at Lv 2: 4 → 3** (`base.dormRooms[0]`, D-1144): the 4th merc buys a room (14 gold + 0.7 WP) at Lv 3. A fixed 4 (D-1073's "room for one hire") would be the designer's. **Lean: keep derived.**
32. **The opening simulation's plan is Claude's** (R118): the need buildings and the Inn bought ahead of the tree's rate, the Garden staffed once Prestige binds, the specific skills by the expected recruit, the third starter a fighter (75% of starts). A start whose second fighter is the Librarian, or with no Survival or Tailoring recruit by Lv 5-6, holds a level on Medicine or Clothing (the stall's herbs and linen are the player's gap filler). **Lean: keep as the paper's standard player.**
33. **T1's rungs are priced on the table's smoothed held** (R41, R11; D-1101 point 5): the simulation's whole staff (one Librarian, then the Gardener from week 7) pay rung 0 at week 7 (the table: week 3) and the rungs after it in lumps. Reading T1's "held the week it falls due" from the simulation would price them on what a company holds. **Lean: keep the table's** (the designer's "option 1 is fine"), the simulation shows the lag.
34. **Lv 1 → 2 takes two weeks in the engine** (R28's one week, R103): research needs Prestige free and held is 0 until the first End week, so nothing that costs Prestige (the Mess Hall's research) can be bought in week 1; the walkthrough's Lv 1 serves Food. **Lean: a designer call: let the first research cost no Prestige (the Library's held arrives after it), or accept two weeks.**
35. **What is "too much" of a good or of gold** (R118, D-1103 point 652: "you never feels like you have too much rss"): no rule sizes a pile, so the simulation shows each good's and the gold's largest stock over T1 in weeks of use (on today's paper: water 7.6, wood 8.2, clay 8.1, vegetables 3.4 weeks of draw; gold 12.3 weeks of T1's mean spend, at week 1 from the derived opening). **Lean: too much is a good above the forecast's 4 weeks of its draw (R104's `forecastWeeks`, the stock a sensible player holds for a coming winter) past its winter stock-up, and gold above 4 weeks of the mean spend once the opening's cushion is spent (from the Market's week); both then become R118 assertions.**

36. *(settled: a half lasts as long as its purchases take, its boundary derived where the tier's TX purchases run out at its rate and each half priced at its middle week, D-1103 point 669: "yup"; R122, R29 holds)*
37. *(settled: a building opening past T1 buys its step to that tier with its build (TX) and its tier-1 one-offs clamp to that tier, D-1103 point 669: "yup"; R122)*
38. **Claude's readings in the half-tier build** (D-1165): a worker slot (its own ladder, D-1066) pays its tier's TX row and counts as a TX purchase on paper (its price row, the tier's middle level, ends TX); the Relic slots and the Auto tiles research are T2.5 purchases (the Auto tiles keep their gold, one T2 tier price); the gold levels keep one T4 tier price; the Skill Star-up (switched off, D-0632) pays its target tier's TX.5 row (the old tier rows from T2). **Lean: as built.**
39. **R35 at Lv 3 (D-1169):** the progress falls 4.24 → 3.66. The walkthrough's stall opens at Lv 3 (`WALK_MARKET`), so from there the goods part a quest does not bring is bought at the markup; and 70% of the reward checks' prizes are lost, partly goods ones. Which line moves is the designer's: `WALK_MARKET`, the opening's cover (Lv 1-2 with gold), or accept a dip at the stall.
40. **R38 at Lv 5-6 (D-1170):** with the captive buildings at T1, thralls live on T1 rows, and late in T1 a thrall's dread goods (1.5 WP a week) outgrow what T1's dread items hold (1.21). The rest is unspent; nothing breaks. Keep (the check then reads from T2), or size T1's dread items at another row (the mercs' formula pegs them at the T1 middle row, Lv 3)?
41. **R87 (D-1169):** the game is shorter (about 460 weeks to Lv 21 since D-1103 point 979; was about 800), so the ladder has fewer consumable rungs (188) than E-0406's reward table has rows (239): its last rows go unused. Re-run E-0406 for the new ladder (its rungs.json comes from the Prestige Ladder page), or trim?
42. *(settled: kept as the Hard game's squeeze; the designer, 2026-12-04: "ok i think its fine. difficlty settings should fix that i think." Lower settings ease it, FT-036; E-0445 has the numbers)*
43. *(settled: the weeks are whatever the derivation gives at 2 / 2 / 1.5 / 1 a week; the designer, 2026-12-04: "49 75 133 207 is fine"; `PURCHASES` and `GRIND` stay)*
44. *(settled: R125's band 0.6-1.45, the Tailor 1.6-2.4, the Scriptorium 0.35-1.45; the designer, 2026-12-04, on the readings and the band: "the rest are fine".)*
45. *(settled: one seed count, `base.seedUnits` 8, the flowers' and mushrooms' seeds about 7.6 WP; the designer, 2026-12-04, on the readings and the band: "the rest are fine".)*
46. *(settled: "10 wood" read as 10 WP; the designer, 2026-12-04, on the readings and the band: "the rest are fine".)*
47. *(settled: "readjust" read as the item sizes staying; the designer, 2026-12-04, on the readings and the band: "the rest are fine".)*
48. **The quest buildings' toggles sit outside the row (D-1103 point 1268).** The War Room's, the Contracts Office's, the Inn's, the Reliquary's, the Training Ground's and the Embassy's toggles draw goods the Core Balancing Table does not count: about 0.33 / 0.68 / 0.86 workers at Lv 11 / 16 / 21 for a merc company (E-0447 `rework.mjs`), today paid from the 2 manpower between the row (34) and the top limit (36). Keep them outside, as what the spare manpower is for, or count them in the row (a slice of the Prestige or Morale share)?
49. **R58: the medium odds add to 90 (D-1103 point 1114).** Your table, "39.5 / 39.5 / 10 / 1 / 0 / 0", adds to 90, so the game normalizes it and medium's Rare is 11.1%, not 10% (R58's check). Make Common and Uncommon 44.5 each (Rare exactly 10%), or keep the table as weights (R58 then reads 11.1%)?

Settled 2026-11-22: the War Room's Medium quests upgrade at tier 2 (E-0383, following D-1100 point 26); production counts the Morale staff at the Effectiveness they work at (real output, Claude's: a derivation); a Material made outside loot is worth the easy quest's loot part (1 − 70%, derived); the Prestige a purchase holds reads the tier peaks (D-1100 point 16); Lv 21 is 250% (D-1100 point 17); target completeness is a guideline (R36, D-1100 point 20); tier-3 goods wait for T2 (R84, D-1100 point 21); the in-tier dip in the progress share is fine (R48, D-1100 point 22); the table never buys goods with the squad's gold (D-1100 point 23); the 1★ Random and Specific Skill XP items at half (D-1100 point 25); easy through T1 (R44, R85, D-1100 point 26); Gold is a rarity tier of its own (R56, R61, D-1100 point 28; points 24 and 27 superseded); nightmare's Skill XP at 4★ (R66, D-1100 point 29); the old Unknown worth retired (dead code, E-0383). Squads of three in T2 (D-1104's audit, the old point 4): answered by D-1105, the squad by difficulty: easy 2, medium, hard and nightmare always 3, the third slot opens when a medium+ card is picked, the War Room's Squads of three upgrade removed (R9).
