---
id: E-0028
title: "v5 core paper test 2: E-0027 proposals applied"
date: 2026-10-30
status: done
type: sim
question: With E-0027's seven proposals in the rules, does the core play better over the same opening?
verdict: Mostly yes. Gold, retreat, Prestige pacing and captives now work: gold is always spent, Prestige rises every 1–3 weeks, and captives free the mercs to quest almost every week, so levels doubled. But checks overshot to 94% passes, tickets are now the gate on the recruit gacha (the first came in week 19), captives crowd mercs out of home jobs, and overtime is free whenever Comfort has headroom.
decisions: [D-0289, D-0291, D-0292]
commit:
---

## Question

The designer (2026-10-30): "go and pen-and-paper the concept". The concept here is E-0027's seven proposals, played over E-0027's opening to see whether they fix what it found.

## Setup

E-0027's `engine.py` with the proposals added, the same seed (27) and the same opening boards. Claude played 21 weeks one at a time (`plan.py`); the full log is in `samples/log.txt`. The proposals as played:
1. **Day labor:** gold buys bulk, at 3g a wood, 5g a stone, 3g a food, at most 10 a week.
2. **Checks:** the bonus is the skill level + 2 × the talent star. The DC is 6 + 2 × difficulty. A failure cuts the reward by 25% and hurts no one.
3. **Retreat** (or a lost fight) keeps a share of the reward equal to the share of fights cleared.
4. **The Recruiter's Office** costs 4 Prestige (from 8) and raises the pull floor to 1.5★.
5. **Small Prestige sources:** every upgrade is worth at least +1, and every relic in a room +1. Moving a relic shows which research would lose efficiency.
6. **Overtime:** a job at +50% output, for −1 Comfort that week.
7. **Captives:** a captive quest every 4th week.

## Result

**At week 20–21, against E-0027:**

| | E-0027 | E-0028 |
|---|---|---|
| Failed quests | 6 of 21 | 0, plus 1 retreat that kept 67% of the reward |
| Checks passed | about half | 15 of 16 |
| Gold | 85–137, idle | 14–112, always spent (labor, upgrades, rooms) |
| Starters' levels | 4, 4, 6 | 8, 7, 8 |
| Prestige rise | in lumps, flat from wk 12 | every 1–3 weeks: 3, 4, 7, 9, 12, 16, 20, 24 |
| Captives | 0 | 6 (one 3.5★), 2 sold |
| Recruits kept | three 1.5★ | one 2★ (first ticket in wk 19) |

**What works now:**
- **Gold always has a use.** Day labor made gold and materials pinch in turns. In wk 15 a Room, the Scout's Table, labor food and Farm Rows took gold from 89 to 14, and quests were picked for their gold again.
- **Retreat is fair.** A lost boss fight still paid 67% (16 food, wk 6) and saved a food crisis.
- **Captives arrive early and carry the base.** From wk 9, captives cut wood and farmed while the three mercs quested almost every week. Levels doubled against E-0027: this is E-0025's "captives do labor" hope, early.
- **The captive gacha.** Twitch (3.5★ Mining) could be sold for 183g at a time gold was tight, or put to work as a quarryman. Kept, he quarried 5 stone a week. 1★ captives were sold, so the dismiss loop works for captives too.
- **Prestige ticks.** Buying a cheap upgrade or placing a relic in a room to reach the next research became a regular micro-goal (Chimney → Scout's Table; Scarecrow + Pantry → Masonry). Prestige visibly grows. The flip side: some upgrades were bought for Prestige, not for their effect.
- **The personal path works too.** The Epic Tome went to Corvin's room this time (cap 11, +2 Prestige), and the research still advanced on small sources.

**What doesn't:**
1. **Checks overshot.** At 94% passes, a check is no longer a question about the squad. Target: a talented merc passes about 75%, an untalented one about 35%.
2. **Tickets are now the gacha's gate.** Even with tickets ticked, the board rolled other kinds, and the first ticket came in wk 19. The 1.5★ floor worked (the first pull was a 2★), but a pull every few weeks needs a steady ticket source.
3. **Captives crowd the mercs out of home jobs.** On home weeks the mercs foraged or sat idle, because the captives held every slot. "No idle mercs" needs merc-only skilled jobs (cook, doctor, trainer, scout) or more slots.
4. **Overtime is free whenever Comfort has headroom**, and ruinous when it doesn't. Either way the answer is obvious, so it is not a choice.
5. **Captive bloat:** each captive eats. Selling the 1★ ones handles it, and that is fine.

## Verdict

The proposals fix gold, retreat, Prestige pacing and captives, and the game is better: something to buy every week, steady growth, and quests almost every week. Three new problems surface:
- Checks are now too easy.
- Tickets gate the recruit gacha.
- Captives push the mercs out of home work.

Overtime should change or go.

## Next

**The designer's reading (2026-10-30):** the check odds and the ticket supply are balancing, not design. Captive slots are to be as limited as merc slots, so slots stay scarce (recorded in D-0291). Overtime is dropped ("overtime is a bad idea [...] remove"). **The core design is solid**; details come next.

Claude's proposals before that reading:

For the designer:
1. **Checks:** talent counts most; tune to about 75% talented and 35% untalented.
2. **A steady ticket source:** the Recruiter's Office makes a ticket every few weeks, or every board carries one ticket quest.
3. **Merc-only skilled home jobs** (cook, doctor, trainer, scout), so captives take labor and mercs take craft.
4. **Overtime:** costs something real (injury risk, wages) or is dropped.
5. Proposals 1, 3, 5 and 7 from E-0027 worked as played: day labor, a retreat share, small Prestige sources with the move preview, and monthly captives. They are ready to rule on.
