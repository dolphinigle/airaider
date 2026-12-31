---
id: E-0771
title: Captives become mercs and thralls in one week, with a time of settling in: the proposal
date: 2026-12-31
status: done
type: research
question: How does the new way of turning a captive into a merc or a thrall work in full, and what does it change?
verdict: One week for both, mirrored; then half the work and half the Morale or Terror are lost and come back over 1 to 128 weeks by the captive's star, the teacher's work and traits. Accepted (point 4099).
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

## Verdict

Accepted by the designer on 31 December 2026 (point 4099) and written into the design pages; the rule lives in `docs/design/v6-modules/Captives.md` part 10.

## For the events session

v6-todo B59 (point 4103). The rule in full: `docs/design/v6-modules/Captives.md` part 10.

**What changed**

| | Before | Now |
|---|---|---|
| Captive to merc | weeks of talking in the Exercise Yard (also called the Pit), by a merc with Leadership | **one week in the Training Hall,** by a merc with Leadership |
| Captive to thrall | one week in the Exercise Yard, Intimidation | the same |
| Afterwards | nothing | **they recover for weeks:** half of their work and of their Morale or Terror is lost at first and comes back slowly. Rare captives need longer, a good teacher makes it shorter, some traits change it |
| Epithet Count to Ten | a wrathful person won over a 5★ captive as a merc | a wrathful person converted a 5★ captive to a merc **who needs 10 weeks or less to recover** |
| Epithet Already Friends | none | **new:** the same by a gregarious person |

**1. Fix: Count to Ten, e5640, all four stories.** They say it took weeks, one says "the Pit". Each story may stay as it is but for that:

| Story | Wrong now |
|---|---|
| 1, The Quarrel Ended | "stayed calm for weeks" |
| 2, Beside Her at the Oath | "It took {A} weeks of talking" |
| 3, Quiet in the Pit | the title; "For weeks she heard him talk quietly" |
| 4, His Letter Home | "won over by weeks of talking" |

Right: one week, in the Training Hall. The row's `needs` gets the new deed. The pictures can stay if they show no Exercise Yard: look at story 3's.

**1 and 2 are done, 3 found nothing more, 4 is written (D-1103 points 4106, 4110).**

**2. Make: Already Friends, one main event for a merc.** An epithet's event like the others (epithets.md "For the event writer"): four stories (men only; women only; man with women; woman with men), four pictures, no reward, the first time in a game. {A} is a merc, the teacher.
- The deed: "A gregarious person converted a 5★ captive to a merc who needs 10 weeks or less to recover."
- What is also true: gregarious; it took one week in the Training Hall; the new merc was our captive until this week.
- The story must work with any name, as the company gives {A} the name here.
- It comes from Captives' fact `CaptiveWonOver` (teacher, weeks to recover).

**3. Look through the finished stories** for others that tell of winning a captive over in weeks, or in the Exercise Yard or the Pit, and mend those the same way. A first word search ("won over", "win over", "the Pit" beside a captive or prisoner) over the final list found only e5640; a look at the stories with "prisoner" or "captive" and a merc who joins would settle it.

**4. Propose events that make a recovery longer or shorter** (v6-todo C59; the designer: "add several events that make this period longer/shorter"). {A} is a merc or thrall who is recovering. The effect: so many weeks more or fewer. The list to the designer first, then the stories. No row in events.md's list of effects has a value for it yet; folder 3 works it out once the wanted sizes are known.

**How texts about thralls sound** (point 4094): plain, saying what happens, as RimWorld does.

## Next

- B58 (names, woodcuts, decorations) and A9 (how it looks, E-0773) are accepted (point 4114); the decoration of Already Friends is a newsboard (point 4119).
- Balance: `P.captives.resistance`, `winOverMult`, `slope`, `minShare` go; what a recovery costs goes into the next pass (balancer-todo).
