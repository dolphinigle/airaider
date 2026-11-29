---
id: D-1175
title: The Inn card reads the rarity from this week's plan
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-29
decided-by: claude        # D-1103 point 690 (the designer's bug report)
supersedes: []
amends: [D-1099]
superseded-by:
evidence: []
sources: []
---

**The bug:** the Inn's and the Captive Market's cards read the ticket's rarity from last week's resolved work (`s.base.wp`). A Recruiter put on this week showed "Rarity +0%" until the week ran. The ticket drawn at End week was right all along: it reads the week just resolved. The designer saw +0% with 4 WP on the Inn.

**The fix:** the card reads the projected week (`projectedState`), as the Research screen's key number already did: "Rarity +X% this week, from its staff as planned".

Also, the reward screen's favour tip had carried a record id into the player's text (D-1174); it is gone.

Where: `engine/week/views.ts` (`workDoes`), `web/screens/Reward.tsx`; test `inn-seek.test.ts`.
