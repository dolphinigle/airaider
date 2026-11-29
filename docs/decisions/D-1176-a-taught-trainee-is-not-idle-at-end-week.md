---
id: D-1176
title: A taught trainee is not idle at End week
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-29
decided-by: claude        # D-1103 point 691 (the designer's bug report)
supersedes: []
amends: [D-0405]
superseded-by:
evidence: []
sources: []
---

**The End week idle check leaves out a trainee whose lesson runs this week** (the Training Ground's merc, the Training Pit's thrall). A trainee's week is its lesson (D-0405). A trainee whose lesson cannot run (paused, its Trainer away) is still flagged, since its week is empty.

Before, the check counted every unit with no Job and not away. A student in the Training Ground showed as idle on the confirmation.

Where: `engine/week/index.ts` `idleUnits` (reads `taughtStudents`); test `training.test.ts`.
