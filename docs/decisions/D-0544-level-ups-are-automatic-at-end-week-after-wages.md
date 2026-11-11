---
id: D-0544
title: Level-ups are automatic at End week, after wages
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-11
decided-by: claude        # the designer's ruling (quoted below); the order, the report field and the UIs are Claude's
supersedes: []
superseded-by:
evidence: [E-0193]
sources: []
---

## Context

The designer, 2026-11-11 (verbatim): "level up should be automatic".

Until now a merc (or thrall) whose XP bar was full and whose Morale (Terror) met the next level's need waited for a click, 'Level up' (D-0298, D-0308, D-0390). Nothing was ever decided by that click: when it was legal, a sensible player always took it, so it was a chore (AGENTS.md: no chores for the player).

## Decision

1. **The engine levels every unit that can at End week.** A new step 7c in the week's resolution (`resolveWeek`, after 7 XP, 7a the Pit and 7b the loans): every merc and thrall still in the company for which `canLevelUp` holds levels up through the click's own `levelUp` (XP spent, the level raised, HP restored at the new level, skills settled, the `levelUp` event and tally), one level at a time while `canLevelUp` still holds. The Morale gate is the click's, unchanged: Morale at least the next level's need. Dead units and units that left this week are already out of the roster at 7c.
2. **Order: after the week's Morale (step 5) and wages (step 6)**, so this week's wage is the old level's and the new level's wage starts next week, exactly as a click during the next week's planning paid it. The Morale that gates it is the week's own (step 5), as the click read it during the next planning.
3. **A second level in one week** follows the existing rule: the bar holds one level of overflow (D-0390, `P.roster.xpBank` 1), so after one level-up the bar is near empty and a second needs a week of XP. The loop allows it only if `canLevelUp` holds again, which play cannot reach today.
4. **The report records it:** the week report's per-unit XP record (`s.report.xp`, D-0540) gains `leveled: { from, to }` and its `about` is `leveled`, the top of the comments' rank (stock lines, flavor only, D-0467). `got` stays the XP the week added; `after`, `need` read the bar after the level-up.
5. **The UIs:** the Base report's 'XP this week' strip shows a glowing `⤒ Lv 4 → 5` chip on each unit that levelled (the ready marker's styling) and a headline `⤒ N levelled up`; the text report prints `XP this week: ⤒ N levelled up` and one line per level-up (`⤒ Ines Ashford: level 4 → 5`).
6. **The click stays** (the `levelUp` command and its choice) for a unit ready during planning; after End week none is, so the existing 'can level' markers simply stay empty. The auto-player's level-up habit (board first, base first) is deleted: the engine does it.

## Consequences

- No more level-up clicks. The 'can level' chips, the Reward's levelNote and the Needs level-up strip still show a unit held by Morale, which is the information the player acts on.
- The level-up tally moves into the week that resolved it (it was counted in the next week's planning).
- Next week's quest board is dealt at End week's advance, after the level-ups, so it sees the new levels a planning step sooner than the click did. This is why the WP golden moves: on seeds 1-6 the first differing snapshot is always the week after an End-week level-up (seed 1 week 3: a Lv 3 two-merc quest on offer instead of main's easy one-merc quest). The golden is regenerated for that reason (E-0193).
- Bench (E-0193, seeds 1-8 x 120 against main): deaths, the first rung and Food/Drink leaves hold, wages +5.8%, the Morale gate no worse but 2 points in weeks 1-30; rungs at week 120 within 10% of main on 5 of 8 seeds (mean 100%, misses both ways: the paths part from week 3). No number was tuned.
- design/mercs.md (levels), design/loop.md (the week's steps, levels) and design/balance.md updated.
