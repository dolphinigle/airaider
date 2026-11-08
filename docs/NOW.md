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

## COMPACTION CHECKPOINT (2026-11-08, after the designer said "ready for /compact"): resume here

**Resume protocol (anti-amnesia):** after /compact do NOT relaunch anything. Run `git -C /home/irvan/airaider-night log --oneline | head -20` and `git status --short`, then wait for the `build-d0449` workflow notification (task w3a0814kq); if it was lost, `Workflow` resume with `resumeFromRunId: wf_4fadd181-a6f` and the same scriptPath. Uncommitted D-0454 (the designer delegates the mock approval) and a D-0453 edit may be sitting in the tree from a workflow agent: let the agents commit them, or commit them by name if the workflow is finished. The designer's last standing instructions: ultracode (Workflow, Opus agents) for substantive work; Claude approves the Research mock; "ignore OLD SAVES"; the designer judges design only; ask nothing that is only a detail.

**Built and committed on the night branch (`code/night-2026-11-07`, never merged; the designer's live game on 5175 is `main`):** thrall rename (S0), D-0427 forge/Materials/Type-gated slots/relic UI (S1 to S3), D-0428 pens/captives/captive buyer/upgrade/ignore mode (S4, S5), D-0426 Food leave + calendar + rare gated drops + Prestige ladder (S6, S7), balance stream B1 (baseline) and B2 (economy habits); B3 progression runs E-0115 to E-0120 are done but PROVISIONAL (baseline before D-0449..D-0453), E-0121 abandoned.

**Accepted 2026-11-08, designer rulings, NOT built yet** (read the decisions, they hold the verbatim quotes): D-0449 (Food and Drink always on, same leave ladder, forage grace removed), D-0450 (every basic need except Entertainment keeps at least one good on, no Morale before its building), D-0451 (every basic need draws a ration from stock with no building; if ALL Medicine goods are out, the wounded do not heal that week and HP carries; healing costs no Herbs), D-0452 (starting stock: Herbs, Food, Water, Clothing (linen), Wood; the stock is a clock; early quests pay these goods), D-0453 (Research is ONE screen, fewest tabs, a clear wide tree, layout mocked first; every good a building produces gets an ENDLESS gold-only output boost, no Prestige, e.g. +20% wood production per copy; the balancer decides diminishing or not). Designer also: "ignore OLD SAVES" (no save migration for these), and "players should really want gold, i.e., theres always something they want to spend gold in" (BT-005). D-0454 (the designer delegated the mock approval: "i dont need to approve ht emock, u approve it."; Claude approves the layout; supersedes D-0453 for the approver only). D-0455 (claude, reading of the designer's D-0453 principle "prestige is ultimately LIMITED so unlimited ugrades shouldnt cost prestige"): the slots of unlimited Jobs cost goods and gold, no Prestige, and never dim; capped slots, rooms and every other node keep Prestige; supersedes D-0453 item 4 for those slots only; the U1 build carries it out, the E-0122 mock already prices them so. Design pages already updated to D-0449..D-0452 (marked accepted, not built).

**In flight when this was written (background; their notifications arrive after the compact):**
1. Workflow `build-d0449` (task w3a0814kq, run wf_4fadd181-a6f, script `~/.claude/projects/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/workflows/scripts/build-d0449.js`): stages T0 (settle the leftovers of the stopped balance pass), T1 (D-0449..D-0452 engine + CLI), T2 (GUI top-left resource panel with expected change this week, GUI, auto-player, bench), U1 (D-0453 per-good boosts engine + text-UI Research listing, and D-0455: unlimited-Job slots cost no Prestige; the GUI Research screen is NOT touched). Each stage: implementer, 3 reviewers, fixes, commits. Resume with `resumeFromRunId` if it dies.
2. The Research layout mock is DONE (commit 776bca1b): `/home/irvan/airaider-night/experiments/E-0122-research-screen-layout-mock-tree-fewest-tabs-per-good-gold-b/research-mock.html` (variants A no tabs wide tree + Gold sinks list, B two tabs Tree/Boosts, C no tabs collapsible outline); private Artifact https://claude.ai/artifact/H5WSs2ByCrwgymzQNSnKXJ. E-0122 is status running, no verdict yet: the research-gui workflow's verdict agent writes it. Boost numbers in the mock are placeholders. The file prices unlimited-Job slots with no Prestige (D-0455); the published Artifact predates that edit, so republish it before judges look at the link.

**Next, in order:**
1. When build-d0449 has finished (its notification): run Workflow with `scriptPath` `.../workflows/scripts/research-gui.js` and `args: {mockPath: "/home/irvan/airaider-night/experiments/E-0122-research-screen-layout-mock-tree-fewest-tabs-per-good-gold-b/research-mock.html", artifactUrl: "https://claude.ai/artifact/H5WSs2ByCrwgymzQNSnKXJ"}` (it needs the build workflow to have finished U1 first, since U2 builds on it: wait for build-d0449's notification). It judges the mock with 3 judges, Claude approves a layout, writes a decision, then builds the GUI Research screen (stage U2) with review.
2. Then a FRESH full balance pass on the new baseline (the old `balance.js` script in the same folder is the template: B1 baseline, B2 economy incl. boost curves (percent per copy, cost growth, diminishing or not) and the five starting stocks and ration sizes, B3 progression and the pens/forge optional-content line (BT-011), B4 held-out seeds 101..108 re-bench, B5 fix). Goals added by 2026-11-08 rulings: stocks are a clock (a few weeks without a producer), early quests pay the ration goods, the Medicine shortage stays rare for a sensible player, first winter survivable, always something to spend gold on (BT-005/006/008), boosts not mandatory, ignoring player still reaches every rung later.
3. Then the designer playtests the night branch on a separate port (e.g. 5180, never 5175/5174/3211/3212; the Vite default forwards /ai/ to 3212, tell the designer). The branch merges to main only on the designer's word.

**Standing rules:** the designer judges design only; never touch ports 5174/3211/5175/3212 or v5/saves; tests and bench use 5199/5198 with AI off; one heavy process at a time (4 cores); stage files by name (other agents leave uncommitted files); ultracode is on (use Workflow for substantive work, Opus agents).

**Open small items:** `stash@{0}` in the night worktree (old bench.ts diff and the unfinished E-0103 leftovers, patches in the scratchpad) still not dropped; designer questions below (Trainer skill, Market pricing, Broker skill, late Material prize); the Clothing starting stock is linen (D-0452 reading). **Queued code change (D-0457, designer):** relic Attribute quality becomes fractional (stored as whole tenths: attr 5 a star cap 20, skill 4 a star cap 20; one-decimal display at the edge only; no floats in state; rolled merc attributes are tenths too, the D-0298 bell curve smoothed, shifts and injuries in tenths); do it after the D-0449 build ends, or fold it into the balance pass setup.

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

**Balance pass B (night, 2026-11-08):** B1 diagnosis E-0107 to E-0109; B2 economy E-0110 to E-0114 (decisions D-0444 to D-0447, auto-player habits only; no params.ts number changed: every number tried lost more than it gained). Confirm E-0113 (tuning seeds 1-8 x 120, commit f093391f): the normal and the ignoring player pass every progress line and the currency line; rungs by week 120 median 45 normal / 40 ignore (ignore behind on 6 of 8 seeds); Prestige-walled idle gold 6% of seed-weeks (was 10%); late quest pay 4.7 weeks of wages (was 2.3); no Food leave, first winter as before. Still failing: the stock pile line on 2 seeds; the currency line (gold 62-64%) on 1-2 of 4 seeds for the quest and requests profiles; the office pays the requests player 49 gold a week (5%). Held-out seeds 101-108 not yet re-benched.

**B1 rebaseline on the new baseline (2026-11-09, HEAD 1a27da1a, no numbers changed): E-0132 (normal 8 x 120, 3 x 240), E-0133 (ignore), E-0134 (profiles).** Every progress line passes; gold is wanted (idle behind other walls 2% of seed-weeks). Fails: Drink leaves (89 over 8 x 120, 158 over 3 x 240, whole veteran rosters gone late: the Food-only rationing habit misses Drink, a policy.ts fix comes first), BT-012 (starting roster alive 9/24 at week 120, 0/9 at 240), first rung late on 6 of 8 seeds, quest tickets 94-98% plain 1★ in every band, the quest spec pays less than spread, currency line on gold on 1-3 seeds per profile. The prioritized plan P1-P11 (metric, value, target, levers) is in E-0132's README.

**Remaining, in order:**
1. **Balance (D-0426 item 6), the main work:** quest rewards that feel exciting (near visible gold sinks, reward size and variance: BT-005, BT-006, BT-008, BT-003 spread, BT-009 two avenues), a survivable but felt first winter, no hoarding (BT-010), pens and forge semi-optional (BT-011: the ignoring player reaches every rung, later), the balance.md pass lines. Each run an experiment, re-benched on other seeds.
2. **Then the designer playtests the night branch** (its GUI on a separate port, never 5175), and the branch is merged on the designer's word.
3. **Later, not yet designed:** merc wants (individual asks from personality traits), decisions widening toward midgame (D-0426 principle), other-need seasonal hazards, combat readability (BT-004), D-0357, factions and opening story.

**Housekeeping to settle:** `stash@{0}` in the night worktree holds an older bench.ts diff and the unfinished E-0103 folder (patches in the Claude scratchpad as stash-leftovers.patch and half-removal.patch); drop or keep.

**Questions for the designer (none block the balance pass):**
- Gold sink (B2, BT-008, E-0112, E-0114): late gold that waits on Prestige has nothing it may buy without Prestige but premium tickets (about 26 gold a week). Dearer Tier 3/4 upgrades (gold x1.5, slot copies +75%) cost 5 rungs by week 120 and made gold a wall, not a wanted buy; two premium tickets a tier cost rungs on every seed. Idle gold behind Prestige is 6% of seed-weeks (12% for the player who ignores pens and forge; peaks 8,550 normal, 21,040 ignore). Should there be a gold-only endless track (BT-008's Refinement, D-0393) or another buy that needs no Prestige, or is Prestige meant to gate every late buy?
- Gold as the wall (B2, E-0110, E-0113): with a Tier 4 step at 4-5 weeks of surplus (BT-008's band) gold walls 62-64% of a poorer seed's blocked weeks under the quest and requests profiles; balance.md's line says no currency over 60%. Keep the 60% line, or accept gold as the main wall (gold valued)?
- Contracts Office (B2, BT-009, E-0111): with Supply under the Market's price and loans under quest pay, an all-in requests player earns 49 gold a week there (5%) against about 800 from quests; a loan fee x3 with bigger Supply orders reached 7% and cost 3 rungs. Is the office a side income, or should speccing into requests rival quests (bigger, scarcer orders above value)?
- Training (D-0414): only mercs who hold Leadership can be Trainers, one merc in sixteen on the bench, usually the Inn's Recruiter, so the auto-player almost never teaches. Keep Leadership as the coaching skill, or let any merc coach (pace from their own level in the taught skill)?
- Contracts (D-0418): the Market sells goods on the tier frame (1 / 2 / 4 / 8 WP) while 40 of 71 goods compute higher; a Supply is priced on the frame (1.5 x, under the Market's 2 x). Keep, or reprice the Market on computed values (high-tier goods dearer)?
- Contracts (D-0418): the Broker is Negotiation, which the Market's Trader also uses (1 to 4 holders in 16), so the office often stands without a Broker. Keep, or give the Broker another skill?
- Prestige ladder (D-0443): the prizes are a relic, a captive and a recruit, no Material (after D-0366). Should a late Material prize return?
- Rations clock (D-0452 item 2, T2 review, E-0125): before the Laundry (Clothing) and the Bathhouse (Hygiene) an empty ration costs nothing (no Morale before the building, D-0450, D-0456 item 1; only Food and Drink make a merc leave; only Medicine stops healing), so the linen and the bath wood are a clock with no alarm: the auto-player lets linen run out 9 to 41 of 60 weeks per seed and loses nothing (D-0459). Should an empty Clothing or Hygiene ration cost something before its building (for example a small Morale malus, as Food's at zero), or is the clock meant to bite only Food, Drink and Medicine?
- Medicine shortage (D-0451, balancer's open in balance.md): the ledger's Medicine items include Splints (planks) and Surgery (iron tools), and medicineOut counts every Medicine good, so once a Workshop makes planks the shortage almost never fires (bench no-medicine weeks read low for that reason). Count only the healing goods (herbs, bandages, salve, potion, medicines), or keep the ledger's list?

## Also in flight

- **Balancer TODO** ([balancer-todo.md](balancer-todo.md)): BT-001 to BT-003 done in pass A (D-0422 to D-0424); open BT-004 combat readability (left alone, D-0409), BT-005/006 goals and gold sinks, BT-007 XP/HP/skills, BT-008 dearer upgrades with an endless Refinement track, BT-009 gold avenues, BT-010 no hoarding, BT-011 semi-optional pens and forge.
- **D-0357** quest ticket/discovery continuity is open and separate: no wording or schema approved.
- **After v5:** factions (FT-006), opening story (FT-004), contextual hints (FT-005), broad achievements (FT-002). Rejected: hosting, relic loans, sponsored expeditions, paid burdens, prisoner loans/competitions, the guess-from-image minigame (D-0401), the Frieze/Concordance/Copy Run acts (D-0402).

## Code health (2026-11-08, night worktree at aa69705d)

`npm run -s typecheck` clean. `npm test`: 34 files, 544 tests, all pass (about 175 s; integration.test.ts the slowest at 48 s). `npm run build` ok (one chunk over 500 kB, a warning). `rec.mjs check` ok (549 records). GUI scripts in v5/test/gui/ (week, contracts, forge, pens, food, finds, screens, …) run on 5199 with AI off.

## Resume files

D-0426, D-0427, D-0428, D-0443; design/{forge,base,mercs,loop,quests,prestige}.md; balancer-todo.md; v5/ARCHITECTURE.md; AGENTS.md. Designer ports 5175/3212 untouched; tests use 5199/5198 with AI off.
