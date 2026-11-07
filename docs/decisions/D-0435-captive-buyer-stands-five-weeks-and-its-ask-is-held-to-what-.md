---
id: D-0435
title: Captive buyer stands five weeks and its ask is held to what the Training Pit teaches in time (S4 review fix)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-07
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0428 item 6 says every Captive buyer is "fillable by a captive the player can train toward", and its Consequences name "the choice of which skill to train toward a buyer" as part of what makes captives worth playing. Stage S4 (readings D-0434) dealt the buyer on the one-week board of D-0405 ("the board vanishes at End week"), and the Training Pit's lessons pay at End week (resolveWeek step 7a). A captive trained toward an ask therefore always reached it after the offer was gone: every ask above a held captive's BASE level could never be filled, while both UIs said "train toward it at the Training Pit". The S4 review found this. This record is Claude's reading of how D-0428 item 6 and D-0405's one-week board fit together. It is not a design ruling, and every number is a placeholder for the balancer (BT-011).

## Decision

- **A Captive buyer stands `P.contracts.captiveWeeks` (5) weeks**, the week it is dealt included: it carries its last week as `CaptiveOffer.until`. At each week start `dealBoard` keeps the open Captive buyers that stand into the new week (`standingBuyers`). They come first on the board, each takes one of the board's places, and they stay even in a week when the office deals nothing (no Broker at work), as long as the office and the pens stand. The rest of the board still vanishes at End week. A declined or filled buyer is gone. The offer's text names its last week.
- **The ask is held to what the Pit teaches in time** (`captiveReach`). The level an ask draws (a held captive's BASE level + 0 to 2, or a common skill at 2 to 4) is capped at the highest level the Training Pit, at its pace when the offer is dealt (`pitOutput` x `P.captives.xpPerWp`, the Trainers at home), takes the skill to in the `captiveWeeks - 1` weeks of lessons before the last week (`lessonWeeks`, the week's own rules: the star cut, one bar of overflow). The cap is never below the skill's BASE level. A buyer built on one captive is measured from that captive. A common-skill buyer is measured from the best captive in the pens that holds the skill and the condition, or from a fresh captive (1★, Lv 1). With no Trainer at work, the ask is one a captive fills now.
- **Old saves.** `migrateCaptives` gives a Captive buyer that has no `until` (S4's first build) the week its board was dealt for, so it ends as it was dealt.

## Consequences

D-0428 item 6 holds as written: a captive can be put in a Pit lesson for the buyer's skill and sell to it within the offer's life (test `captives.test.ts`, "D-0435"). requests.md ("The board", "Captive buyer") and ARCHITECTURE.md say so. Without a Pit, Captive buyers ask for levels the pens already hold. Since fresh captives hold their skills at Lv 1, those buyers pay for almost any captive. The balancer owns the premium, the lifetime and how often the kind appears (BT-011). The auto-player still does not fill buyers (stage S5).

## Options considered

- **Only deal asks at or below a held captive's BASE level, and drop the "train toward" hint.** This is simpler, but it drops the training-toward-a-buyer choice that D-0428's Consequences name.
- **A lifetime with no cap on the level.** A high ask past the skill's star cap, or one with no Trainer, would stand for its whole life with nobody able to fill it. That breaks "always fillable by a captive the player can train toward".
