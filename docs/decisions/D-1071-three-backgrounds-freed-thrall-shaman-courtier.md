---
id: D-1071
title: "Three backgrounds join the 25: Freed Thrall, Shaman (covers herbalists) and Courtier; backgrounds stay flavor"
status: accepted
date: 2026-11-20
decided-by: designer
supersedes: []
amends: [D-0298]
superseded-by:
evidence: []
sources: []
---

## Context

Asked about the backgrounds' balance, Claude measured 50,000 dealt recruits: every background ends up with nearly the same merc (48-52% fighters, 2.04-2.12 specific skills, best skill 2.36-2.44★); the ×1.5 skew lifts its own skills by 0 to 6 points (a Smith holds Smithing 13% against 10%). Separately, Magic and Spirit fight more often (28% each against Melee 22.5%, Ranged 20.7%) and start stronger (2.17★ against 1.88★), because their 2★ minimum raises a dealt class instead of holding it back (D-0561). Asked which lore backgrounds were missing, Claude proposed Freed Thrall, Gladiator, Shaman, Herbalist and Courtier.

## Decision

The designer, verbatim (2026-11-19/20): "they are flavor, keep them. any particularly important background (lore wise) we miss?", then "ok add background; Thrall, Shaman (covers herbalists too), Courtier."

1. **Backgrounds stay flavor** (designer): no gameplay effect beyond the slight skew of the skill deal (D-0298).
2. **Three join** (designer; skills and names Claude's): **Freed Thrall** (Athletics, Intimidation, Survival), **Shaman** (Spirit, Nature, Doctor: it covers herbalists, so it skews Doctor), **Courtier** (Roguery, Artistry, Negotiation). Style hints: a Shaman's Nature, a Courtier's Single weapon. 28 backgrounds.

## Consequences

- `BACKGROUNDS` and `BACKGROUND_STYLES` (data/content.ts); mercs.md. No art cost (unit art keys on race, gender and top skill).
- Open, Claude's (combat balance, balance.md section 0 item 6): the Magic and Spirit class skew from the 2★ minimum.
