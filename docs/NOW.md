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

## COMPACTION CHECKPOINT (2026-11-09, the designer said "ready for /compact"): resume here

**Resume protocol (anti-amnesia):** after /compact do NOT relaunch anything. Run `git -C /home/irvan/airaider-night log --oneline | head -20` and `git status --short`, then wait for the balance workflow notification (task `wgglkpkmk`, run `wf_d84d1a9e-75e`, script `~/.claude/projects/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/workflows/scripts/balance2.js`; if the notification was lost, `Workflow` with the same scriptPath and `resumeFromRunId: wf_d84d1a9e-75e`). Balance agents leave uncommitted files in the tree while they run (policy.ts, experiments/README.md, an E-013x folder): never commit them for them; stage your own files by name. Standing: ultracode on (Workflow, Opus agents); the designer judges design only; ignore OLD SAVES (they were deleted on 2026-11-08: only the art `v5/saves/building-sheets` and two call logs remain, keep them); never touch ports 5174/3211/5175/3212; tests/bench on 5199/5198 with AI off; one heavy process at a time.

**Built and committed on the night branch (`code/night-2026-11-07`, never merged; the designer's live game on 5175 is `main`):** everything through the forge, captives/pens, thralls, Food ladder, calendar; D-0449..D-0452 (five always-on rations, starting stock clock, Drink ladder, Medicine shortage, no forage grace), resource panel, D-0453/D-0455 per-good endless gold boosts, Research as one outline with a docked Gold sinks list (D-0462/D-0463, GUI + `show research` views), D-0457/D-0465 attributes and relic bonuses as whole tenths with a smoothed roll, D-0464/D-0466 tickets as leans (Guaranteed 100 / Probably 75 / Maybe 40, a starred lean is a floor, one fixed skill-star curve q 0.4, unit star = best skill star and display only, Material inherent star + pull ladder, ticket price from the leans; D-0472), the icon registry, star rows, strength badges and the multi-pull gacha result screen with ticket of origin (D-0473, mock E-0127, Artifact https://claude.ai/artifact/15Qr59mzWBQSsVFD6wNvZY), Skill Star-up at the Library (D-0474), the auto-player Work Yard/water fix (D-0469..D-0471). Principles accepted: D-0467 (AI text is flavor; facts are data), D-0468 (players HATE replacing units; replacing Materials/relics is fine; the starting characters should mostly survive; BT-012). Last known tests: 597 passing after X1, build green.

**In flight:** the FRESH balance pass (B1 baseline done: E-0132..E-0134, findings: Drink leaves empty veteran rosters late (the Food-only rationing habit), BT-012 fails, first Prestige rung late on 6 of 8 seeds, tickets never rise; plan P1-P11; B2 economy running: E-0135, E-0136 ...; then B3 progression, B4 held-out re-bench seeds 101..108, B5 fix loop up to 2). It must cover gold sinks (BT-005/006/008: players should really want gold; boosts, star-ups, premium tickets), the Market as an emergency valve (expensive is intended), the speed of higher-star tickets and leans over the game, Skill Star-up pricing, the Medicine shortage staying rare, the first winter, the ignoring player reaching every rung.

**Next, in order:**
1. Wait for the balance workflow, read its verdict and the wrap-up, check `git status` clean, run typecheck + full npm test + build if the wrap-up did not.
2. Set up the designer's PLAYTEST from a SNAPSHOT of the night branch (e.g. `git worktree add /home/irvan/airaider-playtest <sha>`; `npm install`/build as needed; run on port 5180 with its own proxy port, never 5174/3211/5175/3212; the Vite default forwards /ai/ to 3212, say so; a NEW game, old saves do not load) so balance changes cannot move the game under them. Then tell the designer the port and what to look at first: the opening stock clock, rations and resource panel, Research outline, boosts, leaned tickets and multi-pull, Skill Star-up. The designer said: "just let me know when i can continue my playtesting".
3. Merge to main only on the designer's word.

**Open small items:** `stash@{0}` in the night worktree (old bench.ts diff and unfinished E-0103 leftovers) not dropped; designer questions below (Trainer skill, Market pricing, Broker skill, late Material prize); slots/rooms: D-0455 made unlimited-Job slots Prestige-free (capped slots and rooms still cost Prestige); Clothing starting stock is linen (D-0452 reading); D-0451 open questions (does "out" mean all Medicine goods; all or part of the wounded); the review minors of the build workflows (weak tests, E-0128 seed 5 has no margin at week 6) are unaddressed; GUI long-press tooltips untested on a real device.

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
