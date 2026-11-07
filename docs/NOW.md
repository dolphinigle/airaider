# Now

> The status board. Rewrite it at the end of every working session. History lives in git, decisions and experiments, not here.

**Phase:** prototype v5, feature build and **balance and playtest** (built 2026-11-02/03, tag `v5-playable`). **Agents:** Claude and Codex share `AGENTS.md`.

**Vision:** a turn-based RimWorld with Song of Syx balancing and autobattler combat ([vision.md](vision.md), D-0290). Pitch (D-0289): "Replayable turn-based mercenary squad-building simulator with real-time ai gamemaster. Inspired by Rimworld, Battle Brothers, and Songs of Syx." Itch: squad building by finding better recruits, one 100+ hour game (~15 minutes a week, ~240 weeks). **Final goal: Steam Early Access** ([grand-plan.md](grand-plan.md)).

## Current state (2026-11-08)

**The playtest problem:** little gameplay between weeks. The answer, all designer-accepted: several chosen ways to earn gold (War Room quests, a Contracts Office board), trainer/student training, weekly events, the XP overflow rule, then the redesign of 2026-11-07 (forge, captives, Food and the calendar, rare finds). The designer's rulings are quoted verbatim in the decisions; read the decision, not a summary here.

**Built on the night branch (worktree `../airaider-night`, branch `code/night-2026-11-07`; not merged to main; the designer has played none of it):**
- Overnight jobs: D-0390 XP overflow (D-0413), D-0405 Training Ground trainer slots (D-0414 to D-0416) and Contracts Office with Broker and Week plan (D-0418), D-0406 weekly events (D-0417), D-0410 Artistry rename (D-0411), balance stream A (D-0422 to D-0424).
- Phase 1: the shipped captive renamed thrall (D-0428), the forge with Gear and kits removed (D-0427, [design/forge.md](design/forge.md)), Type-gated slots with each merc's equipped slot and relic effects, the GUI Forge screen and relic assignment (D-0426 item 5). Readings D-0429 to D-0433.
- Phase 2: D-0428 captives: pens in the Captives' Yard, gated captive Unknowns, Training Pit lessons, skill price, the Contracts Office Captive buyer, upgrade to thrall, the GUI Pens screen, the BT-011 ignore switch. Readings D-0434 to D-0438.
- Phase 3: D-0426 items 1 to 4: the Food leave ladder, the 12-week calendar with a winter food halt and forecast, the auto-player's winter and food-base habits, rare gated drops with a reveal moment, the Prestige carrot ladder (prizes relic, captive, recruit). Readings D-0439 to D-0443.
- Each stage: CLI and GUI together, save migrations with old-shape fixtures, a review fix round.

**Not built:** D-0426 item 6, the balance pass. **Dropped:** crafting and the Artisans' Hall (D-0425; spec kept in [design/crafting.md](design/crafting.md), code at tag `archive/crafting-2026-11-07`). **Still cut:** Docile, prisoner orders, thrall loans, competitions, leanings, captive forging, new traits.

**Other live specs:** [design/mercs.md](design/mercs.md), [design/base.md](design/base.md), [design/loop.md](design/loop.md), [design/forge.md](design/forge.md), [balancer-todo.md](balancer-todo.md) (BT-001 to BT-011), [future-todo.md](future-todo.md).

**Artifacts (private, claude.ai):** Contracts Office and training page (D-0405) https://claude.ai/artifact/6ED6gtqqJf7xVYu5YYvbrS. Open in Chrome with `google-chrome <url>`.

## PLAN (2026-11-08; read this first after /compact)

**Where the code is:** worktree `../airaider-night`, branch `code/night-2026-11-07`; the designer's checkout and live game on 5175 are `main`, untouched. Never touch ports 5174/3211/5175/3212 or `v5/saves`; tests and bench use 5199/5198 with AI off; one heavy process at a time.

**Built (all three phases above).** Final check of phase 2 build (2026-11-08, HEAD aa69705d): typecheck clean, 34 test files / 544 tests pass, `vite build` ok, `rec.mjs check` ok (549 records). CLI `auto --weeks 60`, AI off, scratch saves:

| run | gold | Prestige held/in use | mercs | thralls | captives | relics (placed) | forged | first winter (weeks 9 to 11) |
|---|---|---|---|---|---|---|---|---|
| seed 1 | 1675 | 1113/979 | 20 | 5 | 0 | 4 (4) | 1 (week 60) | nobody hungry, none left |
| seed 2 | 420 | 733/674 | 19 | 5 | 0 | 3 (3) | 0 | nobody hungry, none left |
| seed 3 | 520 | 700/617 | 17 | 6 | 0 | 2 (2) | 0 | none left over Food (one dismissal) |
| seed 4 | 995 | 609/503 | 16 | 7 | 0 | 5 (5) | 3 (first week 36) | nobody hungry, none left |
| seed 1 ignore | 3213 | 988/990 | 20 | 0 | 0 | 3 (3) | 0 | none left over Food (one dismissal) |
| seed 2 ignore | 1772 | 840/813 | 20 | 0 | 0 | 3 (3) | 0 | none left over Food (dismissals, one injury death week 12) |

No crash, no STUCK, no error event, no NaN, no negative stock; nobody left over Food in 60 weeks on any run. Signals for the balancer: captives pass through the pens fast (upgraded to thralls 5 / 5 / 6 / 7 times; only seed 4 held captives at a week's end, weeks 29 to 53); forging is rare and late (Materials found are few, every relic placed; most relics are ladder prizes); the ignoring player ends richer in gold (3213 / 1772 against 1675 / 420) since it spends nothing on pens or forge; seed 1 ignore ends with Prestige held 2 under in use. Seen, not fixed: the merc line glues a weak ability's level to its stars (`weak Survival ★★★½2`, src/cli/screens/common.ts line 23); the Contracts Office stood with no Broker on the phase-1 runs.

**Remaining, in order:**
1. **Balance (D-0426 item 6), the main work:** quest rewards that feel exciting (near visible gold sinks, reward size and variance: BT-005, BT-006, BT-008, BT-003 spread, BT-009 two avenues), a survivable but felt first winter, no hoarding (BT-010), pens and forge semi-optional (BT-011: the ignoring player reaches every rung, later), the balance.md pass lines. Each run an experiment, re-benched on other seeds.
2. **Then the designer playtests the night branch** (its GUI on a separate port, never 5175), and the branch is merged on the designer's word.
3. **Later, not yet designed:** merc wants (individual asks from personality traits), decisions widening toward midgame (D-0426 principle), other-need seasonal hazards, combat readability (BT-004), D-0357, factions and opening story.

**Housekeeping to settle:** `stash@{0}` in the night worktree holds an older bench.ts diff and the unfinished E-0103 folder (patches in the Claude scratchpad as stash-leftovers.patch and half-removal.patch); drop or keep.

**Questions for the designer (none block the balance pass):**
- Training (D-0414): only mercs who hold Leadership can be Trainers, one merc in sixteen on the bench, usually the Inn's Recruiter, so the auto-player almost never teaches. Keep Leadership as the coaching skill, or let any merc coach (pace from their own level in the taught skill)?
- Contracts (D-0418): the Market sells goods on the tier frame (1 / 2 / 4 / 8 WP) while 40 of 71 goods compute higher; a Supply is priced on the frame (1.5 x, under the Market's 2 x). Keep, or reprice the Market on computed values (high-tier goods dearer)?
- Contracts (D-0418): the Broker is Negotiation, which the Market's Trader also uses (1 to 4 holders in 16), so the office often stands without a Broker. Keep, or give the Broker another skill?
- Prestige ladder (D-0443): the prizes are a relic, a captive and a recruit, no Material (after D-0366). Should a late Material prize return?

## Also in flight

- **Balancer TODO** ([balancer-todo.md](balancer-todo.md)): BT-001 to BT-003 done in pass A (D-0422 to D-0424); open BT-004 combat readability (left alone, D-0409), BT-005/006 goals and gold sinks, BT-007 XP/HP/skills, BT-008 dearer upgrades with an endless Refinement track, BT-009 gold avenues, BT-010 no hoarding, BT-011 semi-optional pens and forge.
- **D-0357** quest ticket/discovery continuity is open and separate: no wording or schema approved.
- **After v5:** factions (FT-006), opening story (FT-004), contextual hints (FT-005), broad achievements (FT-002). Rejected: hosting, relic loans, sponsored expeditions, paid burdens, prisoner loans/competitions, the guess-from-image minigame (D-0401), the Frieze/Concordance/Copy Run acts (D-0402).

## Code health (2026-11-08, night worktree at aa69705d)

`npm run -s typecheck` clean. `npm test`: 34 files, 544 tests, all pass (about 175 s; integration.test.ts the slowest at 48 s). `npm run build` ok (one chunk over 500 kB, a warning). `rec.mjs check` ok (549 records). GUI scripts in v5/test/gui/ (week, contracts, forge, pens, food, finds, screens, …) run on 5199 with AI off.

## Resume files

D-0426, D-0427, D-0428, D-0443; design/{forge,base,mercs,loop,quests,prestige}.md; balancer-todo.md; v5/ARCHITECTURE.md; AGENTS.md. Designer ports 5175/3212 untouched; tests use 5199/5198 with AI off.
