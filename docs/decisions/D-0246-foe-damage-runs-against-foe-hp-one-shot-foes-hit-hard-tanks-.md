---
id: D-0246
title: "Foe damage runs against foe HP: one-shot foes hit hard, tanks hit soft, so speed matters"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []
---

## Context

Foe HP and damage are set per role (enemies.md; `ROLES` and `P.roleHp`): Fodder HP 0.5 and damage 0.6, Skirmisher 0.6 / 0.9, Striker 0.7 / 1.1, Bruiser 1.7 / 1.0, Guard 1.9 / 0.6, Brute 3.5 / 1.4. HP and damage were set apart, so some small foes hit soft and the Brute hits hard. The designer, 2026-10-25: "Balancing: same as darkest dungeon origianl, some enemies are designed to be one or two shottables, some are tanks. tank enemies deal less damage, the one shottables generaally deal more -- this means SPEED is going to be important, since speed means going first means avoiding damage."

## Decision

- **As in Darkest Dungeon: some foes die to one or two hits, some are tanks.**
- **Damage runs against HP.** Tanks deal less damage, and foes that die to one or two hits generally deal more.
- **So speed matters:** a merc who acts first kills a fragile foe before it hits. Speed is a real lever, not a tiebreak.

Claude's working numbers (to be balanced by sim):
- For a damage role, damage ≈ 0.85 ÷ √(HP weight), clamped to 0.5–1.4. That gives Fodder 1.2, Skirmisher 1.1, Striker, Payoff and Bruiser-sized ones in between, Guard 0.6, Brute 0.5.
- Support roles (Caster, Horror, Marker, Healer, Summoner) keep low damage: their effect is what they pay for.
- Fragile damage roles are fast (Skirmisher 6, Fodder 5, as now) and tanks are slow (Guard 3, Brute 2), so a slow squad eats the glass cannons' hits.
- The total threat a pack carries stays on budget: `roleThreat` re-prices each role from its new damage.

## Consequences

- Turn order decides more fights. Merc speed is DEX coins (D-0163); whether DEX needs more weight, or speed-raising cards a better price, gets checked by sim.
- The Brute stops being the big hitter and becomes the wall; telegraphed boss hits stay the big hits.
- design/enemies.md carries it.
