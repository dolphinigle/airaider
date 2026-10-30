---
id: E-0027
title: v5 core pen-and-paper test
date: 2026-10-30
status: done
type: sim
question: Played week by week with real dice, is the v5 core (D-0289, D-0291, D-0292) fun, and does it work?
verdict: Quest weeks are fun (picking the squad by foe type, every week) and the best moments are about relics and people (the Epic Tome choice, a wound saved by a hired doctor); but gold piles with nothing to buy, resource weeks have no decisions, skill checks fail quests at random, the recruit gacha gave nothing better in 28 weeks, and Prestige sat flat.
decisions: [D-0289, D-0291, D-0292]
commit:
---

## Question

The designer (2026-10-30): "conduct a proper pen-and-paper test of this core gameplay. see if its fun, works, etc." E-0025 and E-0026 were hand-narrated. This one rolls real dice and keeps honest books, so luck and shortages land as they would in play. It fails if weeks have nothing to decide, a resource never pinches or always does, or no moment makes a merc matter.

## Setup

- **`engine.py`** is the rulebook and the dice (seed 27, a separate seed per week and per quest). **`plan.py`** holds Claude's choices, written one week at a time after reading that week's board. `python3 engine.py N` replays all the weeks and prints the last N, then the next board. The full log is in `samples/log.txt`.
- **Toy numbers, not balance.** Wood output was raised once mid-run (base 2 → 3 a cutter); the decisions replayed unchanged.
- **The rules played:**
  - **Start:** Brann, Ilse and Corvin (2★, Lv 1), 40 gold, 12 food, 10 wood, a Woodcutter (2 slots). Prestige 2.
  - **Upkeep:** 1 food a merc. Wages are 2/4/8/12 by level. The Hearth burns 1 wood a week, and so does the Kitchen.
  - **Comfort** = food (raw 1, cooked 2) + Hearth 1 + own room (2) + relics in the room (1–4, +1 if they match the merc's taste). **The level cap is 2 + Comfort**; XP past the cap is banked.
  - **Work:** universal skills (Farming, Woodcutting, Mining, Survival) and trained ones (Cooking, Doctor, which ~30% of recruits have). Each skill has a talent star, and its level is capped by the merc's level and the star. Buildings have job slots.
  - **Quests:** 3 on the board, showing difficulty, foe type, the skill check and the reward kind.
    - A quest plays as a **watched** sequence: fights, one skill check, maybe a stash, and a branch from difficulty 2.
    - The squad is picked against the foe: undead resist physical damage and are weak to holy; spirits resist physical and are weak to fire; beasts are weak to fire.
    - **Retreat** is automatic at N hurt. A close fight hurts mercs. Two hurts make a merc WOUNDED: 10% death a week, 25% recovery, or a doctor's operation at the Infirmary (d20 + skill vs 14).
  - **Gold** comes from quests only. Relics sell for 8/20/50/150.
  - **Buildings** cost gold plus wood or stone. Upgrade trees are per building (Farm: Rows → Rows2, Irrigation, Scarecrow …).
  - **Prestige** = buildings + upgrades + rooms + relics shown in the Trophy Hall (1/3/6/12). The research tree has 11 options costing 3–12, held as in D-0292. A shortfall cuts the last-bought option in proportion.
  - **Recruits:** pulled on v4's ladder from 1★ (the Recruiter's Office research would raise the floor to 1.5★). The Scout's Table research enables reward ticking.

## Result

**28 weeks played; 21 quests: 15 complete, 6 failed. The roster went from 3 to 6 mercs. Prestige: 2 → 31.**

| Wk | Key moment |
|---|---|
| 1 | Two Lv 1 mercs on an easy quest: a close fight, then a failed check, so a forced retreat and nothing earned. Built the Farm; researched the Trophy Hall. |
| 4 | **Squad pick by foe:** beasts are weak to fire, so Corvin (fire) and Brann went while Ilse farmed. A clean win, +52g. |
| 2–13 | **Wood gates everything.** Gold climbed to 128 with nothing to buy; the Hearth, Trophy Hall, Room and Kitchen each waited weeks on wood. |
| 11–12 | **Epic Tome (Books), Corvin's exact taste.** Sell for 150g, give it to Corvin (+5 Comfort, cap 6 → 11), or show it in the Trophy Hall (+12 Prestige, half the base's total). It went to the Trophy Hall and bought Masonry and the Scout's Table. **The best decision of the run.** |
| 14 | Took a ticket quest with everyone, so nobody cut wood: **the Hearth went out**, two mercs fell below their level and were UNHAPPY. The shared upkeep failure, felt. |
| 16–19 | **Brann WOUNDED.** Medicine cost 6, and only 5 Prestige was spare: one short. He lay 3 weeks at 10% death a week and pulled through on his own. **A story beat.** |
| 15–20 | First recruits: Dagny (1.5★, fire), Osric (1.5★, with Cooking and Doctor), Wren (1.5★, **holy: the undead answer**). |
| 20 | Corvin soloed a quest, failed the check and lost the fight: **WOUNDED**. |
| 21–23 | A Room (+1 Prestige) unlocked Medicine; the Infirmary followed; **Osric, hired for his rare Doctor skill, operated and saved Corvin** (rolled 11+6 vs 14). Attachment, from the systems alone. |
| 22 | Wren IDLE: no free job slot. |
| 27 | **The Kitchen: cooked food +1 Comfort, and 4 mercs levelled at once** on banked XP. A satisfying burst. |
| 28 | **Shortfall test:** moved the Tome to Corvin's room (cap 7 → 12). Prestige 31 → 19, 6 short, so Medicine (bought last) fell to 0%. Nobody was wounded, so **the penalty cost nothing.** |

**What works:**
- **Squad picking by foe type is a real choice every quest week.** Fire against beasts, holy against undead, physical left home against spirits. It is the D-0289 goal, and it worked even with toy combat.
- **The relic's three uses are the best decision in the game.** Sell, Comfort or Prestige, sharpened by the taste match.
- **The systems alone generate stories.** A wound one Prestige short of a cure; a recruit kept for a rare skill who later saves the star. Close calls and doctor rolls give attachment, as D-0291 hoped.
- **The banked-XP burst:** a Comfort jump releases several level-ups at once, and it feels like payday.
- **Upkeep failures are felt and readable:** HEARTH OUT, UNHAPPY, HUNGRY all came from choices the player made.
- **Reward ticking** turned the board into a tool from week 13 (tickets and food on demand).

**What doesn't:**
1. **Gold has nothing to buy.** It sat at 85–137 from week 6 on, and quests were never picked for their gold. Every building waited on wood, not gold. Gold pinched once, when the roster's wages grew (wk 22). Under quests-only gold, bulk materials, not gold, are the gate.
2. **Resource weeks have no decisions.** The job board fills itself: the best farmer farms and the best cutters cut. Slot caps left a merc IDLE.
3. **Skill checks fail quests at random.** Early work skills are Lv 1–5 against DC 11–17, so a check is a coin flip. A failure hurts a merc, and the hurt triggers the retreat. **4 of the 6 failures started at a check**, and no squad could have answered them.
4. **Retreat throws away the whole reward.** Pressing it is never attractive, so it is not a real choice.
5. **The recruit gacha never fired.** In 28 weeks, 8 pulls gave 1–1.5★ only; nothing beat the 2★ starters. "Finding better recruits", the core itch, needs a rarity increaser before then.
6. **Prestige sat flat, and grew in lumps.** It rose from 24 to 31 over weeks 12–28, and one relic was 12 of it. Research picks were few, and one was forced (Medicine, for a wound). It did not feel like the key driver.
7. **The proportional penalty lands on whatever was bought last.** If that option is unused, the cut is free, a loophole; if it is in use, it is a trap that springs later. In both cases the player does not choose what breaks.
8. **No captives in 28 weeks**, since the board rarely offered them. Captive labor and servants went untested.
9. **Most mercs sat at their level cap most weeks.** That is Comfort gating as designed, but between buildings, growth is waiting.

## Verdict

**Fun: in parts.** Quest weeks and the choices about relics and people are fun now. Resource weeks and gold are not. The core works mechanically: the spine (Comfort → level → harder quests) runs, and upkeep failures are readable. But four rules undercut it:
- Gold has no sink until materials flow.
- Checks are random tolls, not squad answers.
- Retreat forfeits everything.
- The gacha needs an early rarity increaser.

Prestige needs many small sources to grow visibly, and the shortfall should let the player see, or pick, what breaks.

## Next

For the designer (proposals, not rulings):
1. **A gold→bulk outlet early**, such as hired day labor or a lumber yard upgrade bought with gold, so quest gold always buys progress (merchants stay later).
2. **Make checks answerable.** The check's skill is on the board; early DCs should sit where a talented (2★+) merc passes most of the time. A failure costs loot or time, not HP.
3. **Retreat keeps what was found**, plus a share of the reward per event cleared.
4. **An early rarity increaser.** A cheap Recruiter's Office, or tickets that start at 1.5★ by the second month, so a better recruit shows up in the first 20 weeks.
5. **Prestige from many small things** (each upgrade, each furnished room, each relic shown), so it ticks up most weeks. Before a relic is moved, show which research would lose efficiency.
6. **Resource-week choices:** jobs with trade-offs (overtime: more output, less Comfort), or orders, so a home week has a decision.
7. **Captives** offered on the board at least monthly, so labor vs servant shows up early.
