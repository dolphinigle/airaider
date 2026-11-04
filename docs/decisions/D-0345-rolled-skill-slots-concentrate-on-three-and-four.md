---
id: D-0345
title: Rolled skill slots concentrate on three and four
status: accepted
date: 2026-11-04
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0059]
sources: []
---

## Context

The designer finds rolled non-battle skills too numerous. The old count sketch averages 4.3 slots, or 4.7 actual rolled skills with the ordinary battle-count roll. This amends only D-0298's count distribution; its other rules remain accepted.

Designer clarification, verbatim:

> basilcaly one less slot on average. minimum should remain 2, max remain 7 (8 if you roll two battle skills). which means the distribution should be adjusted. 7 should be EXTREMELY RARE.

> the average should be 3-4. 2 is rare too

## Decision

Keep the 2–7 slot range and concentrate rolls on 3–4 slots. One or two battle skills share one slot; two still count as two actual skills on the card, allowing eight at the extreme. Count stays independent of unit star.

Implementation balance weights (Codex, under the designer's number-tweak authority):

| Slots | Chance |
|---|---|
| 2 | 5% |
| 3 | 55% |
| 4 | 37% |
| 5 | 2.7% |
| 6 | 0.29% |
| 7 | 0.01% |

Designer accepted the displayed table: "sounds good".

Mean 3.3831 slots, down 0.9169. 92% roll 3–4; seven slots occur once in 10,000 rolls. Ordinary recruits average 2.8831 rolled non-battle skills and 0.9 battle skills, or 3.7831 actual rolled skills. The founder's guaranteed two battle skills make its mean 4.3831 actual rolled skills, before starter job-coverage additions.

## Consequences

Change only the shared generator's count weights, applying to future mercs and captives. Existing saves retain their mercs. Default 1★ common skills, weak abilities and starter job-coverage grants remain outside the roll budget. No new GUI/CLI control is needed: both show the same generated mercs.

Skill rolls consume a seeded RNG, so this changes new-game seed results. Refresh the ten requested Strong 4★ wolfkin male founders whose selected art is Two-handed, allowing highest-star ties.
