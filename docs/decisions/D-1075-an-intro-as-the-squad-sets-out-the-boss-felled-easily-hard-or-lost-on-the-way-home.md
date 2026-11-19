---
id: D-1075
title: "The run opens with the squad's words on the quest (one or two bubbles as it sets out); the way-home topics tell a boss felled easily, felled after a hard fight, or a boss that won"
status: accepted
date: 2026-11-20
decided-by: designer
supersedes: []
amends: [D-0358, D-1072]
superseded-by:
evidence: []
sources: []
---

## Decision

The designer, verbatim (2026-11-20): "the mid-quest dilaogue should have an intro dialogue, eg the mercs commenting on the quest", and "also for quest complete: comment when the boss was felled easily, when felled with difficulty, when failed".

1. **The intro** (designer): as the first node starts, one bubble (a solo merc) or two from different mercs about the quest itself: the place, the foes or the job. The plan-time run call writes it (`intro`); else stock lines hashed per run (no rng). The GUI plays it before the squad walks to its first encounter; the text UI's log prints it.
2. **The boss on the way home** (designer; D-1072's topics): the boss's killer and a squadmate may talk of the boss felled easily (nobody down, nobody near death, not a long fight) or after a hard fight; a quest whose boss fight was lost offers "losing to the boss". They replace D-1072's plain killing-blow topic.

## Consequences

- `stockIntro`, `speakIntro`, `END_LINES` bossEasy / bossHard / bossLost (quest/dialogue.ts); `Run.intro`; the speech event's `intro` moment; the before prompt's `intro` field (a zero-context reader found it clear); Run.tsx `bubble`.
