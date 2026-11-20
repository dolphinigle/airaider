---
id: D-1093
title: "The Level lesson rounds the average down: a trainer one level up gives no lesson"
status: superseded
date: 2026-11-20
decided-by: designer
supersedes: []
amends: [D-1087]
superseded-by: D-1094
evidence: []
sources: []
---

## Context

D-1087 point 4 set the Training Ground's Level lesson to max(ceil((the student's working level + the trainer's) / 2), the student's level + 1), so a trainer one level up, or even below, still taught a level a week.

## Decision

The designer, verbatim (2026-11-20): "for merc XP, training is cheap and fast, i.e., just put them with a trainer, then the trainer bring their skill/level to the average fo theirs and their trainer level (btw previously i said it is CEILING'd with min +1, change it so its floored, so that if trainee is only 1 level below trainer, that training is not possible and not available."

1. A Level lesson's week takes the student to floor((the student's working level + the trainer's working level) / 2), never past the top level. There is no "at least one level" any more.
2. When that is not above the student's level, the lesson is not offered (the choice, the GUI's student picker and the CLI's "Could learn now" leave it out), a command for it is refused, and a running one pauses ("trainer too low"). The trainer must work at least two levels above the student.

## Consequences

- Built: `levelLessonTo` and `canLevelLesson(m, trainer)` (roster, base/training), the pause in `lessonStatus`, `levelRule`'s words, both UIs; test/recruit-level.test.ts. The paper does not model the Level lesson, so nothing re-derives.
