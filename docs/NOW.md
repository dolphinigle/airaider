# Now

> The status board. Rewrite it at the end of every working session. History lives in git, decisions and experiments, not here.

**Phase:** prototype v5, feature build and **balance and playtest** (built 2026-11-02/03, tag `v5-playable`). **Agents:** Claude and Codex share `AGENTS.md`.

**Vision:** a turn-based RimWorld with Song of Syx balancing and autobattler combat ([vision.md](vision.md), D-0290). Pitch (D-0289): "Replayable turn-based mercenary squad-building simulator with real-time ai gamemaster. Inspired by Rimworld, Battle Brothers, and Songs of Syx." Itch: squad building by finding better recruits, one 100+ hour game (~15 minutes a week, ~240 weeks). **Final goal: Steam Early Access** ([grand-plan.md](grand-plan.md)).

## Current state (2026-11-10): the UI pass is built

**The designer's read (2026-11-09, verbatim): "i think game is fun just a lot of UI issues."** and "pls fix the ui, you have until tmr. it should be more gamified. right now it feels like a spreadsheet". The UI pass answers it: every GUI screen rebuilt on one design language ([design/ui-language.md](design/ui-language.md)), recorded in **D-0493** (the designer's quotes, what was built, each stage's readings, the proposed items).

**Where:** branch `ui/night-feedback`, worktree `/home/irvan/airaider-ui` (24 stages from two lanes merged, then the integrate stage). Not merged to `main` yet: the orchestrator merges it; then the designer plays from `/home/irvan/airaider` as usual (`npm run gui:lan`, 5175/3212). Saves carry over (every new field is optional).

**Built (both UIs):**
- Tokens, shipped fonts, a kit of parts with a `#kit` gallery; one tooltip system; icons for every good.
- Projections everywhere: assigning a worker moves the building's gauge, the top bar's ◆ ghost and `held → after`; every merc's Morale bar has a gold tick at its next level's need and this week's ghost; Level up, a trainer assign and a relic sale show their effect before they are pressed.
- Base: a Loop Hero style map of plots; Build asks which plot; a tile drags to another plot (show only, changes no number; CLI `move <building> <plot>`); one output chip per building, worker faces that drag, the End-week dock with the warnings and ◆ now → next. No Job name on a single-Job building, no tier numbers anywhere.
- Top bar as a resource bar (◆ free on a gauge, `⤒N can level`), a ⚙ drawer; Jobs as building tiles with an idle tray; Building card around one number; Needs dials and a level-up strip; Prestige track with prizes; Board posters and a sticky squad bar; the Run as a theatre with a path bar; the Reward's checks row and each merc's comment in a speech bubble; the Base report as result tiles with the net goods row; Roster cards; the Merc card as a hero sheet; Stock, Market, Housing, Pens, Forge, Unknowns and the pull, Training, Contracts, Week plan and the event card; Research rebuilt from [design/research-screen.md](design/research-screen.md) with D-0491's tree shape in the engine.
- AI timing: the run's AI call goes out when the squad is confirmed; End week waits for it (at most 20 s; never with the AI off).

**Screens to look at:** the integrate capture, 1366 px and 420 px for every screen, is in `/tmp/claude-1000/-home-irvan-airaider/1dd9a94e-ddca-4618-b9e0-9d12ba16f503/scratchpad/uiplan/integrate/shots/` (`desktop-<screen>-<new|early|mid>.png`, `phone-…`; `shots.json` holds each one's character count). The GUI tests' own shots sit beside it in `…/integrate/gui/`.

**Waits on the designer (D-0493 proposed items):**
1. The GUI top bar drops the Level cap stat for a `⤒N can level` badge, the lowest cap as a tip line (the CLI header keeps `Level cap N`). OK?
2. The words "in use" and "free" for Prestige everywhere.
3. Research opens on a building's tree (the Library in week 1, else the building with a Ready-now buy), the research map one press away; a Prestige building's gold-only branch capped at 5 levels a named step (research-screen.md's two open questions, Claude's leans for now).
4. Still open from before: the equipped relic slot lock (D-0431), BT-011's bound, free Clothing and Hygiene rations, the late idle-gold sink, the Training Pit's teaching skill, Trainer, Market and Broker skills.

**Not built in this pass:** the WP-model engine refactor (D-0492: Prestige and Morale buildings keep a base value unstaffed; D-0490's engine part); the Dormitory and Captive Quarters room and cell art sheets (the pre-approved $0.02 was not spent; the tiles show placeholder stripes); the opening's Prestige 0 goal (BT-014).

**Other live specs:** [design/mercs.md](design/mercs.md), [design/base.md](design/base.md), [design/loop.md](design/loop.md), [design/forge.md](design/forge.md), [design/wp-model.md](design/wp-model.md), [balancer-todo.md](balancer-todo.md), [future-todo.md](future-todo.md).

**Resume protocol:** check `git -C /home/irvan/airaider log --oneline | head`, `git -C /home/irvan/airaider-ui log --oneline | head` and `git -C /home/irvan/airaider-night log --oneline | head` before acting; never message a running workflow agent; kill servers by port only; 4 cores, one heavy process at a time.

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

**B2 economy on the new baseline (2026-11-09): E-0135 to E-0139, decisions D-0475 to D-0477.** D-0475 (habit): Drink rationed from stock like Food: Drink leaves 89 to 0, starters alive 9/24 to 13/24, dismissals 17.1 to 12.4 a run (E-0135). D-0477 (numbers): a War Room star is the richer quest (budget +40% a star, foes x1.05 a star, drop half-stars +30% / +15% a star, star odds 20% a tier step): normal rungs level (328 against 329 over 8 seeds), quest gold 751 to 799 a week, a 2★ quest pays about twice a 1★, tickets 2★+ late 0% to 4% (quest spec 7%), dismissals 9 a run, starters alive 15/24; the quest spec now out-earns spread (938 against 837 a week, E-0134 had 680 against 720) for level rungs; requests and ignore pass every progress line (E-0139). D-0476: the boost curve kept (E-0137: buying boosts from the goal's gold cost rungs). Still failing: the currency line on seed 1 (gold 69% normal, 61% requests); the ignoring player's idle gold 12% of seed-weeks behind goods walls, and it leads normal on 2 of 8 seeds (BT-011, B3); Medicine out 12 weeks on seed 6 (P6, B3). Late game (E-0140 to E-0142, 3 x 240): no leaves, top level 17-19 at week 240, but idle gold 16% after week 120: a designer question. Held-out seeds 101-108 untouched.

**B3 progression and optional content (2026-11-09): E-0143 to E-0146, decision D-0478.** D-0478 (numbers): the opening's wall was wood (the start's 9 paid the Library, the Farm and the water yield; the Mess Hall and the second Prestige building then waited on one Laborer), so `start.stock.wood` 9 to 16, `start.gold` 60 to 100 and the ladder's rung 0 32 to 30: first rung in weeks 2-4 on 7 of 8 tuning seeds (was 2; seeds 9-40 27 of 32, was 3), never week 1; Mess Hall by week 4 on 8 of 8; Morale median at week 12 1.6-3.3 on 7 of 8 (was -2 on 4); first winter felt (Food stock 4.8-16.5 at its start, 0-400 gold of Market goods) with no hungry merc-week; over 8 x 120 rungs 328 to 347 (median 40 to 43) and the currency line passes on 8 of 8 (45-58%). BT-011 on it: the ignoring player pays rungs 1-20 at the normal week (ratio 0.95-1.0) and rungs 21-60 11-23% later, behind at week 120 on 8 of 8 (my bound: tie at most before rung 20, 10-40% later after). Costs: idle gold 2% to 7% (goods-walled Tier 3/4 steps; the late surplus comes sooner), deaths 1.7 to 2.5 per 100 weeks (hard 63% of quests). Rejected: pens at build tier 1 (E-0144: gold walls 2 seeds, deaths 3.2), a boost-for-walled-goods habit (E-0145: fired on 2 seeds, idle gold unchanged), a death-aware chooser deathCost 3 (E-0146: deaths 24 to 16 but starters alive unchanged at 14/24, rungs 347 to 339, gold walls a seed). BT-012 reading (new who-left log, E-0145): dismissals are rookie churn (82, all but one Lv 1-5 within 15 weeks of hire); starters are lost to deaths of Lv 10-14 veterans on hard quests. Forge: 26 forges over 8 x 120 (first at week 40 median), Materials held 1 week at most, the forger at the threshold 100% (BT-010 holds). Pens: held between weeks (5-16 captives at the end), 84 Captive buyers filled, 118 upgrades, but Pit lessons 122 skill XP (Training Pit unstaffed 98%: its Trainer is Intimidation; designer question). Held-out seeds 101-108 untouched.

**B4 independent re-bench round 1 (2026-11-09): E-0147, held-out seeds 101-108 at 6ed333e8, no changes. Verdict FAIL.** Fails:
- the currency line, on gold: 2 of 8 normal seeds (62, 61%) and 2 of 4 requests seeds (65, 61%);
- the opening: on seed 101 water is out in weeks 3-5 and a 4★ starter leaves over Drink in week 5, in every profile;
- Food leaves: 1 more in 8 x 120 (seed 106, around week 112) and 5 in 3 x 240 (seed 102, weeks 230-240, whole roster hungry);
- BT-012: starters alive 11 of 24 (8 lost to deaths of Lv 9-14 veterans);
- BT-011: the ignoring player is earlier on rungs 6-10 (ratio 0.88) and ahead at week 120 on seed 104;
- the first rung in weeks 2-4 on 4 of 8 (seed 101 in week 9).

Holds: every other progress line, quest pay (2★ 2.0x and 3★ 2.8x the 1★, CV 0.5-0.6), deaths 2.0 per 100 weeks, the first winter (0 hungry merc-weeks), BT-010, the quest spec +24% gold over spread at equal rungs, and no crash, NaN or STUCK.

CLI read of seed 105 (20 weeks): the header's "Next ◆N (k to go): reward" and the Week plan's fix links give a clear next goal each week (BT-005). But gold sat at 377-840 while linen was OUT in weeks 6-19. The calendar line reads one week ahead of the header.

Next: a balancer round on the opening's water and Drink valve and the late Food supply, then re-bench on fresh held-out seeds.

**Remaining, in order:**
1. **Balance (D-0426 item 6), the main work:** quest rewards that feel exciting (near visible gold sinks, reward size and variance: BT-005, BT-006, BT-008, BT-003 spread, BT-009 two avenues), a survivable but felt first winter, no hoarding (BT-010), pens and forge semi-optional (BT-011: the ignoring player reaches every rung, later), the balance.md pass lines. Each run an experiment, re-benched on other seeds.
2. **Then the designer playtests the night branch** (its GUI on a separate port, never 5175), and the branch is merged on the designer's word.
3. **Later, not yet designed:** merc wants (individual asks from personality traits), decisions widening toward midgame (D-0426 principle), other-need seasonal hazards, combat readability (BT-004), D-0357, factions and opening story.

**Housekeeping to settle:** `stash@{0}` in the night worktree holds an older bench.ts diff and the unfinished E-0103 folder (patches in the Claude scratchpad as stash-leftovers.patch and half-removal.patch); drop or keep.

**Questions for the designer (none block the balance pass):**
- Gold sink (B2, BT-008, E-0112, E-0114): late gold that waits on Prestige has nothing it may buy without Prestige but premium tickets (about 26 gold a week). Dearer Tier 3/4 upgrades (gold x1.5, slot copies +75%) cost 5 rungs by week 120 and made gold a wall, not a wanted buy; two premium tickets a tier cost rungs on every seed. Idle gold behind Prestige is 6% of seed-weeks (12% for the player who ignores pens and forge; peaks 8,550 normal, 21,040 ignore). Should there be a gold-only endless track (BT-008's Refinement, D-0393) or another buy that needs no Prestige, or is Prestige meant to gate every late buy?
- Gold as the wall (B2, E-0110, E-0113): with a Tier 4 step at 4-5 weeks of surplus (BT-008's band) gold walls 62-64% of a poorer seed's blocked weeks under the quest and requests profiles; balance.md's line says no currency over 60%. Keep the 60% line, or accept gold as the main wall (gold valued)? Update 2026-11-09 (E-0135, E-0139): after D-0475/D-0477 the normal player walls on gold over 60% on 1 of 8 seeds (seed 1 69%; the others 46-59%), the quest spec on 0 of 4, requests on 1 of 4 (61%), the ignoring player on 2 of 8 (62, 63%); every other pass line holds, so this line is the only economy line left that numbers did not settle.
- Late gold sink (B2, BT-005/BT-008, E-0140 to E-0142; B3 update: on D-0478's richer opening the surplus arrives before week 120: idle gold 7% of seed-weeks over 8 x 120, all goals then Tier 3/4 steps short of cost-rung goods; a habit that boosts the walled goods' makers did not reach it, E-0145): through week 120 gold is wanted (idle 2% of seed-weeks), but once rosters hold to week 240 (D-0475) idle gold (over 2000, goal not short of gold) is 16% of seed-weeks, all after week 120, worst on a finished base (seed 3: 28 of weeks 211-240, 19 of them with nothing left to buy); the late buys wait on cost-rung goods. Neither cheaper boosts (growth 1.15: 13%, the idle weeks moved to another seed) nor twice the Market's Tier 3/4 bundles (12%) fix it. Should the late game get a gold sink with no goods cost that a player wants (e.g. something that grows the units or the Prestige ladder for gold), should late quest pay fall (fewer or poorer 3★ cards late), or is a gold surplus after week 150 acceptable?
- Ticket stars over the game (B2, D-0464 "as the game progresses it naturally gives more higher-rarity tickets", E-0132, E-0139): a quest drop's star rises only with the quest star (the War Room), so with D-0477 carrying it on the star, 2★+ quest tickets go from 1% early to 4% late (7% for the all-in quest player), 1.5★+ from 2% to 14%; the Inn's rising rows reach few recruits (the Inn stands unstaffed most built weeks). A larger, stage-driven rise needs a level or week term in the drop roll, a new rule. Is the War Room's star enough of a rise, or should drop quality also rise with the game's stage?
- Contracts Office (B2, BT-009, E-0111): with Supply under the Market's price and loans under quest pay, an all-in requests player earns 49 gold a week there (5%) against about 800 from quests; a loan fee x3 with bigger Supply orders reached 7% and cost 3 rungs. Is the office a side income, or should speccing into requests rival quests (bigger, scarcer orders above value)?
- Training Pit (D-0428, BT-011; B3, E-0144): the Pit's Trainer is Intimidation, so captive lessons barely run: 122 skill XP over 8 seeds x 120 weeks on D-0478's opening (983 before it, 5,247 in E-0116 on the old baseline), the Pit unstaffed 98% of built weeks while the pens hold 5-16 captives; captives are worth their Captive buyer and their upgrade, not their training. Keep Intimidation as the Pit's teaching skill (lessons a rare bonus), or let the Pit teach with another common skill (as the Training question below)?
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
