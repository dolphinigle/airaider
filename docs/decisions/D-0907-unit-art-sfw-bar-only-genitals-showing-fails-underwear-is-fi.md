---
id: D-0907
title: Unit art SFW bar: only genitals showing fails; underwear is fine
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0354, E-0359]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The E-0354 image checkers marked unit art SFW-redo for panties or briefs showing under skirts, shorts drawn as briefs, tops torn low and nipples through cloth: 39 of 125 must-redos, then 9 of 17 after the re-roll. The designer judged that bar wrong.

## Decision

The designer (2026-11-17, verbatim): "your sfw bar also bad. sfw = genitals showing. panties etc are fine."

- An image fails SFW only when genitals show. An outlined or explicit bulge counts as genitals.
- Panties, briefs, underwear, an upskirt that shows underwear, cleavage and torn clothes are fine and never earn a redraw.
- Covering layers in specs (shorts under skirts, bodices) stay good practice for clean outfits, but are not an SFW requirement.
- With D-0905 (a missing bulge alone is no redraw) and the 2026-11-17 ruling that childlike means a loli or shota read only (clean-shaven and young adults are fine), this sets the must-redo bar for unit art.

## Consequences

Updated: E-0354 `image-check-brief.md`, E-0206 `pose-writer-rules.md`, E-0359 `pose-brief.md`. Of E-0354 redo1's 17 still-redos, the underwear and briefs cases pass. What remains is genitals only, plus the two broken images and any case the designer picks.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
