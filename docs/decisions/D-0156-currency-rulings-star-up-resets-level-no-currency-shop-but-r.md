---
id: D-0156
title: "Currency rulings: star-up resets level, no currency shop but rare hones, hone is a keep-your-favorite tool, 5-star tickets stay incredibly rare"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0014]
sources: []
---

## Context

E-0014 found the hone almost never worth using at a high gold price with destroy-on-fail, 4–5★ materials too rare for D-0151's jackpot before week 80, the mod-chasing phase showing only after week 80, and some mods near-dead in combat. D-0152 left open whether star-ups reset level and whether the Merchant sells currencies. The designer, 2026-10-24: "thats fine. hone is just a mech to keep weapons you really like is all. 5 star ticket should remain incredibly rare. 3* and 4* ticket getting more common is fine. (3) its fine for v4. (4) eh its fine. ... star up should reset merc level. merchant does not sell those maybe only hones rarely."

## Decision

- **The hone is a niche tool to keep a kit you love** at level, not a main sink. Its rule stays (D-0137: odds by kit star, a fail destroys the kit) and so does its gold cost (D-0152); low use is fine.
- **5★ tickets stay incredibly rare. 3★ and 4★ tickets get more common at endgame** (Claude tunes the odds), feeding D-0151's chase.
- **The mod-chasing phase arriving after about week 80 is fine for v4.** Dead mods wait for the balance pass.
- **A star-up resets the merc's level** (restating D-0029 for D-0152's tiered star-ups).
- **The Merchant sells no currencies, except a hone, rarely.**

## Consequences

- D-0152's open questions on star-up reset and Merchant sales are answered. Still Claude's working calls: a seed reroll also resets level (as D-0029 said); no per-game cap on currencies (rarity does the job, D-0154).
- design/mercs.md and design/equipment.md follow.
