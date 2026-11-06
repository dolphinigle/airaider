# Now

> The status board. Rewrite it at the end of every working session. History lives in git, decisions and experiments, not here.

**Phase:** prototype v5, feature design then **balance and playtest** (built 2026-11-02/03, tag `v5-playable`). **Agents:** Claude and Codex share `AGENTS.md`. Shipped code is `fdc10318` (sparse merc speech, two personal speech examples); everything below marked "design" is not built.

**Vision:** a turn-based RimWorld with Song of Syx balancing and autobattler combat ([vision.md](vision.md), D-0290). Pitch (D-0289): "Replayable turn-based mercenary squad-building simulator with real-time ai gamemaster. Inspired by Rimworld, Battle Brothers, and Songs of Syx." Itch: squad building by finding better recruits, one 100+ hour game (~15 minutes a week, ~240 weeks). **Final goal: Steam Early Access** ([grand-plan.md](grand-plan.md)).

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
