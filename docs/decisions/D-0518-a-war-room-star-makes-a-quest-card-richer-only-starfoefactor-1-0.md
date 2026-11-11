---
id: D-0518
title: A War Room star makes a quest card richer only (quest.starFoeFactor 1.05 -> 1.0)
status: accepted
date: 2026-11-10
decided-by: claude
supersedes: []
superseded-by:
evidence: [E-0172]
sources: []
---

## Context

D-0507 item 3 (the designer: "(3) ... just decide yourself"): a War Room star makes a card richer only, so a quest spec is never punished for starring, and a 4th board card at Tier 3. The pressure design (docs/design/pressure-design-2026-11-10.md, section B item 6) found the star still raised the foes' HP and damage ×1.05 (D-0477), so a starred card paid +40% but fought a quarter level harder, and the all-in quest player trailed spread (E-0160: 748 against 835 quest gold a week on 101-104). The 4th card is cut from this queue: we are prototyping, core game only, one number before a rule.

## Decision

1. **One number:** `P.quest.starFoeFactor` 1.05 -> **1.0**. A quest star raises the budget (`budgetPerStar` 0.4, unchanged) and leaves the foes as a 1★ card's. No other code changes.
2. **The WP golden is regenerated** for this change: its first differing week on each seed is the first week the auto-player meets a starred card (checked before regenerating, E-0172).
3. The 4th board card at War Room Tier 3 is not built in this stage (prototype). If the quest spec still trails spread after this number, the gap goes to the designer, not a new rule.

## Consequences

- E-0172, 101-104 x 120: the quest spec earns 750 quest gold a week against spread's 635 and pays 156 rungs against 155 (at 1.05: 732 against 626, rungs 154 against 157). The number's own effect is small, mostly in weeks 91-120.
- The WP golden (v5/test/wp-golden.json) is regenerated: seeds 2 and 5 first differ at their first starred quest (week 46, week 52), seeds 1, 3, 4, 6 are unchanged.
- Pages touched: design/quests.md "Board quality via the star", design/balance.md (the quest star line and the foe table's g(L)). No screen shows the foe factor, so no UI change.
