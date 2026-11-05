---
id: D-0387
title: Keep real level EXP for mercs and thralls and require Docile for prisoner training
status: superseded
date: 2026-11-06
decided-by: designer
supersedes: [D-0385]
superseded-by: D-0389
evidence: []
sources: []
---

## Context

Designer, verbatim:

> prisoner with "high skill" is only useful for selling anyways. so i think that should be right. only prisoners with the "docile" trait can be trained i think. yes agree with recommendation for you. ok maybe muscular is not a great example. i think skill training is enough. remove it. agre with your malus. oh right... okay lets keep EXP for mercs and captivse only. we no longer have the "level is capped by HP" anymore, level is pretty much solely for combat HP. level remains apped by morale, if the morale drop to below, the "effective level" decrease meaning hp decrease. wage is based on REAL level not effecitev level. ok propose after these reifnements

## Decision

Retain **real unit level and character EXP for mercenaries and Thralls** ("captivse" in the latest message); Prisoners have skill progression only. Unit level is primarily combat HP, with wages based on **real level**. Morale (mercs) / Terror (thralls) supports an **effective level**; falling support lowers effective level and HP, without erasing real earned level. Real level/EXP stays distinct from skill level/XP.

Prisoner preparation can develop high skills for sale without Terror gating in this version, accepting the earlier exemption recommendation. **Only Docile prisoners can receive skill training.** Other prisoner uses remain sale as-is or workforce induction; no prisoner loan/competition/home-job income. Exact Docile acquisition mechanism is not explicitly ruled by this message; D-0388 recommends a rolled prisoner trait rather than a teachable course.

Remove the proposed **Muscular/general trainable-quality course system** for v5; skill training is enough. Do not retain a broad special-trait crafting system from D-0386. Docile's training-eligibility role remains. Ordinary innate body/personality traits, skill set and talent remain RNG; training cannot manufacture/reroll them.

Acquisition malus accepted: War Room unlocks persistent preferences, detailed ticket leanings improve odds at a reduced reward budget on the affected quest with normal danger. Specificity/penalty/weights remain tunable. No guaranteed profile or new AI mechanic judge. Request/role separation, trainer-linked one/two students using standard WP, normal commission forging/client stock, and required results in the existing weekly AI batch retained.

## Clarifications left for proposal

D-0388 interprets the garbled "level is capped by HP" phrase as **HP depends on effective unit level, while the old unit-level ceiling on skills stays removed**. It explicitly proposes real level-up support gating/XP banking, skill-support ceilings, induction starting unit level and retained War Room/squad rules for review; do not treat those exact details as verbatim designer statements. HP/wage curve numbers not changed by recording this ruling.

## Consequences

D-0388 replaces D-0386. Update requests/training and other living spec so future work does not remove real unit EXP, use flat body-only HP, price wages by skill/effective level, retain special courses or leave prisoner Terror unresolved. No implementation, tests/sims, prompts, model spend, outside research or save changes this turn. Proposal first, then remaining design/events/UI/implementation/fast balance/playtest sequence. Factions stay after v5 and rejected request types stay rejected.
