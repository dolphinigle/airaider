# Now

> The status board. Rewrite it at the end of every working session. History lives in git, decisions and experiments, not here.

**Phase:** prototype v5, feature build and **balance and playtest** (built 2026-11-02/03, tag `v5-playable`). **Agents:** Claude and Codex share `AGENTS.md`.

**Vision:** a turn-based RimWorld with Song of Syx balancing and autobattler combat ([vision.md](vision.md), D-0290). Pitch (D-0289): "Replayable turn-based mercenary squad-building simulator with real-time ai gamemaster. Inspired by Rimworld, Battle Brothers, and Songs of Syx." Itch: squad building by finding better recruits, one 100+ hour game (~15 minutes a week, ~240 weeks). **Final goal: Steam Early Access** ([grand-plan.md](grand-plan.md)).

## Current state (2026-11-10, this file is the night worktree's copy)

**The playtest problem:** little gameplay between weeks. The answer, all designer-accepted: several chosen ways to earn gold (War Room quests, a Contracts Office board), trainer/student training, weekly events, the XP overflow rule, then the redesign of 2026-11-07 (forge, captives, Food and the calendar, rare finds). The designer's rulings are quoted verbatim in the decisions; read the decision, not a summary here.

**Built on the night branch (worktree `../airaider-night`, branch `code/night-2026-11-07`):** the overnight jobs (D-0390, D-0405, D-0406, D-0410, balance stream A D-0422 to D-0424); phase 1 the forge and thralls (D-0426 item 5, D-0427, D-0428, readings D-0429 to D-0433); phase 2 captives and pens (readings D-0434 to D-0438); phase 3 the Food ladder, calendar, rare finds, Prestige carrot ladder (readings D-0439 to D-0443); then D-0449..D-0474 (always-on rations and the starting stock clock, Research as one outline with per-good gold boosts, whole-tenth attributes, leaned tickets and multi-pull, Skill Star-up, the Work Yard fix) and **the balance pass (D-0426 item 6), done 2026-11-10**.

**Where main stands:** `main` merged this branch at `986bf8aa` (2026-11-09) and has since added the gamified UI pass (D-0493) and D-0485..D-0495 (among them D-0491 per-building upgrade trees, D-0492 one work-point model, D-0495 a Morale building serves unstaffed). After `986bf8aa` this branch changed only `v5/src/cli/policy.ts` (auto-player habits D-0483, D-0484) and records. **Every params.ts number of the balance pass is already on main**; nothing a human player sees is missing there. The bench never ran on main's engine changes.

**Dropped:** crafting and the Artisans' Hall (D-0425; spec kept in [design/crafting.md](design/crafting.md), code at tag `archive/crafting-2026-11-07`). **Still cut:** Docile, prisoner orders, thrall loans, competitions, leanings, captive forging, new traits.

**Other live specs:** [design/mercs.md](design/mercs.md), [design/base.md](design/base.md), [design/loop.md](design/loop.md), [design/forge.md](design/forge.md), [design/balance.md](design/balance.md), [balancer-todo.md](balancer-todo.md) (BT-001 to BT-013), [future-todo.md](future-todo.md).

**Artifacts (private, claude.ai):** Contracts Office and training page (D-0405) https://claude.ai/artifact/6ED6gtqqJf7xVYu5YYvbrS; leaned-ticket mock (E-0127) https://claude.ai/artifact/15Qr59mzWBQSsVFD6wNvZY. Open in Chrome with `google-chrome <url>`.

## PLAN (2026-11-10; read this first)

**The balance pass is done** (began 2026-11-08 on the new baseline; B1 rebaseline to B4 round 3, 2026-11-09 to 11-10; experiments E-0132 to E-0160, decisions D-0475 to D-0484; last code commit 0b5f824c, last record 29e3c7ce). Final check at 29e3c7ce: typecheck clean, 39 test files / 623 tests pass, `vite build` ok (one chunk over 500 kB, a warning), `rec.mjs check` ok (644 records).

**What changed.**
- Numbers (`params.ts`): D-0477 a War Room star is the richer quest (budget +40% a star, foes x1.05 a star, drop half-stars +30% / +15% a star, star odds 20% a tier step); D-0478 start gold 60 to 100, wood 9 to 16, the ladder's rung 0 32 to 30; D-0480 start wood 16 to 22, herbs 3 to 4.5. Kept on evidence: D-0476 the boost curve (+20% a copy, x1.25 a copy, no cap); starFoeFactor 1.05 (1.02 rejected, E-0157).
- Auto-player habits (`policy.ts`, player behaviour, not tunables): D-0475 Drink rationed from stock like Food; D-0479 ration stall buys read this week's making, soonest-out first; D-0481 the starting crew is never dismissed; D-0482 leave rationing counts recipes' draw and the Week plan's fed shares; D-0483 a squad whose absence darkens half the Prestige in use costs that share; D-0484 idle gold pushes a Prestige building.
- Rejected (each lost more than it gained): dearer or cheaper boosts, twice the Market's Tier 3/4 stock, pens at build tier 1, a boost-for-walled-goods habit, a death-aware chooser, a Captive Quarters habit, ladder rung 0 at 29, starFoeFactor 1.02.

**The numbers that matter** (normal player, 120 weeks, AI off; tuning seeds 1-8 E-0153, fresh 201-208 E-0159, held-out 101-108 E-0160):

| line | tuning 1-8 | fresh 201-208 | held-out 101-108 |
|---|---|---|---|
| Food/Drink leaves; short merc-weeks; opening leaves | 0 | 0 | 0 |
| first winter (weeks 9-12) hungry/thirsty merc-weeks | 0 | 0 | 0 (Food stock at its start 3.2-13.0, 100-400 gold of Market goods) |
| first rung in weeks 2-4 | 7 of 8 | 6 of 8 | 6 of 8 |
| currency line (gold the wall at most 60%) | 8 of 8 (45-59%) | 8 of 8 | **7 of 8** (seed 103 67%; walls a median 1.05 weeks of income) |
| idle gold over 2000, goal not short of gold | 4-5% | 4-5% | 4% (ignore 9%) |
| goal short of gold (gold wanted) | | | 78% of weeks |
| deaths per 100 weeks | 3.0 | 2.4 | 1.7 |
| starters alive at week 120 (BT-012) | 14 of 24 | 16 of 24 | 18 of 24 (the lost are injury deaths, Lv 10-14) |
| Medicine no-medicine / unhealed weeks (all seeds) | 5 / 2 | 13 / 7 | 6 / 4 (at most 3 / 2 a seed) |
| quest pay 2★ / 3★ against 1★ | | | 1.8x / 2.1x |
| BT-009 quest spec against spread, quest gold | +26% | +24% | **-10%** (748 against 835 a week) |
| BT-011 ignore/normal week ratio, rungs 1-5 ... 16-20 | 1.0 / 1.07 / 1.13 / 1.15 | 1.0 / 0.95 / 0.90 / 0.98 | 1.0 / 1.0 / 1.03 / 1.12; behind at week 120 on 8 of 8 |

Over 3 x 240 (held-out 101-103): no leaves, top level 16-19 at week 240, starters 6 of 9 alive, idle gold after week 120 9% (E-0140 on seeds 1-3 before D-0478: 16%). Wood out before week 8: 1 seed-week over 8 x 120 (was about 11 of 50 seeds). Skill Star-up is the main growth sink (205 bought for 25,519 gold over 8 x 120, 2-5% of home spend); boosts are a minor one (1-6 copies a seed, 0-1%).

**Held-out verdict (E-0160, round 3): FAIL on two lines, both now designer questions below:** the currency line on seed 103 (normal 67%, quest spec 71%, 240 weeks 77%; seeds 102 and 108 sit at 60%), and BT-009 (the quest spec takes easy cards in 53% of weeks 91-120 on those weak-squad seeds). Rounds 1 and 2 (E-0147, E-0155) also failed on survival, the opening and BT-011; those are fixed.

**Honest caveats.** BT-012's starters-alive rests partly on the habit D-0481 (starters never dismissed); a human may dismiss more or fewer. BT-011 passes by medians only (seed 107's ignoring player leads to rung 30, ratio 0.62-0.91). Held-out seed 101 loses its week-3 Prestige (held 26 to 3) in every profile; not traced. The balance ran on this branch's engine, not main's D-0490..D-0495 changes: re-bench on main after the D-0492 work-point refactor.

**Next, in order:**
1. **The designer playtests main** (it carries every balance number; this branch adds only auto-player habits). Look first at, in this order:
   1. the opening, weeks 1-4: the starting stock clock (100 gold, 22 wood, 4.5 herbs, about 4 weeks of Food and Drink), whether the first Prestige rung (a 3★ recruit prize) lands in weeks 2-4 and feels like a reward;
   2. the first winter, weeks 9-12: felt (Food stock low, a few hundred gold of Market goods) but nobody leaves;
   3. gold: is there always something you want to buy (Skill Star-up at the Library, boosts, the next building step), and is the Market's ration price (about 20 gold a unit) a fair emergency valve, not a trap;
   4. the War Room: does a starred card (1.8x the pay, harder) tempt you, and do you take easy cards late as the auto-player does on weak squads;
   5. the display issues below (one-week-ahead calendar, "No warnings" in week 1, the "Level cap 1" header).
2. Merge this branch into main only on the designer's word. Its D-0483/D-0484 clash with main's Goods records D-0483/D-0484: renumber the night ones (frontmatter ids and every reference: E-0156, E-0158, E-0159, E-0160, findings, balancer-todo, this file). Do not bring back a tracked `v5/node_modules` symlink.
3. Re-bench on main after the D-0492 refactor (tuning 1-8, then held-out 101-108), then BT-013 (+1 starred skill slot) as its own step.

**Seen in the by-hand reads (E-0155, E-0160 seed 105), not fixed; display or engine, not numbers** (check whether main's UI pass already changed them):
- In week 1 the Week plan says "No warnings: … every need is covered" with Food and Drink at about 4 weeks and nothing making them.
- The water yield's seed takes the Drink stock (1.4 water plus 33 gold of bought water), so Drink shows "0 OUT" for a week.
- Morale is -2 in weeks 1-3 before the Mess Hall is staffed, holding 75 XP of the lead fighter; the week report shows the drop but not its cause (main's D-0495 may already change this).
- The header reads "Level cap 1" while level-ups are offered.
- The calendar reads one week ahead ("Week 1 … Spring, week 2 of 12").
- A medium quest shown at 82% wiped in week 3 (seed 105, both rounds).

**Open small items:** `stash@{0}` in the night worktree (older bench.ts diff and the unfinished E-0103 folder; patches in the Claude scratchpad as stash-leftovers.patch and half-removal.patch) not dropped; Clothing starting stock is linen (D-0452 reading); D-0451 open questions (does "out" mean all Medicine goods; all or part of the wounded); review minors of the build workflows (weak tests, E-0128 seed 5 has no margin at week 6); GUI long-press tooltips untested on a real device; the bench is slow (162-439 s per 100 weeks, the preview reads).

**Later, not yet designed:** merc wants (individual asks from personality traits), decisions widening toward midgame (D-0426 principle), other-need seasonal hazards, combat readability (BT-004), D-0357, factions and opening story.

## Questions for the designer (none blocks the playtest)

Economy and gold:
- **Gold as the wall** (balance.md's currency line; E-0110, E-0113, E-0135, E-0139, E-0155, E-0159, E-0160): the line says no currency is the wall in over 60% of blocked weeks. The normal player now passes on 8 of 8 tuning and 8 of 8 fresh seeds (45-59%) and the ignoring player on 8 of 8 held-out. Still over: held-out seed 103 (normal 67%, quest spec 71%, 240 weeks 77%; its walls are Mess Hall and Tavern Tier 4 steps, a median 1.05 weeks of income), seed 1 on the old opening (69%), fresh-seed ignore 3 of 8 (61-64%) before D-0484. Dearer steps made gold a deep wall (E-0110), cheaper ones piled idle gold late. Keep the 60% line, or accept gold as the main wall when the wall is under about a week of income? I recommend the second.
- **Late gold sink** (BT-005, BT-008; E-0112, E-0114, E-0140 to E-0142, E-0145, E-0160): through week 120 gold is wanted (goal short of gold 78% of weeks, idle 4%). On the richer opening the surplus starts before week 120 behind Tier 3/4 steps short of cost-rung goods. Over 240 weeks idle gold after week 120 was 16% on seeds 1-3 (seed 3: 28 of weeks 211-240, 19 with nothing left to buy) and 9% on held-out 101-103. The per-good boosts (D-0453) are the gold-only endless track but players buy few (0-1% of home spend); cheaper boosts (13%), twice the Market's Tier 3/4 stock (12%) and a boost-for-walled-goods habit did not fix it. Options: a late gold sink with no goods cost that a player wants (something that grows units or the ladder for gold), lower late quest pay, or accept a gold surplus after week 150.
- **Contracts Office** (BT-009, E-0111, E-0160): an all-in requests player earns 39-49 gold a week there (5%) against about 750-800 from quests. A side income, or should speccing into requests rival quests (bigger, scarcer orders above value)?
- **Market pricing** (D-0418): the Market sells goods on the tier frame (1 / 2 / 4 / 8 WP) while 40 of 71 goods compute higher; a Supply is priced on the frame (1.5 x, under the Market's 2 x). Keep, or reprice the Market on computed values?

Quests and tickets:
- **War Room stars** (BT-009; E-0155, E-0157, E-0160): a star makes a card richer (+40% budget) and harder (foes x1.05). The all-in quest player earns 24-26% more than spreading on tuning and fresh seeds, but 10% less on held-out 101-104 (round 2: 14% less), where its starred cards fall under its take line and it takes easy cards 53% of weeks 91-120 (spread 23%). The take-line habit is not yet checked; check it before changing quest numbers. Keep a star as harder and richer, or richer only?
- **Ticket stars over the game** (D-0464 "as the game progresses it naturally gives more higher-rarity tickets"; E-0132, E-0139, E-0160): a quest drop's star rises only with the quest star. With D-0477, 2★+ quest tickets go from 1% early to 4% late (7% for the quest spec; 5% in weeks 211-240), 1.5★+ from 4% to 12% (27% in weeks 211-240). A bigger rise tied to game stage needs a level or week term in the drop roll, a new rule. Is the War Room star's rise enough?
- **Deaths on hard quests** (E-0146, E-0153, E-0160): deaths are 1.7-3.0 per 100 weeks for the normal player, 3.8 for the all-in requests player on fresh seeds (2.1 on held-out), over balance.md's 3; all on hard quests, Lv 9-15 veterans. A death-aware chooser cut deaths but cost late pay and rungs. Keep as the risk of hard quests, or is 3 a hard line?

Optional content (BT-011):
- **BT-011's bound** (E-0152, E-0153, E-0155, E-0159, E-0160): your words were "you can ignore it if youre ok with progressing slower". By medians the ignoring player is never earlier and is behind at week 120 on 8 of 8 held-out seeds (ratio 1.0 / 1.0 / 1.03 / 1.12 on rungs 1-20), but per seed it still ties or leads before rung 20 (held-out seed 107 leads to rung 30, ratio 0.62-0.91; it is earlier on 18 of 40 rungs 6-10; fresh 201-208 ratio 0.90-0.98 on rungs 6-20). The pens and forge cost gold and Prestige before they pay. Should the ignoring player be later on every band (then the pens must pay back sooner, e.g. a dearer Captive buyer or a cheaper thrall upgrade, which I would tune next), or may it tie or lead before rung 20 as long as it is behind later?
- **Training Pit** (D-0428; E-0144, E-0160): the Pit's Trainer is Intimidation, a rare skill, so captive lessons barely run (122 skill XP over 8 x 120 on tuning seeds, 899 on 6 of 8 held-out seeds; the Pit unstaffed 95-98% of built weeks while the pens hold 5-16 captives). Keep Intimidation (lessons a rare bonus), or let the Pit teach with a more common skill?
- **Training Ground** (D-0414): only Leadership holders can be Trainers (one merc in sixteen, usually the Inn's Recruiter), so the auto-player almost never teaches. Keep Leadership, or let any merc coach?
- **Broker skill** (D-0418): the Broker is Negotiation, which the Market's Trader also uses (1 to 4 holders in 16), so the office often stands without a Broker. Keep, or give the Broker another skill?
- **Idle or dead systems** (E-0160, not something numbers fix): unstaffed share of built weeks on held-out 101-108: Training Ground 100%, Ritual Site 100%, Market 97%, Training Pit 95%, Alchemy Lab 95%, Pyre 94% (Icehouse 85%, Shrine 79%, Smithy 78%, Pasture 74%). Most are the rare-skill Trainer problem above. Accept them as niche buildings, or give them a reason to staff?
- **Prestige ladder prize** (D-0443): the prizes are a relic, a captive and a recruit, no Material (after D-0366). Should a late Material prize return?

Rations:
- **Rations clock** (D-0452 item 2, E-0125): before the Laundry (Clothing) and the Bathhouse (Hygiene) an empty ration costs nothing (D-0450, D-0456 item 1), so linen and bath wood are a clock with no alarm (the auto-player lets linen run out 9 to 41 of 60 weeks and loses nothing, D-0459). Should an empty Clothing or Hygiene ration cost something before its building, or does the clock bite only Food, Drink and Medicine?
- **Medicine shortage** (D-0451): medicineOut counts every Medicine good, including Splints (planks) and Surgery (iron tools), so once a Workshop makes planks the shortage almost never fires. Count only the healing goods (herbs, bandages, salve, potion, medicines), or keep the ledger's list?

## Also in flight

- **Balancer TODO** ([balancer-todo.md](balancer-todo.md)): BT-001 to BT-003 done; BT-005/006/008/009/010/011 have the pass's result; open BT-004 combat readability (left alone, D-0409), BT-007 XP/HP/skills, BT-012 measured, BT-013 next after the main re-bench.
- **D-0357** quest ticket/discovery continuity is open and separate: no wording or schema approved.
- **After v5:** factions (FT-006), opening story (FT-004), contextual hints (FT-005), broad achievements (FT-002). Rejected: hosting, relic loans, sponsored expeditions, paid burdens, prisoner loans/competitions, the guess-from-image minigame (D-0401), the Frieze/Concordance/Copy Run acts (D-0402).

## Code health (2026-11-10, night worktree at 29e3c7ce)

`npm run -s typecheck` clean. `npm test`: 39 files, 623 tests, all pass (about 222 s). `npm run build` ok (one chunk over 500 kB, a warning). `rec.mjs check` ok (644 records). GUI scripts in v5/test/gui/ run on 5199 with AI off. Bench: `cd v5 && npm run -s cli -- bench --seeds N --weeks W [--set ...] [--ignore] [--profile quest|requests|spread]`; per-experiment readers (`key.mjs`, `ratio.mjs`, `winter.mjs`, `late.mjs`, `first.mjs`, `walldepth.mjs`) in E-0160's folder.

## Resume files

D-0426, D-0475 to D-0484, E-0132, E-0160; design/{balance,forge,base,mercs,loop,quests,prestige}.md; balancer-todo.md; findings.md; v5/ARCHITECTURE.md; AGENTS.md. Designer ports 5174/3211/5175/3212 untouched; tests use 5199/5198 with AI off; one heavy process at a time; ignore old saves, never touch `v5/saves`.
