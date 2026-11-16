---
id: D-0883
title: The Clothing need's tier 2 adds leather
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0877 took Washing's water off the Clothing need's tier 2 (Drink keeps water), leaving basic clothes, boots and an open slot. The designer, 2026-11-17, verbatim:

> add Leather to clothing T2

## Decision

Clothing tier 2 is basic clothes, boots and **leather** (the Tailor, tier 2, from hides), filling the open slot.

## Consequences

- Leather serves no other Morale need, so D-0877's one-need rule holds. It also serves the thralls' Discipline tier 2 and the recipes of basic clothes, boots, belts and clasps, fine clothes and fine boots.
- Built with the goods build (`docs/production-chains.html`, then `ledger.json`).
