---
id: D-0185
title: "Blessed and Cursed shift heads by 15 points; new tokens: elemental vulnerability, DoT vulnerability, a Death's Door injury ward"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0184]
superseded-by: D-0187            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0017]
sources: []
---

## Context

Token list review continued (E-0017). The designer, 2026-10-24: "blessed and cursed should be like this: +15% chance to flip heads when on merc, or make merc flip -15% chance to get heads. (unsure if 15% of 25%). lets add more effects: each one of the element vulnerability, e.g., fire vulnerability etc. it REDUCES enemy resistance, can go to negative which means inc damage. also a dot resistance curse that reduce their dot vulnerability. also a token that gets consumed when you reach death door and prevent injury, cannot gain this token when already at death door though".

## Decision

Everything in D-0184 stands except Blessed's and Cursed's sizes:
- **Blessed: +15 points heads chance on the merc's flips; Cursed: −15 points.** Working (Claude): the plus tiers are ±25 (the designer's other number); on a foe, Cursed makes its attack miss 15%, Cursed+ 25%.

New tokens:
- **An elemental vulnerability per damage type** (Physical, Fire, Frost, Lightning, Chaos): it **reduces the target's Defense for that type**, and may take it below 0 (more damage).
- **A DoT vulnerability:** it reduces the target's DoT resistance, also below 0.
- **A Death's Door ward:** spent when the holder reaches Death's Door, and it **prevents that injury**. It can't be gained while on Death's Door.
- Working (Claude):
  - a vulnerability copy is −25% (one family step) and is spent at the holder's turn start, so it helps the whole squad for a turn per copy; it counts at the moment a hit lands or a stack's potency is set;
  - vulnerabilities are bad tokens (Debuff resistance, Ward); no plus tiers;
  - the ward caps at 1 and doesn't expire; it covers only the injury for reaching Death's Door, not later hits on it;
  - names are working: 🔥⬇ Fire Vulnerability and kin, 🩸⬇ Festering, 🪦 Deathward.

## Consequences

- Elemental squads get a setup piece; Holy, Doctor and Leadership get a way to save a merc from an injury.
- design/statuses.md holds the list.
