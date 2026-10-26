---
id: D-0283
title: Designer questions left by the D-0281 card pass
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Building D-0281 left a few cases where its rules clash with older rulings, or where an ask could be read two ways. The build keeps the old behaviour (or the reading noted) until the designer rules.

## Decision

Proposed. Claude's suggestion is given for each one:
1. **The Marking mod gives Marked for 2 turns free.** The older mod rule makes Marked free on mods, but D-0281 prices Marked at 35 a turn, so the mod is now worth about 70 points against a mod's usual 10. Suggestion: the mod gives Marked 1 turn and costs 25% less damage (35 − 10, the usual mod rule).
2. **Exploiting (+15% against a foe with any status).** D-0281 says "more damage against X" is always +80%, but "any status" is true on almost every foe after the first turn, so +80% would be about a 70% buff for 10% less damage. Suggestion: cut the mod. Shieldbreaker (a shielded foe) already follows the +80% rule.
3. **Ice Bolt at 110% (D-0281 (10)).** 110% from ranks 3–4 into foe 1–2 is 122% of budget, so it is built at 100%. Suggestion: keep 100%, or allow 110% with a 1-round cooldown.
4. **Pounce "should deal more with marked" (D-0281 (30)).** It was built as a new card, Rake the Marked Prey, and Pounce itself has no Marked bonus. Suggestion: keep it that way, since adding the bonus to Pounce would make it a three-part card below 3★.

## Consequences

Each answer is a small data change (abilityMods.ts or baseline.ts) plus a re-score.
