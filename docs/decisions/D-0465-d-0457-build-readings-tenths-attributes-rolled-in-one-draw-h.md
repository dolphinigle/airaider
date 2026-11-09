---
id: D-0465
title: D-0457 build readings: tenths attributes rolled in one draw, half stars rounded, one decimal at the edge
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0126]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0457 (designer) makes attributes and relic bonuses fractional and stores them as whole tenths. Building it (stage V1) needed a few engine choices the ruling leaves open.

## Decision

1. **One draw per attribute.** `rollAttr` takes one `s.rng` float: where it falls in D-0298's curve picks the whole value, and where it falls inside that value's band picks the tenth (offset −5 to +4, so a 10 is 9.5 to 10.4, D-0457), clamped to 5.0 to 15.0. The rng stream is the one before the change: every seed rolls the same whole values and every later draw lines up (E-0126 checks seeds 1 to 4). The band sits half a tenth low, as D-0457 words it; the mean moves from 10.0 to about 9.95.
2. **Half stars round to a tenth.** A relic quality at 1½★ gives 1.5 × 5 = 7.5 tenths for an attribute; the engine rounds to the nearest whole tenth (8). Skill qualities (4 a star) never need it.
3. **Units and names.** `P.roster.attrOdds` holds the curve's whole values in tenths (50 to 150), `attrSpread` [−5, 4], `attrRange` [50, 150], `injuryAttrTenths` −40; `P.slots.skillPerStarTenths` 4, `skillCapTenths` 20, `attrPerStarTenths` 5, `attrCapTenths` 20; `RACE_ATTRS` and `TRAIT_ATTRS` shifts are ±10 and ±20. `WornEffect` (the derived `Merc.worn`) holds tenths too.
4. **Reads.** `attrTenths(m, a, relic?)` is the stored-unit read (it replaced `attr`, so every caller was rechecked); formulas take `attrFrom10` ((tenths − 100) / 10) transiently; `wornBonus` returns levels (tenths / 10). Nothing derived is saved.
5. **Display.** util's `tenths` and `signedTenths` divide once, one decimal: the CLI card prints "CON 11.3 (11.8 with the relic)" and ", rolled 10.3" when traits or injuries move it (the GUI shows the rolled value as the box's tooltip and the relic's value on its own line under the number, which fits the 96 px attribute box); injuries read "−4.0", trait shifts "+1.0", relic effects "+0.5 CON". The merc card's percent lines show one decimal.
6. **No AI boundary to convert.** No AI call sends or receives an attribute number (D-0278: words only), so nothing converts at the AI edge.

## Consequences

- Seeds roll the same whole attributes as before, but play diverges from week 1 (quest gold reads CHA unrounded, skills read their attribute unrounded), so seed-specific tests can move; E-0126 measures the bench before and after.
- Any later fractional value kept in state follows the same pattern (D-0457).
