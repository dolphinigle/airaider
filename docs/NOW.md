# Now

> The status board. Rewrite it at the end of every working session. History lives in git, decisions and experiments, not here.

**Phase:** prototype v5, feature build and **balance and playtest** (built 2026-11-02/03, tag `v5-playable`). **Agents:** Claude and Codex share `AGENTS.md`.

**Vision:** a turn-based RimWorld with Song of Syx balancing and autobattler combat ([vision.md](vision.md), D-0290). Pitch (D-0289): "Replayable turn-based mercenary squad-building simulator with real-time ai gamemaster. Inspired by Rimworld, Battle Brothers, and Songs of Syx." Itch: squad building by finding better recruits, one 100+ hour game (~15 minutes a week, ~240 weeks). **Final goal: Steam Early Access** ([grand-plan.md](grand-plan.md)).

## Current state (2026-11-07)

**The playtest problem:** little gameplay between weeks. The answer, all designer-accepted: several chosen ways to earn gold (War Room quests, a Contracts Office board), trainer/student training, weekly events, and the XP overflow rule. The designer's rulings are quoted verbatim in the decisions; read the decision, not a summary here.

**Built on the night branch (not merged to main; the designer has not played any of it yet):** D-0390 XP overflow (D-0413), D-0405 Training Ground trainer slots with student places (D-0414 to D-0416) and Contracts Office with Broker and Week plan (D-0418), D-0406 weekly events (D-0417), D-0410 Artistry rename (D-0411 migration), balance stream A (D-0422 to D-0424). **Accepted, not built:** D-0426 (Food is a requirement mercs leave over; a calendar halts food; rare gated drops; relic assignment UI) and D-0427 (Materials are forged into relics; slots Type-gated; Gear removed; [design/forge.md](design/forge.md)). **Dropped:** crafting and the Artisans' Hall (D-0425; spec in [design/crafting.md](design/crafting.md), code kept at tag `archive/crafting-2026-11-07`). **Accepted, not built:** D-0428 (captives are free stock in pens that train skills, sell, fill a Contracts Office captive buyer or upgrade to a thrall; no captive forging or new traits; the thrall is the working captive, thrall-only slots; pens and forging are semi-optional content, BT-011; supersedes D-0404). **Still cut:** Docile, prisoner orders, thrall loans, competitions, leanings. Older proposals D-0391 to D-0402 are history.

**Other live specs:** [design/mercs.md](design/mercs.md) (fixed to D-0389/D-0390 on 2026-11-07), [design/base.md](design/base.md), [design/loop.md](design/loop.md), [balancer-todo.md](balancer-todo.md) (BT-001 to BT-009), [future-todo.md](future-todo.md).

**Artifacts (private, claude.ai):** Contracts Office and training page (D-0405) https://claude.ai/artifact/6ED6gtqqJf7xVYu5YYvbrS · crafting research and games list (shelved with crafting; list source `docs/reference/crafting-and-economy-games.md`). Open them in Chrome with `google-chrome <url>`.

## PLAN (2026-11-07, designer stopped the build to redesign; read this first after /compact)

**Where the code is:** worktree `../airaider-night`, branch `code/night-2026-11-07` (the designer's checkout and live game on 5175 are `main`, untouched). Typecheck clean, 29 test files / 487 tests pass (2026-11-07, after phase 1). Never touch ports 5174/3211/5175/3212 or `v5/saves`; tests and bench use 5199/5198 with AI off; one heavy process at a time.

**Done (committed or in the working tree of the night branch):**
- Jobs 0 to 5 (rename to Artistry, housekeeping and the 5 stale tests, XP overflow, Training Ground rework for mercs, weekly events, Contracts Office with Broker, Week plan), balance stream A (opening Prestige ladder, Morale gating, quest threat and odds display, early XP).
- Job 6 (Artisans' Hall and Crafting desk) was built, then reverted completely on the designer's ruling (D-0425). The three revert commits are in; the docs side of the revert is edited and uncommitted/committed with this checkpoint.
- Designer rulings recorded: D-0425 (crafting dropped), D-0426 (Food leave, calendar, rare gated drops, relic UI, balancing focus).

**Build log (phase 1: rename, forge, slots; 2026-11-07, night branch, not played by the designer yet):**
- S0 the shipped captive renamed thrall (D-0428, `renameThralls` save migration). S1 the forge engine and CLI, Gear and kits removed (D-0427, readings D-0429, D-0430). S2 Type-gated slots, the merc's equipped slot, relic effects (D-0431, D-0432). S3 the GUI Forge screen, relic assignment from the forge and Stock, auto-player swaps, bench forge signals (D-0433, D-0426 item 5). Each stage had a review fix round.
- Final check: typecheck clean, 29 test files / 487 tests pass, `vite build` ok, `rec.mjs check` ok (536 records). CLI auto-run 40 weeks, AI off, seeds 3 / 11 / 29: no crash, no STUCK, no NaN; gold at week 40 1240 / 1007 / 796; relics forged 15 / 8 / 10, all placed (first forge weeks 19 / 32 / 15); every base screen opens on each save.
- Seen in the runs, not fixed: the Contracts Office stands with no Broker at week 40 on all three seeds (the Negotiation question below); the merc line prints a weak ability's level glued to its stars (`weak Nature ★½7`, src/cli/screens/common.ts).
- Still to build: D-0428 captives (pens, buyer, upgrade), D-0426 (Food leave, calendar, rare drops, carrot ladder), then balance (item 3).

**Not done, in order (the designer said: design first, then build):**
1. **Design brainstorm: DONE (2026-11-07).** Relics and Materials: D-0427 ([design/forge.md](design/forge.md), mock E-0103). Captives and thralls: D-0428 (accepted). Crafting as a production economy stays dropped (D-0425). Remaining designer questions are in the list below; everything else is code and balance.
2. **Build D-0427 (the forge; BUILT, phase 1 above) first, then D-0428 (captives: pens in the Captives' Yard, the captive/thrall state and the rename with a backed-up save migration, Pit skill lessons for captives, skill-based price, the captive buyer on the board, the upgrade with its gold fee, thrall-only slots; text UI path for each), then D-0426:** Materials found rarely and gated, the forge (Type first, Skill qualities, Craftsmanship cost on a bell curve, unaimed traits, bonus quality, Material leanings), Type-gated slots with a merc room slot plus an equipped relic slot, the Attribute quality group, Gear and kit removal (code, saves, quest drops, Smithy forge), relic assignment UI; Material currencies later. Open items are listed in forge.md. Then **D-0426:** Food leave ladder (Hungry thought, warning at End week, leave after several unserved weeks; text UI and GUI); calendar (12-week year proposed, winter halts food, forecast on the top bar from about week 5, first winter around weeks 9 to 11, Market winter food price, auto-player prepares); rare and gated drops (relics, Materials, captive tickets, high-star tickets; reveal line); relic assignment UI in both UIs; the rest of the Prestige carrot ladder (frequent small rewards, later rungs).
3. **Balance, the main work:** quest rewards do not feel exciting (gold needs near visible sinks, reward size and variance, BT-005, BT-006, BT-008, BT-003 spread, BT-009 two avenues: War Room and Contracts Office, profiles spread/quest/requests); a survivable first winter; the balance.md pass lines; each run an experiment, an independent re-bench on other seeds.
4. **Then** the designer playtests the night branch (run its GUI on a separate port, never 5175).
5. **Later, not yet designed:** merc wants (a thin layer of individual asks from personality traits, the midgame layer; sketched in chat, not decided), decisions widening by themselves toward midgame (principle in D-0426), other-need seasonal hazards, combat readability (BT-004, left alone), D-0357, factions and opening story.

**Housekeeping to settle:** `stash@{0}` in the night worktree holds an older leftover bench.ts diff and the unfinished E-0103 folder (patches saved in the Claude scratchpad as stash-leftovers.patch and half-removal.patch); decide whether to drop them. D-0425's text on the crafting revert may need a line saying the revert is complete once the docs are committed.

**Questions for the designer (from the overnight build; answers are not blocking the redesign):**
- Training (D-0414): only mercs who hold Leadership can take the Trainer Job (the Job's skill is Leadership as shipped), and one merc in sixteen does in the bench's rosters, who is usually the Inn's Recruiter; so the auto-player almost never teaches. Keep Leadership as the coaching skill, or let any merc coach (pace from their own level in the taught skill)? And the placeholder 30 XP per WP a week gives a Leadership 6 trainer about 100 XP a week (a skill Lv 1 to 6 in 3 weeks against 26 working): the balancer should tune it first.
- Contracts (D-0418): the Market sells goods on the tier frame (1 / 2 / 4 / 8 WP) while the computed value of 40 of the 71 goods is higher (fine clothes 23 WP against a frame of 8). A Supply paying above the computed value would pay more than the Market charges, so the Supply is priced on the frame (1.5 x, under the Market's 2 x). Keep that, or should the Market stall be repriced on computed values (a balance call, it would make high-tier goods dearer to buy)?
- Contracts (D-0418): the Broker is Negotiation, which the Market's Trader also uses; with few Negotiation holders in a roster (1 to 4 of 16 on the bench) the two Jobs compete. Keep, or give the Broker another skill (Leadership is already stretched by the Inn and the Trainers)?
- XP overflow (D-0413): D-0390's bar holds one full bar, so a week's XP past a small early bar (20 XP at Lv 1) is lost. Balancer, E-0102: the loss was mostly the opening's Morale wall (the Mess Hall stood with no Farm and the Cook went on quests), fixed in the auto-player; with it and XP x1.5 (D-0424, within D-0390) the median mean level is 1.8 / 2.7 / 4.3 / 5.5 at weeks 5 / 10 / 20 / 30 (pre-stream 1.8 at week 10, 3.6 at 20, 5.0 at 30). Keep as is.

## Also in flight

- **Prestige ladder** (D-0366/D-0367 accepted, D-0364 proposed): BUILT in the night balance pass A (D-0422, E-0101): blanket 3 per building removed, rungs at 32 + 11k + 0.5k² + 16 (from rung 1) held (3★ recruit Unknown first, paid in weeks 2 to 4 after the fix round D-0424 / E-0102), top bar and header show the next rung. Morale gating and the quest board spread: D-0423, D-0424.
- **Balancer TODO** ([balancer-todo.md](balancer-todo.md)): BT-001 early Prestige, BT-002 Morale gating earlier (current minimum Morale Lv2 0, Lv3/4 1, Lv5 1.5, Lv6 2, Lv7 3, Lv8 4, Lv9 5, Lv10 8), BT-003 quests all near 98% (24 of 24 simulated wins show as 98%), BT-004 normal fights ~60 s and unreadable (study Loop Hero pacing; fewer readable actions, not faster playback; D-0409 leaves it alone), BT-005/006 clear goals and wanted gold sinks, BT-007 XP/HP/skills, BT-008 much dearer upgrades with an endless Refinement track, BT-009 gold avenues (spec into quests or requests).
- **D-0357** quest ticket/discovery continuity is open and separate: no wording or schema approved; the run call gets neither ticket text nor drop linkage.
- **After v5:** factions (FT-006), opening story (FT-004), contextual hints (FT-005), broad achievements (FT-002; recommendation: after v5). Rejected: hosting, relic loans, sponsored expeditions, paid burdens, prisoner loans/competitions, the guess-from-image minigame (D-0401), the Frieze/Concordance/Copy Run acts (D-0402).
- **Research done:** E-0086 to E-0090 gold paths and crafting games and E-0096 to E-0098 the materials bench (shelved with crafting, D-0425); E-0082 RimWorld quests/events ([reference](reference/rimworld-quests-events.md)); E-0083–0085 request/captive/training references.

## Code health (2026-11-07, night worktree after Job 5)

`npm run -s typecheck` clean. `npm test`: 25 files, 436 tests, all pass (about 110 s; integration.test.ts is the slow one at 28 s). The new events draws change every seed's stream from week 3, so older bench numbers are not comparable; test/training.test.ts's auto-player test now plays 16 weeks, not 12, for that reason. `rec.mjs check` ok (510 records, decision files in docs/decisions). The 5 `test/loop.test.ts` failures noted earlier were stale tests, fixed (see Job 1).

## Resume files

D-0390, D-0405, D-0406, D-0425; design/{requests,training,events,mercs,base,loop}.md; balancer-todo.md; future-todo.md; AGENTS.md; v5/ARCHITECTURE.md. Designer ports 5175/3212 untouched; tests use 5199/5198 with AI off.
