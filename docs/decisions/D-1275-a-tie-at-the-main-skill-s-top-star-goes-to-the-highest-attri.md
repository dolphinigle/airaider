---
id: D-1275
title: A tie at the main skill's top star goes to the highest attribute before chance
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-12-20
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: []                # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-1103 points 1019 and 1200: a unit's main skill (the one its art shows and its ability is built on) is its highest-star skill, fixed when it is made; skills tied at the top star were settled at random (hashed on the unit). A unit with Two-handed 5★ and Magic 5★ could become a mage with STR well above INT.

## Decision

The designer (2026-12-20): "for tiebreaker for determining unit main skill, if multiple skill share highest star, it should second tiebreak with the highest corresponding attribute first, before picking randomly. for example, two handed 5* and magic 58 should pick based on if STR or INT is hgiher".

Among the skills tied at the top star, keep those whose attribute (`SKILL_ATTR`: Melee STR, Ranged DEX, Magic INT, Spirit CHA, each work skill its own) is highest; only if that still ties, pick at random as before (point 1200's hash). The main skill is chosen in `newMerc` before the unit's traits are rolled, so the attribute compared is the rolled attribute plus the race's (`RACE_ATTRS`); trait bonuses come later and do not count. A unit with no `main` stored falls back to `topSkill` with its full shown attributes (`attrTenths`).

## Consequences

- `topSkill` (v5/src/engine/roster/index.ts) takes an optional attribute reader; `newMerc` and the `mainSkill` fallback pass one. Test: test/main-skill.test.ts.
- The seeded RNG stream after a tied unit moved (a different main skill offers different backgrounds): pinned texts in chronicle, relations (kin) tests updated; two sampled tests that sat on their limits loosened (faction background lean > max(0.2, 2× plain), measured 25-30% over seeds 3-6 before and after; quick-fight seeds 1-12 → 1-15, about 1 seed in 7 has one).
