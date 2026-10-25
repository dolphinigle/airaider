---
id: D-0255
title: "One coin is one point: a card flips power x the merc's coins, each heads 1 damage, heal or ailment potency"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0069, D-0178]   # partial: D-0069's heads × power, D-0178's working "potency from the ability's own flip" and "0 heads means no status"
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A merc card flips the merc's coins (attribute + skill level, kit-capped, D-0069) and deals heads × power: an 80% card makes each heads worth 0.8, so the coins shown never match the damage. Ailment potency is 25% of the hit actually dealt (D-0178), so a bad hit flip also weakens the bleed. The designer, 2026-10-26: "the str etc determines their COINS flipps, wehre 1 coin = 1 damage. for example a skill that can damage 5 rolls 5 coins, each 1 damage. same for ailment potency, eg for bleed/poison ... cleaner no?" Claude's shape below; the designer: "agree."

## Decision

Everything in D-0069 and D-0178 stands except how heads become points.

- **Every number a merc card produces has its own coins: round(its power × the merc's coins), at least 1.** The merc's coins are D-0069's (attribute + skill level, kit cap). With 13 coins a 100% hit flips 13, an 80% hit 10, a 150% hit 20.
- **Each heads is exactly 1 point**: 1 damage, 1 HP healed or shielded, 1 potency. A crit makes every coin heads (D-0092), so a card's top number is its coin count.
- **Ailments flip their own coins** (Bleed, Poison, Burn, Chilled, Shocked, Regen and the rest with potency): coins = round(the ailment's share × the merc's coins), apart from the hit's flip. **An ailment that lands always has potency at least 1** (replaces D-0178's "0 heads means no status"). The resistance cut (D-0169) still applies after.
- Heals, shields and other amounts on the card flip their own coins the same way.
- What still scales the result after the flip: tokens (Strength, Weak, Empowered), vulnerabilities, defenses and resistances, splash shares. The coins are the card's base.
- Foes keep their flat hits (D-0217).

## Consequences

- A card shows its coins ("🪙10") instead of "80% power per head"; the flip the player sees is the damage.
- Average output is unchanged (power × coins × heads chance); only rounding moves. The ability budget (D-0221) keeps pricing power.
- Small cards swing more and big cards less than before (fewer or more whole coins); ailments no longer follow the hit's luck.
- design/mercs.md, design/statuses.md and the ability details (D-0212) follow.
