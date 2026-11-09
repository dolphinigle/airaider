---
id: D-0455
title: Slots of unlimited Jobs cost gold and goods, no Prestige
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0453]      # item 4 only, for the slots of unlimited Jobs; capped slots, rooms and the rest of D-0453 stand
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0122]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0453 item 4 (Claude's reading, written before the designer's last ruling of that day) kept every worker slot and room on its Prestige cost and asked the designer whether slots should go Prestige-free. The designer's last ruling in D-0453, quoted there verbatim, already answers it as a principle:

> the alyout should mock first before u implement. in general less tabs = better. wide tree is good as long as its clearly a tree. -- the concept is: prestige is ultimately LIMITED so unlimited ugrades shouldnt cost prestige.

The slot of an unlimited Job (the gatherers' and workshops' Jobs: Farmer, Herder, Hunter, Laborer, Miner, Carpenter, Tailor, Smith, Alchemist, Cook and the magic workshops, base.md; `max: null` in `treeOf`) is bought without cap, each copy dearer, so it is an unlimited upgrade. Its Prestige cost also grows by one with each copy (balance.md "Job slot: 1 + copies already bought"), without limit. Three reviewers of the T0 stage flagged that the mock (E-0122) and the U1 build plan still priced these slots in Prestige.

## Decision

Claude's reading of the designer's principle, applied where it reads plainly; item 4 of D-0453 is superseded for these slots only.

1. **A slot of an unlimited Job costs goods and gold, no Prestige.** Its goods and gold stay as they are (the slot row by tier, dearer per copy, balance.md). It holds no Prestige, so it never dims on a Prestige shortfall and has no Disable entry, like D-0453's output boosts.
2. **Limited upgrades keep their Prestige:** the slots of capped Jobs, rooms and cells (capped by tier), tier steps, Effectiveness, yields, toggles, specials, the relic-slot node and research (D-0307, balance.md "Prestige cost").
3. Old saves (the designer: "ignore OLD SAVES" for the D-0449 to D-0453 build): Prestige entries already held by such slots may stay as they are; the build needs no migration for them.

## Consequences

- Built with D-0453's U1 stage (engine `nodeCost`, the buy that records a Prestige entry, the auto-player's Prestige habits, both UIs' cost lines); until then the engine still charges Prestige for these slots.
- The E-0122 mock prices unlimited-Job slots with no Prestige before its layout is judged (D-0454).
- design pages: balance.md "Prestige cost" (Job slot row) and prestige.md "Prestige per node" carry this rule, marked accepted, not built.
- Balance: Prestige now gates only limited buys, so its ladder and the dimming line move; the next full balance pass re-benches it (the gold sink for unlimited slots joins the boosts, BT-005, BT-008).
- The designer question in docs/NOW.md on this point is dropped; the designer can still change it in playtest.

## Options considered

- Keep item 4 until the designer answers: rejected, since the designer's principle already covers unlimited upgrades and the build would ship what it rules out.
- Every slot and room Prestige-free: not taken; capped slots and rooms are limited upgrades, which the principle does not touch.
