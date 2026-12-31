---
id: E-0771
title: Captives become mercs and thralls in one week, with a time of settling in: the proposal
date: 2026-12-31
status: running
type: research
question: How does the new way of turning a captive into a merc or a thrall work in full, and what does it change?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer's rule is D-1103 point 4088, verbatim there. The page fills in what it leaves open.

## Setup

By hand, on paper. The page: https://claude.ai/artifact/CRV1MJhBTWGo7SKmHt3WbJ, source `page/index.html` (its two pictures are the accepted tier 1 rooms).

- **Work by level:** the core table's merc work, 1 to 38.5 (`P.captives.defiance`).
- **Weeks (points 4091, 4093):** by the captive's stars 1 to 5★ in half steps 8, 12, 16, 24, 32, 48, 64, 96, 128, × 8^(−(level − 1) ÷ 20), up to a whole week, at least 1: the row is the highest level whose work the trainer reaches. Then × each trait, up again. The table of 21 × 9 is made by `base` in `page/index.html`, the two trait tables are `WAY` there.
- **Work lost** = 50% × each trait, at most all; **mood** = −50% of the need of their own level × each trait. Both shrink evenly to nothing over the weeks.
- Dropped on the way: a straight curve, 25% a star, added percents held at ±75% (4089), traits Quiet, Gregarious, Greedy, Temperate.

## Result

On the page and in point 4091, with what is still Claude's. 54 goals in all, 202 points; three new ones (Changing sides, One of us, Thrall recovery), Introduction to thralls changed; "Give a thrall a job" taken out. All 13 captive and thrall goals stand on the page.

## Next

**Once accepted, remind the designer of the events that make the recovery longer or shorter (v6-todo C59).**

On the designer's yes: goals (E-0696 `paths.py`, then `doc.py`), three goal pictures and decorations (not proposed yet); Captives.md, Training.md, Needs.md, Work.md, Week.md, all-words.md, v6-rules.md, v6-screens.md, captives.md, mercs.md, events.md (conversion effect), epithets.md (Count to Ten, 10 weeks; the new one: names, event with four stories and pictures, decoration), the four stories of e5640 in E-0553 (folder 2's list), concept-art.md's note, balance.md; v6-todo C58 out.
