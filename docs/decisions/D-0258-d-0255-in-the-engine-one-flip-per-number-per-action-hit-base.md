---
id: D-0258
title: "D-0255 in the engine: one flip per number per action, hit-based ailments keep the hit's scaling, a crit makes the card's later hits all heads"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # partial amend of D-0160 ("a crit is per flip"): see the crit bullet
amends: [D-0160]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0255 (designer) makes every number on a merc card flip its own round(power × coins) coins, each heads 1 point. Building it left engine questions the ruling doesn't spell out; a code review flagged that some first-pass answers read against D-0255's own text ("what still scales the result after the flip: tokens (Strength, Weak, Empowered), vulnerabilities, defenses and resistances, splash shares"; D-0092: a crit turns "every coin of the attack" heads).

## Decision

- **One flip per number per action.** Each effect (a stack, heal, shield, hurt) flips once, on first use, and every target of that effect shares the flip, like the hit's.
- **Every extra flip uses the card's heads chance** (read once per action, against the main target for an attack) **and its coin mods** (Gamble all-or-nothing per flip, Consistent's re-flip per flip). Extra flips roll no crit of their own; a no-hit card never crits.
- **A crit carries through the action:** once a hit crits, every later flip of that action is all heads, including the card's later hits (multi-hit cards). Each hit still rolls its own crit until one lands. Amends D-0160's "a crit is per flip".
- **A stack riding a hit keeps the hit's scaling after its own flip:** potency = max(1, heads) × Empowered × the hit's splash share on that target × the hit's offense (Strength / Weak, STR and kit damage mods, hit mods), read at the first hit on that target; then the resistance cut (D-0169; type vulnerabilities lower it). Stacks sized on a full flip (no-hit cards, Regen, `of: 'flip100' / 'heal100'`) take Empowered only, as before. A target the hit never touched takes scale 1.
- **Cash-in** flips once for its total: round(power × statuses removed × coins).
- **Frostguard** potency is its own flip, at least 1; a **guard shield** is its own flip.
- **Riposte** flips round(its power × the coins stored at cast) at the holder's heads chance against the attacker, no crit.
- A flat stack flips nothing.

## Consequences

- The estimates (estimate.ts) model the same: crit-carry paths in damageEstimate; stackEstimate scales a hit-based stack by the hit's offense on the main target.
- Each extra flip emits its own 'flip' event naming its number ("Ana flips ●●○ 2/3 for Bleed").
- design/mercs.md and design/statuses.md carry these.
- Open for the designer: whether a stack's coins should also follow the hit's power (D-0259).
