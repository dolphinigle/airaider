# Balance: the one balance document
The one home for airaider's balance: how a pass runs, the core principles, every current rule with the designer's words and its check, the Core Balancing Table (Lv 1-21), the derived blocks and the open questions (D-1100 point 9).

The designer, verbatim (2026-11-22, D-1100 point 9): "have one key balance document that includes the balancing table, and ALL the latest updates / rules on it. whenever we make new one, put it there, and remoe obsolete ones as you do." / "ok name it Core Balancing Table." A rule lives here and nowhere else; its decision record is the evidence, not the rule. Retired methods, old passes, the old spines and the rejected patches are in [docs/archive/balance-history.md](../archive/balance-history.md): history, not rules.

**Contents**
1. Start here: how a pass runs, how a ruling enters, the tools
2. Core principles
3. The rules (R1 to R83), then "Notes, not checked" and "Who sets each tunable"
4. The Core Balancing Table, and `--check`'s indicators
5. Derived blocks
6. Open questions for the designer

## 1. Start here

**The goal** (the designer, 2026-11-18, opening the balance walkthrough): "Goal is for game to feel balanced: progress is made, nothing feels too cheap, and the fun in close calls or shortages." Every rule below serves it.

**How a pass runs, in order:**
1. **Read this document** in full: the principles, every rule, the table. A rule a pass did not touch still binds it (principle 9).
2. **Pen and paper only.** The paper is `tools/balance/` (the derivation and its math). No bench, no auto-player, no seed run and no text-UI run until the designer is playtesting (principle 4).
3. **Re-derive.** Move a tunable in `tools/balance/tunables.mjs` (the only numbers a pass moves), never a derived number; run the derivation; repeat. Every column re-derives after a tunable moves (D-1052).
4. **`--check` clean, with every rule passing.** `node tools/balance-table.mjs --check` lists the indicators; each rule below names the assertion that proves it. A rule marked "not yet checked" is checked by hand and listed in the pass's report until its assertion exists.
5. **A fresh zero-context audit of the whole rule list**: an agent with no context reads this document and the paper and goes rule by rule (E-0383's briefs are the model). Its misses are fixed in the formula and re-derived; a miss no rule settles goes to section 6, never guessed.
6. **Write the game's numbers** (`node tools/balance-apply.mjs --dry-run` first, then without the flag; `--check`'s `apply` indicator is empty after it), and **tell the designer it is ready to play.**
7. **Only while the designer plays, a little benching.** A run that disagrees with the paper goes back to the paper: reproduce it there first (principle 5), then fix the formula. The auto-player stands for a sensible player: a run that fails on a habit no person would have fixes the habit, never the numbers.

**How a new ruling enters**, the same turn the designer gives it:
- it becomes a rule line here (the rule, the designer's words verbatim with the decision id, the row it reads, its check, its status), and its decision record keeps the full words;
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
- **Check:** `sum` (consumption against production: (manpower − Morale staff) × merc WP + Morale staff × base WP × (1 + E − the toggles' share)).
- **Status:** BROKEN (E-0383): since E-0380 the rows leave the squad's WP out: Lv 1 3 of 4 WP, Lv 3 6.1 of 10.3, Lv 21 1,055.5 of 1,271.6. Of the 216 WP the check flags at Lv 21, 112 is the squad's; the other 104 is the Morale staff at E − toggles, which the check must count there (it is not missing).

**R2. A merc's WP = (1 + 0.5 × (L − 1)) × (1 + the row's target Effectiveness).** Lv 1 is fixed at 1 WP and 0%.
- Designer: "base WP is 1, each additional level adds 0.5?" (D-1051); "this "merc WP" already includes the target effectiveness" (2026-11-18).
- **Reads:** every row's Merc WP (`INCREMENT`, `EFF`).
- **Check:** not yet checked.
- **Status:** holds.

**R3. Consumption = production at every row; progression is the gap to the level below.** A merc at L makes P(L) and consumes the row below's.
- Designer: "we DONT want progression share -- we want consumption = production on each level. th ereason is because these are actually "one level higher". so in practice, player consuption will be at the level one below it, and the "gap" will be their progression share." (2026-11-18).
- **Reads:** every row.
- **Check:** `sum`.
- **Status:** BROKEN (E-0383): as R1.

**R4. Every row's shares sum to 100% of production:** Morale + Prestige + decay + surplus, each a column, no hidden slice.
- Designer: "so say morale was 50% and prestige was 50%, then turn to 49% morale 49% prestige 2% decay." (E-0380, D-1087).
- **Reads:** every row.
- **Check:** `shares`, but it divides by consumption, which is itself Morale + Prestige, so it cannot fail (audit A miss 3); it must divide by production.
- **Status:** BROKEN (E-0383): no decay column is shown (Lv 3 reads 65 + 33 + 0 = 98%), and the check cannot fail.

**R5. Decay is a share of every row: half the average decay rate comes from Morale and half from Prestige** (Claude's reading of the designer's "1% from morale 1% frmo prestige", whose example was 2% decay).
- Designer: "pls compute AVERAGE decay, including appropriate warehouse upgrades there. average the perishable/non perishables." / "decay is PERCENTAGE right? just put the asme percentage as decay in table." (E-0380, D-1087 point 3); "it comes from both? 1% from morale 1% frmo prestige???" (D-1100 point 13).
- **Reads:** every row: (the goods rate + the perishable rate) / 2 ÷ the Warehouse's Effectiveness.
- **Check:** not yet checked.
- **Status:** BROKEN (E-0383): decay comes out of Morale only and has no column.

**R6. Prestige and the need buildings' staff are company consumption; only the goods the needs draw are per merc.**
- Designer: "Prestige is NOT consumption per week per merc. its PER company." / "so somewhere you have to multiply/divide it by the expected MANPOWER at that level." / "its the same for the morale-providing worker slots, its not consumption per merc" (2026-11-18).
- **Reads:** every row's Prestige WP, Morale staff WP and Morale WP a merc.
- **Check:** not yet checked.
- **Status:** holds.

**R7. Prestige WP is what the Prestige staff and their toggles make; Morale is the rest** (the Morale share is derived, D-1031 point 3).
- Designer: "yes. Prestige is CONSUMPTION. for example, the library staff is the prestige consumption for early game." (2026-11-18).
- **Reads:** every row: Prestige = staff × merc WP + staff × base WP × the toggles' net (D-1024).
- **Check:** not yet checked.
- **Status:** holds.

**R8. Manpower and its split are the designer's rows:** manpower 4 / 4 / 5 / 6 / 7 / 8 at Lv 1-6, 18 at Lv 11, 27 at Lv 16, 34 at Lv 21, whole numbers between; squad / producers / Morale staff / Prestige staff 3 / 13 / 5 / 6 at Lv 16 and 3 / 15 / 7 / 9 at Lv 21; producers are the rest.
- Designer: "the manpower should be smoother btw" (2026-11-18); "11 merc at lv 6 is a tad too high i think, i think 8 isprobably better. so progression early is nicer, e.g., 3 -> 4 -> 5 -> 6 -> 7 -> 8" (D-1046); "the initial manpower should be 4 i think?" (D-1073); "ok i think +1 manpower at 16 and 21 with this change" (D-1070).
- **Reads:** every row (`MANPOWER`, `MORALE_STAFF`, `PRESTIGE_STAFF`).
- **Check:** `split` (no row under 0 producers), `places` (Prestige staff within the 9 places, D-1017).
- **Status:** holds.

**R9. The squad is 1 at Lv 1, 2 from Lv 2, 3 from Lv 12; the squad column is all the gold-gaining work** (quests and captive lessons, up to 3 units).
- Designer: "6 is basically stil "T1", its Peak of T1. so meaning for 11 its still T2 and hence squad is likely still 2 not 3." (2026-11-18); "so for the pillar just fold into the squad one, assume player spend 3 units on "gold gaining activies" basically." (D-1094 point 36a).
- **Reads:** every row's Squad (`SQUAD`).
- **Check:** not yet checked.
- **Status:** holds (its WP missing from the sum is R1).

**R10. Producers are what the goods need, never what is left over;** the worker places bought follow from the goods (D-1069 point 4).
- Designer: "at level 6 only two producers seems extreme?" (2026-11-18); "bought worker places: pls see my guide earlier." (D-1069).
- **Reads:** the tier peaks: each building's producers = its goods' work / the merc WP.
- **Check:** not yet checked.
- **Status:** BROKEN (E-0383): reads the Morale goods short of the squad's WP (audit A miss 2).

**R11. No Morale staff until the bought place (0 at Lv 6); Prestige staff are capped by the 9 places** (D-1017).
- Designer: "i think moralse staff should still be 0 there." (2026-11-18).
- **Reads:** `MORALE_STAFF` 0 to Lv 7, then 2 / 5 / 7 at Lv 11 / 16 / 21; `PRESTIGE_STAFF` 1 / 2 / 4 / 6 / 9 at Lv 2 / 6 / 11 / 16 / 21.
- **Check:** `places`.
- **Status:** holds.

**R12. Morale (and Captive) buildings have no toggles;** they run at the row's Effectiveness less the toggles' share, their staff's Morale WP is read there, and production counts their staff there (R1; Claude's, D-1100 point 19). The exceptions keep their toggles: the Captive Market and the Torture Chamber (D-1068). Prestige buildings run the full row; the Arsenal and the Forge keep their own Effectiveness.
- Designer: "morale buildings should not have toggles, and instead, just calc their mathing accordingly. this is fine because morale is basically "independent" of other maths." (2026-11-18T17:29).
- **Reads:** every row's "Morale buildings' Effectiveness" (10 / 25 / 50 / 105% at Lv 6 / 11 / 16 / 21).
- **Check:** not yet checked.
- **Status:** holds.

**R13. Morale and Prestige ARE WP; only gold has a rate.** Shown ×10 like gold: 1 WP = 10 gold = 10 Morale = 10 Prestige; the engine stores the shown numbers.
- Designer: "are you dumb? didnt we go through this? morale is WP. it doesnt matter if its from staff directly or from goods, which is also WP from goods who are made by staff???" (2026-11-18T17:05); "a key tunable is that you must decide what is the conversion rate from WP -> gold. 10? 100?" (2026-11-18; 10 a WP accepted by the designer as a starting point, 2026-11-19: `WP_TO_GOLD` is the designer's).
- **Reads:** `POINTS_PER_WP`, `WP_TO_GOLD`.
- **Check:** not yet checked.
- **Status:** holds.

### 3.2 The tier anchors

**R14. A threshold row is its tier's peak:** Lv 6 / 11 / 16 / 21 are the peaks of T1-T4; a tier opens the level after (T2 at Lv 7, T3 at 12, T4 at 17).
- Designer: "6 is basically stil "T1", its Peak of T1." (2026-11-18).
- **Reads:** `TIER_PEAK`, `TIER_START`.
- **Check:** not yet checked.
- **Status:** holds.

**R15. The middle-level anchor: a per-tier number is read at the tier's middle row, Lv 3 / 9 / 14 / 19** (a tier's one price, an item's size, a battle item's value).
- Designer: "i think you should derive it at the middle. for example, T1 is level 1-5 right? so pick elvel 3." (2026-11-18); "didnt we mention we are balancing on the AVERAGE? i.e., T1 is 1-6, and use level 3 numbers, etc???" (the designer, 2026-11-22: E-0383's README, "Question").
- **Reads:** `TIER_MID`.
- **Check:** not yet checked (E-0383's fix pass: each per-tier value equals its formula at `TIER_MID`).
- **Status:** holds as a method; the Lv 3 row it reads is short (R1), so X1 is wrong (R30).

**R16. Target Effectiveness 0 / 0 / 10 / 50 / 120 / 250% at Lv 1 / 2 / 6 / 11 / 16 / 21, linear between.**
- Designer: "(1) 6 target should be changed to 10 ... 16: eff should be increased to 120 ... 21: 250 target eff" (2026-11-18); on D-1079's 240%: "fix it" (D-1100 point 17).
- **Reads:** every row's Effectiveness (`EFF`).
- **Check:** `split` (the sources sum to the target).
- **Status:** BROKEN (E-0383): the tunables still hold `EFF[21]` 2.4 and `GOLD_LEVELS[21]` 0.3; the fix pass moves them to 2.5 and 0.4. Until then the generated table and walkthrough rows show 240% at Lv 21.

**R17. The target splits over named sources; a tier step is bought in the tier before its own.** By source, a typical production building at its tier's peak:

| Lv | Target | Tier steps | Toggles (net) | Relics (building + room) | Gold levels |
|---|---|---|---|---|---|
| 6 | 10 | 10 | 0 | 0 | 0 |
| 11 | 50 | 20 | 25 (one at 25) | 5 | 0 |
| 16 | 120 | 30 | 70 (two at 35) | 20 | 0 |
| 21 | 250 | 30 | 135 (three at 45) | 45 | 40 (four levels; Claude's, D-1100 point 17) |

- Designer: "11: 20 from tier steps, 25 from toggles, 5 from relics (just combine both relics). 16: eff should be increased to 120. 30 from tier steps, 70 from toggles, 20 from relics (both merc and room)" (2026-11-18); "so at T6, you should be doing all the T1 stuffs PLUS UPGRADING IT TO T2 but not purchase any of the T2 upgrades. same with level 11, 16" (D-1079). The T2 step is a T1 purchase at the T1 price; Fittings is removed (D-1079 point 2).
- **Reads:** the tier peaks (`STEPS`, `TOGGLES`, `RELICS`, `GOLD_LEVELS`).
- **Check:** `split`; that `STEPS` equals the steps bought by each peak: not yet checked.
- **Status:** BROKEN (E-0383): `GOLD_LEVELS[21]` is still 0.3 against the row's 40 (R16).

**R18. A row's target counts net Effectiveness; a toggle shows twice its net and draws goods worth its net × the building's base WP.** One toggle a tier from T2, raised a step each tier: net 25 / 35 / 45%. Its upgrade is a −/+ spending level, each step behind an upgrade (D-1023).
- Designer: "it hsould be based on WP only right? os for example, say we want a toggle to add 25% EFFECTIVE effectiveness. then we can make the tooltip say: "+50% effectiveness, and the cost is wp proporpitonal to 25% of the building WP?" (D-1024); "toggle inputs, for example, are NOT consumptions. they are just effectiveness boost" (2026-11-18).
- **Reads:** `TOGGLE_NET`, `TOGGLE_SHOWN`; the toggles block.
- **Check:** `toggle` (one worker's draw between 0.2 and 60 units).
- **Status:** holds.

**R19. A toggle draws a good of its own tier;** a lower-tier good on a higher toggle is fine.
- Designer: "T2 on T3 is a mistake in general." and "T1 as T2 is fine" (D-1043).
- **Reads:** the toggles block.
- **Check:** not yet checked.
- **Status:** holds (every T3 and T4 toggle draws its own tier's good).

**R20. Gold levels open only in T4, +10% each, each next ×1.5 in gold;** off production a level also holds Prestige (one system, D-1018). Four levels by Lv 21 (40%: they give the 10 points the tier steps no longer give; Claude's, D-1100 point 17).
- Designer: "(1) gold levels should only appear in T4." (2026-11-18); "gold upgrades should be +10% each." (D-1023).
- **Reads:** `GOLD_LEVELS`, `GOLD_LEVEL_PCT`, `GOLD_LEVEL_GROWTH`.
- **Check:** not yet checked.
- **Status:** holds.

**R21. Traits are out of the split.** A worker's trait stays a per-worker ±.
- Designer: "traits should not be in the table." (2026-11-18).
- **Reads:** the split.
- **Check:** not yet checked.
- **Status:** holds.

**R22. The worker star goal is 4★; the table keeps Job skill = the merc's level.** 4★ workers (cap Lv 17) carry a base to Lv 16-17; going on to Lv 21 needs 5★ workers, and finding them is the endgame.
- Designer: "the key table is fine. the goal is 4* worker, pls update. so that reaching level 16-17, then trying to get to 21 is part of the "endgame"." (D-1100 point 7); "yes so midgame/late you need to find better workers is part of the design" (D-0937).
- **Reads:** Lv 16-17 (the star cap, D-0298: 4 levels a star + 1).
- **Check:** not yet checked (printed in the indicators' "Left open").
- **Status:** holds.

### 3.3 The opening

**R23. Lv 1 gives no progression; the pressure eases at Lv 2.**
- Designer: "at level 1, progression WP should be 0. do you know why?" / "yes, because intiially we want pressure on them, and that the pressure is immediatley eased on elvel 2. so we should have a level 2 row in tah table instead." (2026-11-18).
- **Reads:** Lv 1 and Lv 2.
- **Check:** not yet checked.
- **Status:** holds.

**R24. Lv 1 and Lv 2 may run a negative surplus (their Morale share over 100%); the derived starting stock and gold pay it. From Lv 3 on a row's surplus is not negative.**
- Designer: "the morale share at level 1 and 2 should be more than 100% then. it is compensated by starting goods." (D-1045); "the level 1/2 part should be smoothed out by starting stock/gold" (2026-11-18); "didnt we had a long discussion before where we are OK with early games (level 1-2) being "negative", i.e., the suprlus is negative, since its covered by starting goods?" / "yes take today." (D-1100 point 8).
- **Reads:** Lv 1-2 (and Lv 3+ for the floor); the opening block.
- **Check:** not yet checked (E-0383's fix pass: a surplus under 0 only at Lv 1-2; the opening equals the summed Lv 1-2 shortfall).
- **Status:** BROKEN (E-0383): Lv 1's Morale share is 80% with a +18% surplus, Lv 2's 80% with −32%; with the squad in (X1 0.404) Lv 1 is 121% and Lv 2 about 106% (audit A).

**R25. The opening is a ledger by good:** each good's opening stock is its lowest point; no good runs under 0; food, water and wood from Lv 1, herbs next, linen last; no linen and no herbs at the start; the Market's stall only once the Market stands.
- Designer: "the idea is 1-6 starts with just food, water, wood. then add herbs. then add linen (the order of herb/linen doesnt matter)" (D-1052); "(1) start with 0 linen and make it "normal" for when starting out to be missing out of linen needs." and "to smooth out early game, i think i also want to make herbs by default have zero stock." (D-1046).
- **Reads:** Lv 1-6, the opening block.
- **Check:** `opening` (herbs or linen short with no stock).
- **Status:** BROKEN (E-0383): the T1 walkthrough buys at the stall from Lv 2 (0.6 / 0.8 WP at Lv 2 / 3) though the Market is not in `WALK_ORDER` (audit A miss 5).

**R26. Starting wood is about 10** (10, or the derived value if it is higher); the other starting goods as derived.
- Designer: "wood is particularly important because it gates buildings, so you have to have a decent supply at first. i suggest starting with 10 wood as starting point." (D-1100 point 5).
- **Reads:** the opening's starting stock.
- **Check:** not yet checked (E-0383's fix pass: the starting wood = 10, or the derived value if higher).
- **Status:** BROKEN (E-0383): `params.ts` has 4.44 wood, and a hand edit would be overwritten by the next apply (audit B miss 3).

**R27. A path a player can skip stays viable;** the paper models the standard path.
- Designer: "a company can FORGO linen if they instead tunnel focus to, say, mess hall upgrade and providing T2 goods early. but yea for balancing do the above instead." (D-1045).
- **Reads:** the T1 walkthrough's "With no linen ever" column.
- **Check:** not yet checked.
- **Status:** holds.

**R28. Lv 1 → 2 takes one week, 2 → 3 two, 3 → 4 four;** T1's other levels share the rest of its weeks.
- Designer: "you need to make leveling to level 3 a lot faster. I suggest: 1->2: one week. 2->3 two weeks. 3->4: four weeks." (D-1079).
- **Reads:** `LEVEL_WEEKS`; the time block.
- **Check:** not yet checked.
- **Status:** holds.

**R29. Gold always has a use** at every level (purchases, the backlog, the next tier's first buys).
- Designer: "w/e. the point is there MUST be something player wants to buy with gold, be it resources, upgrades, etc." (D-1046 point 2b).
- **Reads:** the walkthroughs' gold column.
- **Check:** not yet checked.
- **Status:** holds.

### 3.4 Morale and items

**R30. The T1 item X1 = the Lv 3 row's Morale goods a merc ÷ the basic needs drawn there (4), with the squad's WP in: about 0.40 WP.**
- Designer: "you can do the level 3 anchor, i think its fine." (D-1052); "(1) why does gold become morale? but yes generally through market with markup, but i thought the main way isnt by converting gold. its by NOT doing quest for that week and assigning the quest doers to production buidigns? gold and quests are mainly for PROGRESS." (D-1100 point 10). The formula is D-1053's derivation (X1 over the needs drawn at Lv 3, with the squad in).
- **Reads:** the Lv 3 row, the T1 middle: X1 × 4 × manpower = manpower × merc WP − Prestige − decay.
- **Check:** not yet checked (E-0383's fix pass).
- **Status:** BROKEN (E-0383): X1 is 0.20 (the Lv 3 row's Morale goods 0.80 a merc); the rule gives (10.25 − 2.05 − 0.12) / 5 / 4 = 0.404 (audit A).

**R31. An item at spending level t draws X_t = X1 × P(mid_t) / P(mid_1);** a higher-tier item never draws less than a lower one.
- Designer: none beyond R15 and R30; the formula is D-1048's derivation.
- **Reads:** Lv 3 / 9 / 14 / 19.
- **Check:** not yet checked.
- **Status:** BROKEN (E-0383): through R30, 0.65 / 1.40 / 2.83 WP against 1.32 / 2.84 / 5.76.

**R32. Consumption rises only with what the player turns on;** an item draws its spending level's whole size, and [+] raises any item, on every building.
- Designer: "(2) thrall items -- what do you mean [+] does nothing???? shouldnt the formula is exactly the asme with mercs??? in fact, the [+] is UNIVERSAL isnt it for ALL buildings??????????" (D-1069).
- **Reads:** the Morale block.
- **Check:** not yet checked.
- **Status:** holds.

**R33. Tiered-up goods share the upper tier's budget,** each WP counted once.
- Designer: "remember goods can be "tiered up" yea? so they should be balanced together for the upper tiers. ... it should also COUNT the T1 goods because they can be "tiered up" to T2. and make sure not to double count." (2026-11-18).
- **Reads:** the Morale block's options (a tier's items + the lower goods raised to it + its rooms).
- **Check:** not yet checked.
- **Status:** holds.

**R34. The Morale to reach a level = the greatest convex minorant of 10 × what a merc on the row below gets on the walkthrough,** floored, its steps never shrinking.
- Designer: "lv 1 morale couldnt be met they should have made level 1 morale met by just building mess hall for example? like adjust the morale threshold??" (2026-11-19); "60 -> 70 -> 90 would be much beter because the graph isnt snaky, just convex (convex is fine)." (D-1057).
- **Reads:** every row below the level.
- **Check:** `morale` (over what a merc gets, a shrinking step, not more than the level below).
- **Status:** BROKEN (E-0383): the method holds, but "what a merc gets" reads the Morale goods short of the squad's WP (R1), so every threshold is low (audit A miss 2).

**R35. No row falls behind the one before it:** the progress a week, the quest surplus and the Morale a merc only rise.
- Designer: "actually it DECREASES from 6 -> 7???" (D-1058).
- **Reads:** consecutive rows.
- **Check:** `morale` for the Morale a merc; the progress and the quest surplus: not yet checked.
- **Status:** holds (the progress is flat from Lv 20 to 21, the cap).

**R36. Target completeness: a type's budget is spread over the share of its kinds a tier needs done.**
- Designer: "i told you earlier right we have this number the "target completeness", for each tier. This is the "how much of maximum if we do all the previous tier morale stuffs we need to complete to advance to next tier"." (2026-11-18).
- **Reads:** the tier peaks.
- **Check:** not yet checked.
- **Status:** BROKEN (E-0383, lessons 11-18 item 4): the paper reads no completeness since `MORALE_PEAK` was retired (D-1055, Claude's alone); section 6.

**R37. Thralls are pegged to mercs:** one master to four thralls at equal levels, a thrall works by the merc's formula, and its upkeep T = ¾ × (a merc's Morale goods + its share of the staff service + its wage); a thrall gets the same staff service share a merc gets (D-1067).
- Designer: "ok good. lets put z = 3/4 then. so this PEGS one thing right, where a thrall UPKEEP is only 3/4 what a merc upkeep would be? this is the key PEG?" (D-1060); "btw for the quantity you suggest (the 4/1/1), merc needs have entertainer slots right? did you put that into calculation?" (D-1064); "make entertainer provide BOTH MORALE AND TERROR" (D-1067).
- **Reads:** every row; the morale and thralls blocks.
- **Check:** `thralls` (1 master + its thralls net 4/3 of the mercs a point of manpower, on the written params).
- **Status:** BROKEN (E-0383): the merc's Morale goods U in T lack the squad's WP (R1), so the dread item Y1 is 0.112 (audit A miss 2).

**R38. The dread items use the mercs' formula:** Y1 = a thrall's dread goods at the Lv 3 row ÷ the T1 dread items drawn there; Y_t = Y1 × P(mid_t) / P(mid_1).
- Designer: "shouldnt the formula is exactly the asme with mercs???" (D-1069).
- **Reads:** Lv 3 / 9 / 14 / 19.
- **Check:** `thralls`.
- **Status:** BROKEN (E-0383): through R37.

**R39. A thrall's Defiance = the row's Merc WP at its earned level; Control = 4 × its masters' WP at the Torture Chamber's Effectiveness,** a building like any other.
- Designer: "yes defiance should read its earned level." (D-1063); "torture chamber toggle SHOULD BEHAVE EXACTLY LIKE OTHERS: ITS EFFECTIVENESS. at the GUIDE TABLE's standard level + effectiveness it should handle 4 thralls????" (D-1069).
- **Reads:** every row.
- **Check:** `thralls` (Defiance in the engine = the row's Merc WP).
- **Status:** holds.

### 3.5 Prestige

**R40. The Prestige a purchase holds = the tier peaks' Prestige ÷ the purchases bought in the tier.**
- Designer: "for determining prestige cost, yea use the level 6, 11, 16, and 21 prestiges." / "and divide into the buildings etc." (2026-11-18).
- Designer: "the rule is we use 1, 6, 11, 16, 21 to guide first, THEN smooth it over all the other levels. this is because theyre the "jump" levels" (D-1100 point 16).
- **Reads:** Lv 6 / 11 / 16 / 21, smoothed over the levels between.
- **Check:** `prestige` (in use never over held on the walkthrough; a tier never holds less than the one below).
- **Status:** BROKEN (E-0383, lessons 11-18 item 5): pass 1 replaced it with "what the tier's tightest level can hold" (T1 1 at its tightest, Lv 4), Claude's, never ruled; back to the peaks (D-1100 point 16).

**R41. The Prestige ladder is an outside bonus:** its prizes sit outside the progress and the quest budget; a rung lands about every 3 weeks at every level; the manpower the rungs give is the row's manpower at the level reached.
- Designer: "nah prestige ladder shouldb e outside bonus. just scale it so the player keeps getting rewarded every few weeks." (2026-11-18).
- **Reads:** the rows' Prestige held and manpower; `RUNG_WEEKS`.
- **Check:** `manpower` (a level without its row's manpower when reached).
- **Status:** holds.

### 3.6 Quests and progress

**R42. The quest budget = (mercs × the merc WP at the threat's level + the balanced pack's items ÷ the Arsenal's Effectiveness) × the difficulty's multiplier;** the merc WP's Effectiveness is the War Room's. The one quest table:

| Quest | Multiplier | Balanced pack | Odds with it |
|---|---|---|---|
| Easy | 1.75× | none | ~95% |
| Medium | 2× | one T1 | ~80% |
| Hard | 2.25× | two T1 + one T3 | ~70% |
| Nightmare | 2.5× | one T1/T2 + one T3 + one T4 | ~60% (80-90% matched and fully packed) |

- Designer: "shouldnt the item share be part of the calc? for example, say on medium 6. it has a battle item costing 1/4 of the merc wp right? so the calc should be: (2 x 7.2 + 1/4 * 7.2) x 2.5?" / "ok still too high. how about 1.75, 2x, 2.25, and 2.5x?" / "nvm two T1 and one T3 is the way" / "nightmare odds should be fixed is all" (2026-11-18); "war room effectiveness should be change to nicrease the reward budget instead" (D-1019).
- **Reads:** the threat's row; `QUEST`; the quests block.
- **Check:** not yet checked.
- **Status:** holds.

**R43. A battle item's budget is ⅓ / ⅓ / 1.3 / 4.2 of a merc's WP by tier, its value read at the tier's middle row;** the T3 and T4 shares are raised from 1× and 3× for the Arsenal's discount.
- Designer: "let's make T1 and T2 share at 1/3 of a merc Wp, T3 at 1x merc WP, and T4 and 3x merc WP." / "if it makes quest reward too low you can increase the T3/T4 WP cost multiplier" (2026-11-18).
- **Reads:** Lv 3 / 9 / 14 / 19 (`ITEM_WP`); the items block.
- **Check:** not yet checked.
- **Status:** holds.

**R44. One quest a week, the best expected surplus the company can pack for:** medium from Lv 2 (after the Medium quests upgrade), hard from T3, nightmare from T4.
- Designer: none; Claude's close of the time design (2026-11-18), the walkthrough's plan (`WALK_MEDIUM`, D-1055).
- **Reads:** every row's "Weekly quest".
- **Check:** not yet checked.
- **Status:** holds.

**R45. A quest's surplus is its whole expected pay over its 1x part (the squad's WP and its pack: budget ÷ multiplier), in whatever form it is paid.**
- Designer: "quest surplus is quest surplus isnt it, the drops doesnt matter???" (D-1058); "gold and quests are mainly for PROGRESS." (D-1100 point 10). "Over its 1x part" is D-1058's derivation.
- **Reads:** every row's "Quest surplus expected".
- **Check:** not yet checked.
- **Status:** BROKEN (E-0383): the paper takes off only the pack: 7.98 / 25.4 / 115.7 / 319.7 WP at Lv 3 / 9 / 14 / 19 against the rule's 3.88 / 12.0 / 66.3 / 220.2 (audit A miss 1); fix it with R30, or the same WP is counted twice.

**R46. Side incomes are pegged at ½ the quest surplus and never exceed it.**
- Designer: "for now peg side income to be half or a third of quest surplus." / "side income should NEVER exceed quest surplus." / "the share can fluctuate a bit" (2026-11-18).
- **Reads:** every row from the Contracts Office's purchase (Lv 2, `WALK_OFFICE`).
- **Check:** `side` (side incomes over the quest's surplus).
- **Status:** BROKEN (E-0383): through R45, 3.99 / 12.7 / 57.9 / 159.9 WP at Lv 3 / 9 / 14 / 19 against 1.94 / 6.0 / 33.1 / 110.1.

**R47. Progress = the quest's surplus + the side incomes; gold and quests are for progress.** The table converts no gold into Morale; the Market at its markup is a gap filler.
- Designer: "WP pays for progress from quest surplus and other "side incomes", e.g., request boards, relic requests." (2026-11-18); "(1) why does gold become morale? but yes generally through market with markup, but i thought the main way isnt by converting gold." (D-1100 point 10).
- **Reads:** every row's "Progress WP a week".
- **Check:** not yet checked.
- **Status:** holds in form (no gold becomes Morale); its size is wrong through R45.

**R48. The progress share should not drop:** progress grows, and its share of the company's week stays about the same.
- Designer: "the progress WP should get increasingly higher, and the percentage should not drop, ideally should remain roughly the same" (2026-11-18).
- **Reads:** every row's "Progress / company WP".
- **Check:** not yet checked.
- **Status:** BROKEN (E-0383, lessons 11-18): 293% at Lv 2, 35% at Lv 11.

**R49. Purchases a week are 2 / 1.5 / 1 / ½ in T1-T4; a purchase's total price (gold + goods) = the progress a week ÷ purchases a week at its tier's middle row, one price a tier.** The goods are inside the price (a third, Claude's).
- Designer: "so you SHOULD NOT decide number of weeks, insetad you should DECIDE the "number of purchases per week" in that table." / "ok try 2 / 1.5 / 1 / 0.5." / "(for the upgrade cost, rmb the price should INCLUDe material cost. for example, 33 gold can be 20 gold + 1 wood)" (2026-11-18; "ok try …" 2026-11-19).
- **Reads:** Lv 3 / 9 / 14 / 19; the prices block.
- **Check:** not yet checked.
- **Status:** BROKEN (E-0383): the method holds, but the prices read the inflated progress (R45): T1 5.6 WP should be about half.

**R50. Weeks a level are derived from the purchases a level opens, never set, except Lv 1-3 (R28, D-1079 point 1); game length is not a target; the soft cap is 20 and Lv 21 is a grind** (twice Lv 20's weeks, Claude's).
- Designer: "game length is fine", "longer better as long as progress i amde", "that was the old AI who set it. length of game ISNT a target." / "level soft cap should remain 20. 21 is achievable with grind" (D-1032).
- **Reads:** the time block.
- **Check:** not yet checked.
- **Status:** holds.

**R51. Every purchase counts, goods unlocks included;** a thing in kind (a ticket, an item) is a purchase paid in kind, so the tree's purchases a week are `PURCHASES` less its worth ÷ the price (D-1058).
- Designer: "eh the goods should be one time purchases right?" / "no that 417 purchases thing is wrong." (D-1032).
- **Reads:** the time block.
- **Check:** `purchases` (things in kind worth every purchase of a week).
- **Status:** holds.

**R52. An unlock opens, and is priced, at the level the table says it is first bought.**
- Designer: "do put the research options / upgrade locations / pricing apprporpiately with the table." (2026-11-18).
- **Reads:** each purchase's tier.
- **Check:** not yet checked.
- **Status:** holds.

**R53. The War Room's Effectiveness raises the quest budget; the Contracts Office's raises the side incomes** (each offer's S × (1 + the office's E) ÷ (1 + the row's target)); its prices come from the peg. Quest stars are retired.
- Designer: "same with contract office, effectiveness should incraese reward budget too." / "i think we can retier starred quests?" (D-1019); "this "peg" number ... should be how you derive what is the multiplier for good request prices, mercenary borrowing prices, etc." (2026-11-18).
- **Reads:** Lv 3 / 9 / 14 / 19; the office block.
- **Check:** not yet checked.
- **Status:** holds (its sizes read R46).

**R54. A captive request pays like a quest, with its own multipliers:** easy 1.75, medium 2, hard 3, nightmare 4.
- Designer: "captive trainer "income" should be the same as quests" (D-1094 point 32); "hard multiplier should be higher then. maybe 3x. and nightmare 4x. (different from quests)." (D-1094 point 31).
- **Reads:** the loot block's captive request table.
- **Check:** not yet checked.
- **Status:** holds.

**R55. Wages stay out of the table and small in the engine** (10% of progress at the T2 middle, Claude's).
- Designer: "wages and decay are also minor can ignore i think" (2026-11-18; decay since entered the table, R5).
- **Reads:** Lv 9 (`WAGE_SHARE`).
- **Check:** `wages`.
- **Status:** holds.

### 3.7 Loot and rewards

**R56. Every reward pays its difficulty's share of its budget in gold, flat: easy 70%, medium 60%, hard 50%, nightmare 40%; the loot engine spends all the rest.**
- Designer: "the quest reward (and likely every other reward, eg reqeuest reward) should all be: "70% is gold, then 30% is GIVEN to the loot engine" for easy, 60 50 40 for other difficulties" / "loot engine is correct that it should put ALL of its budget to use. the FAULT is in the quest" (D-1100 point 1).
- **Reads:** every quest and request (`COIN_SHARE`, `P.loot.questGold`).
- **Check:** not yet checked (E-0383's fix pass: `questGold` = `COIN_SHARE`).
- **Status:** holds.

**R57. At most two non-gold draws a pull.**
- Designer: "also i think loot engine right now can roll up to 3 non gold reward. make it two at most instead of three." (D-1100 point 2).
- **Reads:** the pull (`P.loot.draws`).
- **Check:** not yet checked.
- **Status:** holds.

**R58. Each difficulty's rarity odds are a table by word:** easy 90 / 10 (no Rare); medium Rare 10%, Epic 1%; hard Epic 5%; nightmare Epic 10%; Legendary kept (hard 1%, nightmare 3%), nightmare Mythic 0.1% kept.
- Designer: "ok fix this. easy: 90% common 10% uncommon. medium: rare should be around 10%. epic around 1%. hhard epic is around 5%. nightmare epic is around 10%. legendary rate iis good." (D-1100 point 3).
- **Reads:** `P.loot.odds`.
- **Check:** not yet checked (each word within 0.5 points of the quoted number).
- **Status:** BROKEN (E-0383, low): nightmare Mythic is called 0.1% "kept", but it was 0.148% and D-1100's fill-in rule gives 0.177% (audit B miss 7).

**R59. The base odds: Rare + Rare+ 10%, Epic + Epic+ 2%;** Common takes the rest. They serve the Prestige ladder's boxes (no source difficulty) and the Inn and the Captive Market.
- Designer: "lower the base odds a bit so that E and E+ are 2%." / "and R and R+ are 10% (both combined btw)" (D-1100 point 4).
- **Reads:** the base odds.
- **Check:** not yet checked.
- **Status:** holds.

**R60. Easy quests pay mostly gold and goods.**
- Designer: "easy quests etc should mostly give eneric rewards, i.e., mostly just gold and goods." (D-1100).
- **Reads:** easy at Lv 1-11.
- **Check:** not yet checked (in-kind value under 5%).
- **Status:** holds (in kind 0-2%).

**R61. A lootbox is at most about 10% of rewards, and its contents draw at the source's difficulty odds** (an easy box stays Common or Uncommon): a quest's or a request's box draws at its source's odds (Claude's reading of D-1100 point 14, flagged); a ladder box, with no source difficulty, at the base odds (R59). The box row's weight is fitted on paper so no difficulty deals a box in more than 10% of its quests at any level.
- Designer: "(5) yes thats too much boxes??? boxs should appear as reward like 10% of the time or less." (D-1100 point 14); "i keep getting RARE lootboxes from easy. change easy so it can no longer drop rate, and just max at uncommon" (D-1100).
- **Reads:** every difficulty at every level; the loot block's "Lootboxes a week".
- **Check:** not yet checked.
- **Status:** BROKEN (E-0383): 0.26 boxes a quest at Lv 1, 0.56-0.59 at Lv 2-6 and Lv 17-21; an easy 2★ box draws at the box's star (+167% rarity inside, up to Mythic, audit B).

**R62. A thing's price from the budget, per gold of its value:** gold 1.0, goods 0.8, recruit, captive and Material tickets 1.0, Skill XP and every item 1.0, a lootbox 0.9.
- Designer: "recruit and captiev tickets should be 1.0 multiplier with the new system, theyre very cheap. material ticket should be 1.0. skill xp should be 1.0 all the items should be 1.0. lootbox should be 0.9." (D-1098 point 36).
- **Reads:** the loot table's rows.
- **Check:** not yet checked.
- **Status:** holds.

**R63. The ticket rows' weights are fitted so loot deals the counts a game the rows need:** recruits = the Lv 21 manpower less the 3 starters less the ladder's 2; captives = half the recruit tickets loot deals; Materials = the anchor relics in the slots by tier (one weight; T3 short and T4 over accepted).
- Designer: "captive, recruit and material ticket weighting should be tuned by balancer so that they hit its rarity goal (the how many we want per game thing)." (D-1098 point 37); "lets put captive tickets per game to be half of mercs for now." (D-1099 point 11); "3 is fine, material scarcty is fine." (D-1099 point 24).
- **Reads:** the whole game; the loot block's ticket table.
- **Check:** `loot` (on the paper's weights only).
- **Status:** BROKEN (E-0383): `params.ts` runs the weights fitted before D-1100 (0.0279 / 0.0241 / 0.199 against the paper's 0.0456 / 0.0495 / 0.453), so the engine deals 21.8 recruits, 9.1 captives and 88 Materials a game against 29 / 14.5 / 141; `--check` says only that the keys differ (audit B miss 4).

**R64. The drops a loss keeps on paper are what the engine banks.** One drop sits on the boss node and is banked only on a win (the table models the engine, D-1055).
- Designer: none; the engine's rule (Claude's derivation).
- **Reads:** every difficulty's drop factor.
- **Check:** not yet checked.
- **Status:** BROKEN (E-0383): the paper pays the pull × the win share, overstating drops by up to 6% (medium), 14% (hard) and 22% (nightmare) (audit B miss 5).

**R65. Every lean works the same: a leaned row weighs 3 plain rows of weight 1, 5 with the super lean (a T4 War Room upgrade), ticket rows included;** the fitted ticket weights do not shrink a lean (D-1099 point 22). A lean's ticket flood and coin shift are accepted.
- Designer: "Lean should truple. A t4 upgrade give an option for super lean at 5x." / "Uea lean 3x and 5x good. Isnt that for all leans?" (D-1099 points 17, 22); "(2) its fine." (D-1099 point 27).
- **Reads:** the loot table.
- **Check:** not yet checked.
- **Status:** holds.

**R66. Item levels:** a consumable is priced by a level (the easy quest's gold reward there); Raise a skill from Lv 11 (every raise from 2½★), Skill XP items from Lv 1, Annul a skill and Add a skill at Lv 16; an item with no star gets one fixed star; a Skill XP item holds ×5 its level's easy reward in XP and is worth the same.
- Designer: D-1097 points 8-12, 20, 25 and 32 (the designer's words are in D-1097).
- **Reads:** the tier rows Lv 1 / 6 / 11 / 16 / 21.
- **Check:** not yet checked.
- **Status:** holds.

**R67. A ticket's value rises with its star:** a fresh captive worth 10 gold at 1★ to 100 at 5★ (10 + 22.5 × (star − 1)).
- Designer: "fresh captive should worth a value depending on their star, for example, id put 10 for a one star, and 100 for a five star captive." (D-1094 point 32).
- **Reads:** the ticket values.
- **Check:** not yet checked.
- **Status:** holds.

### 3.8 Units, captives, thralls

**R68. Every recruit and every captive starts at Lv 1** (training buildings stay valuable).
- Designer: "fix recruits so that all recruits always start at level 1 -- making training building more valuable." (D-1087 point 4); "didnt we rule that ALL MERCS AND CAPTIVES START AT LEVEL 1???? to make training rooms valuable." (D-1096 point 48).
- **Reads:** the units dealt.
- **Check:** not yet checked.
- **Status:** holds.

**R69. The Inn is an outlier, balanced on its own;** nothing else is pegged to the Inn.
- Designer: "INN IS OUTLIER. we can come back to it, but the rule of thumb is to balnce inn separately for now." (D-1090).
- **Reads:** none (a rule of what not to read).
- **Check:** not yet checked.
- **Status:** holds.

**R70. The Inn's and the Captive Market's increased rarity = k × the staff's WP × the building's full Effectiveness (toggles included), +300% at Lv 21.**
- Designer: "ok looks good. but just smooth it out so the formula is just simple like WP * effectiveness * [fixed number] for the rarity." / "so lets aim for 300% at 21." (D-1099 points 14-15); "(3) fix it." (D-1100 point 12).
- **Reads:** the Lv 21 row (`INN_IR_TOP`).
- **Check:** not yet checked.
- **Status:** BROKEN (E-0383): k = 0.26 assumes no toggles (E 1.05); the engine reads the full E, so it gives +686% at Lv 21 (audit B miss 6). At Lv 21's full E of 2.5 (R16) the rule gives k = 3 / (11 × 2.5) ≈ 0.109.

**R71. Deriving one system leaves the others alone:** a tunable that is independent stays independent.
- Designer: "just to be clear: this does NOT change how long it is for mercs to level naturally right, that TUNABLE is independent from this right?" (2026-11-20, D-1094 point 30).
- **Reads:** n/a.
- **Check:** not yet checked.
- **Status:** holds.

### 3.9 Relics and Values

**R72. The relics' share of the split comes from the designer's anchors:** one 1★ relic at Lv 11 (5%), two 3★ at Lv 16 (building + room, 10% each), two at Lv 21 (45%; their 5★ is Claude's reading). A relic slot opens at the tier whose row first needs the share (T2).
- Designer: "in level 11 relic share 5* its like 1 star relic. 20% is like TWO three star relics, one in the building, one in the merc, each contributing 10%. same with 45%." (D-1046); "relic slot opening in tier should be DERIVED from the effectiveness table." (2026-11-18).
- **Reads:** Lv 11 / 16 / 21 (`RELIC_ANCHORS`); the effectiveness block.
- **Check:** `relic` (the star table meets the anchors).
- **Status:** holds.

**R73. Every building with Effectiveness has a relic slot** (the Warehouse and the Arsenal included).
- Designer: "make sure ALL BUILDINGS THAT HAVE EFFECTIVNESS HAVE RELIC SLOTS, otherwise the formula will be wrong?" (D-1069).
- **Reads:** the Arsenal's Effectiveness in the quest budget (R42).
- **Check:** not yet checked.
- **Status:** holds.

**R74. The Forge is a tier-2 building; its upgrades add +10% to a forged relic's value when fully upgraded.**
- Designer: "Agrre with forge tiet 2" (D-1099 point 19); "forge upgrades should give relics extra percentage value but very small (like 10% when fuly upgraded)" (D-1099 point 12).
- **Reads:** Lv 21.
- **Check:** not yet checked.
- **Status:** holds.

**R75. A Material's Value bands are fixed gold bands from the quest rewards: 1★-4★ the easy quest's reward at Lv 1 / 6 / 11 / 16, 5★ a full nightmare gold reward at Lv 21; 5★ is extremely hard to get.**
- Designer: "in genearl it should be derived from quest reward result, e.g., 5* is like a full nightmare gold reward at 5*." / "value star should be fixed gold band yeah, with 5* being extmreley, extmreley hard to get. most of the games youll stuck with 4* at most." (D-1096); "its fine that not even 21 can get 5* materia value." (D-1099 point 26).
- **Reads:** Lv 1 / 6 / 11 / 16 easy, Lv 21 nightmare.
- **Check:** not yet checked (the mean Lv 21 Material star at most 4).
- **Status:** BROKEN (E-0383): the 5★ band is still D-1099's 2,553 gold (the budget × the old coin share); under D-1100 the nightmare reward's gold is about 3,701, and the mean Lv 21 Material (3,207) is 5★ (audit B miss 1).

**R76. A Material made outside loot is worth the easy quest's loot part, 1 − 70% of its reward** (Claude's derivation, D-1100 point 19), in every place that prices one.
- Designer: none (the formula follows D-1100 point 1's flat split).
- **Reads:** the ladder's later relic prizes.
- **Check:** not yet checked.
- **Status:** BROKEN (E-0383, low): `tickets.ts:178` uses the easy reward ÷ 2; `value.ts` already gives 30% (audit B miss 8).

### 3.10 The ladder and manpower

**R77. The manpower limit starts at 5 and reaches 8 early** (by Lv 4, Claude's reading); past Lv 4 the rungs give the larger of the limit row and the company's manpower.
- Designer: "game should start with 5 manpower, and unlock 8 early. the prestige to unlock 8 manpower was too late. then after 8 you can slow down." (D-1081).
- **Reads:** Lv 1-4 (`MANPOWER_LIMIT`); the prestige block.
- **Check:** `manpower`.
- **Status:** holds.

**R78. The ladder's prizes:** its first relic prize is a relic, later ones Material tickets (D-1027); its first two unit tickets are recruits and its later recruit prizes are boxes (D-1028, D-1099 point 25); a ladder box is worth one week of progress at the level where its rung lands, 1★ to 5★ (D-1099 point 23).
- Designer: "4 yes agree" (D-1099 point 25, keeping only the first two recruit prizes); the box worth is D-1099 point 23's call (the designer's words are in D-1099).
- **Reads:** the box rungs at Lv 1 / 6 / 11 / 16 / 21: worth = the row's progress × 10.
- **Check:** not yet checked.
- **Status:** holds.

### 3.11 The market and goods

**R79. The fix for an absurd draw is the good's unit size** (the linen rule): a need good's unit is halved until a merc-week of its item draws over `DRAW_MIN`.
- Designer: "for example, say somehow you cause consumption of linen to only be 0.01 per week, which is not possible. how do you fix?" / "correct." (2026-11-18).
- **Reads:** the goods block.
- **Check:** `draw`, `toggle`.
- **Status:** holds.

**R80. A good's value is its WP, whatever good it is:** a gathered unit is 1 WP of work; a made good is (its inputs + 1 WP of work) × 1.05; every recipe is equally effective; a good from loot is worth its WP (it frees that much producer work), and the opening's ledger credits each looted good as itself.
- Designer: "We will value things by WP. for example, we can try to set 1 wood = 1 wp, etc." / "cheapest recipe notion shouldnt exist. all recipes should be equally effective. if the ingredients are cheaper, then it should "produce less"." (2026-11-18); "(2) ??? why is this question even here? isnt goods value derived from WP????" (D-1100 point 11); "dont look at how engine values goods now" (2026-11-18: the values come from the goods ledger, never the engine's).
- **Reads:** the goods block (`PRODUCTION_BONUS`, `RAW_VALUE`: gems 4, D-1046).
- **Check:** `recipe` (a recipe's work under one standard unit); the ledger's credit by good: not yet checked.
- **Status:** holds in value; the opening ledger's credit of each looted good as itself is to be confirmed in E-0383's fix pass.

**R81. The Market's goods markup is 1.5 / 2 / 3 / 4× by tier;** a Supply pays halfway to the stall, (1 + the markup) / 2 (Claude's rule, D-1085).
- Designer: "fix market markup: T1 goods markup should be 1.5, T2 2x, T3 3x T4 4x." (D-1085).
- **Reads:** `GOODS_MARKUP`; the office block.
- **Check:** not yet checked.
- **Status:** holds.

**R82. Blocking prices are formalities:** a tile costs 10 + 1 gold a tile already bought; an unlimited Job's places cost the one price of T1 T1 T1 T2 T2 T3 T3 T4 T4, then T4.
- Designer: "for tile i suggest non exponential / derived price, just a base plus linear increase, basically formality price. othewrise it RESTRICTS playstyle that wants to hyper focus on a certain gods." / "actually for worker slot it should be T1 T1 T1 T2 T2 T3 T3 T4 T4 T5..." (D-1066).
- **Reads:** the prices at the tiers' start, middle and peak rows; the misc block.
- **Check:** not yet checked.
- **Status:** holds.

**R83. Production and consumption count each WP once:** toggle inputs, battle items and injury treatment, recipe inputs, exchanges (the Market, a Supply) and the weekly events are not consumption.
- Designer: "toggle inputs, for example, are NOT consumptions." / "same with battle items." / "same with injury treamtent" / "do NOT double count wp" (2026-11-18).
- **Reads:** every row.
- **Check:** `sum` (once R1 and R4 are fixed).
- **Status:** holds.

### Notes, not checked

The designer, verbatim (2026-11-22, on the 11-17 lessons): "the rest are kinda meh you can just clean them up etc" (D-1100 point 18). They are notes, not rules, and nothing checks them:
- **Consumable counts a game** (Common 50-100 down to Mythic about 1 in 20 games; D-0970, D-0972, D-0973).
- **Raise-to-4★ supply:** about two raise-to-4★ items a run, a 5★ raise about never (D-0952, D-0953).
- **Home goods are the norm;** the Market is the dear path (D-0916).
- **The soft push:** no difficulty requires the Arsenal or any item; the low odds without them are the only push (D-0979).

### Who sets each tunable

`balance-table.mjs --check` flags a tunable in `tools/balance/tunables.mjs` missing from this list. A tunable added in a pass is flagged to the designer. Today's values are the "tunables" block (section 5).
- **Fixed by the design** (a pass never moves them): `TIER_START` `TIER_PEAK` `TIER_MID` `SQUAD` `START_BUILDINGS` `STARTERS` `BASIC_NEEDS` `PRESTIGE_BUILDINGS` `MAX_LEVEL`.
- **The designer's:** `INCREMENT` (D-1051) `EFF` (2026-11-18; Lv 21 250%, D-1100 point 17) `STEPS` `TOGGLES` `RELICS` `GOLD_LEVELS` (2026-11-18; Lv 21 40%, four levels, Claude's, D-1100 point 17) `TOGGLE_NET` `TOGGLE_SHOWN` (D-1024) `GOLD_LEVEL_PCT` `GOLD_LEVEL_GROWTH` (D-1023) `QUEST` `ITEM_WP` (2026-11-18) `PURCHASES` (2026-11-19) `SIDE_PEG` (2026-11-18) `GOODS_MARKUP` (D-1085) `MANPOWER` (D-1046, D-1070, D-1073) `MANPOWER_LIMIT` (D-1081) `WP_TO_GOLD` (accepted 2026-11-19) `OPENING_OUT` `RAW_VALUE` (D-1046) `RELIC_ANCHORS` (D-1046; the Lv 21 5★ Claude's) `LEVEL_WEEKS` (D-1079) `THRALL_UPKEEP_SHARE` `THRALLS_PER_MASTER` (D-1060) `INN_IR_TOP` (D-1099 point 15) `COIN_SHARE` (D-1100 point 1).
- **Claude's** (open to the designer): `SOFT_CAP` (the designer's 20) `GRIND` `POINTS_PER_WP` `TOGGLE_MIN` `TILE_STEP_GOLD` (D-1066) `WALK_MEDIUM` `WALK_OFFICE` `WALK_ORDER` `WALK_MAKERS` (the walkthrough's plan, D-1045, D-1050, D-1055) `MORALE_STAFF` `PRESTIGE_STAFF` (beyond the designer's Lv 16 / 21 splits) `TRAIT_SHARE` `OLD_MORALE_POINTS` (D-1054) `UNMET_ITEMS` `ROOM_RELIC_SHARE` `PRODUCTION_BONUS` (from the designer's "eg 5%/10%") `DRAW_MIN` `SIZE_OVERRIDE` `PROGRESS_SHARE` (a check target only) `BOUGHT` `GOODS_SHARE` `UNLIMITED_COUNT` `OFFERS` `SUPPLY_SPREAD` `RUNG_WEEKS` (from "every few weeks") `UNKNOWN_PER_LEVEL` `HEAL_WEEKS` `WAGE_SHARE` `WORK_XP` `WORK_XP_PER_LEVEL` `SKILL_XP_WORK`.

## 4. The Core Balancing Table

Generated by `node tools/balance-table.mjs --doc` from the tunables; never edited by hand. One row a level, Lv 1 to 21. **The columns:** the level and its tier; the row's target Effectiveness (R16) and the Merc WP it gives (R2); progression a merc (the gap to the row below, R3); manpower (R8); the company's WP, which must equal manpower × Merc WP (R1, R3); the Morale, Prestige and surplus shares (R4: in T1 the Morale share is the walkthrough's draw and the surplus the stock carried, under 0 paid by the opening, R24); Morale WP, the Morale buildings' Effectiveness and their staff's WP (R12); Prestige WP and its toggles' goods (R7); the split into squad, producers, Morale staff and Prestige staff (R8-R11) and the Prestige completeness it gives; Morale WP a merc and the Morale to reach the level (R34); the weekly quest, its surplus on a win and expected, the side incomes and the progress a week (R44-R47) and its share of the company's week (R48); purchases a week and the price of a purchase in WP and gold (R49); the multiplier the 25% progress check would need; weeks at the level and the week reached (R50).

<!-- balance:key-table:start -->
| Level | Tier | Effectiveness | Merc WP | Progression a merc | Manpower | Company WP = consumption | Morale share (T1: the walkthrough's draw) | Prestige share | Surplus share = stock carried (T1; under 0 the opening stock pays; the purchases' goods part is the quest's materials, D-1054) | Morale WP | Morale buildings' Effectiveness | Morale staff WP (at it) | Prestige WP | Prestige goods WP (its toggles) | Squad | Producers | Morale staff | Prestige staff | Prestige completeness | Morale WP a merc | Morale to reach this level (shown) | Weekly quest | Quest surplus on a win | Quest surplus expected | Side incomes (½ the quest surplus) | Progress WP a week (the quest's whole surplus + side incomes, D-1058) | Progress / company WP | Purchases a week | Price of a purchase (WP, its tier's one price) | Price of a purchase (gold) | Multiplier the 25% check needs | Weeks at the level | Week reached |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | T1 | 0% | 1 | 0 | 4 | 3 | 80% | 0% | 18% | 2.4 | 0% | 0 | 0 | 0 | 1 | 3 | 0 | 0 | 0 of 8 = 0% | 0.60 | 0 | Easy | 1.8 | 1.7 | 0 | 1.5 | 49% | 2 | 5.6 | 56 | 1.58x (has 1.75x) | 1 | 0 |
| 2 | T1 | 0% | 1.50 | 0.50 | 4 | 3 | 80% | 50% | -32% | 2.4 | 0% | 0 | 1.5 | 0 | 2 | 1 | 0 | 1 | 1 of 8 = 13% | 0.60 | 0 | Medium | 7.0 | 5.9 | 2.9 | 8.3 | 277% | 2 | 5.6 | 56 | 1.43x (has 2x) | 2 | 1 |
| 3 | T1 | 3% | 2.05 | 0.55 | 5 | 6.1 | 65% | 33% | 0% | 4.0 | 3% | 0 | 2.0 | 0 | 2 | 2 | 0 | 1 | 1 of 8 = 13% | 0.80 | 2 | Medium | 9.5 | 8.0 | 4.0 | 11.2 | 181% | 2 | 5.6 | 56 | 1.52x (has 2x) | 4 | 3 |
| 4 | T1 | 5% | 2.63 | 0.58 | 6 | 10.5 | 45% | 25% | 28% | 4.8 | 5% | 0 | 2.6 | 0 | 2 | 3 | 0 | 1 | 1 of 8 = 13% | 0.80 | 4 | Medium | 12.2 | 10.2 | 5.1 | 14.3 | 136% | 2 | 5.6 | 56 | 1.61x (has 2x) | 6.0 | 7 |
| 5 | T1 | 8% | 3.22 | 0.60 | 7 | 16.1 | 43% | 20% | 35% | 7.0 | 8% | 0 | 3.2 | 0 | 2 | 4 | 0 | 1 | 1 of 8 = 13% | 0.99 | 6 | Medium | 14.9 | 12.5 | 6.3 | 17.6 | 109% | 2 | 5.6 | 56 | 1.70x (has 2x) | 6.0 | 13 |
| 6 | T1 | 10% | 3.85 | 0.63 | 8 | 23.1 | 34% | 33% | 30% | 8.0 | 10% | 0 | 7.7 | 0 | 2 | 4 | 0 | 2 | 2 of 8 = 25% | 0.99 | 8 | Medium | 17.8 | 15.0 | 7.5 | 20.9 | 91% | 2 | 5.6 | 56 | 1.79x (has 2x) | 6.0 | 19 |
| 7 | T2 | 18% | 4.72 | 0.87 | 10 | 37.8 | 72% | 26% | 0% | 27.2 | 13% | 0 | 9.8 | 0.4 | 2 | 6 | 0 | 2 | 2 of 8 = 25% | 2.72 | 11 | Medium | 21.4 | 18.0 | 9.0 | 23.3 | 62% | 1.50 | 22.2 | 222 | 1.98x (has 2x) | 23.1 | 25 |
| 8 | T2 | 26% | 5.67 | 0.95 | 12 | 56.7 | 77% | 22% | 0% | 43.5 | 16% | 0 | 12.2 | 0.9 | 2 | 8 | 0 | 2 | 2 of 8 = 25% | 3.62 | 18 | Medium | 25.6 | 21.5 | 10.7 | 28.0 | 49% | 1.50 | 22.2 | 222 | 2.16x (has 2x) | 23.1 | 48 |
| 9 | T2 | 34% | 6.70 | 1.03 | 14 | 80.4 | 80% | 19% | 0% | 64.1 | 19% | 0 | 14.9 | 1.5 | 2 | 10 | 0 | 2 | 2 of 8 = 25% | 4.58 | 26 | Medium | 30.2 | 25.4 | 12.7 | 33.3 | 41% | 1.50 | 22.2 | 222 | 2.35x (has 2x) | 23.1 | 71 |
| 10 | T2 | 42% | 7.81 | 1.11 | 16 | 108.2 | 74% | 25% | 0% | 79.7 | 22% | 6.7 | 26.7 | 3.3 | 2 | 10 | 1 | 3 | 3 of 8 = 38% | 4.98 | 34 | Medium | 35.2 | 29.6 | 14.8 | 38.9 | 36% | 1.50 | 22.2 | 222 | 2.52x (has 2x) | 23.1 | 94 |
| 11 | T2 | 50% | 9 | 1.19 | 18 | 141 | 69% | 30% | 0% | 96.7 | 25% | 15 | 42 | 6 | 2 | 10 | 2 | 4 | 4 of 8 = 50% | 5.37 | 42 | Medium | 40.6 | 34.1 | 17.1 | 44.8 | 32% | 1.50 | 22.2 | 222 | 2.69x (has 2x) | 23.1 | 118 |
| 12 | T3 | 64% | 10.66 | 1.66 | 19 | 166.1 | 67% | 31% | 0% | 112.0 | 30% | 16.9 | 51.5 | 8.8 | 3 | 10 | 2 | 4 | 4 of 8 = 50% | 5.90 | 50 | Hard | 114.9 | 88.2 | 44.1 | 114.5 | 69% | 1 | 150.1 | 1501 | 2.21x (has 2.25x) | 39.7 | 141 |
| 13 | T3 | 78% | 12.46 | 1.80 | 21 | 218.3 | 70% | 28% | 0% | 153.0 | 35% | 18.9 | 61.9 | 12.0 | 3 | 12 | 2 | 4 | 4 of 8 = 50% | 7.29 | 58 | Hard | 132.2 | 101.6 | 50.8 | 131.9 | 60% | 1 | 150.1 | 1501 | 2.32x (has 2.25x) | 39.7 | 180 |
| 14 | T3 | 92% | 14.40 | 1.94 | 23 | 276.3 | 72% | 26% | 0% | 199.0 | 40% | 31.5 | 73.2 | 15.6 | 3 | 13 | 3 | 4 | 4 of 8 = 50% | 8.65 | 68 | Hard | 150.5 | 115.7 | 57.8 | 150.1 | 54% | 1 | 150.1 | 1501 | 2.41x (has 2.25x) | 39.7 | 220 |
| 15 | T3 | 106% | 16.48 | 2.08 | 25 | 343.0 | 67% | 31% | 0% | 231.2 | 45% | 46.4 | 106.8 | 24.4 | 3 | 13 | 4 | 5 | 5 of 8 = 63% | 9.25 | 78 | Hard | 169.7 | 130.5 | 65.3 | 168.9 | 49% | 1 | 150.1 | 1501 | 2.51x (has 2.25x) | 39.7 | 260 |
| 16 | T3 | 120% | 18.70 | 2.22 | 27 | 419.1 | 63% | 35% | 0% | 265.1 | 50% | 63.8 | 147.9 | 35.7 | 3 | 13 | 5 | 6 | 6 of 8 = 75% | 9.82 | 88 | Hard | 198.3 | 152.6 | 76.3 | 197.3 | 47% | 1 | 150.1 | 1501 | 2.58x (has 2.25x) | 39.7 | 299 |
| 17 | T4 | 144% | 21.96 | 3.26 | 28 | 511.6 | 64% | 35% | 0% | 328.1 | 61% | 72.4 | 176.6 | 44.8 | 3 | 14 | 5 | 6 | 6 of 8 = 75% | 11.72 | 98 | Nightmare | 376.4 | 248.7 | 124.4 | 356.3 | 70% | 0.50 | 912.9 | 9129 | 2.51x (has 2.5x) | 71.8 | 339 |
| 18 | T4 | 168% | 25.46 | 3.50 | 29 | 616.4 | 65% | 34% | 0% | 401.0 | 72% | 81.7 | 207.5 | 54.7 | 3 | 15 | 5 | 6 | 6 of 8 = 75% | 13.83 | 113 | Nightmare | 428.1 | 283.2 | 141.6 | 404.7 | 66% | 0.50 | 912.9 | 9129 | 2.56x (has 2.5x) | 71.8 | 411 |
| 19 | T4 | 192% | 29.20 | 3.74 | 30 | 733.9 | 61% | 38% | 0% | 444.3 | 83% | 91.5 | 280.7 | 76.3 | 3 | 15 | 5 | 7 | 7 of 8 = 88% | 14.81 | 128 | Nightmare | 482.9 | 319.7 | 159.8 | 456.5 | 62% | 0.50 | 912.9 | 9129 | 2.61x (has 2.5x) | 71.8 | 483 |
| 20 | T4 | 216% | 33.18 | 3.98 | 32 | 885.4 | 57% | 42% | 0% | 507.2 | 94% | 122.2 | 367.9 | 102.5 | 3 | 15 | 6 | 8 | 8 of 8 = 100% | 15.85 | 143 | Nightmare | 540.7 | 358.3 | 179.2 | 511.4 | 58% | 0.50 | 912.9 | 9129 | 2.68x (has 2.5x) | 143.5 | 554 |
| 21 | T4 | 240% | 37.40 | 4.22 | 34 | 1055.5 | 54% | 45% | 0% | 573.6 | 105% | 157.8 | 470.3 | 133.7 | 3 | 15 | 7 | 9 | all 8 + 1 second Gladiator place | 16.87 | 158 | Nightmare | 540.7 | 358.3 | 179.2 | 511.4 | 48% | 0.50 | 912.9 | 9129 | 2.82x (has 2.5x) | 0 | 698 |
<!-- balance:key-table:end -->

**What `--check` finds today** (the indicators, then what is left open as a rule rather than a number):

<!-- balance:indicators:start -->
- **sum**: Lv 1: consumption 3 WP (Morale 3 + Prestige 0) is not the company's production 4 WP (manpower 4 x merc WP 1): 1 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))
- **sum**: Lv 2: consumption 3 WP (Morale 1.5 + Prestige 1.5) is not the company's production 6 WP (manpower 4 x merc WP 1.5): 3 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))
- **sum**: Lv 3: consumption 6.1 WP (Morale 4.1 + Prestige 2.1) is not the company's production 10.3 WP (manpower 5 x merc WP 2.05): 4.1 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))
- **sum**: Lv 4: consumption 10.5 WP (Morale 7.9 + Prestige 2.6) is not the company's production 15.8 WP (manpower 6 x merc WP 2.63): 5.3 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))
- **sum**: Lv 5: consumption 16.1 WP (Morale 12.9 + Prestige 3.2) is not the company's production 22.6 WP (manpower 7 x merc WP 3.22): 6.4 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))
- **sum**: Lv 6: consumption 23.1 WP (Morale 15.4 + Prestige 7.7) is not the company's production 30.8 WP (manpower 8 x merc WP 3.85): 7.7 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))
- **sum**: Lv 7: consumption 37.8 WP (Morale 27.9 + Prestige 9.8) is not the company's production 47.2 WP (manpower 10 x merc WP 4.72): 9.4 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))
- **sum**: Lv 8: consumption 56.7 WP (Morale 44.5 + Prestige 12.2) is not the company's production 68 WP (manpower 12 x merc WP 5.67): 11.3 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))
- **sum**: Lv 9: consumption 80.4 WP (Morale 65.5 + Prestige 14.9) is not the company's production 93.8 WP (manpower 14 x merc WP 6.7): 13.4 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))
- **sum**: Lv 10: consumption 108.2 WP (Morale 81.5 + Prestige 26.7) is not the company's production 125 WP (manpower 16 x merc WP 7.81): 16.7 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))
- **sum**: Lv 11: consumption 141 WP (Morale 99 + Prestige 42) is not the company's production 162 WP (manpower 18 x merc WP 9): 21 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))
- **sum**: Lv 12: consumption 166.1 WP (Morale 114.7 + Prestige 51.5) is not the company's production 202.5 WP (manpower 19 x merc WP 10.66): 36.4 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))
- **sum**: Lv 13: consumption 218.3 WP (Morale 156.4 + Prestige 61.9) is not the company's production 261.7 WP (manpower 21 x merc WP 12.46): 43.4 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))
- **sum**: Lv 14: consumption 276.3 WP (Morale 203.1 + Prestige 73.2) is not the company's production 331.2 WP (manpower 23 x merc WP 14.4): 54.9 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))
- **sum**: Lv 15: consumption 343 WP (Morale 236.2 + Prestige 106.8) is not the company's production 412 WP (manpower 25 x merc WP 16.48): 69 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))
- **sum**: Lv 16: consumption 419.1 WP (Morale 271.2 + Prestige 147.9) is not the company's production 504.9 WP (manpower 27 x merc WP 18.7): 85.9 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))
- **sum**: Lv 17: consumption 511.7 WP (Morale 335.1 + Prestige 176.6) is not the company's production 614.9 WP (manpower 28 x merc WP 21.96): 103.2 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))
- **sum**: Lv 18: consumption 616.4 WP (Morale 408.9 + Prestige 207.5) is not the company's production 738.3 WP (manpower 29 x merc WP 25.46): 122 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))
- **sum**: Lv 19: consumption 733.9 WP (Morale 453.2 + Prestige 280.7) is not the company's production 876 WP (manpower 30 x merc WP 29.2): 142.1 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))
- **sum**: Lv 20: consumption 885.4 WP (Morale 517.4 + Prestige 367.9) is not the company's production 1061.8 WP (manpower 32 x merc WP 33.18): 176.4 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))
- **sum**: Lv 21: consumption 1055.5 WP (Morale 585.2 + Prestige 470.3) is not the company's production 1271.6 WP (manpower 34 x merc WP 37.4): 216.1 WP unaccounted (tunable: keyRow: every WP the company makes is consumed (Morale or Prestige))

Left open, a rule and not a number:
- T3: 47.5 relics come (loot 41.5 + the ladder 6) against the 60.6 the split's anchors put in the slots (accepted, D-1099 point 24)
- T4: 80 relics come (loot 71 + the ladder 9) against the 67.6 the split's anchors put in the slots (accepted, D-1099 point 24)
- The star cap (D-0298: a skill stops at 4 levels a star + 1) holds a Job skill under the merc's level for low-star workers: skill = level needs 2.5★ at Lv 11, 3.8★ at Lv 16, 5★ at Lv 21. By design (D-1100 point 7): 4★ workers carry the table to Lv 16-17, and 5★ workers for Lv 18-21 are the endgame's find.
- The four no-upkeep Entertainment rooms (Common Room, Den, Brawling Cage, Theatre) give their tier's item Morale with no WP drawn (3% of the full Morale): a purchase's lasting gain, like a relic's Morale.
- A Prestige building's unique bonus (up to 20% of a maxed building) and a relic's star in Prestige sit outside the table, as the ladder's prizes do.
<!-- balance:indicators:end -->

## 5. Derived blocks

Generated by `--doc`, like the table. Each block keeps its marker name, which the cites in `params.ts` name (`balance-numbers.md "key-table"` and the like: that page now points here).

### The opening and the walkthroughs

The opening stock and gold (R24-R26), the paper walkthrough of T1 by level, by good and by week, and the walkthroughs of T2 to T4.

<!-- balance:opening:start -->
|  | Value | How (every term a row's) |
|---|---|---|
| Starting gold | 120 | the lowest point of T1's gold: two T1 purchases a week's gold part (7.0 WP: 2 x 37 gold) against the progress (1.5, 8.3, 11.2, 14.3, 17.6, 20.9 WP at Lv 1-6), so gold never goes under 0 |
| Starting wood (the Hygiene draw and the purchases' goods part) | 4.6 WP | wood's lowest point over T1 (the purchases' goods part 3.6 WP a week: 2 x 1.9 wood) |
| Starting goods (the ration goods drawn: not linen, not herbs) | 5.6 WP | each good's lowest point over T1: its draw less its maker's work and the quest's goods (the T1 goods by maker, below; the opening Scribe off Lv 1's producers) |
| Starting stock | 4.01 vegetables, 1.57 water, 4.56 wood, 0 herbs, 0 linen | at each good's value |
| Goods left at the T1 peak | 139.1 WP | the T1 surplus column's goods on the level ledger; drawn at Lv 7 over its weeks (0.60 WP a merc-week on top of its row's goods, counted in Lv 8's threshold) |
| Gold at the T1 peak | 574 | carried into T2: its price is pinned at its middle row, so its early levels need it (the T2 walkthrough); no separate tier-upgrade sink |
| Manpower limit at the start | 5 | the Lv 1 row; rung 0 adds 2 |
| Rooms | 4 / 8 / 18 / 27 / 34 | at build, then each tier's cap: the manpower row at Lv 2 and at each peak |

**The paper walkthrough of T1** (balance.md principle 5: a failure is reproduced here first): a company that plays the table, one row a level. Morale needs: the Mess Hall with the Library at Lv 1, then one basic need building a level (Food, Drink, Medicine, Hygiene, Clothing, Entertainment); no linen and no herbs at the start (D-1046), so Clothing is unmet (its penalty counted in the threshold) and Medicine undrawn (no penalty) until their buildings; a company that makes no linen is short where Clothing first counts, unless it makes the Morale another way (e.g. the Mess Hall's T2 goods early: no rule forces Clothing). Early producers: the Work Yard (Athletics), the Farm (Nature) and the Hunter's Lodge (Survival), common skills every merc has.

| Lv | From week | Weeks | Mercs (squad / Scribes / producers); the rungs' limit at its reach | Need buildings serving (out: no good yet) | Purchases this level (before) | Goods made a week (WP) | Drawn a merc-week (the item x needs drawn) | A tier-1 item's draw (WP) | Home cover | Morale a merc gets | Morale to reach the next level | A gloomy merc (−1 / −2 old points, a trait 10% / 20% of the next level's Morale): as is; with the next need building early | With no linen ever: Morale | Prestige held / in use at the end | Gold at the start | Stock at the start (WP) | XP to next: a quester's quests / a home worker's weeks |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 1 | 4 (1 / 1 / 2); 5 | 1 (Clothing, Medicine out: −1.0) | 1.9 (0) | 2 | 0.60 | 0.199 | 100% | 1.0 | 0 | 1.0 / 1.0; 3.0 / 3.0 | 1.0 | 15 / 2 | 120 | 10.1 | 15: 1 quests / 1 weeks |
| 2 | 1 | 2 | 4 (2 / 1 / 1); 5 | 2 (Clothing, Medicine out: −1.0) | 3.8 (1.9) | 1.5 | 0.60 | 0.199 | 100% | 3.0 | 2 | 2.8 / 2.6; 4.8 / 4.6 | 3.0 | 21 / 5 | 60 | 6.6 | 32: 1.8 quests / 2.0 weeks |
| 3 | 3 | 4 | 5 (2 / 1 / 2); 7 | 3 (Clothing out: −1.0) | 7.5 (5.7) | 4.1 | 0.80 | 0.199 | 100% | 5.0 | 4 | 4.6 / 4.2; 6.6 / 6.2 | 5.0 | 26 / 11 | 21 | 3.1 | 66: 3.5 quests / 4 weeks |
| 4 | 7 | 6.0 | 6 (2 / 1 / 3); 8 | 4 (Clothing out: −1.0) | 11.3 (13.2) | 7.9 | 0.80 | 0.199 | 100% | 7.0 | 6 | 6.4 / 5.8 (short); 8.3 / 7.7 | 7.0 | 32 / 21 | 2 | 3.3 | 104: 5.3 quests / 6.0 weeks |
| 5 | 13.0 | 6.0 | 7 (2 / 1 / 4); 8 | 5 | 11.3 (24.5) | 13.0 | 0.99 | 0.199 | 100% | 9.9 | 8 | 9.1 / 8.3; 11.1 / 10.3 | 7.0 (short: linen, or the Morale another way, e.g. T2 goods early) | 77 / 31 | 88 | 27.5 | 108: 5.3 quests / 6 weeks |
| 6 | 19.0 | 6.0 | 8 (2 / 2 / 4); 8 | 6 | 11.3 (35.9) | 15.5 | 0.99 | 0.199 | 100% | 11.9 | 11 | 10.8 (short) / 9.7 (short); 10.8 (short) / 9.7 (short) | 8.9 (short: linen, or the Morale another way, e.g. T2 goods early) | 98 / 41 | 294 | 75.5 | 113: 5.3 quests / 6.0 weeks |

**The T1 goods by maker** (D-1050, D-1053): each basic good a week, WP: drawn (the mercs' items or rations, wood with the purchases' goods part of 3.6) = made (the producers on its standing maker, in proportion to its draw less the quest's goods) + the quest's 1x part in goods (the squad's WP, spread by draw) + the stock. The opening holds each good's lowest point, so no good runs out before its maker stands and is staffed.

| Lv | Makers standing | Producers' WP / quest goods WP | vegetables: drawn / made / quest; stock start → end | water: drawn / made / quest; stock start → end | wood: drawn / made / quest; stock start → end | herbs: drawn / made / quest; stock start → end | linen: drawn / made / quest; stock start → end |
|---|---|---|---|---|---|---|---|
| 1 | Work Yard, Farm | 2 / 0 | 0.80 / 0.29 / 0; 4.0 → 3.5 | 0.80 / 0.29 / 0; 1.6 → 1.1 | 4.38 / 1.42 / 0.49; 4.6 → 2.1 | not drawn; 0 → 0 | not drawn; 0 → 0 |
| 2 | Work Yard, Farm | 1.50 / 0 | 0.80 / 0.37 / 0; 3.5 → 2.6 | 0.80 / 0.37 / 0; 1.1 → 0.2 | 4.38 / 0.77 / 2.71; 2.1 → 0.3 | not drawn; 0 → 0 | not drawn; 0 → 0 |
| 3 | Work Yard, Farm, Hunter's Lodge | 4.10 / 0 | 0.99 / 1.01 / 0; 2.6 → 2.7 | 0.99 / 1.01 / 0; 0.2 → 0.3 | 4.57 / 1.09 / 3.50; 0.3 → 0.4 | 0.99 / 0.99 / 0; 0 → 0 | not drawn; 0 → 0 |
| 4 | Work Yard, Farm, Hunter's Lodge | 7.88 / 0 | 1.19 / 2.99 / 0; 2.7 → 13.5 | 1.19 / 2.99 / 0; 0.3 → 11.1 | 4.77 / 0.70 / 4.49; 0.4 → 2.9 | 1.19 / 1.19 / 0; 0 → 0 | not drawn; 0 → 0 |
| 5 | Work Yard, Farm, Hunter's Lodge, Tailor (+ the Farm's flax) | 12.90 / 0 | 1.39 / 5.06 / 0; 13.5 → 35.6 | 1.39 / 5.06 / 0; 11.1 → 33.1 | 4.97 / 0 / 5.55; 2.9 → 6.4 | 1.39 / 1.39 / 0; 0 → 0 | 1.39 / 1.46 / 0; 0 → 0.4 |
| 6 | Work Yard, Farm, Hunter's Lodge, Tailor (+ the Farm's flax) | 15.40 / 0 | 1.59 / 6.11 / 0; 35.6 → 62.8 | 1.59 / 6.11 / 0; 33.1 → 60.3 | 5.17 / 0 / 6.61; 6.4 → 15.1 | 1.59 / 1.59 / 0; 0 → 0 | 1.59 / 1.67 / 0; 0.4 → 0.9 |

**The T1 opening week by week, whole producers** (D-1054): each week every producer works one standing maker, the one whose goods hold the fewest weeks of their net draw (herbs and linen first until their week is covered: no opening stock); researched makers stand from week 2. Stock against a zero opening (WP); the opening holds each good's lowest point of this ledger or the level ledger above.

| Week | Lv | Producers' work by maker (WP) | vegetables | water | wood | herbs | linen |
|---|---|---|---|---|---|---|---|
| 1 | 1 | Work Yard 2 | -0.80 | -0.46 | -2.23 | 0 | 0 |
| 2 | 2 | Work Yard 1.50 | -1.59 | -0.77 | -2.88 | 0 | 0 |
| 3 | 2 | Farm 1.50 | -0.89 | -1.56 | -4.55 | 0 | 0 |
| 4 | 3 | Hunter's Lodge 2.05, Work Yard 2.05 | -1.88 | -1.57 | -4.56 | 1.06 | 0 |
| 5 | 3 | Work Yard 4.10 | -2.87 | -0.59 | -3.50 | 0.06 | 0 |
| 6 | 3 | Hunter's Lodge 2.05, Work Yard 2.05 | -3.87 | -0.59 | -3.51 | 1.12 | 0 |
| 7 | 3 | Farm 2.05, Work Yard 2.05 | -2.81 | -0.60 | -3.51 | 0.12 | 0 |
| 8 | 4 | Hunter's Lodge 2.63, Work Yard 5.25 | -4.00 | 2.46 | -2.80 | 1.56 | 0 |
| 9 | 4 | Work Yard 2.63, Farm 5.25 | 0.05 | 3.40 | -2.58 | 0.36 | 0 |
| 10 | 4 | Hunter's Lodge 2.63, Work Yard 2.63, Farm 2.63 | 1.48 | 4.33 | -2.36 | 1.80 | 0 |
| 11 | 4 | Work Yard 5.25, Farm 2.63 | 2.92 | 7.39 | -1.65 | 0.60 | 0 |
| 12 | 4 | Hunter's Lodge 2.63, Work Yard 2.63, Farm 2.63 | 4.35 | 8.33 | -1.43 | 2.03 | 0 |
| 13 | 4 | Work Yard 2.63, Hunter's Lodge 2.63, Farm 2.63 | 5.78 | 9.26 | -1.21 | 3.47 | 0 |
| 14 | 4 | Work Yard 2.63, Hunter's Lodge 2.63, Farm 2.63 | 7.21 | 10.20 | -0.99 | 4.90 | 0 |
| 15 | 5 | Tailor (+ the Farm's flax) 6.45, Work Yard 3.22, Hunter's Lodge 3.22 | 5.82 | 12.03 | -0.41 | 6.73 | 5.38 |
| 16 | 5 | Work Yard 3.22, Tailor (+ the Farm's flax) 3.22, Farm 3.22, Hunter's Lodge 3.22 | 7.65 | 13.87 | 0.17 | 8.57 | 7.38 |
| 17 | 5 | Tailor (+ the Farm's flax) 6.45, Farm 3.22, Hunter's Lodge 3.22 | 9.49 | 12.47 | 0.75 | 10.40 | 12.76 |
| 18 | 5 | Farm 6.45, Hunter's Lodge 3.22, Work Yard 3.22 | 14.55 | 14.31 | 1.33 | 12.23 | 11.36 |
| 19 | 5 | Tailor (+ the Farm's flax) 3.22, Hunter's Lodge 3.22, Work Yard 3.22, Farm 3.22 | 16.38 | 16.14 | 1.92 | 14.07 | 13.36 |
| 20 | 5 | Tailor (+ the Farm's flax) 3.22, Hunter's Lodge 3.22, Work Yard 3.22, Farm 3.22 | 18.21 | 17.97 | 2.50 | 15.90 | 15.35 |
| 21 | 6 | Tailor (+ the Farm's flax) 3.85, Hunter's Lodge 3.85, Work Yard 3.85, Farm 3.85 | 20.47 | 20.23 | 3.94 | 18.16 | 17.81 |
| 22 | 6 | Tailor (+ the Farm's flax) 3.85, Hunter's Lodge 3.85, Work Yard 3.85, Farm 3.85 | 22.73 | 22.49 | 5.38 | 20.42 | 20.26 |
| 23 | 6 | Tailor (+ the Farm's flax) 3.85, Hunter's Lodge 3.85, Work Yard 3.85, Farm 3.85 | 24.99 | 24.75 | 6.82 | 22.68 | 22.71 |
| 24 | 6 | Hunter's Lodge 3.85, Tailor (+ the Farm's flax) 3.85, Work Yard 3.85, Farm 3.85 | 27.25 | 27.01 | 8.26 | 24.94 | 25.16 |
| 25 | 6 | Hunter's Lodge 3.85, Tailor (+ the Farm's flax) 3.85, Work Yard 3.85, Farm 3.85 | 29.51 | 29.27 | 9.70 | 27.20 | 27.61 |
| 26 | 6 | Hunter's Lodge 3.85, Tailor (+ the Farm's flax) 3.85, Work Yard 3.85, Farm 3.85 | 31.77 | 31.53 | 11.15 | 29.46 | 30.07 |

**The paper walkthrough of T2** (D-1048, D-1049): 23.1 weeks a level (T2's 195 purchases x 0.8 bought by the peak / 1.35 tree purchases a week (1.5 less the Unknown drops, D-1058) / 5 levels); a rung every 3 weeks brings the manpower; a merc draws its row's goods (producers, the quest's 1x part in goods and its goods drops' discount bonus; items at 0.65 WP a tier-2 option, or a lower good raised by [+]); purchases wait on gold early (the price is pinned at Lv 9) and catch up; the gold left at the peak (12241) carries into T3's first buys.

| Lv | From week | Weeks | Mercs → next (rungs; the limit the rungs paid give at its reach) | Squad / Morale staff / Prestige staff / producers | Purchases (backlog after) | A level: need items / toggles / tier steps | Effectiveness: target = steps + toggles + relics + gold levels | Drawn a merc-week (tier items on) | Morale / Prestige / surplus share | Morale a merc gets → next level needs | Gold start → end (its use: purchases) | Prestige held / in use |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 7 | 25.0 | 23.1 | 10 → 12 (7; 10) | 2 / 0 / 2 / 6 | 31.2 (0) | 7.8 / 5.4 / 11.6 | 18% = 12% + 5% + 1% + 0% | 3.33 (3.6) | 72% / 26% / 0% | 33.3 → 18 | 574 → 813 | 122 / 94 |
| 8 | 48.2 | 23.1 | 12 → 14 (7; 12) | 2 / 0 / 2 / 8 | 31.2 (0) | 7.8 / 5.4 / 11.6 | 26% = 14% + 10% + 2% + 0% | 3.62 (4.0) | 77% / 22% / 0% | 36.2 → 26 | 813 → 2006 | 149 / 146 |
| 9 | 71.3 | 23.1 | 14 → 16 (8; 14) | 2 / 0 / 2 / 10 | 31.2 (0) | 7.8 / 5.4 / 11.6 | 34% = 16% + 15% + 3% + 0% | 4.58 (5.5) | 80% / 19% / 0% | 45.8 → 34 | 2006 → 4244 | 267 / 199 |
| 10 | 94.5 | 23.1 | 16 → 18 (8; 16) | 2 / 1 / 3 / 10 | 31.2 (0) | 7.8 / 5.4 / 11.6 | 42% = 18% + 20% + 4% + 0% | 4.56 (5.5) | 74% / 25% / 0% | 49.8 → 42 | 4244 → 7623 | 420 / 252 |
| 11 | 117.6 | 23.1 | 18 → 19 (7; 18) | 2 / 2 / 4 / 10 | 31.2 (0) | 7.8 / 5.4 / 11.6 | 50% = 20% + 25% + 5% + 0% | 4.54 (5.5) | 69% / 30% / 0% | 53.7 → 50 | 7623 → 12241 | 515 / 305 |

**The paper walkthrough of T3** (D-1048, D-1049): 39.7 weeks a level (T3's 203 purchases x 0.8 bought by the peak / 0.82 tree purchases a week (1 less the Unknown drops, D-1058) / 5 levels); a rung every 3 weeks brings the manpower; a merc draws its row's goods (producers, the quest's 1x part in goods and its goods drops' discount bonus; items at 1.40 WP a tier-3 option, or a lower good raised by [+]); purchases wait on gold early (the price is pinned at Lv 14) and catch up; the gold left at the peak (85394) carries into T4's first buys.

| Lv | From week | Weeks | Mercs → next (rungs; the limit the rungs paid give at its reach) | Squad / Morale staff / Prestige staff / producers | Purchases (backlog after) | A level: need items / toggles / tier steps | Effectiveness: target = steps + toggles + relics + gold levels | Drawn a merc-week (tier items on) | Morale / Prestige / surplus share | Morale a merc gets → next level needs | Gold start → end (its use: purchases) | Prestige held / in use |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 12 | 140.8 | 39.7 | 19 → 21 (14; 19) | 3 / 2 / 4 / 10 | 32.5 (0) | 7.8 / 6.6 / 10 | 64% = 22% + 34% + 8% + 0% | 5.01 (2.9) | 67% / 31% / 0% | 59.0 → 58 | 12241 → 14976 | 619 / 502 |
| 13 | 180.4 | 39.7 | 21 → 23 (13; 21) | 3 / 2 / 4 / 12 | 32.5 (0) | 7.8 / 6.6 / 10 | 78% = 24% + 43% + 11% + 0% | 6.39 (3.9) | 70% / 28% / 0% | 72.9 → 68 | 14976 → 23164 | 732 / 699 |
| 14 | 220.1 | 39.7 | 23 → 25 (13; 23) | 3 / 3 / 4 / 13 | 32.5 (0) | 7.8 / 6.6 / 10 | 92% = 26% + 52% + 14% + 0% | 7.28 (4.5) | 72% / 26% / 0% | 86.5 → 78 | 23164 → 37100 | 1068 / 896 |
| 15 | 259.8 | 39.7 | 25 → 27 (13; 25) | 3 / 4 / 5 / 13 | 32.5 (0) | 7.8 / 6.6 / 10 | 106% = 28% + 61% + 17% + 0% | 7.39 (4.6) | 67% / 31% / 0% | 92.5 → 88 | 37100 → 56860 | 1479 / 1093 |
| 16 | 299.4 | 39.7 | 27 → 28 (14; 27) | 3 / 5 / 6 / 13 | 32.5 (0) | 7.8 / 6.6 / 10 | 120% = 30% + 70% + 20% + 0% | 7.46 (4.6) | 63% / 35% / 0% | 98.2 → 98 | 56860 → 85394 | 1766 / 1290 |

**The paper walkthrough of T4** (D-1048, D-1049): 71.8 weeks a level (T4's 142 purchases x 0.8 bought by the peak / 0.40 tree purchases a week (0.5 less the Unknown drops, D-1058) / 4 levels; Lv 20 twice (the grind), Lv 21 the cap); a rung every 3 weeks brings the manpower; a merc draws its row's goods (producers, the quest's 1x part in goods and its goods drops' discount bonus; items at 2.83 WP a tier-4 option, or a lower good raised by [+]); purchases wait on gold early (the price is pinned at Lv 19) and catch up; the gold left at the peak (178785) is the end game's: T4 gold levels.

| Lv | From week | Weeks | Mercs → next (rungs; the limit the rungs paid give at its reach) | Squad / Morale staff / Prestige staff / producers | Purchases (backlog after) | A level: need items / toggles / tier steps | Effectiveness: target = steps + toggles + relics + gold levels | Drawn a merc-week (tier items on) | Morale / Prestige / surplus share | Morale a merc gets → next level needs | Gold start → end (its use: purchases) | Prestige held / in use |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 17 | 339.1 | 71.8 | 28 → 29 (23; 28) | 3 / 5 / 6 / 14 | 28.4 (0) | 8 / 6 / 0 | 144% = 30% + 83% + 25% + 6% | 9.13 (2.9) | 64% / 35% / 0% | 117.2 → 113 | 85394 → 63697 | 2075 / 1957 |
| 18 | 410.9 | 71.8 | 29 → 30 (24; 29) | 3 / 5 / 6 / 15 | 28.4 (0) | 8 / 6 / 0 | 168% = 30% + 96% + 30% + 12% | 11.01 (3.5) | 65% / 34% / 0% | 138.3 → 128 | 63697 → 63099 | 2807 / 2623 |
| 19 | 482.6 | 71.8 | 30 → 32 (24; 30) | 3 / 5 / 7 / 15 | 28.4 (0) | 8 / 6 / 0 | 192% = 30% + 109% + 35% + 18% | 11.76 (3.8) | 61% / 38% / 0% | 148.1 → 143 | 63099 → 85194 | 3679 / 3290 |
| 20 | 554.4 | 143.5 | 32 → 34 (48; 32) | 3 / 6 / 8 / 15 | 56.8 (0) | 8 / 6 / 0 | 216% = 30% + 122% + 40% + 24% | 12.03 (3.9) | 57% / 42% / 0% | 158.5 → 158 | 85194 → 178785 | 4703 / 4622 |
| 21 | 697.9 | 0 | 34 → 34 (0; 34) | 3 / 7 / 9 / 15 | 0 (0) | 8 / 6 / 0 | 240% = 30% + 135% + 45% + 30% | 12.23 (4.0) | 54% / 45% / 0% | 168.7 → cap | 178785 → 178785 | 4703 / 4622 |

**The old numbers reproduce the stall:** every tier-1 item drew the peak's 1.2 WP from Lv 1 (a ration 0.025 on top) and Lv 2 asked 10 Morale. The game's Lv 1 is 3 mercs with one producer (a quester and a Scribe), so the company drew 3.6 WP of vegetables a week against 1 made: the 15 vegetables lasted 5.8 weeks, a home worker needed 4.9 weeks of XP, and once the stock was out the Mess Hall gave 3.3 Morale against 10: nobody past Lv 1-2 (seeds 3 and 7, weeks 5-6).
<!-- balance:opening:end -->

### Morale and Terror

The options and item sizes by tier (R30, R31-R33), the Morale and Terror to reach each level (R34), a thrall's upkeep, Defiance and the peg (R37-R39).

<!-- balance:morale:start -->
| Tier | Peak Lv | Goods a merc needs at the peak (WP a week) | The tier's full Morale goods (WP a merc week) | Options (goods items to the tier + its rooms) | **One option's draw (WP a merc week)** | Its Morale (shown) | Thralls: dread goods at the peak (T less the staff service) | Dread options (to the tier) | **A dread item's draw at the tier** (the mercs' formula, D-1069) | Its Terror | Against a merc's per-option draw |
|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | 6 | 0.99 | 1.19 | 5 + 1 | 0.199 | 2.0 | 0.90 | 6 | 0.112 | 1.1 | 0.68x |
| T2 | 11 | 4.54 | 14.94 | 22 + 1 | 0.650 | 6.5 | 3.42 | 18 | 0.366 | 3.7 | 1.85x |
| T3 | 16 | 7.46 | 55.86 | 39 + 1 | 1.397 | 14.0 | 5.30 | 30 | 0.786 | 7.9 | 4.22x |
| T4 | 21 | 12.23 | 164.25 | 57 + 1 | 2.832 | 28.3 | 8.38 | 42 | 1.594 | 15.9 | 7.56x |

| Level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Morale to reach it | 0 | 0 | 2 | 4 | 6 | 8 | 11 | 18 | 26 | 34 | 42 | 50 | 58 | 68 | 78 | 88 | 98 | 113 | 128 | 143 | 158 |
| Terror to reach it (a thrall: ¾ of a merc's Morale goods, staff service and wage, D-1060, D-1064) | 0 | 1 | 2 | 3 | 4 | 6 | 8 | 14 | 20 | 26 | 32 | 39 | 46 | 53 | 60 | 68 | 76 | 87 | 98 | 110 | 122 |
| A thrall's upkeep T: its staff service + its dread goods (WP, D-1067) | 0.45: 0 + 0.45 | 0.52: 0 + 0.52 | 0.67: 0 + 0.67 | 0.67: 0 + 0.67 | 0.82: 0 + 0.82 | 0.90: 0 + 0.90 | 2.19: 0 + 2.19 | 2.87: 0 + 2.87 | 3.59: 0 + 3.59 | 3.96: 0.42 + 3.54 | 4.26: 0.83 + 3.42 | 4.65: 0.89 + 3.76 | 5.69: 0.90 + 4.79 | 6.79: 1.37 + 5.42 | 7.24: 1.86 + 5.38 | 7.66: 2.36 + 5.30 | 9.09: 2.59 + 6.50 | 10.75: 2.82 + 7.93 | 11.48: 3.05 + 8.43 | 12.26: 3.82 + 8.44 | 13.03: 4.64 + 8.38 |
| Its Defiance (the row's Merc WP, D-1063) | 1 | 1.50 | 2.05 | 2.63 | 3.22 | 3.85 | 4.72 | 5.67 | 6.70 | 7.81 | 9 | 10.66 | 12.46 | 14.40 | 16.48 | 18.70 | 21.96 | 25.46 | 29.20 | 33.18 | 37.40 |
| Thralls a master handles, the Chamber's toggles off / on (its row's E holds their net) | 4 / 4 | 4 / 4 | 4 / 4 | 4 / 4 | 4 / 4 | 4 / 4 | 3.83 / 4 | 3.68 / 4 | 3.55 / 4 | 3.44 / 4 | 3.33 / 4 | 3.17 / 4 | 3.03 / 4 | 2.92 / 4 | 2.82 / 4 | 2.73 / 4 | 2.64 / 4 | 2.57 / 4 | 2.51 / 4 | 2.46 / 4 | 2.41 / 4 |
| The group's net a manpower point over a merc's, toggles off / on (the peg 4/3 = 1.333) | 1.33 / 1.333 | 1.33 / 1.333 | 1.33 / 1.333 | 1.33 / 1.333 | 1.33 / 1.333 | 1.33 / 1.333 | 1.29 / 1.333 | 1.24 / 1.333 | 1.18 / 1.333 | 1.16 / 1.333 | 1.14 / 1.333 | 1.12 / 1.333 | 1.06 / 1.333 | 1.00 / 1.333 | 1.00 / 1.333 | 0.99 / 1.333 | 0.96 / 1.333 | 0.92 / 1.333 | 0.93 / 1.333 | 0.93 / 1.333 | 0.94 / 1.333 |
| Staff service a merc at the row | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4.2 | 8.3 | 8.9 | 9 | 13.7 | 18.6 | 23.6 | 25.9 | 28.2 | 30.5 | 38.2 | 46.4 |
| Tier-1 items that reach it | 0 | 0 | 2 | 3 | 4 | 5 | 6 | 6 + | 6 + | 6 + | 6 + | 6 + | 6 + | 6 + | 6 + | 6 + | 6 + | 6 + | 6 + | 6 + | 6 + |
<!-- balance:morale:end -->

**The thrall walkthrough:** a company that builds the Prison when T2 opens, every captive broken into a thrall (an upper bound), against the same manpower in mercs.

<!-- balance:thralls:start -->
| Tier | Opens (week) | Captives a week (one every N weeks) | Captives over the tier | Thralls held by its peak (all broken, an upper bound) | Dread items on to hold its first level | To climb past its peak (of the options) | Masters at the peak (toggles on): Defiance / a master's Control, whole | Their manpower | Thralls' net less the masters' upkeep (WP a week) | The same manpower in mercs | Gain (whole masters) | Gain at the exact masters (the peg) | Of the company's WP (whole) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T2 | 25 | 0.016 (62.8) | 1.8 | 1.8 | 3 | 9 of 18 | 0.46 → 1 | 1.9 | 3.1 | 6.4 | -3.3 | 1.5 | -2.4% |
| T3 | 140.8 | 0.015 (68.5) | 2.9 | 4.7 | 4 | 7 of 30 | 1.18 → 2 | 4.4 | 31.9 | 37.1 | -5.2 | 10 | -1.2% |
| T4 | 339.1 | 0.012 (86.9) | 4.1 | 8.9 | 4 | 5 of 42 (Lv 21, the cap) | 2.22 → 3 | 7.4 | 164.1 | 148.9 | 15.1 | 44.4 | 1.4% |
<!-- balance:thralls:end -->

**Morale and Prestige in WP at the tier peaks** (R13):

<!-- balance:units:start -->
| Lv | Merc WP | Morale share | **Morale a merc (WP a week)** | shown | Manpower | **Prestige held (company WP)** | shown | Prestige a merc (WP) |
|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 80% | **0.6** | 6 | 4 | **0** | 0 | 0 |
| 6 | 3.85 | 34% | **1.0** | 10 | 8 | **7.7** | 77 | 1.0 |
| 11 | 9 | 69% | **5.4** | 54 | 18 | **42** | 420 | 2.3 |
| 16 | 18.70 | 63% | **9.8** | 98 | 27 | **147.9** | 1479 | 5.5 |
| 21 | 37.40 | 54% | **16.9** | 169 | 34 | **470.3** | 4703 | 13.8 |
<!-- balance:units:end -->

### Prestige and time

The Prestige a purchase holds and the rungs (R40, R41, R77); the purchases by tier, the weeks a level and the XP to next (R49-R51).

<!-- balance:prestige:start -->
| Lv | 6 | 11 | 16 | 21 |
|---|---|---|---|---|
| Prestige held (shown) | 77 | 420 | 1479 | 4703 |
| A purchase of the tier holds | 1 | 2 | 7 | 28 |

| Rung | 0 | 1 | 2 | 3 | 4 | 5 | 9 | 14 | 19 | 29 | 39 | 59 | 79 | 99 | 232 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Week (a rung every 3) | 3 | 6 | 9 | 12 | 15 | 18 | 30 | 45 | 60 | 90 | 120 | 180 | 240 | 300 | 699 |
| Prestige held it needs | 20 | 21 | 26 | 27 | 32 | 33 | 103 | 119 | 135 | 244 | 429 | 617 | 900 | 1483 | 4709 |
| Manpower it adds | 2 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 |
| Manpower limit after it | 7 | 8 | 8 | 8 | 8 | 8 | 10 | 10 | 12 | 14 | 18 | 21 | 23 | 27 | 34 |

233 rungs in all; the manpower limit starts at 5 and ends at 34. A maxed Prestige building holds 523 (the unique bonus's scale).
<!-- balance:prestige:end -->

<!-- balance:time:start -->
| Tier | Purchases in the tree | Build | Tier | Toggle | Special | Slot | Yield | Room | Relic | of them need items and servings | Holding Prestige | Bought (80%) | Purchases a week | Weeks in the tier | Weeks a level | ΔPrestige over the tier | **Prestige a purchase holds** |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | 59 | 21 | 24 | 0 | 7 | 1 | 2 | 4 | 0 | 0 | 51 | 47.2 | 2 | 23.6 | 4 | 77 | 1 (1.52 at Lv 4, its tightest level) |
| T2 | 195 | 17 | 58 | 27 | 19 | 4 | 17 | 12 | 2 | 39 | 165 | 156 | 1.50 | 104 | 23.1 | 343 | 2 (2.05 at Lv 8, its tightest level) |
| T3 | 203 | 3 | 50 | 33 | 38 | 3 | 27 | 10 | 0 | 39 | 176 | 162.4 | 1 | 162.4 | 39.7 | 1059 | 7 (7.59 at Lv 13, its tightest level) |
| T4 | 142 | 0 | 0 | 30 | 43 | 0 | 21 | 8 | 0 | 40 | 119 | 113.6 | 0.50 | 227.2 | 71.8 | 3223.5 | 28 (28.67 at Lv 20, its tightest level) |

599 purchases in all. Derived, not a target: Lv 20 is reached about week 554, Lv 21 (the grind, x2 Lv 20's weeks) about week 698.

| Level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Merc XP to next | 15 | 32 | 66 | 104 | 108 | 113 | 451 | 469 | 486 | 503 | 521 | 922 | 952 | 982 | 1012 | 1041 | 1938 | 1991 | 2045 | 4198 |
| Skill XP to next | 10 | 20 | 40 | 60 | 60 | 60 | 231 | 231 | 231 | 231 | 231 | 397 | 397 | 397 | 397 | 397 | 718 | 718 | 718 | 1435 |
<!-- balance:time:end -->

### Prices and the Contracts Office

One price a tier at its middle row (R49), its goods and gold parts; the office's prices from the peg (R46, R53).

<!-- balance:prices:start -->
| Tier | Priced at Lv | Progress WP a week | Purchases a week | Price of a purchase (WP) | (gold) | Its goods part (WP) | Its gold part | The goods, any of | Prestige it holds |
|---|---|---|---|---|---|---|---|---|---|
| T1 | 3 | 11.2 | 2 | 5.6 | 56 | 1.9 | 37 | 1.9 wood | 1 |
| T2 | 9 | 33.3 | 1.50 | 22.2 | 222 | 7.4 | 148 | 7.4 wood | 2 |
| T3 | 14 | 150.1 | 1 | 150.1 | 1501 | 50 | 1001 | 23.8 planks or 50 stone | 7 |
| T4 | 19 | 456.5 | 0.50 | 912.9 | 9129 | 304.3 | 6086 | 96.6 iron or 304.3 clay | 28 |
<!-- balance:prices:end -->

<!-- balance:office:start -->
| Office tier | Priced at Lv | Side incomes a week (WP) | Offers a week | Surplus an offer, S (WP) | Supply bundle (WP), paid 1.5x | Loan fee (x the merc's base work) | Relic / Captive buyer (x the floor) | The row's Effectiveness | Its W for toggles (side income at 0%) |
|---|---|---|---|---|---|---|---|---|---|
| T1 | 3 | 4.0 | 1 | 4.0 | 10.6-21.3 | - | - | 3% | 3.9 |
| T2 | 9 | 12.7 | 2 | 6.4 | 8.5-16.9 | 2.61x | 1.29x | 34% | 9.5 |
| T3 | 14 | 57.8 | 3 | 19.3 | 12.9-25.7 | 4.49x | 1.13x | 92% | 30.1 |
| T4 | 19 | 159.8 | 5 | 32.0 | 14.2-28.4 | 6.12x | 1.04x | 192% | 54.7 |
<!-- balance:office:end -->

### Quests and loot

The quest budgets (R42, R43, R45), the loot on paper (R56-R67), the ticket counts, the box rungs (R78), the Value anchors (R75), the captive requests (R54) and the Inn's rarity (R70).

<!-- balance:quests:start -->
| Quest | Threat Lv | Merc WP | Mercs | Mercs x WP | Items | Multiplier | Budget (WP) | Gold | Items' share | Of the company's week | Win odds | Surplus on a win | Surplus expected | Its loot half pays (value a gold of budget: gold / goods / in kind, E-0382) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Easy | 6 | 3.85 | 2 | 7.7 | - | 1.75x | 11.3 | 113 | 0% | 49% | 95% | 11.7 | 11.3 | 0.68: 46% / 50% / 5% |
| Medium | 6 | 3.85 | 2 | 7.7 | 1.2 | 2x | 17.7 | 177 | 13% | 77% | 80% | 17.8 | 15.0 | 0.94: 33% / 51% / 16% |
| Medium | 11 | 9 | 2 | 18 | 2.4 | 2x | 40.8 | 408 | 12% | 29% | 80% | 40.6 | 34.1 | 0.91: 28% / 46% / 26% |
| Hard | 12 | 10.66 | 3 | 32.0 | 18.7 | 2.25x | 126.2 | 1262 | 37% | 76% | 70% | 114.9 | 88.2 | 1.12: 23% / 39% / 38% |
| Hard | 16 | 18.70 | 3 | 56.1 | 30.3 | 2.25x | 216.4 | 2164 | 35% | 52% | 70% | 198.3 | 152.6 | 1.11: 22% / 39% / 39% |
| Nightmare | 17 | 21.96 | 3 | 65.9 | 102.4 | 2.5x | 447.0 | 4470 | 61% | 87% | 60% | 376.4 | 248.7 | 1.34: 26% / 40% / 34% |
| Nightmare | 21 | 37.40 | 3 | 112.2 | 143.1 | 2.5x | 638.2 | 6382 | 56% | 60% | 60% | 540.7 | 358.3 | 1.34: 26% / 40% / 33% |
<!-- balance:quests:end -->

<!-- balance:loot:start -->
| Lv | Weekly quest | Coin share (D-1099 point 16) | Loot part (WP) | Value received a WP of it | Gold (WP, the gold half + the pull's, less the pack) | Goods at home value (WP) | In kind: tickets, items (WP) | The purchases' goods part (WP) | Of it bought at the stall | Morale goods the producers make (WP) | Recruit / captive / Material tickets a week | Lootboxes a week |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Easy | 101% | 0.5 | 1.03 | 1.7 | 0 | 0 | 0.5 | 0.5 | 2.4 | 0 / 0 / 0 | 0.26 |
| 2 | Medium | 77% | 2.8 | 1.19 | 4.1 | 1.6 | 0.2 | 2.7 | 1.1 | 2.4 | 0.127 / 0 / 0 | 0.59 |
| 3 | Medium | 76% | 3.8 | 1.17 | 5.5 | 1.9 | 0.6 | 3.5 | 1.6 | 4.0 | 0.264 / 0 / 0 | 0.59 |
| 6 | Medium | 76% | 7.1 | 1.17 | 10.2 | 3.6 | 1.1 | 6.6 | 3.0 | 8.0 | 0.252 / 0 / 0 | 0.56 |
| 7 | Medium | 73% | 8.7 | 1.13 | 12.0 | 3.3 | 2.7 | 6.9 | 3.6 | 27.9 | 0.034 / 0.029 / 0.318 | 0.46 |
| 9 | Medium | 72% | 12.2 | 1.13 | 16.9 | 5.1 | 3.4 | 10.0 | 4.8 | 65.5 | 0.026 / 0.020 / 0.212 | 0.39 |
| 11 | Medium | 73% | 16.3 | 1.13 | 22.9 | 7.2 | 4.0 | 13.6 | 6.4 | 84 | 0.028 / 0.020 / 0.194 | 0.38 |
| 12 | Hard | 63% | 63.1 | 1.12 | 44.8 | 22.2 | 21.2 | 31.1 | 8.9 | 97.8 | 0.031 / 0.022 / 0.235 | 0.48 |
| 14 | Hard | 63% | 82.2 | 1.12 | 59.2 | 29.2 | 27.2 | 41.0 | 11.7 | 171.6 | 0.030 / 0.020 / 0.202 | 0.46 |
| 16 | Hard | 62% | 108.2 | 1.11 | 77.6 | 37.4 | 37.6 | 53.2 | 15.8 | 207.4 | 0.029 / 0.019 / 0.194 | 0.46 |
| 17 | Nightmare | 58% | 268.2 | 1.12 | 86.2 | 88.5 | 73.9 | 94.1 | 5.6 | 262.6 | 0.036 / 0.021 / 0.204 | 0.57 |
| 19 | Nightmare | 57% | 342.9 | 1.12 | 111.8 | 112.7 | 95.2 | 120.4 | 7.7 | 361.7 | 0.037 / 0.021 / 0.197 | 0.57 |
| 21 | Nightmare | 58% | 382.9 | 1.12 | 126.9 | 126.9 | 104.6 | 135.6 | 8.7 | 427.4 | 0.036 / 0.021 / 0.190 | 0.56 |

| Ticket row | Weight (was 0.5 / 0.3 / 0.2) | Tickets a game from loot | The rows need | From the ladder (outside bonus) | How the need is counted |
|---|---|---|---|---|---|
| Recruit | 0.0456 | 28.2 | 29 | 2 | the Lv 21 manpower (34) less the 3 starters less the ladder's 2 |
| Captive | 0.0495 | 14.0 | 14.1 | 18 | half the recruits loot deals (D-1099 point 11: "half of mercs") |
| Material | 0.453 | 139.3 | 141.4 | 18 | the anchors' relics in the slots at the tier peaks from the Forge's tier (T2-T4: 31.2 / 60.6 / 67.6: non-housing buildings x BOUGHT + a room a merc from the second anchor relic), refilled each tier, less the ladder's; loot deals T2 / T3 / T4 26.8 / 41.5 / 71.0, the ladder 3 / 6 / 9 |

| Box rung | After rung | At Lv (week) | Worth (gold): a week of progress there (D-1099 point 23) |
|---|---|---|---|
| 1★ | 0 | 1 (0) | 15 |
| 2★ | 6 | 6 (19.0) | 209 |
| 3★ | 38 | 11 (117.6) | 448 |
| 4★ | 98 | 16 (299.4) | 1973 |
| 5★ | 231 | 21 (697.9) | 5114 |

The ladder's recruit prizes past the first two unit tickets, as boxes (D-1099 point 25), [rung, star, worth]: [12, 2, 233] [24, 2, 333] [36, 2, 389] [48, 3, 1145] [60, 3, 1319] [72, 3, 1319] [84, 3, 1501] [96, 3, 1689] [108, 4, 1973] [120, 4, 3563] [132, 4, 3563] [144, 4, 4047] [156, 4, 4047] [168, 4, 4565] [180, 4, 4565] [192, 4, 5114] [204, 4, 5114] [216, 4, 5114] [228, 4, 5114]. The ladder's own tickets a game: 2 recruits, 18 captives, 18 Materials, 1 relics, 19 boxes.

| Anchor Lv | Relic from | Its value (gold) | Value star | Value bonus (the share divides by it) |
|---|---|---|---|---|
| 11 | the weekly quest's Material | 126 | 2★ | x1.06 |
| 16 | the weekly quest's Material | 672 | 3★ | x1.09 |
| 21 | the weekly quest's Material | 3207 | 5★ | x1.15 |

| Captive request (easy) at Lv | Ask XP (two lessons) | Ask WP | Budget at the row's E (gold) | Weeks (Trainers) | Surplus a Trainer-week (WP) | A quester-week's surplus (WP) |
|---|---|---|---|---|---|---|
| 6 | 36 | 7.2 | 139 | 2.5 (1) | 2.7 | 7.5 |
| 11 | 240 | 48 | 1260 | 3 (2) | 13 | 17.1 |
| 16 | 620 | 124 | 4774 | 3.5 (2) | 50.5 | 50.9 |
| 21 | 1456 | 291.2 | 17326 | 4 (2) | 180.2 | 119.4 |

| Inn / Captive Market at Lv | One worker's base WP | No-toggle Effectiveness bonus | Ticket IR = k x WP x E |
|---|---|---|---|
| 1 | 1 | 0% | 0% |
| 6 | 3.5 | 10% | 9% |
| 11 | 6 | 25% | 39% |
| 16 | 8.5 | 50% | 111% |
| 21 | 11 | 105% | 300% |

k = 0.26 (INN_IR_TOP 3 / (base WP x E) at Lv 21). The Broker's Hall's toggles' W by tier: 1.5 / 3.8 / 11.3 / 15 WP; a reroll 10 gold.
<!-- balance:loot:end -->

### Effectiveness and relics

The sources and their sizes (R17-R20), the relic star table and the anchors (R72).

<!-- balance:effectiveness:start -->
| Source | Size | Opens | Price |
|---|---|---|---|
| Tier step | +10% each, T1 to T4 | a step a tier (the T1 step a tier-1 upgrade) | one purchase of its tier |
| Toggle | net +25% / 35% / 45% by its step, shown x2 | one a tier from T2; a step up a tier (a supplies upgrade) | one purchase to unlock, one a step; draws goods worth its net x the building's base WP a week |
| Building relic | by star 1-5★: 5% / 6% / 9% / 14% / 20% | T2 (the split's first relic share); the quadratic through the designer's anchors (D-1046) |
| Room relic | the same star table on its merc's work and fights | a work skill: working levels = the star's share x the merc's base WP / INCREMENT / (1 + the row's Effectiveness) (D-1061), a 3★ 9% and a 5★ 20% of its work at every level; Combat and Magic: ln(1 + the share) / ln(1.2) levels, the share of its damage on the fight's level table (D-1062): 1★ +0.3, 2★ +0.3, 3★ +0.5, 4★ +0.7, 5★ +1 |
| Gold level | +10% each | T4 only | 9129 gold, each next x1.5 (three: 43363); off production also 28 Prestige, each next +14 |

| Lv | Relics' share | Relics (the designer's anchors) | Star | A relic's share | The star table gives |
|---|---|---|---|---|---|
| 11 | 5% | 1 | 1★ | 5% | 5% |
| 16 | 20% | 2 | 3★ | 10% | 9% |
| 21 | 45% | 2 | 5★ | 23% | 20% |
<!-- balance:effectiveness:end -->

### Battle items

<!-- balance:items:start -->
| Battle item | Tier | Its budget (merc WP) | Pinned at Lv | **Value (WP)** | Gold | Goods a quest, before the Arsenal's discount |
|---|---|---|---|---|---|---|
| Bandages | T1 | 0.33 | 3 | 0.68 | 7 | 0.68 herbs |
| Whetstone | T1 | 0.33 | 3 | 0.68 | 7 | 0.68 stone |
| Padded jack | T1 | 0.33 | 3 | 0.68 | 7 | 0.68 hides |
| Map | T2 | 0.33 | 9 | 2.23 | 22 | 1.06 parchment |
| Healing draught | T2 | 0.33 | 9 | 2.23 | 22 | 0.2 potion |
| Smelling salts | T2 | 0.33 | 9 | 2.23 | 22 | 1.06 salt |
| Fire Bomb | T3 | 1.30 | 14 | 18.72 | 187 | 4.35 bombs |
| Frost Bomb | T3 | 1.30 | 14 | 18.72 | 187 | 4.35 bombs |
| Lightning Bomb | T3 | 1.30 | 14 | 18.72 | 187 | 4.35 bombs |
| Spirit Bomb | T3 | 1.30 | 14 | 18.72 | 187 | 4.35 bombs |
| Dark Bomb | T3 | 1.30 | 14 | 18.72 | 187 | 4.35 bombs |
| Scroll: Explosion | T3 | 1.30 | 14 | 18.72 | 187 | 2.48 magic scrolls |
| Scroll: Arcana | T3 | 1.30 | 14 | 18.72 | 187 | 2.48 magic scrolls |
| Venom | T3 | 1.30 | 14 | 18.72 | 187 | 4.71 poison |
| Paralytic Poison | T3 | 1.30 | 14 | 18.72 | 187 | 4.71 poison |
| Corrosive Poison | T3 | 1.30 | 14 | 18.72 | 187 | 4.71 poison |
| Numbing Poison | T3 | 1.30 | 14 | 18.72 | 187 | 4.71 poison |
| Soulbane Poison | T3 | 1.30 | 14 | 18.72 | 187 | 4.71 poison |
| Withering rite | T3 | 1.30 | 14 | 18.72 | 187 | 4.35 charms |
| Purifying incense | T3 | 1.30 | 14 | 18.72 | 187 | 4.35 charms |
| Vigil charm | T3 | 1.30 | 14 | 18.72 | 187 | 4.35 charms |
| Null ward | T3 | 1.30 | 14 | 18.72 | 187 | 4.35 charms |
| Turn undead scroll | T4 | 4.20 | 19 | 122.64 | 1226 | 7.89 spirit essence + 8.14 magic scrolls |
| Coating: Melting | T4 | 4.20 | 19 | 122.64 | 1226 | 7.71 fire essence + 15.43 poison |
| Chilling incense | T4 | 4.20 | 19 | 122.64 | 1226 | 4.41 frost essence + 5.45 fragrance |
| Blinding smoke | T4 | 4.20 | 19 | 122.64 | 1226 | 7.56 dark essence + 14.24 bombs |
<!-- balance:items:end -->

### Goods: values, units and recipes

R79, R80.

<!-- balance:goods:start -->
| Good | Tier | Standard value (WP) | Unit | **Value a unit (WP)** | Gold | Need item | Draw a merc week (units, own tier) | Made at: inputs a unit → work a unit (WP) |
|---|---|---|---|---|---|---|---|---|
| vegetables | T1 | 1 | 1 | 1 | 10 | T1 | 0.20 | Farm: gathered → 1 |
| grain | T2 | 1 | 1 | 1 | 10 | - | - | Farm: gathered → 1 |
| flax | T1 | 1 | 1 | 1 | 10 | T1 dread | 0.11 | Farm: gathered → 1 |
| fruit | T2 | 1 | 1 | 1 | 10 | T2 | 0.65 | Farm: gathered → 1 |
| flowers | T2 | 1 | 1 | 1 | 10 | - | - | Farm: gathered → 1 |
| milk | T2 | 2.10 | 1 | 2.100 | 21 | T2 | 0.31 | Pasture: 1 vegetables → 1; Pasture: 1 grain → 1 |
| wool | T3 | 2.10 | 1 | 2.100 | 21 | T3 | 0.67 | Pasture: 1 vegetables → 1; Pasture: 1 grain → 1 |
| honey | T3 | 2.10 | 1 | 2.100 | 21 | - | - | Pasture: 1 flowers → 1 |
| meat | T3 | 2.10 | 1 | 2.100 | 21 | T3 dread | 0.37 | Pasture: 1 vegetables → 1; Pasture: 1 grain → 1 |
| fertilizer | T3 | 1 | 1 | 1 | 10 | - | - | Pasture: gathered → 1 |
| beasts | T4 | 10.15 | 1 | 10.146 | 101.5 | T4 dread | 0.16 | Pasture: 1 cages + 1 meat → 1 |
| hides | T2 | 1 | 1 | 1 | 10 | T2 | 0.65 | Hunter's Lodge: gathered → 1 |
| herbs | T1 | 1 | 1 | 1 | 10 | T1 | 0.20 | Hunter's Lodge: gathered → 1 |
| fish | T2 | 1 | 1 | 1 | 10 | T2 | 0.65 | Hunter's Lodge: gathered → 1 |
| mushrooms | T2 | 1 | 1 | 1 | 10 | T2 | 0.65 | Hunter's Lodge: gathered → 1 |
| wood | T1 | 1 | 1 | 1 | 10 | T1 (build material) | 0.20 | Work Yard: gathered → 1 |
| water | T1 | 1 | 1 | 1 | 10 | T1 | 0.20 | Work Yard: gathered → 1 |
| sand | T3 | 1 | 1 | 1 | 10 | - | - | Work Yard: gathered → 1 |
| clay | T3 | 1 | 1 | 1 | 10 | - | - | Work Yard: gathered → 1 |
| iron ore | T3 | 1 | 1 | 1 | 10 | - | - | Mine: gathered → 1 |
| gems | T4 | 4 | 1 | 4 | 40 | T4 | 0.71 | Mine: gathered → 4 |
| coal | T2 | 1 | 1 | 1 | 10 | T2 | 0.65 | Mine: gathered → 1 |
| stone | T2 | 1 | 1 | 1 | 10 | T2 dread (build material) | 0.37 | Mine: gathered → 1 |
| woodenware | T2 | 2.10 | 1 | 2.100 | 21 | T2 (durable) | 0.31 | Workshop: 1 wood → 1 |
| planks | T2 | 2.10 | 1 | 2.100 | 21 | T2 (build material) | 0.31 | Workshop: 1 wood → 1 |
| rope | T2 | 2.10 | 1 | 2.100 | 21 | T2 dread | 0.17 | Workshop: 1 flax → 1 |
| practice weapons | T3 | 5.46 | 1 | 5.460 | 54.6 | T3 dread | 0.14 | Workshop: 1 planks + 1 rope → 1 |
| games | T2 | 3.26 | 1 | 3.255 | 32.6 | T2 | 0.20 | Workshop: 1 planks → 1 |
| parchment | T2 | 2.10 | 1 | 2.100 | 21 | - | - | Workshop: 1 hides → 1; Workshop: 1 flax → 1 |
| salt | T3 | 2.10 | 1 | 2.100 | 21 | T3 | 0.67 | Workshop: 1 stone → 1 |
| pottery | T3 | 2.10 | 1 | 2.100 | 21 | T3 (durable) | 0.67 | Workshop: 1 clay → 1 |
| bombs | T3 | 4.30 | 1 | 4.305 | 43.0 | - | - | Workshop: 1 pottery + 1 coal → 1 |
| linen | T1 | 2.10 | 1/2 | 1.050 | 10.5 | T1 | 0.19 | Tailor: 0.5 flax → 0.5 |
| leather | T2 | 2.10 | 1 | 2.100 | 21 | T2 | 0.31 | Tailor: 1 hides → 1 |
| basic clothes | T2 | 3.26 | 1 | 3.255 | 32.6 | T2 | 0.20 | Tailor: 2 linen → 1; Tailor: 1 leather → 1 |
| boots | T2 | 5.46 | 1 | 5.460 | 54.6 | T2 | 0.12 | Tailor: 1 leather + 1 rope → 1 |
| cloak | T3 | 3.26 | 1 | 3.255 | 32.6 | T3 | 0.43 | Tailor: 1 wool → 1 |
| gloves | T3 | 5.46 | 1 | 5.460 | 54.6 | T3 | 0.26 | Tailor: 1 leather + 1 wool → 1 |
| belts and clasps | T3 | 8.77 | 1 | 8.768 | 87.7 | T3 | 0.16 | Tailor: 1 leather + 1 iron + 1 rope → 1 |
| fine clothes | T4 | 14.18 | 1 | 14.180 | 141.8 | T4 | 0.20 | Tailor: 2 linen + 1 dye + 1 gems + 1 leather → 1; Tailor: 1 wool + 1 dye + 1 gems → 3.1 |
| fine boots | T4 | 16.98 | 1 | 16.981 | 169.8 | T4 | 0.17 | Tailor: 1 leather + 1 belts and clasps + 1 dye → 1 |
| iron | T3 | 3.15 | 1 | 3.150 | 31.5 | - | - | Smithy: 1 iron ore + 1 wood → 1; Smithy: 1 iron ore + 1 coal → 1 |
| steel | T3 | 5.41 | 1 | 5.408 | 54.1 | - | - | Smithy: 1 iron + 1 coal → 1 |
| jewelry | T4 | 9.77 | 1 | 9.770 | 97.7 | T4 | 0.29 | Smithy: 1 gems + 1 dye → 1 |
| iron tools | T3 | 6.56 | 1 | 6.563 | 65.6 | T3 (durable) | 0.21 | Smithy: 1 iron + 1 planks → 1 |
| steel tools | T4 | 8.93 | 1 | 8.933 | 89.3 | T4 (durable) | 0.32 | Smithy: 1 steel + 1 planks → 1 |
| glassware | T3 | 3.15 | 1 | 3.150 | 31.5 | T3 (durable) | 0.44 | Smithy: 1 sand + 1 coal → 1 |
| cages | T3 | 6.56 | 1 | 6.563 | 65.6 | T3 dread | 0.12 | Smithy: 1 iron + 1 rope → 1 |
| oil | T2 | 2.10 | 1 | 2.100 | 21 | T2 | 0.31 | Alchemy Lab: 1 flowers → 1; Alchemy Lab: 1 fish → 1 |
| soap | T2 | 4.30 | 1 | 4.305 | 43.0 | T2 | 0.15 | Alchemy Lab: 1 oil + 1 flowers → 1 |
| dye | T4 | 4.30 | 1 | 4.305 | 43.0 | T4 | 0.66 | Alchemy Lab: 1 flowers + 1 salt → 1; Alchemy Lab: 1 mushrooms + 1 salt → 1 |
| spirits | T3 | 5.57 | 1 | 5.570 | 55.7 | T3 | 0.25 | Alchemy Lab: 1 beer → 1; Alchemy Lab: 1 wine → 1 |
| fragrance | T4 | 11.26 | 1 | 11.256 | 112.6 | T4 | 0.25 | Alchemy Lab: 1 flowers + 1 spirits + 1 glassware → 1 |
| liqueur | T4 | 11.31 | 1 | 11.309 | 113.1 | T4 | 0.25 | Alchemy Lab: 1 spirits + 1 juice + 1 honey → 1 |
| ink | T4 | 4.30 | 1 | 4.305 | 43.0 | T4 | 0.66 | Alchemy Lab: 1 coal + 1 oil → 1 |
| bandages | T2 | 3.26 | 1 | 3.255 | 32.6 | T2 | 0.20 | Apothecary: 2 linen → 1 |
| salve | T2 | 4.30 | 1 | 4.305 | 43.0 | T2 | 0.15 | Apothecary: 1 herbs + 1 oil → 1 |
| potion | T3 | 11.26 | 1 | 11.256 | 112.6 | T3 | 0.12 | Apothecary: 1 herbs + 1 spirits + 1 glassware → 1 |
| medicines | T4 | 14.84 | 1 | 14.837 | 148.4 | T4 | 0.19 | Apothecary: 1 bandages + 1 salve + 1 spirits → 1 |
| poison | T3 | 7.95 | 1/2 | 3.974 | 39.7 | T3 dread | 0.20 | Apothecary: 0.5 flowers + 0.5 spirits → 0.5; Apothecary: 0.5 mushrooms + 0.5 spirits → 0.5 |
| tea | T4 | 8.72 | 1 | 8.715 | 87.2 | T4 | 0.32 | Apothecary: 1 herbs + 1 honey + 1 milk + 1 pottery → 1 |
| meal | T3 | 5.35 | 1 | 5.355 | 53.5 | T3 | 0.26 | Kitchen: 1 vegetables + 1 meat + 1 fish → 1; Kitchen: 1 vegetables + 1 mushrooms + 1 fish → 2.1; Kitchen: 1 vegetables + 1 meat + 1 mushrooms → 1 |
| feast | T4 | 16.93 | 1 | 16.926 | 169.3 | T4 | 0.17 | Kitchen: 1 meal + 1 bread + 1 cheese → 1 |
| roast | T4 | 7.56 | 1 | 7.560 | 75.6 | T4 | 0.37 | Kitchen: 1 meat + 1 salt + 1 herbs + 1 mushrooms → 1 |
| bread | T3 | 4.30 | 1 | 4.305 | 43.0 | T3 | 0.32 | Kitchen: 1 grain + 1 salt → 1 |
| cheese | T3 | 5.46 | 1 | 5.460 | 54.6 | T3 | 0.26 | Kitchen: 1 milk + 1 salt → 1 |
| sweets | T4 | 18.03 | 1 | 18.029 | 180.3 | T4 | 0.16 | Kitchen: 1 honey + 1 bread + 1 cheese + 1 dye → 1 |
| juice | T2 | 2.10 | 1 | 2.100 | 21 | T2 | 0.31 | Kitchen: 1 fruit → 1 |
| beer | T3 | 4.30 | 1 | 4.305 | 43.0 | T3 | 0.32 | Kitchen: 1 grain + 1 pottery → 1; Kitchen: 1 mushrooms + 1 pottery → 1 |
| wine | T3 | 4.30 | 1 | 4.305 | 43.0 | T3 | 0.32 | Kitchen: 1 fruit + 1 pottery → 1 |
| gruel | T2 | 3.15 | 1 | 3.150 | 31.5 | T2 dread | 0.12 | Kitchen: 1 grain + 1 water → 1; Kitchen: 1 mushrooms + 1 water → 1 |
| charms | T3 | 4.30 | 1 | 4.305 | 43.0 | T3 | 0.32 | Shrine: 1 woodenware + 1 herbs → 1 |
| spirit essence | T4 | 7.78 | 1 | 7.775 | 77.8 | T4 | 0.36 | Shrine: 1 charms + 1 oil → 1 |
| magic scrolls | T3 | 15.07 | 1/2 | 7.537 | 75.4 | T3 | 0.19 | Laboratory: 0.5 parchment + 0.5 potion → 0.5 |
| lightning essence | T4 | 7.67 | 1 | 7.665 | 76.7 | T4 | 0.37 | Laboratory: 1 iron + 1 glassware → 1 |
| frost essence | T4 | 13.92 | 1 | 13.919 | 139.2 | T4 | 0.20 | Laboratory: 1 potion + 1 water → 1 |
| fire essence | T4 | 7.95 | 1 | 7.949 | 79.5 | T4 | 0.36 | Laboratory: 1 spirits + 1 stone → 1 |
| dark essence | T4 | 16.22 | 1/2 | 8.112 | 81.1 | T4 dread | 0.20 | Laboratory: 0.5 beasts + 0.5 ink → 0.5 |
| strong fertilizer | T4 | 10.15 | 1 | 10.148 | 101.5 | - | - | Laboratory: 1 lightning essence + 1 fertilizer → 1 |
<!-- balance:goods:end -->

### Toggle draws

R18, R19.

<!-- balance:toggles:start -->
| Building | Toggle | Tier | Good (its tier) | W of the example (one worker at the tier's middle level) | Units a week at the T2 step (net 25%, Lv 9) | T3 step (35%, Lv 14) | T4 step (45%, Lv 19) |
|---|---|---|---|---|---|---|---|
| Library | Copying | T2 | parchment (T2) | 5 | 0.60 | 1.25 | 2.14 |
| Library | Arcane Archive | T3 | magic scrolls (T3) | 7.5 | - | 0.35 | 0.60 |
| Library | Annals | T4 | ink (T4) | 10 | - | - | 1.05 |
| Colosseum | Cutmen | T2 | bandages (T2) | 5 | 0.38 | 0.81 | 1.38 |
| Colosseum | Armed Bouts | T3 | practice weapons (T3) | 7.5 | - | 0.48 | 0.82 |
| Colosseum | Beast Fights | T4 | beasts (T4) | 10 | - | - | 0.44 |
| Salon | Gaming Tables | T2 | games (T2) | 5 | 0.38 | 0.81 | 1.38 |
| Salon | Wine Service | T3 | wine (T3) | 7.5 | - | 0.61 | 1.05 |
| Salon | Perfumed Rooms | T4 | fragrance (T4) | 10 | - | - | 0.40 |
| Armory | Oiling | T2 | oil (T2) | 5 | 0.60 | 1.25 | 2.14 |
| Armory | Refitting | T3 | belts and clasps (T3) | 7.5 | - | 0.30 | 0.51 |
| Armory | Tempering | T4 | fire essence (T4) | 10 | - | - | 0.57 |
| Museum | Draping | T2 | linen (T1) | 5 | 1.19 | 2.50 | 4.29 |
| Museum | Talismans | T3 | charms (T3) | 7.5 | - | 0.61 | 1.05 |
| Museum | Jewel Cases | T4 | jewelry (T4) | 10 | - | - | 0.46 |
| Garden | Running Water | T2 | water (T1) | 5 | 1.25 | 2.63 | 4.50 |
| Garden | Fertilizing | T3 | fertilizer (T3) | 7.5 | - | 2.63 | 4.50 |
| Garden | Rich Soil | T4 | strong fertilizer (T4) | 10 | - | - | 0.44 |
| Zoo | Grazing | T2 | vegetables (T1) | 5 | 1.25 | 2.63 | 4.50 |
| Zoo | Feeding | T3 | meat (T3) | 7.5 | - | 1.25 | 2.14 |
| Zoo | New Stock | T4 | beasts (T4) | 10 | - | - | 0.44 |
| Guild Hall | Carpets | T2 | linen (T1) | 5 | 1.19 | 2.50 | 4.29 |
| Guild Hall | Guest Ale | T3 | beer (T3) | 7.5 | - | 0.61 | 1.05 |
| Guild Hall | Sweetmeats | T4 | sweets (T4) | 10 | - | - | 0.25 |
| Farm | Watering | T2 | water (T1) | 5 | 1.25 | 2.63 | 4.50 |
| Farm | Fertilizing | T3 | fertilizer (T3) | 7.5 | - | 2.63 | 4.50 |
| Farm | Rich Soil | T4 | strong fertilizer (T4) | 10 | - | - | 0.44 |
| Pasture | Animal Treats | T2 | gruel (T2) | 5 | 0.40 | 0.83 | 1.43 |
| Pasture | Salt Lick | T3 | salt (T3) | 7.5 | - | 1.25 | 2.14 |
| Pasture | Blessed Herd | T4 | spirit essence (T4) | 10 | - | - | 0.58 |
| Hunter's Lodge | Snares | T2 | rope (T2) | 5 | 0.60 | 1.25 | 2.14 |
| Hunter's Lodge | Cage Traps | T3 | cages (T3) | 7.5 | - | 0.40 | 0.69 |
| Hunter's Lodge | Hunting Hounds | T4 | beasts (T4) | 10 | - | - | 0.44 |
| Work Yard | Work Boots | T2 | boots (T2) | 5 | 0.23 | 0.48 | 0.82 |
| Work Yard | Work Gloves | T3 | gloves (T3) | 7.5 | - | 0.48 | 0.82 |
| Work Yard | Hobnailed Boots | T4 | fine boots (T4) | 10 | - | - | 0.27 |
| Mine | Lamps | T2 | oil (T2) | 5 | 0.60 | 1.25 | 2.14 |
| Mine | Blasting | T3 | bombs (T3) | 7.5 | - | 0.61 | 1.05 |
| Mine | Steel Tools | T4 | steel tools (T4) | 10 | - | - | 0.50 |
| Workshop | Blueprints | T2 | parchment (T2) | 5 | 0.60 | 1.25 | 2.14 |
| Workshop | Iron Tools | T3 | iron tools (T3) | 7.5 | - | 0.40 | 0.69 |
| Workshop | Steel Tools | T4 | steel tools (T4) | 10 | - | - | 0.50 |
| Tailor | Fulling | T2 | soap (T2) | 5 | 0.29 | 0.61 | 1.05 |
| Tailor | Iron Needles | T3 | iron tools (T3) | 7.5 | - | 0.40 | 0.69 |
| Tailor | Steel Needles | T4 | steel tools (T4) | 10 | - | - | 0.50 |
| Smithy | Coal Hearth | T2 | coal (T2) | 5 | 1.25 | 2.63 | 4.50 |
| Smithy | Smith's Gloves | T3 | gloves (T3) | 7.5 | - | 0.48 | 0.82 |
| Smithy | Fire Forge | T4 | fire essence (T4) | 10 | - | - | 0.57 |
| Alchemy Lab | Coal Burner | T2 | coal (T2) | 5 | 1.25 | 2.63 | 4.50 |
| Alchemy Lab | Glassware | T3 | glassware (T3) | 7.5 | - | 0.83 | 1.43 |
| Alchemy Lab | Catalysts | T4 | dark essence (T4) | 10 | - | - | 0.55 |
| Apothecary | Wooden Mortars | T2 | woodenware (T2) | 5 | 0.60 | 1.25 | 2.14 |
| Apothecary | Tinctures | T3 | spirits (T3) | 7.5 | - | 0.47 | 0.81 |
| Apothecary | Blessed Remedies | T4 | spirit essence (T4) | 10 | - | - | 0.58 |
| Kitchen | Firewood | T2 | wood (T1) | 5 | 1.25 | 2.63 | 4.50 |
| Kitchen | Crockery | T3 | pottery (T3) | 7.5 | - | 1.25 | 2.14 |
| Kitchen | Ice Cellar | T4 | frost essence (T4) | 10 | - | - | 0.32 |
| Shrine | Votive Candles | T3 | honey (T3) | 7.5 | - | 1.25 | 2.14 |
| Shrine | Libations | T3 | wine (T3) | 7.5 | - | 0.61 | 1.05 |
| Shrine | Incense | T4 | fragrance (T4) | 10 | - | - | 0.40 |
| Laboratory | Reagents | T3 | potion (T3) | 7.5 | - | 0.23 | 0.40 |
| Laboratory | Spellbooks | T3 | magic scrolls (T3) | 7.5 | - | 0.35 | 0.60 |
| Laboratory | Focus Crystals | T4 | gems (T4) | 10 | - | - | 1.13 |
| Torture Chamber | Rawhide Whips | T2 | hides (T2) | 5 | 1.25 | 2.63 | 4.50 |
| Torture Chamber | Chains | T3 | iron (T3) | 7.5 | - | 0.83 | 1.43 |
| Torture Chamber | Shock Collars | T4 | lightning essence (T4) | 10 | - | - | 0.59 |
| Captive Market | Rope Lines | T2 | rope (T2) | 5 | 0.60 | 1.25 | 2.14 |
| Captive Market | Cage Wagons | T3 | cages (T3) | 7.5 | - | 0.40 | 0.69 |
| Captive Market | Binding Sigils | T4 | dark essence (T4) | 10 | - | - | 0.55 |
| Broker's Hall | Washed and Oiled | T2 | oil (T2) | 5 | 0.60 | 1.25 | 2.14 |
| Broker's Hall | Buyers' Spirits | T3 | spirits (T3) | 7.5 | - | 0.47 | 0.81 |
| Broker's Hall | Perfumed Lots | T4 | fragrance (T4) | 10 | - | - | 0.40 |
| War Room | Climbing gear | T2 | rope (T2) | 10 | 1.19 | 3.75 | 6.43 |
| War Room | Blade poison | T3 | poison (T3) | 22.5 | - | 1.98 | 3.40 |
| War Room | Field medicine | T4 | medicines (T4) | 30 | - | - | 0.91 |
| Inn | Hearth | T2 | wood (T1) | 5 | 1.25 | 2.63 | 4.50 |
| Inn | Guest Ale | T3 | beer (T3) | 7.5 | - | 0.61 | 1.05 |
| Inn | Fine Rooms | T4 | feast (T4) | 10 | - | - | 0.27 |
| Training Ground | Manuals | T2 | parchment (T2) | 5 | 0.60 | 1.25 | 2.14 |
| Training Ground | Armed Drills | T3 | practice weapons (T3) | 7.5 | - | 0.48 | 0.82 |
| Training Ground | Steel Drills | T4 | steel tools (T4) | 10 | - | - | 0.50 |
| Training Pit | Ropes | T2 | rope (T2) | 5 | 0.60 | 1.25 | 2.14 |
| Training Pit | Cage Fights | T3 | cages (T3) | 7.5 | - | 0.40 | 0.69 |
| Training Pit | Beast Bouts | T4 | beasts (T4) | 10 | - | - | 0.44 |
| Market | Awnings | T2 | linen (T1) | 5 | 1.19 | 2.50 | 4.29 |
| Market | Scales | T3 | iron tools (T3) | 7.5 | - | 0.40 | 0.69 |
| Market | Dyed Banners | T4 | dye (T4) | 10 | - | - | 1.05 |
| Contracts Office | Hospitality | T2 | juice (T2) | 9.5 | 1.13 | 5.02 | 11.72 |
| Contracts Office | Client wine | T3 | wine (T3) | 30.1 | - | 2.45 | 5.72 |
| Contracts Office | Tea service | T4 | tea (T4) | 54.7 | - | - | 2.82 |
<!-- balance:toggles:end -->

### Other numbers

Wages, tiles, training, an injury's treatment and the minor numbers.

<!-- balance:misc:start -->
| Number | Value | Method |
|---|---|---|
| Wage | 0.48 gold a point of base work | 10% of progress at the T2 middle level; the table ignores wages |
| A tile | 10 + 1 x k gold, k the tiles the building bought (D-1066) | a formality price: one building holding all the producers buys 12 tiles (186 g, 3.3 purchases) / 58 tiles (2233 g, 10.1 purchases) / 109 tiles (6976 g, 4.6 purchases) / 163 tiles (14833 g, 1.6 purchases) by Lv 6 / 11 / 16 / 21 |
| An Unknown's worth | 68.8 x 1.58^(half stars over 1★) x (1 + 0.15 a level) gold | about one purchase of its tier (least squares): 1★ at Lv 3 89 (56), 1★ at Lv 9 151 (222), 3★ at Lv 14 1265 (1501), 5★ at Lv 19 9887 (9129) |
| Training | 7.8 skill XP a point of the Trainer's output; 16.4 merc XP a point of the Pit's | a Trainer's week buys what a purchase buys: a T2 tier step pays back in 44.3 weeks, so a skill level is worth that many weeks of its +1 base WP |
| An injury's treatment | 3.4 gold a level | 50% of a merc's week (at the T2 middle level's Effectiveness); it is inside the quest's pay |
| Fed | 20% of the Food (Drink) item | one basic need of the five; the T1 walkthrough's home cover is 100% (the opening stock), so a company playing the table is never short |
| The Inn's row | +1 a 1 points of output | the designer (D-0668): "1star should be gone by wp 4, 1.5 by wp 8" |
| The Warden's Resistance (the old Forge need) | 2 / 3.3 / 5.5 / 9.2 / 15.2 | 1★ a skill-3 Forger in a bare Forge, 5★ a skill-15 one with every step and upgrade |
| A trait's old Morale point | 10% of the Morale to reach the merc's next level | D-0298's ±1 / ±2 points on a level step of about 10 (D-1054): a gloomy merc lags a level's item, never for good |
| A Blessed relic's Morale | 0.99 | half a tier-1 item's Morale (one old point at T1 size; a bonus, it blocks nobody) |
| A room relic's Morale | 1.35 a slot-score point | 5% of Lv 16's Morale for its 3★ anchor relic |
| An unmet basic need | Food -1.99, Drink -1.99, Hygiene -0.99, Clothing -0.99 | a tier-1 item's Morale at the T1 peak (Hygiene and Clothing half); the engine scales it by the merc's tier-1 item (t1Wp) |
| The world level | 1 + 0.086 a rung, never under the squad's level | the rungs of the whole game spread over the levels |
| Bonus scales | Library 515, Garden 107 | the stat at Lv 12: Prestige held, goods made a week |
<!-- balance:misc:end -->

### Tunables, today's values

<!-- balance:tunables:start -->
| Tunable (tools/balance/tunables.mjs) | Value |
|---|---|
| `INCREMENT` | 0.5 |
| `EFF` | {1:0, 2:0, 6:0.1, 11:0.5, 16:1.2, 21:2.4} |
| `STEPS` | {1:0, 6:0.1, 11:0.2, 16:0.3, 21:0.3} |
| `TOGGLES` | {1:0, 6:0, 11:0.25, 16:0.7, 21:1.35} |
| `RELICS` | {1:0, 6:0, 11:0.05, 16:0.2, 21:0.45} |
| `GOLD_LEVELS` | {1:0, 16:0, 21:0.3} |
| `TOGGLE_NET` | [0.25, 0.35, 0.45] |
| `TOGGLE_SHOWN` | 2 |
| `GOLD_LEVEL_PCT` | 0.1 |
| `GOLD_LEVEL_GROWTH` | 1.5 |
| `TIER_START` | [1, 7, 12, 17] |
| `TIER_PEAK` | [6, 11, 16, 21] |
| `TIER_MID` | [3, 9, 14, 19] |
| `MAX_LEVEL` | 21 |
| `SOFT_CAP` | 20 |
| `GRIND` | 2 |
| `MANPOWER` | {1:4, 2:4, 3:5, 4:6, 5:7, 6:8, 11:18, 16:27, 21:34} |
| `MANPOWER_LIMIT` | {1:5, 2:6, 3:7, 4:8} |
| `MORALE_STAFF` | {1:0, 7:0, 11:2, 16:5, 21:7} |
| `PRESTIGE_STAFF` | {1:0, 2:1, 6:2, 11:4, 16:6, 21:9} |
| `PRESTIGE_BUILDINGS` | 8 |
| `POINTS_PER_WP` | 10 |
| `TRAIT_SHARE` | 0.1 |
| `OLD_MORALE_POINTS` | {traits:{Diligent:-1, Lazy:1, Depressive:-2, Pessimist:-1, Optimist:1, Sanguine:2}, blessed:1} |
| `BASIC_NEEDS` | 5 |
| `OPENING_OUT` | [Clothing, Medicine] |
| `WALK_MAKERS` | {start:Work Yard, Food:Farm, Drink:Work Yard, Hygiene:Work Yard, Medicine:Hunter's Lodge, Clothing:Tailor (+ the Farm's flax)} |
| `WALK_MEDIUM` | 2 |
| `WALK_OFFICE` | 2 |
| `WALK_ORDER` | [Food, Drink, Medicine, Hygiene, Clothing, Entertainment] |
| `UNMET_ITEMS` | {Food:1, Drink:1, Hygiene:0.5, Clothing:0.5} |
| `ROOM_RELIC_SHARE` | 0.05 |
| `PRODUCTION_BONUS` | 0.05 |
| `RAW_VALUE` | {gems:4} |
| `DRAW_MIN` | 0.1 |
| `TOGGLE_MIN` | 0.2 |
| `SIZE_OVERRIDE` | {} |
| `QUEST` | {easy:{mult:1.75, pack:[], odds:0.95, from:1}, medium:{mult:2, pack:[1], odds:0.8, from:1}, hard:{mult:2.25, pack:[1, 1, 3], odds:0.7, from:3}, nightmare:{mult:2.5, pack:[1, 3, 4], odds:0.6, from:4}} |
| `ITEM_WP` | [0.333, 0.333, 1.3, 4.2] |
| `PURCHASES` | [2, 1.5, 1, 0.5] |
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
| `RELIC_ANCHORS` | {11:{star:1, n:1}, 16:{star:3, n:2}, 21:{star:5, n:2}} |
| `UNKNOWN_PER_LEVEL` | 0.15 |
| `THRALLS_PER_MASTER` | 4 |
| `THRALL_UPKEEP_SHARE` | 0.75 |
| `TILE_STEP_GOLD` | 1 |
| `HEAL_WEEKS` | 0.5 |
| `WAGE_SHARE` | 0.1 |
| `LEVEL_WEEKS` | {1:1, 2:2, 3:4} |
| `WORK_XP` | 15 |
| `WORK_XP_PER_LEVEL` | 0.05 |
| `SKILL_XP_WORK` | 10 |
| `START_BUILDINGS` | [Dormitory, Work Yard, War Room] |
| `STARTERS` | 3 |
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
| `prestige.purchase` | `[1, 2, 7, 28]` | balance-numbers.md "time": the Prestige any Prestige-holding purchase of a tier holds (research by its build tier, a capped slot by its copy's tier); was [1, 2, 7, 29] |
<!-- params:end -->

## 6. Open questions for the designer

Only what no ruling settles yet:
1. **Target completeness** (R36). Asked again 2026-11-22 in plainer words: the designer's 11-18 number for how much of a tier's Morale things a player needs done to level up; since D-1055 the paper gets that from the walkthrough instead (what a merc has turned on by each level).
2. **Tier-3 goods from loot at Lv 2.** A pull deals goods of tier T once the base's top building is at T − 1 (D-1099 point 7); with the T2 step bought in T1 (D-1079), tier-3 goods can drop from Lv 2. Is that meant?

Settled 2026-11-22: production counts the Morale staff at the Effectiveness they work at (real output, Claude's: a derivation); a Material made outside loot is worth the easy quest's loot part (1 − 70%, derived); the Prestige a purchase holds reads the tier peaks (D-1100 point 16); Lv 21 is 250% (D-1100 point 17).
