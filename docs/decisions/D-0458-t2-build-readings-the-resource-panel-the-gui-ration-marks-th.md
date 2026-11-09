---
id: D-0458
title: "T2 build readings: the resource panel, the GUI ration marks, the auto-player's ration habits and the bench's ration columns (D-0449 to D-0452)"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0483     # item 2 (the panel's press: Goods groups with arrows and a details line, not the in-place GoodsTable); D-0484 (via D-0483) replaces item 1's group rows and item 3's CLI Goods line and its engine read (goodsView); the rest stands
evidence: [E-0123, E-0124]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Stage T2 of the night build finishes D-0449 to D-0452 on top of T1 (D-0456): the designer's requested resource panel in the GUI (a RimWorld-style list at the top left, always visible, the five ration goods and the stock groups with this week's expected change; NOW.md 2026-11-08), the rest of the GUI, the auto-player's habits for the five rations, and the bench's columns. The designer's standing rule of 2026-11-08, "the alyout should mock first before u implement" (with D-0454: Claude approves mocks), so the panel was mocked first (E-0123). The designer said "ignore OLD SAVES": no migration. These are the build's readings; every number is a placeholder (params.ts or the auto-player's HABITS).

## Decision

**The resource panel (E-0123 variant A; web `shell.tsx` `ResourcePanel`):**
1. A column left of the screen, sticky under the top bar (`--res-top` follows the bar's height), never over the screen; under 700 px it sits above the screen with its rows as chips. Rows: the five rations (`rationView`: Food, then the single good's name, Water, Wood, Linen, Herbs, the need in the tooltip) and the top bar's stock groups (`stockView`), each with its stock and, while planning, this week's change and the weeks it lasts. Red (and "OUT") when out or emptied within `P.food.lowWeeks` (2). Outside planning (a run, the reward, the report) it shows the stock alone, and during a run it reads the week as it stood at departure, like the top bar.
2. Pressing it opens the per-good table in place (`GoodsTable`, the Stock screen's: stock, made, used, net with weeks left, after, where made, tier), its own horizontal scroll; pressing again closes it. The open state is a per-viewer localStorage convenience.
3. It replaces the top bar's goods line (D-0348): the group totals and their per-good tooltips moved into the panel. Text parity: the CLI header's `Rations:` line marks LOW, its `Goods:` line adds each group's change and weeks while planning, and the Stock screen lists weeks left, LOW/OUT and the tier; the engine read for all three is `stockView` (week/index.ts), `madeAt` moved to stock.ts.

**The rest of the GUI:** the squad picker and the Roster mark a carried wound "unhealed (no medicine)" beside current/max HP; the Needs access table shows a lock and a note on a merc's last good of a basic need (the checkbox was already disabled with its reason as a tooltip, D-0456). The End week bar, the Week plan, the merc card and the report already carried the Hungry/Thirsty and no-medicine lines from T1; the "Food counts from week N" lines were gone in T1.

**The auto-player (policy.ts, HABITS knobs, not params):**
4. Draws: `rationDraws` reads each basic need's tab goods (`rationItems`) and the mercs who have them; a good's use is the larger of last week's use and its draw (`useOf`), so a ration good at zero stock still reads as used (ticks, make-until targets, the Jobs' "low" test, the Market). Before, an empty water stock read as unused and the Work Yard's water was unticked.
5. Makers first (`rationMakers`, `HABITS.rationPush` Drink 70, Medicine 45, Hygiene 30, Clothing 25; Food stays the food base): the research or build of a ration good's first maker, or its yield node once the maker stands (the Work Yard's water yield, scored as a starved need), and a recipe input's (the Farm's flax for the Tailor's linen); a maker nobody can work is left out, and when no maker can be worked the Market's research and build are pushed instead (its stall sells the good). The Drink maker that also makes other goods (the Work Yard: water and wood) gets its second Laborer slot pushed. The Drink maker's gold (the yield and its seed at the Market price) is saved for like the food base, once it can be bought (the Library first).
6. Hands: a ration good's maker's first slot ranks just below `HABITS.rationSlot` (Food and Drink 100, Medicine 90, Hygiene 80, Clothing 72) while the good is low; the Mess Hall's Server drops from 99 to 97 (`foodSlot`): D-0456 item 1 makes an unstaffed Mess Hall fall back to the ration, so the Server is Morale, not the merc's stay. A pinched Food or Drink good (drawn faster than made, under two weeks) gets a second hand and pushes its maker's slot copy and the Market (the D-0426 pinch, widened to Drink); a squad that leaves fewer home hands than the pinched goods have makers costs `awayFoodCost`.
7. The Market (`rationAct`, replacing `foodAct`; before every other buy): a ration good under `HABITS.rationBuyWeeks` of its draw (stock plus last week's making) is bought: Food and Drink 2 weeks keeping one gold reserve, Medicine 1.5 weeks (any Medicine good counts) keeping two; Hygiene and Clothing 0 (short, they cost nothing before their building: never bought for the bare ration). The stall stands only with a Market (or an event stall).
8. Quests: a goods drop of a ration good under twice its buy weeks counts again at `HABITS.rationDropBonus` x its value (D-0452 item 3). Squads: a merc whose carried wound leaves it under `HABITS.minHpToGo` (0.5) of its max HP comes last in the fighter pool (it goes only when the fit ones run short); a hard filter was tried and left a seed with every merc wounded and no quest (debt spiral), since staying home heals nothing while the Medicine is out.

**The bench:** a rations line per seed and a Rations table: leaves over Food and over Drink (in a winter week), weeks each ration good ended at zero, weeks with every Medicine good out, weeks a merc ended carrying a wound, the squad's HP share at each quest start, quests won overall and with a wounded goer.

**Old saves:** no migration and no fixture (the designer: "ignore OLD SAVES"); T2 changed no state shape. The older migrations in `upgradeSave` (D-0331 to D-0426) serve saves from before this night's work and are left in place: removing them is not this stage's task and not the designer's ruling (which was about D-0449's shapes).

## Consequences

- E-0124: 6 seeds x 60 weeks: 0 Food leaves, 3 Drink leaves (opening weeks 6 to 8), every winter passed with Food in stock, quests won 93%, 7 deaths; one seed (no Survival holder) went 15 weeks without medicine.
- Tests: the first-winter test now checks the Farm, not the Mess Hall (the ration feeds with no Mess Hall); the office test moved to seed 6 (seed 1 no longer staffs the Broker in 24 weeks with the ration makers ranked first; the Broker's staffing is BT work, as that test notes). New: the auto-player's Drink habit (seeds 1 to 6: the water yield by week 6, at most 4 Drink leaves to week 12), `stockView`, and `test/gui/rations.mjs` (the panel collapsed, open, closed; a week; the thirst warning; the no-medicine week; the lock; phone width).
- For the balance pass (T3): the opening water clock, wood against the Hygiene ration and the builds (D-0452's flagged risk), the herbs source with no Survival holder, linen with no Laundry.

## Options considered

- Panel variant B, a strip under the top bar (E-0123): compact but a second top bar, nowhere to open the per-good list into.
- A floating overlay at the top left (RimWorld's own): covers play, which the request ruled out.
- Wounded mercs filtered out of squads: debt spiral on a seed with the Medicine out (above).
