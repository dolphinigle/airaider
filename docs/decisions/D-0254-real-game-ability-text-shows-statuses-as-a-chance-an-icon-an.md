---
id: D-0254
title: "Real game: ability text shows statuses as a chance, an icon and a number, with the rule on hover"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

v4's ability text spells statuses out in words (D-0212, D-0219). The designer, 2026-10-26: "for skills that inflict ailments like shocked etc just say like inflict 15% <shock icon> 3 with hoverable. same as for strong etc. dont need to be in v4 just put in docs for real game".

## Decision

**In the real game, an ability's text names a status by its icon, not its rule:** "Inflict 15% ⚡ 3" means a 15% chance to inflict Shocked, 3 (its turns, or its copies for a token). Hovering or long-pressing the icon shows the status's name and full rule. The same applies to every status an ability gives or inflicts: ailments (Shocked, Burning and so on) and tokens (Strength, Block, Keen and the rest).

**Not in v4.**

## Consequences

- Ability cards get shorter; each status needs one distinct, readable icon (a UI and art task for the real game, grand plan cluster 13).
- The rule text lives once per status (the hover), not on every card.
- The text UI keeps a readable form (Claude: the status's short name in place of the icon, e.g. "inflict 15% Shocked 3"), so text parity (D-0201) holds.
