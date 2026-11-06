---
id: E-0090
title: Crafting systems deep dives: rerolls and currencies, fusion, ratio puzzles, order sentiment, quest targeting
date: 2026-11-06
status: done              # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: How do rerolls and currency crafting, fusion, ratio puzzles, crafting-order sentiment and quest targeting work in the best games, and what should airaider adopt?
verdict: PoE rerolls work through a bounded item frame, one-verb tools and no-destruction safety nets; fusion needs player-chosen inheritance and no hidden odds; Alchemy fits a ratio bench and can mint the reroll reagents; WoW orders are disliked in practice and Stardew/FFXIV boards are the model; a four-card quest board with learnable Kind tables and postings; proposed in D-0398
decisions: [D-0397, D-0398]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Designer feedback (D-0397, verbatim in that record): Path of Exile's reroll system is very good; fusion (PoE Recombinator, Persona) is worth studying; Potionomics' ratio play is wanted for Alchemy and each division should have its own "thing"; WoW crafting orders are unknown to the designer, so find out whether players like them; quest targeting ("find a specific quest that gives xxx") needs a proper system, with about 4 random weekly quests as the Darkest Dungeon style baseline. What do the best games do in each, and what would airaider adopt? A result that says rerolls and fusion are a sink and a loop in themselves would reshape D-0393's sinks and Smithing.

## Setup

Research agents (Opus), notes in `notes/`, run in waves because the shared search budget ran out in E-0089: **R** reroll and currency crafting (PoE and others), **F** fusion (PoE Recombinator, Persona/SMT, monster fusion, Atelier), **P** Potionomics and ratio puzzles, plus other divisions' own acts, **W** WoW crafting orders player sentiment, **Q** quest targeting and weekly quest boards. Claude synthesizes. No code.

## Result

Notes R, F, P, W, Q in `notes/`; synthesis in [D-0398](../../docs/decisions/D-0398-give-each-crafting-division-its-own-thing-reroll-edits-and-f.md).

- **R:** PoE's rerolls are decisions because the item frame is bounded (slots, groups, tiers, weights); each currency has one verb; a deterministic bench finishes below the best rolls; currency is also money so every craft is a sink; the best systems never leave an item worse. Proposed seven Edits.
- **F:** Recombinators went from random to bench-and-dust to a "Predictable" mode; players hated hidden odds and losing both items; Persona moved to player-chosen inheritance. Three fusion designs: Fold, Material Ladder, Unpick and Restitch.
- **P:** Potionomics' ratio shapes, caps and stability bands, translated into a four-humour Alchemy ratio bench; each division gets its own thing (Cooking Mess Table, Tailoring Livery, Crafting Furnish the Room).
- **W:** WoW crafting orders liked in theory, disliked in practice; FFXIV Custom Deliveries best liked; ten rules for the board.
- **Q:** hunting a specific reward is enjoyable with learnable place tables, exact previews and a floor for bad luck; four cards with a posted or wildcard slot.

## Verdict

D-0398 proposes the combined design. Untested; several sources blocked and marked as memory.
