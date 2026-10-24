---
id: D-0150
title: "Stress at 100: stress hits HP, the merc runs on its own and may freeze, and refuses quests"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0042]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []
---

## Context

D-0042 had a check at 100 stress (Resolve or Breakdown); D-0079 removed the stat it would flip, leaving "what happens at 100" open, one of the rulings owed before the prototype. The designer, 2026-10-24: "what happens when stress hits 100: stress damage starts decreasing hp by the % taken instead, and they will refuse to go on more quests after. also becomes uncontrollable (auto attacks) and has a chance to not do anything for their turn."

## Decision

Everything in D-0042 stands (the 0–100 bar carried across quests; how it rises and falls; no quirks) except what happens at 100, restated here. There is no check and no Resolve.

**At 100 stress:**
- **Stress becomes HP damage.** The bar stays at 100; each further stress hit takes that many percent of max HP instead (a +15 stress hit takes 15% of max HP). Claude's reading of "decreasing hp by the % taken".
- **The merc is out of the player's control:** each turn they make their own 0-cooldown attack on a foe in reach, picked by the engine.
- **They may freeze:** a chance to do nothing that turn. Working: 25% (Claude).
- **They refuse quests** while at 100: they can't be picked for a squad until rest or the Tavern brings stress below 100.
- Stress relief that brings them below 100 mid-fight (Leadership, Performance) gives control back (Claude).
- Shown as engine text, no AI lines (D-0023).

## Consequences

- D-0042 is superseded; D-0079's open question is answered.
- A merc at 100 is still a body in the fight but a liability, and benches until treated: the Tavern and rest become the cure (prices in D-0133).
- The freeze chance and how the engine picks the auto-attack target are tuned in the balance pass.
