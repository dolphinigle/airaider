---
id: D-0447
title: The premium-ticket habit counts a premium recruit at Lv 1, so the auto-player buys one for a full roster only when it would replace the weakest merc
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0444]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0110, E-0113]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0444 item 2 judged a premium recruit for a full roster by `1.5 x the ticket's level + 3 x star`. A recruit joins at Lv 1 (`newMerc`; the ticket's level, the roster's top, only prices it), so the auto-player bought 3-star premiums at 1,152 gold that its Unknowns habit then let go. E-0113's first ignore run: seed 1 spent 372 gold a week on such tickets, kept 12-13 mercs, sat Prestige-walled from week 30 and paid 18 rungs by week 120 (E-0108: 43). With the rule below the same seed pays 46 rungs and ends with 20 mercs.

## Decision

D-0444 as written, with item 2 read at Lv 1: a premium recruit is bought for a full roster only when `1.5 + 3 x its floor star` beats the weakest non-squad merc's keep score plus `replaceMargin` (the Unknowns habit's own hire rule at Lv 1, before battle and work skills, which only add). Items 1 (gold past the goal's own and `HABITS.premiumWeeks` 4 weeks of wages) and 3 (the Trader at 91 while such a ticket is on the stall) stand.

## Consequences

Full-roster premium recruits are now rare late (the weakest merc is usually past Lv 5); premium captives (a free pen) and recruits into a free room carry the sink. E-0113 re-benches the B2 habits on this rule.
