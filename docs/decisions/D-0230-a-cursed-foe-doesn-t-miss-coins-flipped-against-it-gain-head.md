---
id: D-0230
title: A Cursed foe doesn't miss: coins flipped against it gain heads, adding with Blessed
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0229]            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A Cursed foe's attack missed a share of the time (statuses.md; D-0229: 40%). The designer, 2026-10-25: "cursed foe doesnt miss -- cursed foe just make coins hitting them has additional heac chance" · "blessed and cursed can stack. for example, 20% inc chance with 20% inc chance so meansing 90% chance to flip heads".

## Decision

Everything in D-0229 stands except:
- **A Cursed foe doesn't miss.** Coins a merc flips to hit it get +20 points heads chance (Cursed+ +30); one copy goes with each attack on it, like Vulnerable.
- **Heads bonuses add up:** a Blessed merc hitting a Cursed foe flips at 50 + 20 + 20 = 90% (the 95% cap stays).
- A Cursed merc still flips at −20 points on its own actions.

## Consequences

- design/statuses.md carries it. The engine drops the Cursed-foe miss; previews and estimates count the bonus.
