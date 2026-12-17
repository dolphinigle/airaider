---
id: D-0589
title: A relic slot asks exactly one Type, shown as that Type's picture
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Relic slots are Type-gated (D-0427, forge.md rule 10). Since D-0431 a slot asks one Type, or "A or B" 35% of the time (`P.slots.askTwo`), and the GUI shows the first Type's emoji with both named in the tip. The forge picks the relic's Type and the pick always lands for a Craftsmanship cost (forge.md rule 4), so a player can always make the Type a slot asks. The designer, 2026-11-14, verbatim:

> relic slots now ask for one of two types right? make it just exactly one type i think, so that we can put an IMAGE there (eg furniture image) thats clearly indicate what it should be. this is FINE because forging can now target type right

## Decision

**A relic slot asks exactly one Type, and the slot shows that Type's picture** (designer).

The details below are Claude's reading (build); the designer may overrule any of them:

- "A or B" is removed: `P.slots.askTwo` and the second pick are deleted. Each kind of slot is still dealt from its own list of Types (`P.slots.askTypes`, D-0431).
- The stored shape stays a list (one Type, or none where there is no slot: housing buildings, a thrall's equipped slot), so a game saved before this still loads; its old "A or B" slots keep both Types until a new game.
- **Eight Type pictures** (Furniture, Decor, Tool, Literature, Baubles, Restraint, Equipment, Provision) in the goods, attribute and skill icon style, plus one plain relic picture for where the GUI shows a relic without a Type. One sheet, one direct API call at low (D-0587: a single sheet is a trial-sized call), about $0.004.
- An empty slot shows its asked Type's picture faint; a locked slot shows it too; a filled slot shows the placed relic's Type picture. The same picture stands wherever the GUI names a relic's or a Material's Type (the forge's Type picks, Stock, Market, Contracts), with the emoji as the fallback and in the text UI.

## Consequences

- A slot reads at a glance: the picture is the ask. The tip still names the Type.
- Fewer relics fit a given slot (one Type, not sometimes two), so a found relic is placed a little less often and the forge's Type pick matters more. Not benched: the slot score per relic is unchanged and the forge always lands the Type (prototype: watch in play).
- The deal draws one fewer random number a slot, so the golden changes from week 1.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
