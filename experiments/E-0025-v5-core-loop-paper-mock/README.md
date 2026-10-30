---
id: E-0025
title: v5 core loop paper mock
date: 2026-10-30
status: done
type: sim
question: Does the v5 core loop (D-0289, D-0291) hold as a week-by-week game, early to late, and can players get attached to units in it?
verdict: The early game holds and needs few rules; the mid and late game hold only if materials chain (quest opens a source, a building sustains it, refining ties old goods to new) and captives take the labor; attachment is the weak spot, because "find better recruits" plus catch-up makes veterans cheap to replace.
decisions: [D-0289, D-0291]
commit:
---

## Question

The designer (2026-10-30): "do a little gameplay mock yourself to see if the loop holds. So it should just be a list of \"actions\" and \"what happens each week\"." Materials: Wood first, then Stone, then Iron later; unclear whether they come from quests or buildings, or buildings refine them. Mid-mock: "in particular do player can get attached to units this way". A dead week (nothing to decide), a hard wall nobody can see coming, or a veteran nobody would miss would mean the loop does not hold.

## Setup

Pen and paper, Claude playing, toy numbers (not balance). Rules used:
- **Start:** 3 mercs (A 2★ fighter, B 2★ farmer, C 2★ mage), 30 gold, 12 food, beds for 4. Squad of 3, one quest a week.
- **Upkeep:** each merc eats 1 food and takes 2 gold a week.
- **Jobs:** Forage +2 food and Woodcut +4 wood need no building; Farm (8 wood) +5 food a worker, more with talent.
- **Comfort ladder** (per merc, paid weekly) → max level: fed → Lv 3 · cooked meal (Kitchen, a Cook turns food into meals that store) → Lv 5 · own bed (Bunkhouse, wood) → Lv 7 · own room (stone + wood, burns firewood) → Lv 10 · fine room (iron, a relic slot) → Lv 13 · luxurious (themed relic, quest goods) → Lv 16 · grand (top-quest goods) → Lv 20.
- **XP:** a quest gives 3, a week of work 1.
- **Materials:** Wood from woodcutting from week 1; Stone from a quarry whose site a medium quest claims; Iron from ore, mined in a mine a hard quest clears, refined at a Smelter that burns wood. Quests also drop small amounts of each before its source opens.

## Result

**Early (weeks 1–12), the log:**

| Wk | Actions | What happens |
|---|---|---|
| 1 | A, B, C quest (easy: wolves) | +20 gold, +1 ticket, all Lv 2. Nobody worked: food 12 → 9. |
| 2 | B forages; A, C cut wood | Food 8, wood 8 → **build Farm**. |
| 3 | B farms; A, C cut wood | Food 11. **Pull the ticket**: D, 1.5★ fighter, 3★ cook. Beds full (4/4). |
| 4 | A, C, D quest (bandit toll); B farms | +30 gold, +1 ticket. A, C hit Lv 3 and **stop: "Lv 4 needs cooked meals."** |
| 5 | A, C cut wood; B farms; D forages | Wood 16 → **build Kitchen**. |
| 6 | A, B, C quest; D cooks 6 meals | All four eat meals; cap now Lv 5. Food 7: the farmer went questing. |
| 7 | B farms; D cooks; A, C cut wood | No quest: food and wood had to recover. |
| 8–12 | Alternate; Bunkhouse at wk 9 (beds 4 → 8, cap Lv 7); 2nd pull wk 10 (E, 2★) | 5 mercs, Lv 4–6. **Next wall: "Lv 8 needs a room" → stone, no source.** The board shows "Claim the old quarry" (medium). |

- **The alternation of resource and quest weeks needs no rule.** With 3–4 mercs and a squad of 3, a quest week leaves the base unworked, so the player alternates by themselves; it fades as the roster grows. (wk 1–7)
- **Each wall names its fix.** "Lv 4 needs cooked meals" told the player what to build next; the spine reads clearly in play.
- **Beds as merc capacity** makes "capacity is expensive" fall out of the Comfort ladder: a new merc needs a bed now and a room later, and eats every week.
- **Cooked meals tie up a worker for good** (the cook): with 4 mercs that is the real cost of Comfort tier 1. It reads like RimWorld.

**Mid (weeks 13–80), summarized:**
- Wk 13 the quarry quest is tried, Retreat at the elite branch; wk 14 it is won: **the quest opens the source, the Quarry building sustains it.** Rooms then cost 10 stone each: about 12 worker-weeks for 5 rooms.
- **Wood stays relevant** because rooms burn firewood and the Smelter burns it later. Without the chain, the woodcutter would be a dead job by week 30.
- **Risk: samey weeks.** Weeks 15–35 repeat: same jobs, quest for gold, wait for stone. The choice survives only through the quest board (which squad, which drop) and many sinks open at once (upgrade the Farm, the next room, a pull, slotting a relic).
- **Risk: a relic-gated tier** (luxurious room needs a Colorful relic) stalls on luck unless the board shows which quest drops what.
- Wk 40ish "Clear the old mine" (hard) → ore → Smelter → iron fittings → fine rooms (Lv 13).
- **Star odds rise** (2.5–3★ pulls by wk 30). A fresh 3★ at Lv 1 against A, 2★ at Lv 9: with catch-up XP to the base's Comfort tier, the recruit is Lv 7 in about 4 weeks.

**Late (weeks 80–400+):**
- 12 mercs and 12 captives. Captives work the quarry, mine and farm; 3 mercs quest; **9 mercs idle each week**, earning only work XP. The weekly choice shrinks to "pick 3, then build".
- **Pacing:** 100 hours at about 10 minutes a week is about 600 weeks. Lv 20 near week 400 makes it monumental, but only if the late weeks hold more decisions than the early ones.

**Attachment (designer's question).** Where attachment comes from in the touchstones: time invested, a history only that unit has, irreplaceability, and the risk of losing it (RimWorld's stories and traits, Battle Brothers' surviving veterans, XCOM's nicknames). In this loop:
- **For:** careers last hundreds of weeks; work skills grow for years; the player gives each merc their room (who gets the luxury room is a choice about a person); gear; injuries that stick (v4).
- **Against:** the chase is replacement ("find better recruits"); catch-up makes a veteran's level cheap to rebuy; losses are rare, so there is little to fear; with one quest a week most mercs are workers on a list; and without the AI, nothing tells their story.
- **Verdict: not yet.** A veteran is attached only if they hold something a better-starred recruit cannot buy quickly.

## Verdict

The loop holds early with almost no extra rules, and the spine's walls read well in play. It holds mid and late only if: materials chain (quest opens the source, a building sustains it, refining ties old goods to new, so Wood never dies); captives do raw labor while mercs do skilled work, so 9 benched mercs still matter; and the board shows its drops. Attachment is the weak spot: recruits replace veterans too cheaply.

## Next

Proposals for the designer (D-0291 open items):
1. **Materials:** quests open each source (and drop a taste before), buildings sustain it, refining chains it (iron = ore + wood). Relics, captives and exotic goods stay quest-only.
2. **Captives = labor, mercs = craft.** Captives work raw jobs (farm, quarry, mine); mercs work skilled ones (cook, smelt, smith, research). That splits the roles and keeps benched mercs meaningful.
3. **Beds are merc capacity.**
4. **Attachment, without the AI:** catch-up covers merc level only; work skills and perks are earned, never caught up, so a veteran is history a recruit can't buy; a per-merc service record (quests, foes slain, injuries, first to Lv 10) that the engine writes; and maybe deeds that raise a veteran's star by half, slowly, so keeping a 2★ is a real path beside pulling a 3★.
5. **A second quest slot later** (two squads a week), so late weeks hold more decisions, not fewer.
