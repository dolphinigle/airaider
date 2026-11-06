# Now

> The status board. Rewrite it at the end of every working session. History lives in git, decisions and experiments, not here.

**Phase:** prototype v5, feature design then **balance and playtest** (built 2026-11-02/03, tag `v5-playable`). **Agents:** Claude and Codex share `AGENTS.md`. Shipped code is `fdc10318` (sparse merc speech, two personal speech examples); everything below marked "design" is not built.

**Vision:** a turn-based RimWorld with Song of Syx balancing and autobattler combat ([vision.md](vision.md), D-0290). Pitch (D-0289): "Replayable turn-based mercenary squad-building simulator with real-time ai gamemaster. Inspired by Rimworld, Battle Brothers, and Songs of Syx." Itch: squad building by finding better recruits, one 100+ hour game (~15 minutes a week, ~240 weeks). **Final goal: Steam Early Access** ([grand-plan.md](grand-plan.md)).

## COMPACTION CHECKPOINT (2026-11-06): resume here

**What this session did:** reviewed Codex's request/prisoner/training design with the designer, set the build order, and then spent most of the time on the **crafting money path** (research E-0086 to E-0090, decisions D-0390 to D-0398, three artifacts). No game code was written. All work is committed except the pending items below.

**Accepted by the designer (law):** D-0390 (XP bar holds one level of overflow; thin request slice first), D-0392 (quests are the starting path; crafting has several divisions; relic showcase postponed), D-0397 (feedback: PoE rerolls liked, Potion Craft rejected, Potionomics ratios for Alchemy, fusion worth studying, Stardew = request framework, **Song of Syx balance principles are the key guiding principle**, quest-chase system needs research, about 4 quests offered).

**Designer rulings since D-0398 (in D-0398's follow-up sections, still marked proposed overall):** **two core engines by output class** (Edits and Fold for Pieces divisions Smithing/Tailoring/Crafting; ratio bench for goods divisions Alchemy/Cooking), and **Cooking and Alchemy both aim at client requests** (the order board), not feeding the squad (goods and needs already do that); the Mess Table is withdrawn. Earlier: the crafting-time decision (weeks versus instant) is **postponed**; Crafting (carpentry) is a division; no shopfront (sell directly at a spread or through requests); quest consumables rejected; make upgrades much more expensive and add an endless Refinement track (BT-008).

**Proposed, waiting on the designer (answer these next):**
- **D-0398** (the combined design): typed Piece slots (Skill/Element/Style, Craftsmanship sets count); seven Edits (Reforge, Recast, Add, Strip, Hone, Lock, Inscribe; flat prices per tier, labour-capped bench actions, no destruction, pity on Hone); three fusion designs (Fold, Material Ladder, Unpick and Restitch); Alchemy as the mint of Edit reagents; request board by W's ten rules; **four quest cards** (easy, medium, hard, posted or wildcard) with learnable Kind tables and postings. Open questions: typed slots; flat prices with labour caps; Alchemy as mint; Livery and Furnish the Room as target generators (now the Mess Table is withdrawn); four cards and orders posting quests; a paid current-board quest reroll (recommend no; it would reverse D-0389). **D-0398's sections 1, 4 and 7 are stale** and need rewriting for the two-engine ruling.
- **D-0395** (Kind tag on Materials, about 12 kinds; order book by division with three fillability bands; per-recipe mastery, patron standing, season commissions) and **D-0396** (relics and gear unified as typed Pieces made from Kind-tagged Materials; Cooking and Alchemy make goods, not Pieces; worn Equipment binds): open questions are one kit versus base plus trim, and the four D-0396 questions.
- **D-0393** (divisions by skill, tag-rule recipes with AI names, trader calendar with sell-a-merc at 60%, Refinement track) and **D-0394** (acts; superseded by D-0398 except the Repeat best rule); **D-0391** early paths draft is superseded by D-0392/0393.

**Next steps:** (1) rewrite D-0398 for the two-engine ruling (Cooking targets a client order; Livery and Furnish the Room are target generators for Style-slot Edits); (2) get the designer's answers; (3) then the Contracts Office slice design, events list (separate loop, Darkest Dungeon research still due), main assignment UI mock, implementation with CLI/GUI parity, fast balance (BT-001 to BT-008), designer playtest. Quest targeting beyond D-0398 section 6 may need a follow-up research pass.

**Pending items when resuming:** (a) A background agent (id `ade99f0774bb765d4`) is adding E-0090's games to `docs/reference/crafting-and-economy-games.md`; that file shows as modified and **uncommitted**. When it finishes, review the file, run `node tools/rec.mjs check`, commit, then regenerate the artifact's games block: run `python3 /tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/build_games.py` (writes `games_block.html` there) and replace the block in `crafting-loop.html` (between the `All 142 games` heading and the closing "Same content as" paragraph), then republish. (b) The artifact page `crafting-loop.html` (same scratchpad dir, URL below) still shows the Mess Table, Livery and Furnish the Room as separate acts and must be updated for the two-engine ruling. (c) 5 stale tests in `v5/test/loop.test.ts` (suspected stale since the Nov 4 opening change). (d) The first proposal page and the craft-act mocks are separate artifacts (below) and are partly stale.

**Artifacts (private, claude.ai):** crafting design and games list https://claude.ai/artifact/J3z7QNyyfQEph17ABCGcnv (version 4); earlier proposal https://claude.ai/artifact/QWSC8sy9uL7zWXnnD23QTJ (D-0393, stale); craft-act mocks https://claude.ai/artifact/UqZCf14Kz34nDQQbeN762g (D-0394 acts, mostly superseded). Open them in Chrome with `google-chrome <url>`.

**Where things are:** decisions D-0390 to D-0398 in `docs/decisions/`; research in `experiments/E-0086` to `E-0090` (`notes/` hold the agents' files: A–G, H–J, K–M, R/F/P/W/Q); master games list `docs/reference/crafting-and-economy-games.md` (142 video games before the pending update); findings added for E-0086 to E-0090 in `docs/findings.md`; balancer BT-008 (upgrade costs) in `docs/balancer-todo.md`. Working rules reminder: design rulings quoted verbatim; proposals first and stop; the designer wants **real research with a games list**, not shallow synthesis; show samples and iterate in small loops.

## Where we are (2026-11-06)

**The playtest problem:** there is little gameplay between weeks. Requests, a captive pipeline, training and several ways to earn gold are the designer's answer.

**Read first:** [D-0390](decisions/D-0390-cap-the-xp-bank-at-one-level-of-overflow-build-a-thin-reques.md) (accepted: XP cap, build order), then [D-0389](decisions/D-0389-consolidate-prisoner-thrall-training-progression-acquisition.md) (everything not amended by D-0390). Living specs: [design/requests.md](design/requests.md), [design/training.md](design/training.md). Older request/prisoner drafts (D-0362 to D-0388) are superseded history.

**Accepted (D-0390):**
- The XP bar holds **one level of overflow** (real level and every skill): fill for the next level, then stop. Real level never exceeds support (Morale/Terror) when levelling. If support falls, earned level stays; effective level/HP/usable skill follow support; wages use real level. D-0389's "cap 5 → real 6" is void.
- **Build a thin slice first:** Contracts Office with goods orders, fixed-pay merc/thrall hire, fixed-price relic buyers. Then the captive features (Prisoner/Thrall split, Docile, trainer WP, leanings), then tuning variants (competitions, variable relic prices, commissions).
- **Design first: several chosen ways to earn gold** (below).

**Gold paths (D-0392 accepted, D-0391 proposed):** the set is good enough: quests (the **starting path**), requests, selling thralls/prisoners, home production, and forging. The player branches from quests or stays and makes them more lucrative. **Forging becomes crafting with several divisions** (cooking, tailoring, smithing, alchemy ...), each with its own kind of "material". The relic showcase is postponed until crafting is defined. D-0391's Smithing/Showcase drafts are working notes.

**Crafting (D-0393 to D-0398; [D-0398](decisions/D-0398-give-each-crafting-division-its-own-thing-reroll-edits-and-f.md) proposed, waiting on the designer):** after the designer's feedback (D-0397: PoE rerolls liked, Potion Craft rejected, Potionomics ratios for Alchemy, each division its own thing, Stardew request framework, Song of Syx as the guiding principle) D-0398 proposes: a bounded Piece frame (typed slots Skill/Element/Style, Craftsmanship sets count) with **seven PoE-style Edits** (Reforge, Recast, Add, Strip, Hone, Lock, Inscribe; flat prices, labour-capped, no destruction) and **three fusion designs** (Fold, Material Ladder, Unpick and Restitch); **Alchemy ratio bench** that also mints the Edit reagents; Cooking Mess Table, Tailoring Livery, Crafting Furnish the Room; a request board by Stardew/FFXIV rules; a **four-card quest board** (easy, medium, hard, posted or wildcard) with learnable Kind tables. Earlier: D-0393 divisions and sinks, D-0395 loop (Kind tags, order book, ladder), D-0396 Pieces and Materials; D-0394's acts are superseded by D-0398 except Repeat best. Six questions at the end of D-0398. Research: E-0087 A–G, E-0088 H–J, E-0089 K–M, E-0090 R, F, P, W, Q. Games list: [reference](reference/crafting-and-economy-games.md) (not yet updated with E-0090's games).

**D-0389 rules still in force** (details in the decision): Prisoners = permanent sale/preparation only, finite shared holding; Thralls = workers, individual cells, thrall contracts; Docile is earned (Intimidation trainer, work points) and gates prisoner skill lessons; one trainer teaches 1 student (2 upgraded) via standard WP; BASE skill level (before modifiers) for goals and requirements; wages use real level; no rolled Docile, no Muscular/trait courses; War Room leanings cost reward budget at the same danger; AI writes flavor, engine owns mechanics, result flavor rides the existing end-of-week batch. Not locked: capacities, prices, XP/WP numbers, the Intimidation bonus, timings, offer counts.

**Next steps (in order):** the designer answers D-0398's six questions and D-0395/D-0396's open questions; draft the Contracts Office slice (types, board, assignment on the weekly board); events list as a separate loop (Darkest Dungeon town-event research still not done; events start around week 3–5, never game start); main desktop assignment UI mock; implement with CLI/GUI parity; focused checks; **fast balance** (BT-001–007); designer playtest. No full 240-week or heavy multi-agent sweep.

**Code health:** `tsc` clean; `rec.mjs check` ok. 5 tests in `v5/test/loop.test.ts` fail (suspected stale since the Nov 4 opening change: three starting rooms, Inn/Farm need research); not yet investigated.

## Also in flight

- **Prestige ladder** (D-0366/D-0367 accepted, D-0364 proposed): first 3★ recruit ticket around week 2–3, frequent small gold/wood/captive-ticket rewards, balancer owns thresholds; remove the blanket 3 Prestige per standing building (BT-001). Not built.
- **Balancer TODO** ([balancer-todo.md](balancer-todo.md)): BT-001 early Prestige, BT-002 Morale gating earlier (current minimum Morale Lv2 0, Lv3/4 1, Lv5 1.5, Lv6 2, Lv7 3, Lv8 4, Lv9 5, Lv10 8), BT-003 quests all near 98% (24 of 24 simulated wins show as 98%), BT-004 normal fights ~60 s and unreadable (study Loop Hero pacing; fewer readable actions, not faster playback), BT-005/006 clear goals and wanted gold sinks, BT-007 XP/HP/skills.
- **D-0357** quest ticket/discovery continuity is open and separate: no wording or schema approved; the run call gets neither ticket text nor drop linkage.
- **After v5:** factions (FT-006), opening story (FT-004), contextual hints (FT-005), broad achievements (FT-002; recommendation: after v5). Rejected: hosting, relic loans, sponsored expeditions, paid burdens, prisoner loans/competitions.
- **Research done:** E-0086 gold paths and forge/museum inspirations; E-0082 RimWorld quests/events ([reference](reference/rimworld-quests-events.md)); E-0083–0085 request/captive/training references.

## Shipped recently

- **D-0358/0359/0361 (E-0079):** sparse merc speech bubbles in the GUI and attributed lines in the CLI; two personal speech examples per character (voice profiles join Persona/Bio in the recruit call). Existing mercs are not regenerated. 55 focused tests, typecheck and build passed at ship time.
- **D-0355/0356:** desktop-size art (card portraits 128 px, faces 56 px, quest sprites 200–300 px) and visible upgrade costs.
- **Opening and forecast changes:** three starting rooms, Inn built before recruiting, Farm/Inn need research, Stock forecast columns, Prestige sources menu (D-0349 to D-0354).
- **Writing principles:** Persona adds a behavioural hook beyond traits, Bio is an A/An introduction without captive status; keep cheap-model prompts short and positive; render and zero-context audit every changed prompt; no runtime rerolls or judge gates.

## Resume files

D-0390, D-0389, D-0391; design/{requests,training,mercs,base,loop}.md; balancer-todo.md; future-todo.md; AGENTS.md. Designer ports 5175/3212 untouched; tests use 5199/5198 with AI off.
