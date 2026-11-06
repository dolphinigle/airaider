# Now

> The status board. Rewrite it at the end of every working session. History lives in git, decisions and experiments, not here.

**Phase:** prototype v5, feature build and **balance and playtest** (built 2026-11-02/03, tag `v5-playable`). **Agents:** Claude and Codex share `AGENTS.md`.

**Vision:** a turn-based RimWorld with Song of Syx balancing and autobattler combat ([vision.md](vision.md), D-0290). Pitch (D-0289): "Replayable turn-based mercenary squad-building simulator with real-time ai gamemaster. Inspired by Rimworld, Battle Brothers, and Songs of Syx." Itch: squad building by finding better recruits, one 100+ hour game (~15 minutes a week, ~240 weeks). **Final goal: Steam Early Access** ([grand-plan.md](grand-plan.md)).

## Current state (2026-11-07)

**The playtest problem:** little gameplay between weeks. The answer, all designer-accepted: several chosen ways to earn gold (War Room quests, a Contracts Office board, an Artisans' Hall materials bench), trainer/student training, weekly events, and the XP overflow rule. The designer's rulings are quoted verbatim in the decisions; read the decision, not a summary here.

**Accepted and unbuilt (the overnight run builds these):** D-0390 (XP bar holds one level of overflow, real level and every skill), D-0403 (materials bench; spec in [design/crafting.md](design/crafting.md)), D-0405 (Contracts Office board of Supply / Merc loan / Relic buyer, a separate Crafting desk, Training Ground trainer slots with student places; [design/requests.md](design/requests.md), [design/training.md](design/training.md)), D-0406 (weekly events; [design/events.md](design/events.md)), D-0409 (gold avenues; supersedes D-0407/D-0408), D-0410 (Performance is Artistry; built, with the D-0411 save migration). **Shelved, do not build:** Prisoner/Thrall split, Docile, prisoner orders, thrall loans, competitions, leanings (D-0404; the D-0389 parts that need them). Older proposals D-0391 to D-0402 are history unless named above.

**Other live specs:** [design/mercs.md](design/mercs.md) (fixed to D-0389/D-0390 on 2026-11-07), [design/base.md](design/base.md), [design/loop.md](design/loop.md), [balancer-todo.md](balancer-todo.md) (BT-001 to BT-009), [future-todo.md](future-todo.md).

**Artifacts (private, claude.ai):** materials bench mock (E-0098, `bench-mock.html`; the reference UI and flow) https://claude.ai/artifact/E8SLsUP3nUkTcpiXXmT9ZQ · crafting design page https://claude.ai/artifact/SGC5oHurJ2kd2ZifrYxFGE · crafting research https://claude.ai/artifact/3FNibtgB8aoHgpxjJFqaTZ · Contracts Office and training page (D-0405) https://claude.ai/artifact/6ED6gtqqJf7xVYu5YYvbrS · crafting games list (165 games) https://claude.ai/artifact/J3z7QNyyfQEph17ABCGcnv. The games list source is `docs/reference/crafting-and-economy-games.md`. Open them in Chrome with `google-chrome <url>`.

## OVERNIGHT RUN (written 2026-11-07; read this first after /compact)

The designer is going to leave Claude to build and balance unattended. **All designs above are accepted; there are no open design blockers.** Do not make design decisions: record implementation choices as `decided-by: claude` decisions (D-0409 onward), put real questions under "Questions for the designer (overnight)" at the end of this section, and move to the next job.

**Accepted specs to build from (read the decision, not this summary):** D-0390 (XP overflow, thin slice), D-0403 + design/crafting.md (materials bench), D-0405 + design/requests.md + design/training.md (Contracts Office board of Supply/Merc loan/Relic buyer; Training Ground trainer slots with attached student places, trainer teaches up to own level), D-0406 + design/events.md (about 85 events, director), D-0409 (supersedes D-0407/D-0408: three gold avenues = War Room only for quests, Contracts Office, Artisans' Hall; spec by upgrades costing Prestige and mostly gold; Contracts Office and Hall unlocked by Library research; specialist and spread must both work; BT-004 left alone; the one-Hall structure is provisional and Claude may change it after playtest), D-0410 (Performance is renamed Artistry). Shelved, do NOT build: Prisoner/Thrall split, Docile, prisoner orders, thrall loans, competitions, leanings (D-0404, D-0389 parts). The UI mock is dropped (designer: iterate the UI in playtest): build plain working screens.

**Setup:** work in a separate git worktree and branch, never in the designer's checkout (their live game on 5175 serves the working tree): `git worktree add ../airaider-night -b code/night-2026-11-07`, link or install `v5/node_modules` there. Never touch ports 5174/3211/5175/3212 or `v5/saves`. Tests and bench: AI off, ports 5199/5198, one heavy process at a time (4 cores). Engine is pure; every tunable in `src/engine/params.ts` citing its decision; every player-facing feature in the text UI (`src/cli/`) in the same change as the GUI; read `v5/ARCHITECTURE.md` first. `npm run -s typecheck` and `npm test` green before each commit. Commit by file name, prefix `v5:`; record as you go. **Do not merge to main.** At the end write a morning report here and tag nothing.

**Jobs in order (stop a job after two failed attempts, note why, go to the next):**
0. **DONE (1a3a852d, D-0411):** rename Performance to Artistry, with the save migration.
1. **DONE (2026-11-07):** housekeeping. The 5 stale `test/loop.test.ts` tests were stale, not a code bug: since the Nov 4 opening change (D-0349 to D-0354) a new game starts with three rooms and no Farm (the Farm and Inn need Library research, D-0352), but `staffed()` and the L16 "buy listed when rich" test assumed a Farm. The tests now build the Farm explicitly (done inside the Job 0 commit). design/mercs.md now matches D-0389/D-0390/D-0404/D-0405 (XP overflow, support-limited effective level, skills independent of the merc's level, captive parts shelved). This file trimmed.
2. XP overflow (D-0390): XP bar holds one level of overflow for character level and every skill; level-up stays gated by support; migration of banked excess XP with an explicit backup, never silent deletion.
3. Training Ground rework (D-0405, design/training.md): trainer slots, attached student places (1, upgrade 2), a program = a skill the student holds plus a target BASE level, trainer teaches only up to own level, pace from trainer work points (placeholder 30 XP x output a week), trainer's week is teaching, student's home job idle, soft caps, D-0390 overflow, pause with a reason.
4. Weekly events (D-0406, design/events.md): data tables (families, names, weights, week gates) plus the director; start-of-week banner with answer lines in text and GUI; Need Met Free switches the need's items ON for the week only; crafts are exempt from output events.
5. Contracts Office with Broker job (D-0405; unlocked by Library research): Supply, Merc loan, Relic buyer, 3 offers a week, BASE-skill thresholds; plus a basic Week Plan view (who quests, works, teaches, studies, is on loan) in text and GUI.
6. Artisans' Hall and Crafting desk, Pieces wing first (D-0403, D-0409; unlocked by Library research, Prestige held by upgrades): Materials (element of the Pieces group, amount 1-3, base star, 0-3 qualities, 0-1 trait), 3-4 client requests, exact element sums, up to 3 picks, Suggest a set, reroll with a currency bought at the Market, labour from Artisans' work points, tier gate by best BASE skill, delivery for gold only (Craftsmanship and qualities change pay; own gear stays on today's forge). Reference UI and flow: `experiments/E-0098-*/bench-mock.html`; data tables are placeholders drafted from the mock. Goods and Inspirations wings as upgrade nodes with data tables if time allows.
7. Bench and balance (BT-009, D-0409): teach the auto-player (`src/cli/policy.ts`) to use lessons, the board, events and the Hall (E-0068: new gates need the auto-player to value them); run profiles all-in quest, all-in requests, all-in craft and spread against the balance.md pass lines; spec nodes cost Prestige and mostly gold; also BT-001/002/003/005/006/007/008 as time allows (BT-003: fix the estimator display, restore easy/medium/hard differences). Record each run as an experiment.

**Morning report (write here):** what is done and tested per job, what failed and why, bench results per profile, the implementation decisions made, and "Questions for the designer (overnight)".

**Questions for the designer (overnight):**
- XP overflow (D-0413): D-0390's bar holds one full bar, so a week's XP past a small early bar (20 XP at Lv 1) is lost; levelling in weeks 5 to 15 is a little slower (mean level at week 10: 2.3, was 2.9). Keep as is, or let the first levels carry their excess?

## Also in flight

- **Prestige ladder** (D-0366/D-0367 accepted, D-0364 proposed): first 3★ recruit ticket around week 2–3, frequent small gold/wood/captive-ticket rewards, balancer owns thresholds; remove the blanket 3 Prestige per standing building (BT-001). Not built.
- **Balancer TODO** ([balancer-todo.md](balancer-todo.md)): BT-001 early Prestige, BT-002 Morale gating earlier (current minimum Morale Lv2 0, Lv3/4 1, Lv5 1.5, Lv6 2, Lv7 3, Lv8 4, Lv9 5, Lv10 8), BT-003 quests all near 98% (24 of 24 simulated wins show as 98%), BT-004 normal fights ~60 s and unreadable (study Loop Hero pacing; fewer readable actions, not faster playback; D-0409 leaves it alone), BT-005/006 clear goals and wanted gold sinks, BT-007 XP/HP/skills, BT-008 much dearer upgrades with an endless Refinement track, BT-009 gold avenues (spec into quests, requests or craft).
- **D-0357** quest ticket/discovery continuity is open and separate: no wording or schema approved; the run call gets neither ticket text nor drop linkage.
- **After v5:** factions (FT-006), opening story (FT-004), contextual hints (FT-005), broad achievements (FT-002; recommendation: after v5). Rejected: hosting, relic loans, sponsored expeditions, paid burdens, prisoner loans/competitions, the guess-from-image minigame (D-0401), the Frieze/Concordance/Copy Run acts (D-0402).
- **Research done:** E-0086 to E-0090 gold paths and crafting games; E-0096 to E-0098 the materials bench; E-0082 RimWorld quests/events ([reference](reference/rimworld-quests-events.md)); E-0083–0085 request/captive/training references.

## Code health (2026-11-07, night worktree at 1a3a852d)

`npm run -s typecheck` clean. `npm test`: 20 files, 324 tests, all pass (about 85 s; integration.test.ts is the slow one at 28 s). `rec.mjs check` ok (510 records, decision files in docs/decisions). The 5 `test/loop.test.ts` failures noted earlier were stale tests, fixed (see Job 1).

## Resume files

D-0390, D-0403, D-0405, D-0406, D-0409; design/{requests,training,crafting,events,mercs,base,loop}.md; balancer-todo.md; future-todo.md; AGENTS.md; v5/ARCHITECTURE.md. Designer ports 5175/3212 untouched; tests use 5199/5198 with AI off.
