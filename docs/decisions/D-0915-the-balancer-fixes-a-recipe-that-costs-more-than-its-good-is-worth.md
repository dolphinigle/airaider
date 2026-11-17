---
id: D-0915
title: The balancer fixes a recipe that costs more than its good is worth (the meal from meat first), by numbers
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0362]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

E-0362's paper budget found that the meal's meat recipes cost 7.5 WP (meat at 4 WP since D-0891 and D-0893) for a meal worth 5.5. It left the fix as a designer recipe question: drop meat, meat for fish only, or leave it. The designer, 2026-11-17, verbatim:

> (1) i mean shouldnt balancing fix this? idk make meat value lower or something? why is balancer not doing this?

## Decision

A recipe whose inputs plus work cost more than its good is worth makes the player lose work. This is a balance fault, and the balancer fixes it with numbers (D-0860's standing rule: the balancer has the final say on numbers). The recipe lists, the goods' tiers and the one-tile-per-recipe rule stay as the designer set them. The levers include meat's value or its frame, a recipe's input amounts or output, and a tier frame. The balancer picks, starting with the meal from meat, then any other recipe the paper budget shows above its good's value.

## Consequences

- E-0363 runs the fix and reports the paper table before and after.
